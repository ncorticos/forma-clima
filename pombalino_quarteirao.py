"""Render a typological Baixa block using the two Blender reference models."""
import bpy,sys,math,gzip,shutil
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
mid_count=3
mid_span=14*mid_count
length=15.6*2+mid_span;half=length/2
street_edge=13.5
mid_width=3.0
end_width=2*(street_edge-12.7)
end_depth=15.6-2.2
court_half=half-end_depth
# The courtyard is between two rows: each building opens its rear façade onto it.
# The two corner modules at each end are reflected so their street-facing
# secondary façades face the transverse public streets.
for row in (-1,1):
    for i,(col,y) in enumerate([(corner,-half+7.8),*[(mid,(i-(mid_count-1)/2)*14) for i in range(mid_count)],(corner,half-7.8)]):
        inst=bpy.data.objects.new(f'prédio {row} / {i+1}',None);sc.collection.objects.link(inst);inst.instance_type='COLLECTION';inst.instance_collection=col
        depth=12 if col==mid else 12.7
        inst.location=(row*(street_edge-depth/2),y,0);inst.rotation_euler.z=0 if row==1 else math.pi
        if (row==1 and i==mid_count+1) or (row==-1 and i==0):inst.scale.y=-1

def material(name,color):
    m=bpy.data.materials.new(name);m.use_nodes=True;next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(*color,1);return m
ground=material('Base da maqueta',(.76,.75,.70));iron=material('Ferro',(.08,.09,.08))
def box(name,x,y,z,sx,sy,sz,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(sx,sy,sz);o.data.materials.append(mat);return o
mid_half=mid_span/2
court_rects=[(-mid_width/2,-mid_half,mid_width/2,mid_half),(-end_width/2,-court_half,end_width/2,-mid_half),(-end_width/2,mid_half,end_width/2,court_half)]
create_street((-mid_width/2,-court_half,mid_width/2,court_half),set(),sc.collection,court_rects=court_rects)
box('Base do quarteirão',0,0,-.18,2*street_edge,length,.20,ground)
create_street((-street_edge,-half,street_edge,half),{'north','south','east','west'},sc.collection)
box('Fundo neutro',0,0,-.43,300,300,.28,ground)
# The historic shared court may have a water point. Here a small drain is used.
for y in (-18,0,18):box('Grelha de drenagem',0,y,.025,.42,.42,.04,iron)
wall=material('Reboco pombalino',(.73,.65,.47));trim=material('Lioz',(.62,.56,.45));glass=material('Vidro escuro',(.055,.078,.09));roof=material('Telha cerâmica',(.48,.17,.065));white=material('Caixilharia',(.83,.82,.76))
for sign in (-1,1):
    cy=sign*(half-end_depth/2);box('Corpo de fecho do saguão',0,cy,9,end_width,end_depth,18,wall)
    for side in (-1,1):
        y=cy+side*(end_depth/2+.01)
        for k,z in enumerate([1.55,5.25,8.85,12.25,15.95]):
            width,height=(.90,2.7) if k==0 else (.85,2.08)
            box('Cantaria',0,y,z,width+.28,.08,height+.25,trim)
            box('Vão',0,y+side*.06,z,width,.045,height,glass)
            box('Caixilho',0,y+side*.09,z,.065,.025,height,white)
            for dz in (-height/3,0,height/3):box('Travessa',0,y+side*.09,z+dz,width,.025,.035,white)
            if k in (1,2):
                box('Sacada',0,y+side*.18,z-height/2,1.25,.42,.12,trim)
                for j in range(8):box('Guarda em ferro',-.57+j*.16,y+side*.36,z-height/2+.45,.025,.025,.90,iron)
                box('Corrimão',0,y+side*.36,z-height/2+.90,1.22,.04,.05,iron)
        box('Cornija',0,y,17.86,end_width,.30,.23,trim)
    verts=[(-end_width/2,cy-end_depth/2,18),(end_width/2,cy-end_depth/2,18),(end_width/2,cy+end_depth/2,18),(-end_width/2,cy+end_depth/2,18),(-end_width/2,cy,19.3),(end_width/2,cy,19.3)]
    me=bpy.data.meshes.new('Duas águas');me.from_pydata(verts,[],[(0,1,5,4),(3,4,5,2),(0,4,3),(1,2,5)]);me.materials.append(roof);obj=bpy.data.objects.new('Cobertura de fecho',me);sc.collection.objects.link(obj)

world=bpy.data.worlds.new('Céu');sc.world=world;world.use_nodes=True;next(n for n in world.node_tree.nodes if n.type=='BACKGROUND').inputs['Strength'].default_value=.9
sun=bpy.data.lights.new('Sol','SUN');light=bpy.data.objects.new('Sol',sun);sc.collection.objects.link(light);sun.energy=3.0;sun.angle=.18;light.rotation_euler=Vector((-.32,.22,-1)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Câmara');camera=bpy.data.objects.new('Câmara',cam);sc.collection.objects.link(camera);sc.camera=camera;cam.type='ORTHO';cam.ortho_scale=110
camera.location=(45,-55,130);camera.rotation_euler=(Vector((0,0,7.5))-camera.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=True;sc.cycles.device='CPU';sc.render.resolution_x=1500;sc.render.resolution_y=1180;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94;sc.view_settings.view_transform='AgX'
sc.render.filepath=str(out/'pombalino-quarteirao.jpg');bpy.ops.render.render(write_still=True)
original_location=camera.location.copy();original_rotation=camera.rotation_euler.copy()
original_sun=light.rotation_euler.copy();light.rotation_euler=Vector((.02,.04,-1)).to_track_quat('-Z','Y').to_euler()
camera.location=(6,-34,165);camera.rotation_euler=(Vector((0,0,7.5))-camera.location).to_track_quat('-Z','Y').to_euler()
sc.render.filepath=str(out/'pombalino-quarteirao-saguao.jpg');bpy.ops.render.render(write_still=True)
light.rotation_euler=original_sun;camera.location=original_location;camera.rotation_euler=original_rotation;sc.render.filepath=str(out/'pombalino-quarteirao.jpg')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'pombalino-quarteirao.blend'))

# Web maquette uses exactly the rendered block, excluding the infinite studio floor.
for obj in sc.objects:
    obj.select_set(obj.type in {'MESH','EMPTY'} and obj.name!='Fundo neutro')
asset=out/'pombalino-quarteirao.glb'
bpy.ops.export_scene.gltf(filepath=str(asset),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_normals=True,export_texcoords=False,export_apply=False,export_cameras=False,export_lights=False)
with asset.open('rb') as source,asset.with_suffix('.glb.gz').open('wb') as target,gzip.GzipFile(filename='',fileobj=target,mode='wb',mtime=0,compresslevel=9) as compressed:
    shutil.copyfileobj(source,compressed)
