"""Export reusable facade bays and dormers from the original Blender generator.
Run in a separate background Blender, never the active design scene:
Blender -b --factory-startup --python exportar_modulos_gaveto.py -- modelos/gaveto-modulos.glb
"""
import ast
import gzip
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

output = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
original = Path(__file__).with_name('gaveto_blender.py')
parsed = ast.parse(original.read_text())
# Reuse the original material, mesh and facade functions; do not build/render
# the complete street scene. The dormer definition appears later in the file.
cut = next(i for i, node in enumerate(parsed.body) if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call) and getattr(node.value.func, 'id', '') == 'fachada')
dormer = next(node for node in parsed.body if isinstance(node, ast.FunctionDef) and node.name == 'trapeira')
namespace = {'__name__': '__gaveto_modules__'}
exec(compile(ast.Module(body=parsed.body[:cut] + [dormer], type_ignores=[]), str(original), 'exec'), namespace)
F = namespace['Face']('Módulo', lambda u, d, z: (d, -u, z))
for name in ['LIOZ','LIOZ2','REBOCO','BRANCO','CAIXA','VIDRO','TELHA','AZUL','PORTA','QUENTE','FERRO','arco','vidraca','moldura','sacada','guarda','trapeira']:
    globals()[name] = namespace[name]
namespace['TOP'] = 0
scene = bpy.context.scene
metadata = {}

def upper(kind):
    if kind == 'balcony': vz, height, rise, width = .06, 2.55, 0, 1.15
    elif kind == 'arch': vz, height, rise, width = .85, 1.55, .36, 1.15
    else: vz, height, rise, width = .12, 2.3, 0, 1.05
    top = vz + height
    if rise:
        a = arco(0, width, top, rise)
        for i in range(16):
            F.prism([a[i], a[i+1], (a[i+1][0], top+rise), (a[i][0], top+rise)], -.45, 0, REBOCO)
    vidraca(F, 0, width, vz, top, rise, 4 if rise else 2, 5 if rise else 4, False, porta=not rise)
    moldura(F, 0, width, vz, top, rise)
    if kind == 'arch':
        F.box(-width/2-.22,width/2+.22,-.05,.14,vz-.14,vz,LIOZ2,.02)
        F.box(-width/2-.12,width/2+.12,-.05,.05,vz-.55,vz-.14,LIOZ,.01)
    if kind == 'balcony': sacada(F, 0, width, .06)


def ground(kind):
    width, h, r = {'shop':(1.75,2.95,0), 'wideShop':(2.25,3.05,0), 'arcShop':(1.45,2.65,.5), 'entry':(1.35,2.75,.55)}[kind]
    if r:
        a = arco(0,width,h,r)
        for i in range(16):
            F.prism([a[i],a[i+1],(a[i+1][0],h+r),(a[i][0],h+r)],-.4,.034,LIOZ)
        moldura(F,0,width,0,h,r,.2)
    else: moldura(F,0,width,0,h,0,.16)
    if kind == 'entry':
        F.prism([(-width/2,0),(width/2,0)]+arco(0,width,h,r)[::-1],-.34,-.28,PORTA)
        F.box(-.03,.03,-.28,-.24,0,h,CAIXA)
        for side in (-1,1):
            for z in (.35,1.3,2.05): F.box(side*width/4-.2,side*width/4+.2,-.28,-.25,z,z+.6,PORTA,.02)
    else: vidraca(F,0,width,.12,h,r,3 if width<2 else 4,2,True)
    if kind in ('shop','wideShop'):
        F.box(-width/2-.1,width/2+.1,-.05,.17,h-.42,h,AZUL,.02)
        F.box(-width/2,width/2,-.2,.05,0,.28,AZUL,.01)


def rear(kind):
    door = kind == 'rearDoor'
    width, low, high = (.95, .12, 2.35) if door else (.90, .80, 2.40)
    vidraca(F, 0, width, low, high, 0, 2, 3, False, porta=door)
    for sign in (-1, 1):
        u=sign*(width/2+.065)
        F.box(u-.065,u+.065,-.20,.045,0 if door else low,high,LIOZ2,.006)
    F.box(-width/2-.13,width/2+.13,-.20,.045,high,high+.13,LIOZ2,.006)
    if door:F.box(-width/2,width/2,-.20,-.13,0,.12,PORTA)
    else:F.box(-width/2-.13,width/2+.13,-.05,.14,low-.10,low,LIOZ2,.012)


def railing():
    F.box(-1.425,1.425,-.1,.62,-.1,.08,LIOZ2,.03)
    F.box(-1.425,1.425,-.1,.45,-.25,-.1,LIOZ,.04)
    F.box(-1.425,1.425,-.1,.26,-.38,-.25,LIOZ2,.02)
    guarda(F,-1.425,1.425,.56,.08,lados=False)
    F.bar([(0,.56,1.08),(0,.58,2),(0,.66,2.18),(0,.78,2.16),(0,.82,2.02)],None,.022)


def export_module(name, builder):
    before = set(scene.objects)
    builder()
    objects = [o for o in scene.objects if o not in before]
    # Capture opaque projecting objects for geometric shadow analysis in the
    # same local coordinates as the reusable kit (along, outward, height).
    depsgraph = bpy.context.evaluated_depsgraph_get()
    parts = []
    for obj in objects:
        if obj.type != 'MESH': continue
        mats = {slot.material.name for slot in obj.material_slots if slot.material}
        p = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
        lo = [min(v[i] for v in p) for i in range(3)]
        hi = [max(v[i] for v in p) for i in range(3)]
        roof = obj.name.startswith('telhado trapeira')
        dorm = name.startswith('dormer')
        structural = dorm and bool(mats.intersection({'reboco','caixilho branco'})) and min(hi[0]-lo[0],hi[1]-lo[1])>.10
        projected = bool(mats.intersection({'lioz','lioz claro','caixilho branco','azul montra'})) and hi[0]>.075 and hi[0]-lo[0]>.18 and hi[1]-lo[1]>.18 and hi[2]-lo[2]<=.65
        if not (roof or structural or projected): continue
        evaluated=obj.evaluated_get(depsgraph); mesh=evaluated.to_mesh()
        vertices=[[-p.y,p.x,p.z] for v in mesh.vertices for p in [evaluated.matrix_world @ v.co]]
        def add(points, faces):
            parts.append({'kind':'telhado de trapeira' if roof else 'sacada / cantaria / beiral','vertices':[[round(t,5) for t in p] for p in points],'faces':faces})
        if roof:
            for face in mesh.polygons:
                pts=[vertices[i] for i in face.vertices];add(pts,[list(range(len(pts)))])
        else: add(vertices,[list(face.vertices) for face in mesh.polygons])
        evaluated.to_mesh_clear()
    metadata[name] = parts
    # Match the original web export: preserve mesh detail, minimise draw calls.
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects: obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.convert(target='MESH')
    groups={}
    for obj in bpy.context.selected_objects:
        groups.setdefault(tuple(slot.material.name for slot in obj.material_slots if slot.material),[]).append(obj)
    parent=bpy.data.objects.new('module_'+name,None);scene.collection.objects.link(parent)
    for mats, members in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in members: obj.select_set(True)
        bpy.context.view_layer.objects.active=members[0]
        if len(members)>1: bpy.ops.object.join()
        obj=bpy.context.object;obj.name=name+' · '+', '.join(mats);obj.parent=parent

for name in ('balcony','arch','top'): export_module(name,lambda name=name:upper(name))
for name in ('shop','wideShop','arcShop','entry'): export_module(name,lambda name=name:ground(name))
for name in ('rear','rearDoor'): export_module(name,lambda name=name:rear(name))
export_module('railing',railing)
export_module('dormerBig',lambda:trapeira(F,0,3.0,2.8,2.35,.55))
export_module('dormerSmall',lambda:trapeira(F,0,1.6,1.8,1.4,.9))
export_module('dormerHistoric',lambda:trapeira(F,0,1.6,1.8,1.55,.9,lift=.42,overhang=.22))
# glTF day materials have the same appearance as pombalino-gaveto.glb.
for material in bpy.data.materials:
    if not material.use_nodes: continue
    shader=next((node for node in material.node_tree.nodes if node.type=='BSDF_PRINCIPLED'),None)
    if shader is None: continue
    for name in ('Base Color','Normal'):
        for link in list(shader.inputs[name].links): material.node_tree.links.remove(link)
    if material.name in ('interior quente','montra'):
        shader.inputs['Base Color'].default_value=namespace['srgb']('2b343a')
        shader.inputs['Roughness'].default_value=.08
        shader.inputs['Emission Strength'].default_value=.1
output.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(output),export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_texcoords=False,export_apply=True)
output.with_suffix(output.suffix+'.gz').write_bytes(gzip.compress(output.read_bytes(),compresslevel=7,mtime=0))
output.with_name('gaveto-modulos-sombras.js').write_text('// Módulos opacos exportados do gerador Blender original.\nwindow.GavetoModuleShadows='+json.dumps(metadata,separators=(',',':'))+';\n')
print('GAVETO MODULES',output,output.stat().st_size,[(k,len(v)) for k,v in metadata.items()])
