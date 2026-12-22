"""Render the actual browser maquette in Blender and save its editable mesh model."""
import bpy
import json
from pathlib import Path
import sys
from mathutils import Vector

source, name, directory = sys.argv[sys.argv.index('--')+1:]
out=Path(directory).resolve();out.mkdir(parents=True,exist_ok=True)
layout=json.loads(Path(source).read_text());L,W,Z=(layout[key] for key in ('L','W','Z'))
bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
materials={}
for part in layout['meshes']:
    info=part['material'];key=(info['name'],bool(part['colors']))
    if key not in materials:
        m=bpy.data.materials.new(info['name']);m.use_nodes=True
        nt=m.node_tree;shader=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
        shader.inputs['Base Color'].default_value=(*info['color'],1)
        shader.inputs['Metallic'].default_value=info['metal'];shader.inputs['Roughness'].default_value=info['rough']
        m.diffuse_color=(*info['color'],1)
        if part['colors']:
            attr=nt.nodes.new('ShaderNodeVertexColor');attr.layer_name='calçada';nt.links.new(attr.outputs['Color'],shader.inputs['Base Color'])
        materials[key]=m
    mesh=bpy.data.meshes.new(part['name']);mesh.from_pydata(part['vertices'],[],part['faces']);mesh.update();mesh.materials.append(materials[key])
    if part['colors']:
        attr=mesh.color_attributes.new(name='calçada',type='FLOAT_COLOR',domain='POINT')
        colors=part['colors'];attr.data.foreach_set('color',[v for i in range(0,len(colors),3) for v in (*colors[i:i+3],1)])
    obj=bpy.data.objects.new(part['name'],mesh);scene.collection.objects.link(obj)
# Neutral studio table, separate from the architectural geometry.
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.44));ground=bpy.context.object;ground.name='Base neutra da maqueta';ground.scale=(300,300,.30)
mat=bpy.data.materials.new('Fundo neutro');mat.diffuse_color=(.76,.75,.70,1);ground.data.materials.append(mat)
world=bpy.data.worlds.new('Céu');scene.world=world;world.use_nodes=True;next(n for n in world.node_tree.nodes if n.type=='BACKGROUND').inputs['Strength'].default_value=.85
sun=bpy.data.lights.new('Sol','SUN');light=bpy.data.objects.new('Sol',sun);scene.collection.objects.link(light);sun.energy=3;sun.angle=.18;light.rotation_euler=Vector((-.5,.45,-1)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Câmara');camera=bpy.data.objects.new('Câmara',cam);scene.collection.objects.link(camera);scene.camera=camera;cam.type='ORTHO';cam.ortho_scale=max((L**2+W**2)**.5*1.45,Z*1.85)
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True;scene.cycles.device='CPU';scene.render.resolution_x=1100;scene.render.resolution_y=1000;scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=93;scene.view_settings.view_transform='AgX'
views=[('rua',(L*1.4,-W*1.5,Z*1.9)),('tardoz',(-L*1.4,W*1.5,Z*1.9))]
if name.startswith('gaioleiro-'):views.append(('saguao',(L*.25,W*.4,Z*3.4)))
for suffix,pos in views:
    target=Vector((0,0,Z*.53));camera.location=pos;camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    if name.startswith('porto-'):
        # Frame the full rear garden and street, including the cut at the asphalt axis.
        cam.ortho_scale=max((L**2+(W+10)**2)**.5*1.28,Z*2.15)
        target=Vector((0,0,Z*.44));camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    if name=='lisboa-patio':
        # duas vistas altas: o conjunto pelo portal e o interior do pátio
        suffix='conjunto' if suffix=='rua' else 'dentro'
        target=Vector((0,0,Z*.3));cam.ortho_scale=L*1.25 if suffix=='conjunto' else L*.98
        camera.location=target+(Vector((.75,-.6,.85)) if suffix=='conjunto' else Vector((.32,-.12,1)))*60
        camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(out/f'{name}-{suffix}.jpg');bpy.ops.render.render(write_still=True)
bpy.data.objects.remove(ground,do_unlink=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/f'{name}.blend'))
