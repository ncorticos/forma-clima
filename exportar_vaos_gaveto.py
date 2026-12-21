"""Read the glass and opaque joinery directly from the original gaveto.blend.

1. Blender -b gaveto.blend --python exportar_vaos_gaveto.py -- raw /tmp/gaveto-vaos.json
2. Python with Shapely 2.1: python exportar_vaos_gaveto.py prepare /tmp/gaveto-vaos.json modelos/pombalino-gaveto-vaos.js

Coordinates are metres in the application's local (u, v, z) reference frame.
"""
import hashlib
import json
from pathlib import Path
import sys


def extract(path, variant=None):
    import bpy
    from mathutils import Vector

    length=17.0 if variant=='intercalar' else 15.6
    width=12.0 if variant=='intercalar' else 12.7
    def local(point):
        return (length/2-point.y, -point.x-width/2, point.z)

    scene = bpy.context.scene
    depsgraph = bpy.context.evaluated_depsgraph_get()
    glass, masks, slabs = [], [], []
    for obj in scene.objects:
        names = {slot.material.name for slot in obj.material_slots if slot.material}
        if obj.type not in {'MESH', 'CURVE'} or not names.intersection({'vidro', 'interior quente', 'aro escuro', 'caixilho branco', 'azul montra'}):
            continue
        corners = [local(obj.matrix_world @ Vector(point)) for point in obj.bound_box]
        lo = [min(p[k] for p in corners) for k in range(3)]
        hi = [max(p[k] for p in corners) for k in range(3)]
        mid = [(a+b)/2 for a,b in zip(lo,hi)]
        if not (-length/2-.55 <= mid[0] <= length/2+1.5 and -width/2-1.6 <= mid[1] <= width/2+.5):
            continue
        if names == {'aro escuro'} and hi[0]-lo[0]>length-2 and hi[1]-lo[1]>width-2 and hi[2]-lo[2]<.15:
            slabs.append([lo,hi]);continue
        evaluated=obj.evaluated_get(depsgraph)
        mesh=evaluated.to_mesh()
        vertices=[local(evaluated.matrix_world @ v.co) for v in mesh.vertices]
        if names.intersection({'vidro','interior quente'}):
            # Façades of the reference face along -v (east) and +u (south).
            face = (0 if mid[1]<0 or not variant else 2) if hi[0]-lo[0]>hi[1]-lo[1] else (1 if mid[0]>0 or not variant else 3)
            along,normal=(0,1) if face%2==0 else (1,0)
            plane=lo[normal] if face in (0,3) else hi[normal]
            faces=[p for p in mesh.polygons if all(abs(vertices[i][normal]-plane)<.0002 for i in p.vertices)]
            if not faces:
                raise ValueError(f'No exterior glass polygon: {obj.name}')
            polygon=max(faces,key=lambda p:p.area)
            outline=[[vertices[i][along],vertices[i][2]] for i in polygon.vertices]
            glass.append({'name':obj.name,'face':face,'plane':plane,'outline':outline,'material':next(iter(names)),'bounds':[lo,hi]})
        else:
            # Use evaluated curve faces for curved arch frames. A projected
            # convex box is the exact silhouette of the ordinary frame bars.
            masks.append({'bounds':[lo,hi],'vertices':vertices,'faces':[list(p.vertices) for p in mesh.polygons] if obj.type=='CURVE' else None})
        evaluated.to_mesh_clear()
    source=Path(bpy.data.filepath)
    path.write_text(json.dumps({'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'variant':variant,'glass':glass,'masks':masks,'slabs':slabs},separators=(',',':')))
    print(f'{len(glass)} glass objects; {len(masks)} frame objects; {len(slabs)} slabs')


def prepare(source, output):
    from shapely import Polygon, MultiPoint, union_all, constrained_delaunay_triangles

    raw=json.loads(source.read_text())
    slabs=sorted(raw['slabs'],key=lambda item:item[1][2])
    if len(slabs)!=6:
        raise ValueError(f'Expected six slab surfaces, got {len(slabs)}')
    levels=[{'base':round(slabs[i][1][2],4),'top':round(slabs[i+1][0][2],4)} for i in range(5)]
    levels.append({'base':round(slabs[-1][1][2],4),'top':None})
    def rings(shape):
        if shape.geom_type=='Polygon':
            yield shape
        elif hasattr(shape,'geoms'):
            for child in shape.geoms:
                yield from rings(child)
    def coords(poly):
        from shapely.geometry.polygon import orient
        return [[round(x,5),round(y,5)] for x,y in list(orient(poly,sign=1).exterior.coords)[:-1]]
    def panes(shape):
        for poly in rings(shape):
            if poly.area<.00001:continue
            # Clip projected solar patches with convex panes, keeping whole
            # rectangular/arched panes whenever possible.
            if len(poly.interiors)==0 and poly.convex_hull.area-poly.area<1e-8:
                yield poly
            else:
                for tri in rings(constrained_delaunay_triangles(poly)):
                    if tri.area>=.00001:yield tri
    openings=[]
    for glass in raw['glass']:
        face=glass['face'];along,normal=(0,1) if face%2==0 else (1,0)
        plane=glass['plane'];outline=Polygon(glass['outline']).buffer(0)
        if outline.area<.03:continue
        min_s,min_z,max_s,max_z=outline.bounds
        masks=[]
        for mask in raw['masks']:
            lo,hi=mask['bounds']
            if hi[along]<=min_s or lo[along]>=max_s or hi[2]<=min_z or lo[2]>=max_z:continue
            # The opaque profile must sit immediately outward of this sheet.
            # Exclude distant walls, balconies, neighbouring glazing and other floors.
            if face in (0,3):
                if lo[normal]>plane+.008 or hi[normal]<plane-.35:continue
            elif hi[normal]<plane-.008 or lo[normal]>plane+.35:continue
            vertices=mask['vertices']
            points=[(v[along],v[2]) for v in vertices]
            if mask['faces'] is None:
                silhouette=MultiPoint(points).convex_hull
            else:
                triangles=[Polygon([points[i] for i in indices]).buffer(0) for indices in mask['faces']]
                silhouette=union_all([p for p in triangles if p.area>1e-10])
            if silhouette.area>0:masks.append(silhouette.intersection(outline))
        clear=outline.difference(union_all(masks)) if masks else outline
        parts=list(panes(clear))
        area=sum(p.area for p in parts)
        if area<=0:raise ValueError(f'Completely blocked glass object {glass["name"]}')
        floor=next((i+1 for i,level in enumerate(levels[:5]) if min_z>=level['base']-.12 and max_z<=level['top']+.15),6)
        openings.append({'id':glass['name'],'floor':floor,'face':face,'plane':round(plane,5),'outline':coords(outline),'panes':[coords(poly) for poly in parts],'grossArea':round(outline.area,5),'clearArea':round(area,5),'clearCentroid':[round(clear.centroid.x,5),round(clear.centroid.y,5)]})
    openings.sort(key=lambda w:(w['floor'],w['face'],min(p[0] for p in w['outline'])))
    for i,level in enumerate(levels,1):
        windows=[w for w in openings if w['floor']==i]
        print(i,level,len(windows),round(sum(w['grossArea'] for w in windows),3),round(sum(w['clearArea'] for w in windows),3),sum(len(w['panes']) for w in windows))
    variant=raw.get('variant')
    expected=[9,10,10,10,10,3] if variant=='gaveto' else [9,10,10,10,10,3] if variant=='intercalar' else [8,9,9,9,9,3]
    assert [sum(w['floor']==i for w in openings) for i in range(1,7)]==expected
    bounds=[round(v,5) for v in [*slabs[0][0][:2],*slabs[0][1][:2]]]
    result={'sourceSha256':raw['sourceSha256'],'levels':levels,'floorBounds':bounds,'openings':openings,'units':'m','coordinates':'u,v,z; face 0 = rua; 1 = lateral; 2 = tardoz; 3 = empena; pane points [along,z]'}
    variable={'gaveto':'PombalinoGavetoOpenings','intercalar':'PombalinoIntercalarOpenings'}.get(variant,'GavetoOpenings')
    output.write_text('// Geometria dos vidros extraída do Blender por exportar_vaos_gaveto.py.\nwindow.'+variable+'='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n')


args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
if args[0]=='raw':extract(Path(args[1]),args[2] if len(args)>2 else None)
elif args[0]=='prepare':prepare(Path(args[1]),Path(args[2]))
else:raise SystemExit('Use raw or prepare')
