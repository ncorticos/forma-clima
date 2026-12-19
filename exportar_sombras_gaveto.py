"""Export opaque projecting geometry from the original gaveto.blend.

Blender -b gaveto.blend --python exportar_sombras_gaveto.py -- modelos/pombalino-gaveto-sombras.js

The structural overhangs are evaluated meshes, including bevels. Roof sheets
are exported as individual planar faces. Coordinates are metres, local u,v,z.
"""
import bpy
from mathutils import Vector
from pathlib import Path
import hashlib
import json
import sys

output=Path(sys.argv[sys.argv.index('--')+1]).resolve()
depsgraph=bpy.context.evaluated_depsgraph_get()
parts=[]

def local(point):
    return [7.8-point.y,-point.x-6.35,point.z]

def bounds(points):
    return [*[round(min(p[k] for p in points),5) for k in range(3)],*[round(max(p[k] for p in points),5) for k in range(3)]]

def part(name,kind,vertices,faces):
    vertices=[[round(v,5) for v in p] for p in vertices]
    return {'id':name,'kind':kind,'bounds':bounds(vertices),'vertices':vertices,'faces':faces}

for obj in bpy.context.scene.objects:
    if obj.type!='MESH':
        continue
    materials={slot.material.name for slot in obj.material_slots if slot.material}
    coords=[local(obj.matrix_world @ Vector(p)) for p in obj.bound_box]
    u0,v0,z0,u1,v1,z1=bounds(coords)
    width,depth,height=u1-u0,v1-v0,z1-z0
    roof=obj.name.startswith('agua') or obj.name.startswith('telhado trapeira')
    # Solid roof/dormer surrounds and their horizontal cornices.
    roof_wall='reboco' in materials and z0>=17.99
    dormer_eave='caixilho branco' in materials and z0>=18 and min(width,depth)>.25 and height<.4
    # Horizontal stone slabs, window heads and cornices that actually project
    # beyond the two street façades. Frame bars and the decorative ironwork
    # are represented separately in the visual model/net-glass aperture.
    street_projection=(u1>7.8+.075 and depth>.35 and width>.18) or (v0<-6.35-.075 and width>.35 and depth>.18)
    projecting=bool(materials.intersection({'lioz','lioz claro','caixilho branco','azul montra'})) and street_projection and .45<z1 and height<=.65
    if not (roof or roof_wall or dormer_eave or projecting):
        continue
    if roof:kind='água de cobertura' if obj.name.startswith('agua') else 'telhado de trapeira'
    elif roof_wall:kind='parede de trapeira / empena'
    elif dormer_eave:kind='beiral de trapeira'
    elif z0>=17.6:kind='beiral / cornija'
    elif any(abs(z1-z)<.15 or abs(z0-z)<.4 for z in (4.06,7.76,14.78)):kind='sacada'
    else:kind='cantaria saliente'
    evaluated=obj.evaluated_get(depsgraph)
    mesh=evaluated.to_mesh()
    vertices=[local(evaluated.matrix_world @ v.co) for v in mesh.vertices]
    if roof or obj.name.startswith('empena'):
        for face in mesh.polygons:
            points=[vertices[i] for i in face.vertices]
            parts.append(part(f'{obj.name}.{face.index}',kind,points,[list(range(len(points)))]))
    else:
        parts.append(part(obj.name,kind,vertices,[list(face.vertices) for face in mesh.polygons]))
    evaluated.to_mesh_clear()

source=Path(bpy.data.filepath)
result={'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'units':'m','parts':parts}
output.write_text('// Geometria opaca saliente de gaveto.blend.\nwindow.GavetoShadingGeometry='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n')
from collections import Counter
print('PARTS',Counter(p['kind'] for p in parts),'vertices',sum(len(p['vertices']) for p in parts),'faces',sum(len(p['faces']) for p in parts),'bytes',output.stat().st_size)
