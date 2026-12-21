"""Renders dos tipos: node exportar_tipos_layouts.cjs . lay ; node exportar_tipos.mjs lay geo ;
blender -b -P exportar_tipos_blender.py -- geo modelos/tipos (os layouts ficam na pasta lay ao lado de geo)."""
import bpy,json,sys,os,math
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:][:2];os.makedirs(out,exist_ok=True)
only=sys.argv[sys.argv.index('--')+3:]
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    w=bpy.data.worlds.new('c');s.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs['Color'].default_value=(.8,.82,.85,1);bg.inputs['Strength'].default_value=.55
    l=bpy.data.lights.new('s','SUN');o=bpy.data.objects.new('s',l);s.collection.objects.link(o);l.energy=2.3;l.angle=.15
    cam=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cam);s.collection.objects.link(c);s.camera=c;cam.type='ORTHO'
    s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True
    try:
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.get_devices()
        for d in p.devices:d.use=True
        s.cycles.device='GPU'
    except Exception as e:print('CPU',e)
    s.render.resolution_x=900;s.render.resolution_y=760;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=88;s.view_settings.view_transform='Standard'
    return s,c,o
files=sorted(f for f in os.listdir(src) if f.endswith('.json') and (not only or f[:-5] in only))
for f in files:
    s,c,sun=setup();mats={};pts=[]
    for i,m in enumerate(json.load(open(os.path.join(src,f)))):
        k=(tuple(m['c']),m['m'],m['r'])
        if k not in mats:
            mt=bpy.data.materials.new('m%d'%len(mats));mt.use_nodes=True;sh=next(n for n in mt.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            sh.inputs['Base Color'].default_value=(*m['c'],1);sh.inputs['Metallic'].default_value=m['m'];sh.inputs['Roughness'].default_value=m['r'];mats[k]=mt
        me=bpy.data.meshes.new('p');me.from_pydata(m['v'],[],m['f']);me.materials.append(mats[k]);ob=bpy.data.objects.new('p',me);s.collection.objects.link(ob);pts+=[Vector(v) for v in m['v']]
    lo=Vector([min(p[i] for p in pts) for i in range(3)]);hi=Vector([max(p[i] for p in pts) for i in range(3)]);mid=(lo+hi)/2
    bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,min(lo.z,0)-.06));g=bpy.context.object;gm=bpy.data.materials.new('chao');gm.use_nodes=True;next(n for n in gm.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.55,.52,.45,1);g.data.materials.append(gm)
    # fachada principal: normal da porta, lida do layout
    lay=json.load(open(os.path.join(src,'..','lay',f)))
    doors=[e for e in lay['edges'] if any(w.get('door') for w in e['windows'])]
    e=next((e for e in doors if abs(e['du'])>=abs(e['dv'])),doors[0] if doors else lay['edges'][0])
    nu,nv=e['normal'];fx,fy=nu,-nv  # (u,v) -> Blender
    fx,fy=nu,(-nv)
    front=Vector((fx,fy,0)).normalized();side=Vector((-front.y,front.x,0))
    d=(front*1.0+side*.72).normalized();el=math.radians(31)
    view=Vector((d.x*math.cos(el),d.y*math.cos(el),math.sin(el)))
    c.location=mid+view*200;c.rotation_euler=(-view).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update()
    inv=c.matrix_world.inverted();q=[inv@p for p in pts]
    x0,x1=min(p.x for p in q),max(p.x for p in q);y0,y1=min(p.y for p in q),max(p.y for p in q)
    c.location+=c.matrix_world.to_3x3()@Vector(((x0+x1)/2,(y0+y1)/2,0))
    c.data.ortho_scale=max(x1-x0,(y1-y0)*900/760)*1.14
    sdir=(front*.55+side*.95+Vector((0,0,1.25))).normalized();sun.rotation_euler=(-sdir).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=os.path.join(os.path.abspath(out),f[:-5]+'.jpg');bpy.ops.render.render(write_still=True);print('FEITO',f[:-5],flush=True)
