"""Render a typological Baixa block using the two Blender reference models."""
import bpy,sys,math
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).parent))
from pombalino_paving import create_street
out=Path(sys.argv[sys.argv.index('--')+1]).resolve();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene

def load(name):
    before=set(sc.objects);bpy.ops.import_scene.gltf(filepath=str(out/f'pombalino-{name}-saguao.glb'))
    items=[o for o in sc.objects if o not in before];col=bpy.data.collections.new(name)
    for o in items:
        if 'saguao pavimento' in o.name.lower():bpy.data.objects.remove(o,do_unlink=True);continue
        for c in list(o.users_collection):c.objects.unlink(o)
        col.objects.link(o)
    return col
corner,mid=load('gaveto'),load('intercalar')
length=15.6*2+17;half=length/2
street_edge=14.8
end_depth=15.6-2.2
court_half=half-end_depth
# The courtyard is between two rows: each building opens its rear façade onto it.
# The two corner modules at each end are reflected so their street-facing
# secondary façades face the transverse public streets.
for row in (-1,1):
    for i,(col,y) in enumerate([(corner,-half+7.8),(mid,0),(corner,half-7.8)]):
        inst=bpy.data.objects.new(f'prédio {row} / {i+1}',None);sc.collection.objects.link(inst);inst.instance_type='COLLECTION';inst.instance_collection=col
        depth=12 if col==mid else 12.7
        inst.location=(row*(street_edge-depth/2),y,0);inst.rotation_euler.z=0 if row==1 else math.pi
        if (row==1 and i==2) or (row==-1 and i==0):inst.scale.y=-1

def material(name,color):
    m=bpy.data.materials.new(name);m.use_nodes=True;next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(*color,1);return m
stone=material('Calçada do saguão',(.46,.40,.31));ground=material('Base da maqueta',(.76,.75,.70));iron=material('Ferro',(.08,.09,.08))
def box(name,x,y,z,sx,sy,sz,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(sx,sy,sz);o.data.materials.append(mat);return o
box('Saguão · espaço livre',0,0,-.045,4.2,court_half*2,.09,stone)
box('Saguão · largura junto aos intercalares',0,0,-.045,5.6,17,.09,stone)
box('Base do quarteirão',0,0,-.18,29.6,length,.20,ground)
create_street((-14.8,-half,14.8,half),{'north','south','east','west'},sc.collection)
box('Fundo neutro',0,0,-.43,120,120,.28,ground)
for i in range(-10,11,2):box('Junta de pavimento',0,i,.008,4.19,.018,.012,iron)
# The historic shared court may have a water point. Here a small drain is used.
for y in (-10,10):box('Grelha de drenagem',0,y,.025,.42,.42,.04,iron)
wall=material('Reboco pombalino',(.73,.65,.47));trim=material('Lioz',(.62,.56,.45));glass=material('Vidro escuro',(.055,.078,.09));roof=material('Telha cerâmica',(.48,.17,.065));white=material('Caixilharia',(.83,.82,.76))
for sign in (-1,1):
    cy=sign*(half-end_depth/2);box('Corpo de fecho do saguão',0,cy,9,4.2,end_depth,18,wall)
    for side in (-1,1):
        y=cy+side*(end_depth/2+.01)
        for k,z in enumerate([1.55,5.25,8.85,12.25,15.95]):
            width,height=(1.34,2.7) if k==0 else (1.13,2.08)
            box('Cantaria',0,y,z,width+.28,.08,height+.25,trim)
            box('Vão',0,y+side*.06,z,width,.045,height,glass)
            box('Caixilho',0,y+side*.09,z,.065,.025,height,white)
            for dz in (-height/3,0,height/3):box('Travessa',0,y+side*.09,z+dz,width,.025,.035,white)
            if k in (1,2):
                box('Sacada',0,y+side*.18,z-height/2,1.65,.42,.12,trim)
                for j in range(10):box('Guarda em ferro',-.74+j*.165,y+side*.36,z-height/2+.45,.025,.025,.90,iron)
                box('Corrimão',0,y+side*.36,z-height/2+.90,1.55,.04,.05,iron)
        box('Cornija',0,y,17.86,4.2,.30,.23,trim)
    verts=[(-2.10,cy-end_depth/2,18),(2.10,cy-end_depth/2,18),(2.10,cy+end_depth/2,18),(-2.10,cy+end_depth/2,18),(-2.10,cy,19.3),(2.10,cy,19.3)]
    me=bpy.data.meshes.new('Duas águas');me.from_pydata(verts,[],[(0,1,5,4),(3,4,5,2),(0,4,3),(1,2,5)]);me.materials.append(roof);obj=bpy.data.objects.new('Cobertura de fecho',me);sc.collection.objects.link(obj)

world=bpy.data.worlds.new('Céu');sc.world=world;world.use_nodes=True;next(n for n in world.node_tree.nodes if n.type=='BACKGROUND').inputs['Strength'].default_value=.9
sun=bpy.data.lights.new('Sol','SUN');light=bpy.data.objects.new('Sol',sun);sc.collection.objects.link(light);sun.energy=3.0;sun.angle=.18;light.rotation_euler=Vector((-.32,.22,-1)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Câmara');camera=bpy.data.objects.new('Câmara',cam);sc.collection.objects.link(camera);sc.camera=camera;cam.type='ORTHO';cam.ortho_scale=92
camera.location=(30,-36,100);camera.rotation_euler=(Vector((0,0,7.5))-camera.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=True;sc.cycles.device='CPU';sc.render.resolution_x=1500;sc.render.resolution_y=1180;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94;sc.view_settings.view_transform='AgX'
sc.render.filepath=str(out/'pombalino-quarteirao.jpg');bpy.ops.render.render(write_still=True);bpy.ops.wm.save_as_mainfile(filepath=str(out/'pombalino-quarteirao.blend'))
