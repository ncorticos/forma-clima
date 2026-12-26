"""Coze materiais e luz (Cycles) no gaveto pombalino e exporta o GLB do visor realista.html.
1. Blender -b --factory-startup -P pombalino_blender.py -- gaveto PASTA
2. Blender -b PASTA/pombalino-gaveto.blend -P cozer_gaveto.py -- saida.glb 2048 64
3. gzip -9 -n saida.glb  (publica-se só o .gz, em modelos/pombalino-gaveto-realista.glb.gz)"""
import bpy, math, sys, random
from mathutils import Vector
import sys; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
import trapeiras_gaveto as trap

out, RES, SPP = sys.argv[sys.argv.index('--')+1:][:3]
RES, SPP = int(RES), int(SPP)
random.seed(5)
sc = bpy.context.scene

def srgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]

# ---------- materiais ----------
def proc(name, a, b, scale, rough, detail=8, stretch=(1, 1, 1), bump=.2, grime=None, cell=None):
    m = bpy.data.materials.get(name)
    if not m: return
    nt = m.node_tree; nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    end = N('ShaderNodeOutputMaterial'); bs = N('ShaderNodeBsdfPrincipled'); L(bs.outputs[0], end.inputs['Surface'])
    bs.inputs['Roughness'].default_value = rough
    geo = N('ShaderNodeNewGeometry')
    def vec(s):
        v = N('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; L(geo.outputs['Position'], v.inputs[0]); v.inputs[1].default_value = s; return v.outputs[0]
    def noise(s, sv=(1, 1, 1), d=detail):
        n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d; L(vec(sv), n.inputs['Vector']); return n.outputs['Fac']
    def ramp(fac, p0, c0, p1, c1):
        r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
        e[0].position, e[0].color, e[1].position, e[1].color = p0, c0, p1, c1; L(fac, r.inputs['Fac']); return r.outputs['Color']
    def mix(fac, x, y, mode='MIX'):
        n = N('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
        if isinstance(fac, float): n.inputs[0].default_value = fac
        else: L(fac, n.inputs[0])
        for sock, v in ((n.inputs[6], x), (n.inputs[7], y)):
            if isinstance(v, list): sock.default_value = v
            else: L(v, sock)
        return n.outputs[2]
    col = ramp(noise(scale, stretch), .35, srgb(a), .68, srgb(b))
    if cell:                       # variação peça a peça (telhas, silhares)
        sn = N('ShaderNodeVectorMath'); sn.operation = 'FLOOR'; L(vec(cell[0]), sn.inputs[0])
        wn = N('ShaderNodeTexWhiteNoise'); L(sn.outputs[0], wn.inputs['Vector'])
        col = mix(1.0, col, ramp(wn.outputs['Value'], 0, cell[1], 1, cell[2]), 'MULTIPLY')
    if grime:                      # manchas largas e escorrências verticais
        col = mix(ramp(noise(.45), .48, (0, 0, 0, 1), .72, (grime[1],)*3+(1,)), col, srgb(grime[0]))
        col = mix(ramp(noise(1.0, (3.2, 3.2, .18), 6), .55, (0, 0, 0, 1), .75, (grime[1]*.8,)*3+(1,)), col, srgb(grime[0]))
        z = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], z.inputs[0])
        mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .1; mr.inputs['From Max'].default_value = 1.6
        mr.inputs['To Min'].default_value = .35; mr.inputs['To Max'].default_value = 0; L(z.outputs['Z'], mr.inputs['Value'])
        col = mix(mr.outputs[0], col, srgb(grime[0]))
    L(col, bs.inputs['Base Color'])
    bv = N('ShaderNodeBevel'); bv.inputs['Radius'].default_value = .012; bv.samples = 6
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02
    L(noise(scale*14), bu.inputs['Height']); L(bv.outputs[0], bu.inputs['Normal']); L(bu.outputs[0], bs.inputs['Normal'])

proc('reboco', 'e4cf98', 'eddfb4', .9, .92, grime=('a89a78', .45), bump=.25)
proc('empena meeira', 'dccb9c', 'e9dcb4', .6, .93, grime=('a89c80', .25), bump=.35)
proc('chaminé rebocada', 'cbb894', 'ded0ae', 1.5, .93, grime=('7d725c', .5))
proc('lioz', 'bfb39a', 'ded6c2', 2.6, .72, bump=.45, grime=('8d8470', .35), cell=((1.1, 1.1, 1.78), (.86, .85, .83, 1), (1.06, 1.05, 1.02, 1)))
proc('lioz claro', 'd2c9b2', 'e7e0ce', 4, .66, bump=.3, grime=('9a917c', .25))
proc('telha', '9c4a27', 'b9673b', 3, .86, bump=.5, grime=('6d5846', .5), cell=((3.7, 2.5, 4), (.62, .6, .6, 1), (1.22, 1.16, 1.08, 1)))
proc('madeira', '3a2a1c', '5a4630', 9, .55, stretch=(5, 5, .4))
proc('caixilho branco', 'dedbd0', 'ecEae0', 3, .45, bump=.05)
proc('aro escuro', '2a302b', '343a35', 3, .5, bump=.05)
proc('azul montra', '243f8c', '2f4ea6', 3, .45, grime=('49536b', .3), bump=.05)

# ---------- objetos ----------
# miolo escuro e lajes (só tapavam o vazio): fora, para os interiores poderem ser vistos
bpy.context.view_layer.update()
for o in list(sc.objects):
    if o.type == 'MESH' and o.material_slots and o.material_slots[0].material.name == 'aro escuro' and min(o.dimensions.x, o.dimensions.y) > 5:
        bpy.data.objects.remove(o, do_unlink=True)
trap.abre(sc)
bpy.ops.object.select_all(action='DESELECT')
for o in list(sc.objects):
    if o.type not in {'MESH', 'CURVE'} and o.type != 'LIGHT': bpy.data.objects.remove(o, do_unlink=True)
geo = [o for o in sc.objects if o.type in {'MESH', 'CURVE'}]
for o in geo:
    o.select_set(True)
    if o.type == 'CURVE': o.data.bevel_resolution = 0; o.data.resolution_u = 2
bpy.context.view_layer.objects.active = geo[0]
bpy.ops.object.convert(target='MESH')
matname = lambda o: o.material_slots[0].material.name if o.material_slots and o.material_slots[0].material else ''
def zmax(o): return max((o.matrix_world @ Vector(c)).z for c in o.bound_box)
def group(o):
    n = matname(o)
    if n.startswith(('Calçada', 'Passeio', 'Lancil', 'Asfalto')) or (zmax(o) < .06 and n != 'studio base'): return 'chao'
    if n.startswith(('vidro', 'interior', 'montra')): return 'vidro'
    if n.startswith(('ferro', 'service-iron')): return 'ferro'
    if n.startswith('telha'): return 'telhado'
    if n.startswith(('lioz', 'service-stone')): return 'pedra'
    return 'paredes'
groups = {}
for o in [o for o in sc.objects if o.type == 'MESH']:
    groups.setdefault(group(o), []).append(o)
print('GRUPOS', {k: len(v) for k, v in groups.items()})

def simple(name, col, rough, metal=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return m
glass = [simple(f'VIDRO{i}', c, .06, .2) for i, c in enumerate(['1c262d', '26323a', '313c40', '6f6a5c'])]
for o in groups['vidro']:
    o.data.materials.clear(); o.data.materials.append(random.choices(glass, [4, 4, 2, 1])[0])
iron = simple('FERRO', '17191a', .45, .5)
for o in groups['ferro']:
    o.data.materials.clear(); o.data.materials.append(iron)

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o
joined = {}
for k, v in groups.items():
    for o in v:
        if o.modifiers:
            bpy.context.view_layer.objects.active = o
            for md in list(o.modifiers):
                try: bpy.ops.object.modifier_apply(modifier=md.name)
                except RuntimeError: o.modifiers.remove(md)
    joined[k] = join(v, k)

# águas do telhado viradas para cima (senão cozem a preto)
import bmesh
bm = bmesh.new(); bm.from_mesh(joined['telhado'].data); bm.normal_update()
seen, n = set(), 0
for f in bm.faces:
    if f in seen: continue
    ilha, pilha = [f], [f]; seen.add(f)
    while pilha:
        for e in pilha.pop().edges:
            for g in e.link_faces:
                if g not in seen: seen.add(g); ilha.append(g); pilha.append(g)
    if len(ilha) <= 2:
        for g in ilha:
            if (joined['telhado'].matrix_world.to_3x3() @ g.normal).z < 0: g.normal_flip(); n += 1
bm.to_mesh(joined['telhado'].data); bm.free(); print('VIRADAS', n)

# ---------- luz ----------
for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o, do_unlink=True)
sun = bpy.data.lights.new('sol', 'SUN'); so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
sun.energy = 4.0; sun.color = (1, .88, .72); sun.angle = math.radians(1)
so.rotation_euler = (-Vector((.74, -.46, .52))).to_track_quat('-Z', 'Y').to_euler()
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = srgb('b4cdec'); bg.inputs['Strength'].default_value = .95

sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
try:
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e:
    print('CPU', e)
sc.cycles.samples = SPP
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: pass
sc.view_settings.exposure = 0
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92

# ---------- cozedura ----------
def target(o, img):
    """um nó de imagem ativo em cada material do objeto"""
    for slot in o.material_slots:
        nt = slot.material.node_tree
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = img
        nt.nodes.active = n

def publish(o, img, name):
    path = f'{bpy.app.tempdir}{name}.jpg'
    img.save_render(path, scene=sc)
    done = bpy.data.images.load(path); done.pack()
    m = bpy.data.materials.new('COZIDO ' + name); m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = done
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = 0

PASS = {'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}
results = []
# chão: a calçada em relevo é cozida num plano liso
ground = joined['chao']
pts = [Vector(c) for c in ground.bound_box]
x0, x1 = min(p.x for p in pts), max(p.x for p in pts)
y0, y1 = min(p.y for p in pts), max(p.y for p in pts)
z1 = max(p.z for p in pts)
# fundo de pavimento onde não há calçada (senão fica preto)
fundo = bpy.data.meshes.new('fundo')
fundo.from_pydata([(x0, y0, z1-.2), (x1, y0, z1-.2), (x1, y1, z1-.2), (x0, y1, z1-.2)], [], [(0, 1, 2, 3)])
fo = bpy.data.objects.new('fundo', fundo); sc.collection.objects.link(fo); fundo.materials.append(simple('fundo', '8d8a82', .95))
bpy.ops.object.select_all(action='DESELECT'); fo.select_set(True); ground.select_set(True); bpy.context.view_layer.objects.active = ground
bpy.ops.object.join()
me = bpy.data.meshes.new('plano')
me.from_pydata([(x0, y0, z1+.005), (x1, y0, z1+.005), (x1, y1, z1+.005), (x0, y1, z1+.005)], [], [(0, 1, 2, 3)])
uv = me.uv_layers.new()
for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
plane = bpy.data.objects.new('chao plano', me); sc.collection.objects.link(plane)
pm = simple('plano', '999999', 1); me.materials.append(pm)
img = bpy.data.images.new('chao', RES, RES, float_buffer=True); target(plane, img)
bpy.ops.object.select_all(action='DESELECT'); ground.select_set(True); plane.select_set(True)
bpy.context.view_layer.objects.active = plane
for v in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(plane, v, False)
bpy.ops.object.bake(type='COMBINED', pass_filter=PASS, use_selected_to_active=True, cage_extrusion=.25, max_ray_distance=.6, margin=4)
results.append((plane, img, 'chao'))
plane.hide_render = True
for name in ('paredes', 'pedra', 'telhado'):
    o = joined[name]
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='cozer')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0008, area_weight=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new(name, RES, RES, float_buffer=True); target(o, img)
    bpy.ops.object.bake(type='COMBINED', pass_filter=PASS, margin=4)
    results.append((o, img, name)); print('COZIDO', name, flush=True)
for o, img, name in results:
    publish(o, img, name)
bpy.data.objects.remove(ground, do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for o in sc.objects:
    if o.type == 'MESH': o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                          export_normals=False, export_image_format='JPEG', export_image_quality=88)
print('GLB', out)
