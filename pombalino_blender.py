"""Gaveto e intercalar da Baixa, desenvolvidos a partir do gerador Blender original.
Blender -b --factory-startup --python pombalino_blender.py -- {gaveto|intercalar} output_dir
A planta construída mantém-se retangular. O saguão longitudinal, com 3.00 m
livres, pertence ao espaço exterior comum do quarteirão (não à área construída).
"""
import ast, gzip, json, math, subprocess, sys
from pathlib import Path
import bpy
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).parent))
from pombalino_paving import create_street
from encosto import marca

args = sys.argv[sys.argv.index('--')+1:]
variant, out = args[0], Path(args[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
original = Path(__file__).with_name('gaveto_blender.py')
parsed = ast.parse(original.read_text())
start = next(i for i, node in enumerate(parsed.body) if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call) and getattr(node.value.func,'id','')=='fachada')
dormer = next(node for node in parsed.body if isinstance(node,ast.FunctionDef) and node.name=='trapeira')
# The original material palette, openings, cornices, wrought iron and dormers.
ns={'__name__':'__pombalino__'}
saved=sys.argv[:];sys.argv=[saved[0],'--',str(out),'32','1000']
exec(compile(ast.Module(body=parsed.body[:start]+[dormer],type_ignores=[]),str(original),'exec'),ns)
sys.argv=saved
for name in ['Face','fachada','parede','vidraca','moldura','trapeira','box','mesh','mat','srgb','REBOCO','LIOZ','LIOZ2','CAIXA','BRANCO','VIDRO','TELHA','PORTA','FERRO','QUENTE','MONTRA','LUZES','Z','TOP']:
    globals()[name]=ns[name]
sc=bpy.context.scene
corner=variant=='gaveto'
LA,LS=(12.7,15.6) if corner else (12.0,14.0)
court_width=3.0
EMPENA=mat('empena meeira','e9d9ad',.9)
CHAMINE=mat('chaminé rebocada','d8c6a2',.92)
FUMO=mat('interior da chaminé','36332d',.96)
court_start=LS-2.2 if corner else 0.0
A=Face('Assunção',lambda u,d,z:(-u,-d,z))
S=Face('Rua',lambda u,d,z:(d,u,z))
R=Face('Saguão',lambda u,d,z:(-LA-d,u,z))
# Street-facing geometry of the reference is retained for the corner building.
front_bays=5 if corner else 4
fachada(S,LS,front_bays,not corner,wrap_corner=False)
if corner:
    fachada(A,LA,4,True)
    z=0; i=0
    while z<TOP-.3:
        top=min(z+.56,TOP-.28)
        if not (Z[4]-.4<z<Z[4]-.05):
            a,b=(1,.82) if i%2 else (.82,1)
            box(-a,.07,-.07,b,z+.007,top-.007,LIOZ,.014)
        z+=.56;i+=1
else:
    box(-LA+.4501,-.4501,0,.30,0,TOP,EMPENA)
# Rear elevation: plain render, stone sills and smaller timber windows.
# Identical dimensions are used by the browser's modular aperture schedule.
count=1 if corner else front_bays
margin=.65
pitch=(LS-2*margin)/count
centers=[LS-1.1] if corner else [margin+(i+.5)*pitch for i in range(count)]
service_indices={((count-1)//2)} if corner or count<4 else {count//4,3*count//4}
service_rows=[]
for m in range(5):
    service_rows.append([])
    z0,z1=Z[m:m+2]
    openings=[]
    for i,c in enumerate(centers):
        service_door=m>0 and i in service_indices
        door=service_door or not corner and m==0 and i==count//2
        w=.90 if not door else .95
        service_rows[-1].append(dict(center=LS/2-c,width=w,serviceDoor=service_door))
        low=z0+(.12 if door else .80)
        high=z0+(2.35 if door else 2.40)
        openings.append((c-w/2,c+w/2,z0 if door else low,high))
        vidraca(R,c,w,low,high,0,2,3,False,porta=door)
        # Tardoz is less ornamental than the public elevation.
        for sign in (-1,1):
            pos=c+sign*(w/2+.065)
            R.box(pos-.065,pos+.065,-.20,.045,z0 if door else low,high,LIOZ2,.006)
        R.box(c-w/2-.13,c+w/2+.13,-.20,.045,high,high+.13,LIOZ2,.006)
        if not door:R.box(c-w/2-.13,c+w/2+.13,-.05,.14,low-.10,low,LIOZ2,.012)
        else:R.box(c-w/2,c+w/2,-.20,-.13,z0,low,PORTA)
    if corner:
        rear_wall=Face('Parede do saguão',lambda u,d,z:(-LA-d,u+court_start,z))
        parede(rear_wall,LS-court_start,[(a-court_start,b-court_start,c,d) for a,b,c,d in openings],z0,z1,REBOCO)
        box(-LA,-LA+.45,.4501,court_start,z0,z1,EMPENA)
    else:parede(R,LS,openings,z0,z1,REBOCO)
# The same metric projection and part list used by the interactive model.
service_data=dict(family='pombalino',type=variant,L=LS,W=LA,Z=TOP,rows=service_rows,start=-LS/2,end=-LS/2+(2.2 if corner else LS),levels=Z)
service=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');const S=require(process.argv[1]);process.stdout.write(JSON.stringify(S.build(JSON.parse(fs.readFileSync(0,'utf8')))))",str(Path(__file__).with_name('service-balconies.js').resolve())],input=json.dumps(service_data),text=True))
service_materials={'service-stone':mat('service-stone','d9c9a5',.9),'service-tile':mat('service-tile','a98c69',.9),'service-iron':mat('service-iron','343b3c',.68,.45)}
for part in service['parts']:
    vertices=[(-LA/2-v,LS/2-u,z) for u,v,z in part['vertices']]
    mesh(part['kind'],vertices,part['faces'],service_materials[part['material']])
R.box(court_start,LS,-.1,.10,TOP-.18,TOP+.04,LIOZ2,.012)
R.box(court_start,LS,-.04,.04,0,.25,LIOZ)
# Fire/party walls, slab edges and interior backing stop at the new rear glazing.
box(-LA+.4501,-.4501,LS-.30,LS,0,TOP,EMPENA)
for z in Z:box(-LA+.30,-.50,.50,LS-.30,max(0,z-.06),z+.02,CAIXA)
box(-LA+1.00,-1.30,1.30,LS-1.20,0,TOP,CAIXA)
# A barrel-tile pitched roof, with the ridge following the main frontage.
D=LA/2;rise=D*math.tan(math.pi/6);zb=TOP+.09;top=zb+rise
# In the corner, the hip closes the cross street. The intercalar has two waters.
end=D if corner else 0
planes=[[(.12,-.12 if corner else 0,zb),(.12,LS,zb),(-D,LS,top),(-D,end,top)],
        [(-LA-.12,LS,zb),(-LA-.12,-.12 if corner else 0,zb),(-D,end,top),(-D,LS,top)]]
if corner:
    planes.append([(-LA-.12,-.12,zb),(.12,-.12,zb),(-D,end,top)])
for pts in planes:mesh('água de cobertura',pts,[tuple(range(len(pts)))],TELHA)
mesh('empena meeira',[(0,LS,TOP),(-LA,LS,TOP),(-D,LS,top)],[(0,1,2)],EMPENA)
if not corner:mesh('empena meeira',[(0,0,TOP),(-LA,0,TOP),(-D,0,top)],[(0,1,2)],EMPENA)
# Nomenclatura: onde o prédio encosta ao do lado.
ENCOSTO=mat('encosto','4a4236',.95)
marca(ENCOSTO,(0,LS,0),(0,1,0),LA,TOP,[(0,TOP),(D,top),(LA,TOP)])
if corner:marca(ENCOSTO,(-LA,court_start,0),(-1,0,0),court_start,TOP)
else:marca(ENCOSTO,(-LA,0,0),(0,-1,0),LA,TOP,[(0,TOP),(LA-D,top),(LA,TOP)])
# Canudos ceramic roof with relief, also on the water facing the courtyard.
for F in (S,R):
    for i in range(1,math.ceil(LS/.27)):
        u=i*.27
        depth=min(u,D) if corner else D
        F.bar([(u,.12,zb+.025),(u,-depth,zb+.025+rise*depth/D)],None,.033,TELHA)
if corner:
    for i in range(1,math.ceil(LA/.27)):
        u=i*.27;depth=min(u,LA-u,D)
        A.bar([(u,.12,zb+.025),(u,-depth,zb+.025+rise*depth/D)],None,.033,TELHA)
# The street dormers reuse the reference geometry, rear roof stays simpler.
if corner:
    trapeira(S,6.2,3.0,2.8,2.35)
    trapeira(A,6.3,3.0,2.8,2.35)
    # a pequena vai para a rua lateral: em Assunção a água do tardoz não a deixa assentar
    trapeira(S,10.6,1.6,1.8,1.4,.9)
else:
    # The smaller three-water dormers repeat every two façade bays, as in the CML typology.
    for i in range(0,front_bays,2):
        c=1.05+(LS-1.30)*(i+.5)/front_bays
        trapeira(S,c,1.6,1.8,1.55,.9,lift=.42,overhang=.22,agua=LA/2)
# Masonry flues from the kitchens, grouped near the ridge on the courtyard side.
chimney_count=max(1,math.ceil(front_bays/3))
for i in range(chimney_count):
    u=-LS/2+LS*(.22+.33*i/max(1,chimney_count-1)) if corner else -LS/2+LS*(i+.5)/chimney_count
    v=LA*.18;x=-LA/2-v;y=LS/2-u
    base=zb+math.tan(math.pi/6)*max(0,min(D-v-.31,LS/2-u-.35 if corner else D))-.12
    h=top+.40
    box(x-.275,x+.275,y-.325,y+.325,base,h,CHAMINE)
    box(x-.34,x+.34,y-.39,y+.39,h,h+.10,TELHA)
    box(x-.20,x+.20,y-.25,y+.25,h+.10,h+.115,FUMO)
# Portuguese limestone courtyard, without a curb or carriageway.
court_bounds=(-LA-court_width,court_start,-LA,LS)
court_paving=create_street(court_bounds,set(),sc.collection,court_rects=[court_bounds])
street=create_street((-LA,0,0,LS),{'east','south'} if corner else {'east'},sc.collection)
# Keep both architectural faces readable by rendering from street and courtyard.
for m,st in LUZES:
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Emission Strength'].default_value=0
    shader.inputs['Base Color'].default_value=srgb('2b343a')
# Isolated model used for the application; camera and lighting are excluded from export.
# Save editable source before joining objects for glTF.
world=bpy.data.worlds.new('Céu de Lisboa');sc.world=world;world.use_nodes=True
bg=next(n for n in world.node_tree.nodes if n.type=='BACKGROUND');bg.inputs['Color'].default_value=srgb('c9dded');bg.inputs['Strength'].default_value=.85
sun=bpy.data.lights.new('Sol','SUN');light=bpy.data.objects.new('Sol',sun);sc.collection.objects.link(light);sun.energy=3.0;sun.angle=.12;light.rotation_euler=Vector((-.5,.45,-1)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Câmara');camera=bpy.data.objects.new('Câmara',cam);sc.collection.objects.link(camera);sc.camera=camera;cam.type='ORTHO';cam.ortho_scale=39 if corner else 36
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True
# Headless CPU works consistently and does not interfere with the open Blender scene.
sc.cycles.device='CPU';sc.render.resolution_x=1100;sc.render.resolution_y=1000;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=93;sc.render.film_transparent=False
sc.view_settings.view_transform='AgX'
# Solid neutral floor for the studio render, kept outside the analysis model.
base=mat('studio base','eee8dc',.9)
plane=box(-50,50,-50,50,-.42,-.29,base)
center=Vector((-LA/2+.5,LS/2-1.4 if corner else LS/2,TOP*.48))
for suffix,pos in [('rua',(38,-32,37)),('saguao',(-40,36,37))]:
    camera.location=pos;camera.rotation_euler=(center-camera.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(out/f'pombalino-{variant}-{suffix}.jpg')
    bpy.ops.render.render(write_still=True)
bpy.data.objects.remove(plane,do_unlink=True)
# Editable .blend retains individual details and material nodes.
bpy.ops.wm.save_as_mainfile(filepath=str(out/f'pombalino-{variant}.blend'))
# Streets belong to the presentation maquette; the GLB remains the building.
for obj in street+court_paving:bpy.data.objects.remove(obj,do_unlink=True)
# Group by material, retaining the building geometry and courtyard, for the browser.
for obj in list(sc.objects):
    if obj.type not in {'MESH','CURVE'}:bpy.data.objects.remove(obj,do_unlink=True)
for material in bpy.data.materials:
    if not material.use_nodes:continue
    shader=next((node for node in material.node_tree.nodes if node.type=='BSDF_PRINCIPLED'),None)
    if shader is None:continue
    for name in ('Base Color','Normal'):
        for link in list(shader.inputs[name].links):material.node_tree.links.remove(link)
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=next(iter(sc.objects));bpy.ops.object.convert(target='MESH')
groups={}
for obj in list(sc.objects):groups.setdefault(tuple(s.material.name for s in obj.material_slots if s.material),[]).append(obj)
for materials,objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join();model=bpy.context.object
    model.name=variant+' · '+', '.join(materials);model.location-=Vector((-LA/2,LS/2,0))
bpy.ops.object.select_all(action='SELECT')
asset=out/f'pombalino-{variant}-saguao.glb'
bpy.ops.export_scene.gltf(filepath=str(asset),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_normals=True,export_texcoords=False,export_apply=True)
asset.with_suffix('.glb.gz').write_bytes(gzip.compress(asset.read_bytes(),compresslevel=7,mtime=0))
print('MODELO',variant,asset,asset.stat().st_size)
