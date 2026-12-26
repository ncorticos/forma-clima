"""Prédio pombalino de gaveto, Rua da Assunção / Rua dos Sapateiros (reab. MLeP, 2012).
Planta 12,70 x 15,60 m (ficha do projeto); alturas e vãos estimados pela fotografia da obra.
Uso: Blender -b --factory-startup --python gaveto_blender.py -- saida [amostras] [largura]"""
import bpy, bmesh, math, sys, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]
SAMPLES = int(argv[1]) if len(argv) > 1 else 96
WIDTH = int(argv[2]) if len(argv) > 2 else 1200
random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

LA, LS = 12.7, 15.6                       # Assunção, Sapateiros
Z = [0, 4.0, 7.7, 11.3, 14.7, 18.0]       # pavimentos R/C..4.º e cornija
TOP = Z[-1]

def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, col, rough=.8, metal=0, var=0, scale=3, bump=0, emit=None, strength=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(col)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if var or bump:
        geo = nt.nodes.new('ShaderNodeNewGeometry')
        no = nt.nodes.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value = scale
        no.inputs['Detail'].default_value = 9
        nt.links.new(geo.outputs['Position'], no.inputs['Vector'])
        if var:
            ramp = nt.nodes.new('ShaderNodeValToRGB')
            c = srgb(col)
            ramp.color_ramp.elements[0].position = .32
            ramp.color_ramp.elements[0].color = [x * (1 - var) for x in c[:3]] + [1]
            ramp.color_ramp.elements[1].position = .7
            ramp.color_ramp.elements[1].color = [min(1, x * (1 + var * .6)) for x in c[:3]] + [1]
            nt.links.new(no.outputs['Fac'], ramp.inputs['Fac'])
            nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bu = nt.nodes.new('ShaderNodeBump')
            bu.inputs['Strength'].default_value = bump
            bu.inputs['Distance'].default_value = .03
            nt.links.new(no.outputs['Fac'], bu.inputs['Height'])
            nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value = srgb(emit)
        b.inputs['Emission Strength'].default_value = strength
    return m

REBOCO = mat('reboco', 'e9d9ad', .9, var=.07, scale=.7, bump=.15)
LIOZ = mat('lioz', 'cfc4aa', .7, var=.22, scale=2.2, bump=.35)
LIOZ2 = mat('lioz claro', 'ddd4bd', .65, var=.14, scale=3, bump=.2)
FERRO = mat('ferro', '1b1d1e', .45, .6)
CAIXA = mat('aro escuro', '2e332f', .5)
BRANCO = mat('caixilho branco', 'e9e6da', .45)
VIDRO = mat('vidro', '27323a', .06, .35)
TELHA = mat('telha', 'a8552f', .85, var=.25, scale=5, bump=.4)
AZUL = mat('azul montra', '2b47a0', .4)
PORTA = mat('madeira', '4a3a29', .55, var=.2, scale=9)
CALCADA = mat('calcada', 'aaa393', .85, var=.35, scale=9, bump=.6)
VIZ = mat('vizinho', 'b9a98a', .9, var=.08, scale=1)
LUZES = []

def luz(nome, col, st):
    m = mat(nome, '55422a', .2, emit=col, strength=st); LUZES.append((m, st)); return m
QUENTE = luz('interior quente', 'ffc375', 2.2)
MONTRA = luz('montra', 'ffe7bd', 3.0)

def mesh(name, verts, faces, m):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

def cuboid(pts, m, name='b', bevel=0):
    o = mesh(name, pts, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2
    return o

def box(x0, x1, y0, y1, z0, z1, m, bevel=0):
    return cuboid([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                   (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], m, bevel=bevel)

class Face:
    """u: distância à esquina ao longo da fachada; d: saliência para a rua."""
    def __init__(self, name, fn): self.name, self.P = name, fn
    def box(self, u0, u1, d0, d1, z0, z1, m, bevel=0):
        P = self.P
        return cuboid([P(u0, d0, z0), P(u1, d0, z0), P(u1, d1, z0), P(u0, d1, z0),
                       P(u0, d0, z1), P(u1, d0, z1), P(u1, d1, z1), P(u0, d1, z1)], m, bevel=bevel)
    def prism(self, pts, d0, d1, m):
        n = len(pts)
        v = [self.P(u, d0, z) for u, z in pts] + [self.P(u, d1, z) for u, z in pts]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        return mesh('p', v, f, m)
    def bar(self, a, b, r, m=None):
        cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 1
        s = cu.splines.new('POLY'); s.points.add(len(a) - 1 if isinstance(a, list) else 1)
        pts = a if isinstance(a, list) else [a, b]
        for i, (u, d, z) in enumerate(pts):
            s.points[i].co = (*self.P(u, d, z), 1)
        cu.materials.append(m or FERRO)
        o = bpy.data.objects.new('bar', cu); sc.collection.objects.link(o); return o

A = Face('Assunção', lambda u, d, z: (-u, -d, z))
S = Face('Sapateiros', lambda u, d, z: (d, u, z))

def arco(uc, w, z, rise, n=16):
    return [(uc - w / 2 + w * i / n, z + rise * math.sin(math.pi * i / n) ** .8) for i in range(n + 1)]

def parede(F, L, vaos, z0, z1, m, d=0.0, t=.45):
    """parede de um piso, aberta nos vãos (u0,u1,za,zb)"""
    us = sorted({0.0, L, *[v[0] for v in vaos], *[v[1] for v in vaos]})
    zs = sorted({z0, z1, *[v[2] for v in vaos], *[v[3] for v in vaos]})
    for i in range(len(us) - 1):
        for j in range(len(zs) - 1):
            um, zm = (us[i] + us[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            if not any(v[0] < um < v[1] and v[2] < zm < v[3] for v in vaos):
                F.box(us[i], us[i + 1], d - t, d, zs[j], zs[j + 1], m)

def vidraca(F, uc, w, z0, z1, rise, cols, rows, lit, porta=False):
    d = -.2
    glass = QUENTE if lit else VIDRO
    if rise:
        F.prism([(uc - w / 2, z0), (uc + w / 2, z0)] + arco(uc, w, z1, rise)[::-1], d - .04, d, glass)
    else:
        F.box(uc - w / 2, uc + w / 2, d - .04, d, z0, z1, glass)
    for s in (-1, 1):
        F.box(uc + s * w / 2 - .04, uc + s * w / 2 + .04, d, d + .09, z0, z1, CAIXA)
    F.box(uc - w / 2, uc + w / 2, d, d + .09, z0, z0 + .07, CAIXA)
    if rise:
        F.bar([(u, d + .05, z) for u, z in arco(uc, w - .06, z1, rise - .03)], None, .045, CAIXA)
    else:
        F.box(uc - w / 2, uc + w / 2, d, d + .09, z1 - .07, z1, CAIXA)
    F.box(uc - .035, uc + .035, d, d + .07, z0, z1 + rise, BRANCO)
    for s in (-1, 1):
        F.box(uc + s * (w / 2 - .075) - .03, uc + s * (w / 2 - .075) + .03, d, d + .06, z0 + .06, z1, BRANCO)
    for i in range(1, cols):
        u = uc - w / 2 + w * i / cols
        if abs(u - uc) > .05:
            F.box(u - .016, u + .016, d, d + .045, z0, z1 + rise * .85, BRANCO)
    for j in range(1, rows):
        z = z0 + (z1 - z0) * j / rows
        F.box(uc - w / 2 + .05, uc + w / 2 - .05, d, d + .05, z - .018, z + .018, BRANCO)
    if porta:
        F.box(uc - w / 2 + .05, uc + w / 2 - .05, d, d + .06, z0, z0 + .45, BRANCO)

def moldura(F, uc, w, z0, z1, rise, e=.17):
    for s in (-1, 1):
        u = uc + s * (w / 2 + e / 2)
        F.box(u - e / 2, u + e / 2, -.25, .045, z0, z1, LIOZ2, .008)
    if rise:
        a = arco(uc, w, z1, rise); b = arco(uc, w + 2 * e, z1, rise + e)
        for i in range(16):
            F.prism([a[i], a[i + 1], b[i + 1], b[i]], -.25, .045, LIOZ2)
    else:
        F.box(uc - w / 2 - e, uc + w / 2 + e, -.25, .05, z1, z1 + .2, LIOZ2, .008)
        F.box(uc - w / 2 - e - .05, uc + w / 2 + e + .05, -.05, .11, z1 + .2, z1 + .27, LIOZ2, .008)

def guarda(F, u0, u1, dep, z, lados=True):
    """guarda de ferro: prumos, anéis e corrimão"""
    h = 1.0
    path = [(u0, .02, 0), (u0, dep, 0), (u1, dep, 0), (u1, .02, 0)] if lados else [(u0, dep, 0), (u1, dep, 0)]
    for dz, r in ((.07, .016), (.2, .012), (.8, .012), (h, .028)):
        F.bar([(u, d, z + dz) for u, d, _ in path], None, r)
    for a, b in zip(path, path[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(L / .115))
        for i in range(n + 1):
            u = a[0] + (b[0] - a[0]) * i / n; d = a[1] + (b[1] - a[1]) * i / n
            F.bar((u, d, z + .07), (u, d, z + h), .009)
            if i < n:
                um = a[0] + (b[0] - a[0]) * (i + .5) / n; dm = a[1] + (b[1] - a[1]) * (i + .5) / n
                du, dd = (b[0] - a[0]) / L, (b[1] - a[1]) / L
                for zc in (.135, .9, .5):
                    r = .052
                    F.bar([(um + du * r * math.cos(t), dm + dd * r * math.cos(t), z + zc + r * (2.4 if zc == .5 else 1) * math.sin(t))
                           for t in [k * math.pi / 6 for k in range(13)]], None, .006)

def sacada(F, uc, w, z, dep=.45):
    bw = w + .75
    F.box(uc - bw / 2, uc + bw / 2, -.1, dep, z - .13, z, LIOZ2, .025)
    F.box(uc - bw / 2 + .08, uc + bw / 2 - .08, -.1, dep - .1, z - .24, z - .13, LIOZ, .03)
    guarda(F, uc - bw / 2 + .06, uc + bw / 2 - .06, dep - .06, z)

CUNHAL = .95   # pilastra de lioz na esquina
def fachada(F, L, bays, assunc, wrap_corner=None):
    wrap_corner = assunc if wrap_corner is None else wrap_corner
    n = bays
    m = CUNHAL + .1
    centros = [m + (L - m - .25) * (i + .5) / n for i in range(n)]     # da esquina para fora
    w = 1.15
    # pisos 1.º e 2.º (sacadas), 3.º (verga curva), 4.º (sacada corrida)
    for k in (1, 2, 3, 4):
        z = Z[k]
        if k in (1, 2):
            vz, vh, rise = z + .06, 2.55, 0
        elif k == 3:
            vz, vh, rise = z + .85, 1.55, .36
        else:
            vz, vh, rise = z + .12, 2.3, 0
        topo = vz + vh
        ww = w if k < 4 else 1.05
        vaos = [(c - ww / 2, c + ww / 2, vz, topo + rise) for c in centros]
        parede(F, L, vaos, Z[k], Z[k + 1], REBOCO)
        for i, c in enumerate(centros):
            lit = random.random() < .45
            if rise:  # enchimento entre o arco e o vão retangular
                a = arco(c, ww, topo, rise)
                for q in range(16):
                    F.prism([a[q], a[q + 1], (a[q + 1][0], topo + rise), (a[q][0], topo + rise)], -.45, 0, REBOCO)
            vidraca(F, c, ww, vz, topo, rise, 4 if k == 3 else 2, 5 if k == 3 else 4, lit, porta=k != 3)
            moldura(F, c, ww, vz, topo, rise)
            if k == 3:
                F.box(c - ww / 2 - .22, c + ww / 2 + .22, -.05, .14, vz - .14, vz, LIOZ2, .02)
                F.box(c - ww / 2 - .12, c + ww / 2 + .12, -.05, .05, vz - .55, vz - .14, LIOZ, .01)
            if k in (1, 2):
                sacada(F, c, ww, z + .06)
    # sacada corrida do 4.º piso, sobre a cornija
    z = Z[4]
    F.box(-.75 if wrap_corner else 0, L, -.1, .62, z - .1, z + .08, LIOZ2, .03)
    F.box(-.55 if wrap_corner else 0, L, -.1, .45, z - .25, z - .1, LIOZ, .04)
    F.box(0, L, -.1, .26, z - .38, z - .25, LIOZ2, .02)
    guarda(F, -.68 if wrap_corner else .0, L - .05, .56, z + .08, lados=False)
    for c in [0.0] + [(a + b) / 2 for a, b in zip(centros, centros[1:])] + [L - .15]:
        F.bar([(c, .56, z + 1.08), (c, .58, z + 2.0), (c, .66, z + 2.18), (c, .78, z + 2.16), (c, .82, z + 2.02)], None, .022)
    # cornija e beirado
    for d, z0, z1, mm in ((.1, TOP - .28, TOP - .16, LIOZ2), (.2, TOP - .16, TOP - .02, LIOZ2), (.3, TOP - .02, TOP + .1, BRANCO)):
        F.box(-d if wrap_corner else 0, L, -.3, d, z0, z1, mm, .02)
    # rés-do-chão: cantaria
    g = []
    if assunc:   # porta de entrada (ponta oposta à esquina), duas portas em arco e montra junto à esquina
        g = [('montra', centros[0], 2.25, 3.05, 0)]
        g += [('arco', c, 1.45, 2.65, .5) for c in centros[1:-1]]
        g += [('entrada', centros[-1], 1.35, 2.75, .55)]
    else:
        g = [('montra', c, 1.75, 2.95, 0) for c in centros]
    vaos = [(c - ww / 2, c + ww / 2, 0, h + r) for _, c, ww, h, r in g]
    us = sorted({0.0, L, *[v[0] for v in vaos], *[v[1] for v in vaos]})
    course = .52
    for j in range(8):
        za, zb = j * course, min((j + 1) * course, Z[1] - .22)
        if zb <= za: break
        for a, b in zip(us, us[1:]):
            um = (a + b) / 2; hole = next((v for v in vaos if v[0] < um < v[1]), None)
            lo = max(za, hole[3]) if hole else za
            if zb - lo < .02: continue
            u = a
            while u < b - .02:
                u2 = min(b, u + 1.15)
                F.box(u + .006, u2 - .006, -.45, .035, lo + .006, zb - .006, LIOZ, .012)
                u = u2
    F.box(0, L, -.45, .0, 0, Z[1], LIOZ2) if False else None
    F.box(-.1 if wrap_corner else 0, L, -.2, .16, Z[1] - .22, Z[1] - .02, LIOZ2, .025)
    for kind, c, ww, h, r in g:
        if r:
            a = arco(c, ww, h, r)
            for q in range(16):
                F.prism([a[q], a[q + 1], (a[q + 1][0], h + r), (a[q][0], h + r)], -.4, .034, LIOZ)
            moldura(F, c, ww, 0, h, r, .2)
        else:
            moldura(F, c, ww, 0, h, 0, .16)
        if kind == 'entrada':
            F.prism([(c - ww / 2, 0), (c + ww / 2, 0)] + arco(c, ww, h, r)[::-1], -.34, -.28, PORTA)
            F.box(c - .03, c + .03, -.28, -.24, 0, h, CAIXA)
            for s in (-1, 1):
                for zz in (.35, 1.3, 2.05):
                    F.box(c + s * ww / 4 - .2, c + s * ww / 4 + .2, -.28, -.25, zz, zz + .6, PORTA, .02)
        else:
            vidraca(F, c, ww, 0.12, h, r, 3 if ww < 2 else 4, 2, True)
        if kind == 'montra':   # friso azul das lojas (sem nomes comerciais)
            F.box(c - ww / 2 - .1, c + ww / 2 + .1, -.05, .17, h - .42, h, AZUL, .02)
            F.box(c - ww / 2, c + ww / 2, -.2, .05, 0, .28, AZUL, .01)
    F.box(0, L, -.05, .07, 0, .14, LIOZ)

fachada(A, LA, 4, True)
fachada(S, LS, 5, False)

# cunhal de lioz, em silhares alternados
z = .0
i = 0
while z < TOP - .3:
    h = .56
    top = min(z + h, TOP - .28)
    if not (Z[4] - .4 < z < Z[4] - .05):
        a, b = (1.0, .82) if i % 2 else (.82, 1.0)
        box(-a, .07, -.07, b, z + .007, top - .007, LIOZ, .014)
    z += h; i += 1

# fundos: empenas cegas (e interior escuro atrás dos vãos)
box(-LA, -LA + .3, .45, LS, 0, TOP, REBOCO)
box(-LA + .3, -.45, LS - .3, LS, 0, TOP, REBOCO)
for k in range(6):
    box(-LA + .3, -.5, .5, LS - .3, Z[k] - .06 if k else 0, Z[k] + .02, CAIXA)
box(-LA + .3, -1.3, 1.3, LS - .3, 0, TOP, CAIXA)

# cobertura: águas para as duas ruas, com rincão na esquina (a foto mostra beirado nas duas frentes)
D = LA / 2; rise = D * math.tan(math.radians(30)); zb = TOP + .09
def quad(pts, m, n='agua'): mesh(n, pts, [tuple(range(len(pts)))], m)
quad([(.12, -.12, zb), (-LA, -.12, zb), (-LA, D, zb + rise), (-D, D, zb + rise)], TELHA)
quad([(.12, -.12, zb), (-D, D, zb + rise), (-D, LS, zb + rise), (.12, LS, zb)], TELHA)
quad([(-LA, D, zb + rise), (-LA, LS, zb + rise), (-D, LS, zb + rise), (-D, D, zb + rise)], TELHA)
quad([(-LA, 0, TOP), (-LA, D, TOP), (-LA, D, zb + rise)], REBOCO, 'empena')
quad([(-LA, D, TOP), (-LA, LS, TOP), (-LA, LS, zb + rise), (-LA, D, zb + rise)], REBOCO, 'empena')
quad([(0, LS, TOP), (-LA, LS, TOP), (-LA, LS, zb + rise), (-D, LS, zb + rise)], REBOCO, 'empena')
y = .25
while y < LS:        # canudos da água sobre os Sapateiros
    x = -min(y, D)
    S.bar([(y, .12, zb + .03), (y, x, zb + .03 + rise * -x / D)], None, .04, TELHA); y += .27
x = .25
while x < LA:        # canudos da água sobre a Assunção
    yy = min(x, D)
    A.bar([(x, .12, zb + .03), (x, -yy, zb + .03 + rise * yy / D)], None, .04, TELHA); x += .27

def trapeira(F, uc, w, prof, h, recuo=.55, lift=.10, overhang=.42, agua=6.35):
    """Trapeira com cobertura de três águas e beirado de telha."""
    z0 = TOP + lift
    d0, d1 = -recuo - prof, -recuo
    # o corpo e a cobertura prolongam-se até entrarem na água principal (30°, `agua` m de vão):
    # sem isto fica uma folga aberta entre a trapeira e o telhado
    t = math.tan(math.radians(30)); zb = TOP + .09
    entra = lambda z, lim: min(d0, -min((z - zb) / t + .12, lim))
    de = entra(z0 + h + .14, agua - .1); dr = entra(z0 + h + .14 + .85, agua - .02)
    for s in (-1, 1):
        u = uc + s * (w / 2 - .12)
        F.box(u - .12, u + .12, de, d1, z0, z0 + h, REBOCO)
    vw = w - .75
    F.box(uc - w / 2 + .24, uc - vw / 2, d1 - .25, d1, z0, z0 + h, REBOCO)
    F.box(uc + vw / 2, uc + w / 2 - .24, d1 - .25, d1, z0, z0 + h, REBOCO)
    F.box(uc - vw / 2, uc + vw / 2, d1 - .25, d1, z0 + h - .35, z0 + h, REBOCO)
    F.box(uc - vw / 2, uc + vw / 2, d1 - .3, d1 - .22, z0, z0 + h - .35, QUENTE if w > 2.5 else VIDRO)
    for k in range(5):
        u = uc - vw / 2 + vw * k / 4
        F.box(u - .03, u + .03, d1 - .22, d1 - .17, z0, z0 + h - .35, BRANCO if k in (1, 2, 3) else CAIXA)
    F.box(uc - w / 2 - .18, uc + w / 2 + .18, de, d1 + .18, z0 + h, z0 + h + .14, BRANCO, .02)
    e = overhang; zr = z0 + h + .14
    c = [F.P(uc - w / 2 - e, de, zr), F.P(uc + w / 2 + e, de, zr), F.P(uc + w / 2 + e, d1 + e, zr), F.P(uc - w / 2 - e, d1 + e, zr)]
    r0 = F.P(uc, dr, zr + .85); r1 = F.P(uc, d1 - w * .25, zr + .85)
    mesh('telhado trapeira', c + [r0, r1], [(0, 3, 5, 4), (1, 4, 5, 2), (3, 2, 5)], TELHA)
    k = uc - w / 2 - e + .06
    while k < uc + w / 2 + e:
        F.box(k, k + .1, d1 + e - .12, d1 + e + .07, zr - .05, zr + .03, TELHA, .02)
        k += .2
    d = de + .2
    while d < d1 + e:
        for s in (-1, 1):
            u = uc + s * (w / 2 + e)
            F.box(u - .08, u + .08, d, d + .1, zr - .05, zr + .03, TELHA, .02)
        d += .2
    if w > 2.5:
        guarda(F, uc - vw / 2 - .15, uc + vw / 2 + .15, d1 + .28, z0 + .05)

trapeira(A, 6.3, 3.0, 2.8, 2.35)
trapeira(S, 6.2, 3.0, 2.8, 2.35)
trapeira(A, 10.6, 1.6, 1.8, 1.4, .9)

# candeeiro da esquina
S.bar([(.25, .07, 7.0), (.25, .55, 7.55), (.25, 1.0, 7.5)], None, .03)
box(1.0 - .16, 1.0 + .16, .09, .41, 7.05, 7.4, luz('candeeiro', 'ffcf8a', 14), .08)

# vizinhos (volumes simples) e chão
box(-LA - 9, -LA - .05, -.02, 9, 0, 17.2, VIZ)
box(-9, .0, LS + .05, LS + 9, 0, 19.0, VIZ)
for k in range(1, 5):
    for i in range(3):
        u = LA + 1.1 + i * 2.6
        A.box(u, u + 1.05, .02, .04, Z[k] + .4, Z[k] + 2.4, VIDRO)
    for i in range(3):
        u = LS + 1.0 + i * 2.6
        S.box(u, u + 1.05, .02, .04, Z[k] + .4, Z[k] + 2.4, VIDRO)
box(-60, 60, -60, 60, -.3, 0, CALCADA)
# casas do lado de lá das ruas (fora do enquadramento; devolvem luz às fachadas)
box(-45, 12, -34, -27, 0, 14, VIZ)
box(19, 26, -5, 45, 0, 14, VIZ)

# câmara do ponto de vista da fotografia
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (10.6, -19.6, 1.75)
alvo = Vector((-2.9, 1.6, 1.75))
co.rotation_euler = (alvo - co.location).to_track_quat('-Z', 'Y').to_euler()
cam.lens = 32; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36
cam.shift_y = .36
sc.render.resolution_x = WIDTH; sc.render.resolution_y = int(WIDTH * 1.2)
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
try:
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for dv in pr.devices: dv.use = True
    sc.cycles.device = 'GPU'
except Exception as e:
    print('CPU', e)
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: pass
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
sun = bpy.data.lights.new('sol', 'SUN'); so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
sun.angle = math.radians(.5)

def render(nome):
    sc.render.filepath = f'{OUT}/{nome}.jpg'; bpy.ops.render.render(write_still=True); print('OK', sc.render.filepath)

# dia
bg.inputs['Color'].default_value = srgb('a9c6e8'); bg.inputs['Strength'].default_value = .85
sun.energy = 4.2; sun.color = (1, .93, .82)
so.rotation_euler = Vector((-.35, .72, -.6)).to_track_quat('-Z', 'Y').to_euler()
for m, st in LUZES:
    next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = 0
for m in (QUENTE, MONTRA):
    next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = srgb('2b343a')
    next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Roughness'].default_value = .08
render('gaveto-dia')
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/gaveto.blend')

# fim de tarde, como a fotografia
for m, st in LUZES:
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Emission Strength'].default_value = st
    b.inputs['Base Color'].default_value = srgb('55422a')
bg.inputs['Color'].default_value = srgb('1b2f78'); bg.inputs['Strength'].default_value = .75
sun.energy = 0
def area(pos, alvo, e, size, col):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col
    o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
area((-4, -9, 3.5), (-4, 0, 8), 650, 3, (1, .72, .42))
area((9, 6, 3.5), (0, 6, 7), 650, 3, (1, .72, .42))
area((2.2, -1.2, 7.2), (0, .5, 6), 120, .4, (1, .75, .45))
render('gaveto-anoitecer')
