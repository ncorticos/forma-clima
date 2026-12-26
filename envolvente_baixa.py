"""Envolvente ilustrativa da Baixa à volta do gaveto: quarteirões pombalinos genéricos, ruas e calçada.
Blender -b PASTA/pombalino-gaveto.blend -P envolvente_baixa.py -- saida.glb 1024 48 [pasta_de_vistas]
Não são os edifícios vizinhos reais: repetem o arquétipo, com as larguras de rua da maqueta (10,5 m)."""
import bpy, math, sys, random
from mathutils import Vector

args = sys.argv[sys.argv.index('--')+1:]
out, RES, SPP = args[0], int(args[1]), int(args[2])
views = args[3] if len(args) > 3 else None
random.seed(7)
sc = bpy.context.scene
Z = [0, 4.0, 7.7, 11.3, 14.7, 18.0]

def mn(o): return o.material_slots[0].material.name if o.material_slots and o.material_slots[0].material else ''
bpy.context.view_layer.update()
for o in list(sc.objects):
    if o.type not in {'MESH', 'CURVE'} or mn(o).startswith(('Calçada', 'Passeio', 'Lancil', 'Asfalto', 'studio')):
        bpy.data.objects.remove(o, do_unlink=True)

def srgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
MATS = {}
def mat(name, col, var=.08, scale=1.0, cell=None, rough=.9):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new('env '+name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes.new; L = nt.links.new
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = rough
    b.inputs['Base Color'].default_value = srgb(col)
    if var:
        geo = N('ShaderNodeNewGeometry')
        if cell:
            v = N('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; L(geo.outputs['Position'], v.inputs[0]); v.inputs[1].default_value = cell
            f = N('ShaderNodeVectorMath'); f.operation = 'FLOOR'; L(v.outputs[0], f.inputs[0])
            t = N('ShaderNodeTexWhiteNoise'); L(f.outputs[0], t.inputs['Vector']); fac = t.outputs['Value']
        else:
            t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 7
            L(geo.outputs['Position'], t.inputs['Vector']); fac = t.outputs['Fac']
        r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; c = srgb(col)
        e[0].position, e[1].position = (0, 1) if cell else (.34, .68)
        e[0].color = [x*(1-var) for x in c[:3]]+[1]; e[1].color = [min(1, x*(1+var)) for x in c[:3]]+[1]
        L(fac, r.inputs['Fac']); L(r.outputs['Color'], b.inputs['Base Color'])
    MATS[name] = m; return m

REBOCOS = [mat(f'reboco {i}', c, .09, .5) for i, c in enumerate(['e6d3a0', 'e9dfc4', 'dcc48e', 'e3bfa6', 'ddd8ca', 'd9cf9f'])]
LIOZ = mat('lioz', 'd0c6ac', .14, 2.5); TELHA = mat('telha', 'a9542f', .28, cell=(3.7, 2.5, 4))
MADEIRA = mat('madeira', '4a3a29', .2, 4); LOJAS = [mat(f'loja {i}', c, 0) for i, c in enumerate(['2b47a0', '46604a', '7a2f28', '3a332c'])]
BRANCO = mat('branco', 'e4e1d6', 0)

def simples(name, col, rough, metal):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return m
VIDROS = [simples(f'VIDRO env{i}', c, .06, .2) for i, c in enumerate(['1c262d', '26323a', '313c40', '6f6a5c'])]
FERRO = simples('FERRO env', '17191a', .45, .5)

# ---------- geometria acumulada por bloco e material ----------
BLOCOS = {}
bloco = None
def add(verts, faces, m):
    v, f = BLOCOS.setdefault(bloco, {}).setdefault(m, ([], []))
    n = len(v); v.extend(verts); f.extend([[n+i for i in q] for q in faces])
CAIXA = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]

class Face:
    """fachada: o = canto, u = direção ao longo da rua, n = normal para a rua"""
    def __init__(s, o, u, n): s.o, s.u, s.n = Vector(o), Vector(u), Vector(n)
    def P(s, u, d, z): q = s.o+s.u*u+s.n*d; return (q.x, q.y, z)
    def box(s, u0, u1, d0, d1, z0, z1, m):
        # o referencial (u, n, z) é esquerdo: faces ao contrário, senão cozem a preto
        add([s.P(u, d, z) for z in (z0, z1) for u, d in ((u0, d0), (u1, d0), (u1, d1), (u0, d1))], [q[::-1] for q in CAIXA], m)
    def quad(s, pts, m): add([s.P(*p) for p in pts], [(0, 1, 2, 3)[:len(pts)]], m)

def fachada(F, L, reboco, perto=True):
    n = max(2, round((L-.8)/2.8)); cs = [.4+(L-.8)*(i+.5)/n for i in range(n)]
    loja = random.choice(LOJAS)
    for k in range(1, 5):
        w, a, b = 1.15, Z[k]+.06, Z[k]+2.61
        if k == 3: a, b = Z[k]+.85, Z[k]+2.7
        if k == 4: w, a, b = 1.05, Z[k]+.12, Z[k]+2.42
        us = sorted({0, L, *[c-w/2 for c in cs], *[c+w/2 for c in cs]})
        for u0, u1 in zip(us, us[1:]):
            aberto = any(c-w/2 < (u0+u1)/2 < c+w/2 for c in cs)
            if not aberto: F.quad([(u0, 0, Z[k]), (u1, 0, Z[k]), (u1, 0, Z[k+1]), (u0, 0, Z[k+1])], reboco)
            else:
                F.quad([(u0, 0, Z[k]), (u1, 0, Z[k]), (u1, 0, a), (u0, 0, a)], reboco)
                F.quad([(u0, 0, b), (u1, 0, b), (u1, 0, Z[k+1]), (u0, 0, Z[k+1])], reboco)
        for c in cs:
            F.quad([(c-w/2, -.2, a), (c+w/2, -.2, a), (c+w/2, -.2, b), (c-w/2, -.2, b)], random.choices(VIDROS, [4, 4, 2, 1])[0])
            for s in (-1, 1): F.box(c+s*(w/2+.07)-.08, c+s*(w/2+.07)+.08, -.22, .04, a, b, LIOZ)
            F.box(c-w/2-.15, c+w/2+.15, -.22, .05, b, b+.18, LIOZ)
            F.box(c-.03, c+.03, -.2, -.15, a, b, BRANCO)
            for j in (1, 2, 3): F.box(c-w/2, c+w/2, -.2, -.16, a+(b-a)*j/4-.018, a+(b-a)*j/4+.018, BRANCO)
            if k in (1, 2):
                bw = w/2+.36
                F.box(c-bw, c+bw, -.1, .45, a-.14, a, LIOZ)
                if perto:
                    F.box(c-bw+.03, c+bw-.03, .39, .43, a+.98, a+1.02, FERRO)
                    u = c-bw+.05
                    while u < c+bw:
                        F.box(u-.008, u+.008, .4, .42, a, a+1, FERRO); u += .12
            if k == 3: F.box(c-w/2-.2, c+w/2+.2, -.05, .14, a-.14, a, LIOZ)
    # sacada corrida e cornija
    F.box(0, L, -.1, .55, Z[4]-.12, Z[4]+.08, LIOZ)
    if perto:
        F.box(0, L, .47, .51, Z[4]+1.06, Z[4]+1.1, FERRO)
        u = .1
        while u < L:
            F.box(u-.008, u+.008, .48, .5, Z[4]+.08, Z[4]+1.08, FERRO); u += .14
    F.box(0, L, -.3, .14, Z[5]-.28, Z[5]-.08, LIOZ); F.box(0, L, -.3, .28, Z[5]-.08, Z[5]+.1, BRANCO)
    # rés-do-chão: cantaria, portas e montras
    g = [(c, 1.7 if i % 3 else 1.3, i % 3 == 0) for i, c in enumerate(cs)]
    us = sorted({0, L, *[c-w/2 for c, w, _ in g], *[c+w/2 for c, w, _ in g]})
    for u0, u1 in zip(us, us[1:]):
        aberto = any(c-w/2 < (u0+u1)/2 < c+w/2 for c, w, _ in g)
        z = 2.95 if aberto else 0
        while z < 3.77:
            z1 = min(3.78, (int(z/.52+1e-6)+1)*.52)
            F.box(u0+.004, u1-.004, -.2, .035, z+.006, z1-.004, LIOZ); z = z1
    F.box(0, L, -.2, .16, 3.78, 3.98, LIOZ)
    for c, w, porta in g:
        F.quad([(c-w/2, -.25, 0), (c+w/2, -.25, 0), (c+w/2, -.25, 2.95), (c-w/2, -.25, 2.95)], MADEIRA if porta else random.choice(VIDROS[1:]))
        for s in (-1, 1): F.box(c+s*w/2-.09, c+s*w/2+.09, -.25, .06, 0, 2.95, LIOZ)
        if not porta:
            F.box(c-w/2-.1, c+w/2+.1, -.05, .14, 2.55, 2.95, loja); F.box(c-.035, c+.035, -.25, -.19, 0, 2.55, loja)
        else: F.box(c-.02, c+.02, -.25, -.22, 0, 2.95, LOJAS[3])

def predio(x0, x1, y0, y1, faces, perto=True):
    """paralelepípedo com fachadas nas faces indicadas ('N','S','E','W'), empenas nas outras e telhado"""
    reboco = random.choice(REBOCOS)
    DEF = {'S': ((x0, y0, 0), (1, 0, 0), (0, -1, 0), x1-x0), 'N': ((x1, y1, 0), (-1, 0, 0), (0, 1, 0), x1-x0),
           'E': ((x1, y0, 0), (0, 1, 0), (1, 0, 0), y1-y0), 'W': ((x0, y1, 0), (0, -1, 0), (-1, 0, 0), y1-y0)}
    for lado, (o, u, n, L) in DEF.items():
        F = Face(o, u, n)
        if lado in faces: fachada(F, L, reboco, perto)
        else: F.quad([(0, 0, 0), (L, 0, 0), (L, 0, 18.0), (0, 0, 18.0)], reboco)
    # telhado de quatro águas, a 30°
    zb = 18.1; lx, ly = x1-x0, y1-y0; h = min(lx, ly)/2; topo = zb+h*math.tan(math.radians(30))
    c = [(x0-.2, y0-.2, zb), (x1+.2, y0-.2, zb), (x1+.2, y1+.2, zb), (x0-.2, y1+.2, zb)]
    if lx >= ly:
        r = [(x0+h, y0+h, topo), (x1-h, y0+h, topo)]; aguas = [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)]
    else:
        r = [(x0+h, y0+h, topo), (x0+h, y1-h, topo)]; aguas = [(0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5)]
    add(c+r, aguas, TELHA)
    for lado in faces:       # trapeiras pequenas sobre as fachadas
        o, u, n, L = DEF[lado]; F = Face(o, u, n)
        k = 2.2
        while k < L-2.2:
            F.box(k-.65, k+.65, -2.3, -.9, 18.2, 19.55, reboco)
            F.quad([(k-.4, -.89, 18.6), (k+.4, -.89, 18.6), (k+.4, -.89, 19.45), (k-.4, -.89, 19.45)], VIDROS[1])
            F.quad([(k-.85, -.75, 19.55), (k, -.75, 20.05), (k, -2.6, 20.05), (k-.85, -2.6, 19.55)], TELHA)
            F.quad([(k, -.75, 20.05), (k+.85, -.75, 19.55), (k+.85, -2.6, 19.55), (k, -2.6, 20.05)], TELHA)
            F.quad([(k-.65, -.9, 19.55), (k+.65, -.9, 19.55), (k, -.9, 20.0)], reboco)
            k += 4.4

# gaveto: x ∈ [-12,7 ; 0], y ∈ [0 ; 15,6]; rua lateral em +x, Rua da Assunção em -y; faixas de 10,52 m
S = 10.52
bloco = 'defronte sul'; predio(-12.7, 0, -S-12.7, -S, 'NE'); predio(-28.2, -12.7, -S-12.7, -S, 'N')
bloco = 'defronte nascente'; predio(S, S+12.7, 0, 15.6, 'WS'); predio(S, S+12.7, 15.6, 31.2, 'W')
bloco = 'diagonal'; predio(S, S+12.7, -S-12.7, -S, 'NW')
bloco = 'contiguo poente'; predio(-28.2, -12.7, 0, 13.4, 'S')
bloco = 'contiguo norte'; predio(-12.7, 0, 15.6, 31.2, 'E')
bloco = 'longe'
for x0, x1, y0, y1, f in ((-55, -38.7, -S-12.7, -S, 'NE'), (-55, -38.7, 0, 12.7, 'SE'), (-12.7, 0, 41.7, 58, 'ES'), (S, S+12.7, 41.7, 58, 'WS'),
                          (-12.7, 0, -50, -S-23.2, 'EN'), (S, S+12.7, -50, -S-23.2, 'WN'), (S+23.2, S+40, -S-12.7, -S, 'NW'), (S+23.2, S+40, 0, 15.6, 'WS')):
    predio(x0, x1, y0, y1, f, perto=False)

# ---------- chão ----------
bloco = 'chao'
CALC = mat('calcada', 'bdb6a4', .22, cell=(1/.11, 1/.11, 1)); BAS = mat('basalto', '4d4d4b', .25, cell=(1/.11, 1/.11, 1))
ASF = mat('asfalto', '55585a', .12, 6); GRANITO = mat('lancil', 'a8a59c', .1, 3)
def placa(x0, x1, y0, y1, z, m): add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m)
placa(-60, 50, -60, 60, -.012, CALC)
# faixas de rodagem (3,2 m para cada lado do eixo), lancis e uma cercadura de basalto junto às casas
eixo = S/2
placa(-60, 50, -eixo-3.2, -eixo+3.2, -.004, ASF); placa(eixo-3.2, eixo+3.2, -60, 60, -.002, ASF)
for y in (-eixo-3.36, -eixo+3.2):
    placa(-60, eixo-3.36, y, y+.16, 0, GRANITO); placa(eixo+3.36, 50, y, y+.16, 0, GRANITO)
for x in (eixo-3.36, eixo+3.2):
    placa(x, x+.16, -60, -eixo-3.36, .001, GRANITO); placa(x, x+.16, -eixo+3.36, 60, .001, GRANITO)
for y in (-S+.25, -.55): placa(-60, 0, y, y+.3, -.006, BAS)
for x in (.25, S-.55): placa(x, x+.3, -60, 60, -.006, BAS)

# ---------- objetos ----------
objetos = {}
for nome, mats in BLOCOS.items():
    cozer, soltos = [], []
    for m, (v, f) in mats.items():
        me = bpy.data.meshes.new(m.name); me.from_pydata(v, [], f); me.materials.append(m); me.update()
        o = bpy.data.objects.new(f'{nome} {m.name}', me); sc.collection.objects.link(o)
        (cozer if m.name.startswith('env ') else soltos).append(o)
    objetos[nome] = [cozer, soltos]
def junta(objs, nome):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = nome; return o

sun = bpy.data.lights.new('sol', 'SUN'); so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
sun.energy = 4.0; sun.color = (1, .88, .72); sun.angle = math.radians(1)
so.rotation_euler = (-Vector((.74, -.46, .52))).to_track_quat('-Z', 'Y').to_euler()
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = srgb('b4cdec'); bg.inputs['Strength'].default_value = 1.1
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
sc.view_settings.exposure = .35
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88

if views:
    cam = bpy.data.cameras.new('v'); cam.lens = 24
    co = bpy.data.objects.new('v', cam); sc.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 900, 640; sc.cycles.use_denoising = True
    for nome, p, t in (('rua', (5.2, -30, 1.7), (3, 0, 7)), ('ar', (45, -60, 55), (-5, 5, 5)), ('janela', (-1, 9, 9.3), (15, 6, 8))):
        co.location = p; co.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = f'{views}/env-{nome}.jpg'; bpy.ops.render.render(write_still=True)
    raise SystemExit

exportar = []
prontos = []
for nome, (cozer, soltos) in objetos.items():
    o = junta(cozer, f'env {nome}')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    if nome != 'chao': bpy.ops.mesh.remove_doubles(threshold=.0005)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.001, area_weight=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    lado = RES*2 if nome in ('chao',) else RES
    img = bpy.data.images.new(nome, lado, lado, float_buffer=True)
    for slot in o.material_slots:
        slot.material = slot.material.copy()
        nt = slot.material.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
    prontos.append((o, img, nome))
    for m in sorted({s.material.name[:5] for x in soltos for s in x.material_slots}):
        grupo = [x for x in soltos if x.name in sc.objects and mn(x).startswith(m)]
        if m == 'FERRO': exportar.append(junta(grupo, f'env {nome} ferro'))
    vid = [x for x in soltos if x.name in sc.objects and mn(x).startswith('VIDRO')]
    if vid: exportar.append(junta(vid, f'env {nome} vidro'))
for o, img, nome in prontos:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    # o chão coze-se sem os quarteirões, que o visor pode esconder (senão ficavam manchas pretas no lugar deles)
    for x in exportar + [p[0] for p in prontos]:
        x.hide_render = nome == 'chao' and x != o
    bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, margin=4)
    print('COZIDO', nome, flush=True)
for o, img, nome in prontos:
    path = f'{bpy.app.tempdir}{nome}.jpg'; img.save_render(path, scene=sc)
    tex = bpy.data.images.load(path); tex.pack()
    m = bpy.data.materials.new('COZIDO env '+nome); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = tex; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = 0
    exportar.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in exportar: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                          export_normals=False, export_image_format='JPEG', export_image_quality=82)
print('GLB', out)
