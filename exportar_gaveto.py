"""Export the actual Blender reference model for the static web application.

Usage: Blender -b gaveto.blend --python exportar_gaveto.py -- modelos/pombalino-gaveto.glb
The output is in metres, Blender Z-up (glTF Y-up), centred on the footprint.
"""
import bpy
from mathutils import Vector
from pathlib import Path
import sys
import gzip

output = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
centre = Vector((-6.35, 7.8, 0))
scene = bpy.context.scene

# The original render also contains neighbouring buildings and pavement.
# Retain the building, including its balconies, three dormers and lamp.
for obj in list(scene.objects):
    materials = {slot.material.name for slot in obj.material_slots if slot.material}
    keep = obj.type in {'MESH', 'CURVE'} and not materials.intersection({'vizinho', 'calcada'})
    if keep and materials == {'vidro'}:
        corners = [obj.matrix_world @ Vector(co) for co in obj.bound_box]
        mid = sum(corners, Vector()) / len(corners)
        keep = -13.1 <= mid.x <= 1.5 and -1.5 <= mid.y <= 16.0
    if not keep:
        bpy.data.objects.remove(obj, do_unlink=True)

# glTF uses PBR materials. Keep the original material colours and roughness;
# Blender procedural noise/bump are not portable as glTF shader nodes.
for material in bpy.data.materials:
    if not material.use_nodes:
        continue
    shader = next((node for node in material.node_tree.nodes if node.type == 'BSDF_PRINCIPLED'), None)
    if not shader:
        continue
    for name in ('Base Color', 'Normal'):
        for link in list(shader.inputs[name].links):
            material.node_tree.links.remove(link)
    if material.name == 'interior quente':
        shader.inputs['Emission Strength'].default_value = 0.1
    if material.name == 'candeeiro':
        shader.inputs['Emission Strength'].default_value = 0.1

# Apply curve geometry and bevels. Join by material to avoid thousands of
# draw calls while preserving the original model and its details.
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active = next(iter(scene.objects))
bpy.ops.object.convert(target='MESH')
groups = {}
for obj in list(scene.objects):
    if obj.type == 'MESH':
        groups.setdefault(tuple(slot.material.name for slot in obj.material_slots if slot.material), []).append(obj)
for materials, objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    model = bpy.context.object
    model.name = 'Gaveto · ' + ', '.join(materials)
    model.location -= centre

bpy.ops.object.select_all(action='SELECT')
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', use_selection=True,
                          export_yup=True, export_animations=False, export_normals=True,
                          export_texcoords=False, export_apply=True)
compressed = output.with_suffix(output.suffix + '.gz')
compressed.write_bytes(gzip.compress(output.read_bytes(), compresslevel=7, mtime=0))
print('GAVETO', output, output.stat().st_size, 'bytes;', len(scene.objects), 'mesh groups;', compressed.stat().st_size, 'compressed bytes')
