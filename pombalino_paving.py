"""Procedural Portuguese limestone sidewalk and half carriageway for the maquettes.
Dimensions are representative design inputs in metres, not surveyed street widths.
"""
import math
import random
import bpy

SIDEWALK = 1.90
CURB = .16
HALF_ROAD = 3.20
STONE = .11


def bands(bounds, sides):
    """Disjoint rectangular bands with a continuous corner at joining streets."""
    x0, y0, x1, y1 = bounds
    result = {}
    for kind, width in [('passeio', SIDEWALK), ('lancil', CURB), ('asfalto', HALF_ROAD)]:
        left = x0-width if 'west' in sides else x0
        right = x1+width if 'east' in sides else x1
        bottom = y0-width if 'south' in sides else y0
        top = y1+width if 'north' in sides else y1
        rects = []
        if 'west' in sides: rects.append((left,y0,x0,y1))
        if 'east' in sides: rects.append((x1,y0,right,y1))
        if 'south' in sides: rects.append((left,bottom,right,y0))
        if 'north' in sides: rects.append((left,y1,right,top))
        result[kind] = rects
        x0,y0,x1,y1 = left,bottom,right,top
    return result


def create_street(bounds, sides, collection, court_rects=None):
    """Return the decorative ground objects, separate from the building mesh."""
    random.seed(27)
    objects = []
    def material(name, color, roughness=.85, texture=False):
        m=bpy.data.materials.new(name);m.use_nodes=True
        nt=m.node_tree;shader=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Roughness'].default_value=roughness
        if texture:
            noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=34;noise.inputs['Detail'].default_value=3
            coord=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(coord.outputs['Object'],noise.inputs['Vector'])
            bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.007
            nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
        return m
    grout=material('Passeio · juntas',(.43,.42,.37))
    curb=material('Lancil · granito claro',(.40,.39,.35),texture=True)
    asphalt=material('Asfalto · meia faixa',(.095,.104,.108),texture=True)
    white=[material(f'Calçada · calcário {i}',(v,v*.97,v*.88)) for i,v in enumerate([.57,.64,.70,.76,.80,.85])]
    black=[material(f'Calçada · basalto {i}',(v,v*1.03,v*1.03)) for i,v in enumerate([.062,.085,.12])]
    def mesh(name,verts,faces,materials,indices=None):
        me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
        for m in materials:me.materials.append(m)
        if indices:
            for poly,index in zip(me.polygons,indices):poly.material_index=index
        obj=bpy.data.objects.new(name,me);collection.objects.link(obj);objects.append(obj);return obj
    def boxes(name,rects,z0,z1,mat):
        verts=[];faces=[]
        for x0,y0,x1,y1 in rects:
            i=len(verts);verts.extend([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)])
            faces.extend(tuple(i+j for j in f) for f in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
        if verts:mesh(name,verts,faces,[mat])
    layouts=bands(bounds,sides) if court_rects is None else {'passeio':court_rects,'lancil':[],'asfalto':[]}
    boxes('Saguão · apoio da calçada' if court_rects is not None else 'Passeio · apoio da calçada',layouts['passeio'],-.10 if court_rects is not None else -.28,-.015,grout)
    boxes('Asfalto · corte ao eixo da rua',layouts['asfalto'],-.28,-.15,asphalt)
    # Curb stones have a continuous 15 cm upstand above the roadway.
    segments=[]
    for x0,y0,x1,y1 in layouts['lancil']:
        along_x=x1-x0>y1-y0;length=x1-x0 if along_x else y1-y0;n=max(1,math.ceil(length/.9))
        for i in range(n):
            a=i*length/n+.003;b=(i+1)*length/n-.003
            if along_x:segments.append((x0+a,y0,x0+b,y1))
            else:segments.append((x0,y0+a,x1,y0+b))
    boxes('Lancil segmentado · granito',segments,-.28,.012,curb)
    bx0,by0,bx1,by1=bounds
    def border(x,y):
        if court_rects is not None:
            x0,y0,x1,y1=bounds
            distance=min(x-x0,x1-x,y-y0,y1-y)
            return .06<distance<.18
        distances=[]
        if 'west' in sides:distances.append((abs(x-(bx0-SIDEWALK)),y))
        if 'east' in sides:distances.append((abs(x-(bx1+SIDEWALK)),y))
        if 'south' in sides:distances.append((abs(y-(by0-SIDEWALK)),x))
        if 'north' in sides:distances.append((abs(y-(by1+SIDEWALK)),x))
        d,along=min(distances)
        return .06<d<.19 or abs(d-(.82+.17*math.sin(along*2*math.pi/2.7)))<.075
    verts=[];faces=[];indices=[]
    for x0,y0,x1,y1 in layouts['passeio']:
        nx=max(1,math.ceil((x1-x0)/STONE));ny=max(1,math.ceil((y1-y0)/STONE));dx=(x1-x0)/nx;dy=(y1-y0)/ny
        for i in range(nx):
            for j in range(ny):
                x=x0+(i+.5)*dx;y=y0+(j+.5)*dy
                hx=dx/2-.003;hy=dy/2-.003;z=random.uniform(-.002,.004)
                corners=[(x-hx,y-hy),(x+hx,y-hy),(x+hx,y+hy),(x-hx,y+hy)]
                k=len(verts);verts.extend((a+random.uniform(-.0015,.0015),b+random.uniform(-.0015,.0015),z) for a,b in corners)
                faces.append((k,k+1,k+2,k+3));indices.append(len(white)+random.randrange(len(black)) if border(x,y) else random.randrange(len(white)))
    if verts:mesh(('Saguão · ' if court_rects is not None else '')+'Calçada à portuguesa · mosaico de calcário e basalto',verts,faces,white+black,indices)
    return objects
