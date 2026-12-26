"""Interiores hipotéticos do gaveto pombalino: loja, escada comum e habitação do 2.º andar.
Blender -b PASTA/pombalino-gaveto.blend -P interiores_gaveto.py -- saida.glb 2048 96 [pasta_de_vistas]
Publica-se o .glb comprimido em modelos/pombalino-gaveto-interior.glb.gz; o visor só o pede a quem entra.
A planta é uma interpretação (não é um levantamento): salas em enfiada nas frentes de rua, compartimentos
interiores sem janela, cozinha junto ao saguão, escada encostada à meação e loja abobadada."""
import bpy, math, sys, random
from mathutils import Vector

args = sys.argv[sys.argv.index('--')+1:]
out, RES, SPP = args[0], int(args[1]), int(args[2])
views = args[3] if len(args) > 3 else None
random.seed(11)
sc = bpy.context.scene
LA, LS = 12.7, 15.6
Z = [0.02, 3.98, 7.68]           # pavimentos acabados: loja, 1.º (patamar) e 2.º andar
CEIL = 11.10                     # teto do 2.º andar
X0, X1, Y0, Y1 = -LA+.45, -.45, .45, LS-.30
XE = -9.75                       # parede da escada
CS = [1.05+(LA-1.30)*(i+.5)/4 for i in range(4)]     # eixos dos vãos, Rua da Assunção
SS = [1.05+(LS-1.30)*(i+.5)/5 for i in range(5)]     # eixos dos vãos, rua lateral

# ---------- limpar o que não serve de dentro ----------
def mn(o): return o.material_slots[0].material.name if o.material_slots and o.material_slots[0].material else ''
bpy.context.view_layer.update()
for o in list(sc.objects):
    if o.type == 'MESH' and (mn(o).startswith(('vidro', 'interior', 'montra')) or
                             (min(o.dimensions.x, o.dimensions.y) > 5 and o.dimensions.z < 25 and mn(o).startswith('aro'))):
        bpy.data.objects.remove(o, do_unlink=True)
    elif o.type not in {'MESH', 'CURVE'}:
        bpy.data.objects.remove(o, do_unlink=True)
outside = set(sc.objects)

# ---------- materiais ----------
def srgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
MATS = {}
def mat(name, col, rough=.85, cell=None, noise=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new('int '+name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes.new; L = nt.links.new
    bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    bs.inputs['Roughness'].default_value = rough; bs.inputs['Base Color'].default_value = srgb(col)
    geo = N('ShaderNodeNewGeometry')
    def vm(op, a, b=None):
        n = N('ShaderNodeVectorMath'); n.operation = op
        L(a, n.inputs[0])
        if b is not None:
            if isinstance(b, tuple): n.inputs[1].default_value = b
            else: L(b, n.inputs[1])
        return n.outputs['Value' if op in ('DOT_PRODUCT',) else 'Vector']
    if cell or noise:
        base = None
        if noise:
            t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = noise[1]; t.inputs['Detail'].default_value = 6
            L(vm('MULTIPLY', geo.outputs['Position'], noise[2] if len(noise) > 2 else (1, 1, 1)), t.inputs['Vector'])
            r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
            e[0].position, e[0].color, e[1].position, e[1].color = .35, srgb(col), .68, srgb(noise[0])
            L(t.outputs['Fac'], r.inputs['Fac']); base = r.outputs['Color']
        if cell:
            w = N('ShaderNodeTexWhiteNoise'); L(vm('FLOOR', vm('MULTIPLY', geo.outputs['Position'], cell)), w.inputs['Vector'])
            mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .72; mr.inputs['To Max'].default_value = 1.15
            L(w.outputs['Value'], mr.inputs['Value'])
            mx = N('ShaderNodeVectorMath'); mx.operation = 'SCALE'
            if base: L(base, mx.inputs[0])
            else: mx.inputs[0].default_value = srgb(col)[:3]
            L(mr.outputs[0], mx.inputs['Scale']); base = mx.outputs[0]
        L(base, bs.inputs['Base Color'])
    MATS[name] = m; return m

def azulejo():
    """padrão azul e branco de 14 cm, em coordenadas da parede"""
    if 'azulejo' in MATS: return MATS['azulejo']
    m = bpy.data.materials.new('int azulejo'); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes.new; L = nt.links.new
    bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Roughness'].default_value = .25
    geo = N('ShaderNodeNewGeometry'); sep = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], sep.inputs[0])
    def math_(op, a, b=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, float): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    def cell(v): return math_('ABSOLUTE', math_('SUBTRACT', math_('FRACT', math_('DIVIDE', v, .14)), .5))
    a = cell(math_('ADD', sep.outputs['X'], sep.outputs['Y'])); b = cell(sep.outputs['Z'])
    diamond = math_('LESS_THAN', math_('ADD', a, b), .34)
    dot = math_('LESS_THAN', math_('ADD', a, b), .14)
    corner = math_('GREATER_THAN', math_('ADD', a, b), .78)
    joint = math_('GREATER_THAN', math_('MAXIMUM', a, b), .485)
    blue = math_('MAXIMUM', math_('SUBTRACT', diamond, dot), corner)
    mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; L(blue, mix.inputs[0])
    mix.inputs[6].default_value = srgb('e8e6da'); mix.inputs[7].default_value = srgb('2d5590')
    mix2 = N('ShaderNodeMix'); mix2.data_type = 'RGBA'; L(joint, mix2.inputs[0]); L(mix.outputs[2], mix2.inputs[6]); mix2.inputs[7].default_value = srgb('b9b4a4')
    L(mix2.outputs[2], bs.inputs['Base Color'])
    MATS['azulejo'] = m; return m

ESTUQUE = mat('estuque', 'e9e3d3', noise=('ded7c5', 1.3))
ESTUQUE_A = mat('estuque ocre', 'e3cf9f', noise=('d8c290', 1.1))
ESTUQUE_V = mat('estuque verde', 'c4cdb8', noise=('b8c2ab', 1.1))
TETO = mat('teto', 'eeeae0')
SOALHO = mat('soalho', '8a6238', .55, cell=(1/.14, 1/1.9, 1), noise=('a2774a', 5, (6, .5, 1)))
MADEIRA = mat('madeira', '5c3f28', .5, noise=('745236', 7, (4, 4, .5)))
PINTADA = mat('madeira pintada', '7f8f86', .45)
PEDRA = mat('pedra', 'c4baa4', .75, noise=('d9d1bd', 3))
LAJEADO = mat('lajeado', 'a99f8b', .8, cell=(1/.5, 1/.5, 1), noise=('beb5a0', 4))
TIJOLO = mat('tijolo', 'a75c3c', .9, cell=(1/.23, 1/.23, 1/.07))
ABOBADA = mat('abobada', 'e4ddcb', noise=('d2c9b4', 1.6))
FERRO = mat('ferro', '222426', .5)
LOUCA = mat('louca', 'd9d4c6', .3)
ROUPA = mat('roupa', 'b9452f', .95)
LINHO = mat('linho', 'ded8c6', .95)
FULIGEM = mat('fuligem', '2b2824', .95)

# ---------- geometria ----------
ZONES = {}
zone = 'casa'
def mesh(verts, faces, m):
    me = bpy.data.meshes.new('i'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('interior', me); sc.collection.objects.link(o); me.materials.append(m)
    ZONES.setdefault(zone, []).append(o); return o
def box(x0, x1, y0, y1, z0, z1, m):
    x0, x1 = sorted((x0, x1)); y0, y1 = sorted((y0, y1))
    v = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    return mesh(v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)

def wall(axis, pos, a0, a1, z0, z1, holes, m, t=.12, dado=None):
    """parede ao longo de x ou y, aberta em holes=(a0,a1,z0,z1); dado = altura do lambril de azulejo.
    Uma só malha por material, com vértices partilhados, para a luz cozida não mostrar juntas."""
    def put(u0, u1, za, zb, mm, th):
        if axis == 'x': box(u0, u1, pos-th/2, pos+th/2, za, zb, mm)
        else: box(pos-th/2, pos+th/2, u0, u1, za, zb, mm)
    us = sorted({a0, a1, *[h[0] for h in holes if a0 < h[0] < a1], *[h[1] for h in holes if a0 < h[1] < a1]})
    cut = z0+dado if dado else z0
    zs = sorted({z0, z1, cut, *[h[2] for h in holes if z0 < h[2] < z1], *[h[3] for h in holes if z0 < h[3] < z1]})
    cheio = {(i, j) for i in range(len(us)-1) for j in range(len(zs)-1)
             if not any(h[0] < (us[i]+us[i+1])/2 < h[1] and h[2] < (zs[j]+zs[j+1])/2 < h[3] for h in holes)}
    P = lambda u, d, zz: (u, pos+d, zz) if axis == 'x' else (pos+d, u, zz)
    parts = {}
    for i, j in cheio:
        low = dado and (zs[j]+zs[j+1])/2 < cut
        verts, faces = parts.setdefault(azulejo() if low else m, ({}, []))
        def quad(*pts): faces.append([verts.setdefault(P(*q), len(verts)) for q in pts])
        u0, u1, za, zb, h = us[i], us[i+1], zs[j], zs[j+1], t/2
        quad((u0, -h, za), (u1, -h, za), (u1, -h, zb), (u0, -h, zb))
        quad((u0, h, za), (u0, h, zb), (u1, h, zb), (u1, h, za))
        if (i-1, j) not in cheio: quad((u0, -h, za), (u0, -h, zb), (u0, h, zb), (u0, h, za))
        if (i+1, j) not in cheio: quad((u1, -h, za), (u1, h, za), (u1, h, zb), (u1, -h, zb))
        if (i, j-1) not in cheio: quad((u0, -h, za), (u0, h, za), (u1, h, za), (u1, -h, za))
        if (i, j+1) not in cheio: quad((u0, -h, zb), (u1, -h, zb), (u1, h, zb), (u0, h, zb))
    for mm, (verts, faces) in parts.items(): mesh(list(verts), faces, mm)
    if dado:                                     # friso de madeira sobre o azulejo
        for u0, u1 in zip(us, us[1:]):
            if not any(h[0] < (u0+u1)/2 < h[1] and h[2] < cut < h[3] for h in holes):
                put(u0, u1, cut, cut+.05, MADEIRA, t+.02)

def doorframe(axis, pos, c, z, w=1.0, h=2.35, leaf=True, t=.12):
    def put(u0, u1, p0, p1, za, zb, mm):
        if axis == 'x': box(u0, u1, p0, p1, za, zb, mm)
        else: box(p0, p1, u0, u1, za, zb, mm)
    for s in (-1, 1):
        u = c+s*(w/2+.035); put(u-.045, u+.045, pos-t/2-.02, pos+t/2+.02, z, z+h+.07, PINTADA)
    put(c-w/2-.08, c+w/2+.08, pos-t/2-.02, pos+t/2+.02, z+h, z+h+.09, PINTADA)
    if leaf:                                     # folha aberta, encostada a 90 graus
        u = c-w/2+.025
        put(u-.022, u+.022, pos+t/2, pos+t/2+w-.08, z+.01, z+h-.02, PINTADA)

def shutters(face, c, w, z0, z1):
    """portadas interiores abertas, ao lado de cada vão"""
    for s in (-1, 1):
        u = c+s*(w/2+.16)
        if face == 'A': box(-u-.14, -u+.14, .475, .505, z0, z1, PINTADA)
        else: box(-.505, -.475, u-.14, u+.14, z0, z1, PINTADA)

def floor(x0, x1, y0, y1, z, m, th=.04): box(x0, x1, y0, y1, z-th, z, m)

def table(x, y, z, a=1.6, b=.9):
    box(x-a/2, x+a/2, y-b/2, y+b/2, z+.72, z+.77, MADEIRA)
    for i in (-1, 1):
        for j in (-1, 1): box(x+i*(a/2-.1)-.03, x+i*(a/2-.1)+.03, y+j*(b/2-.1)-.03, y+j*(b/2-.1)+.03, z, z+.72, MADEIRA)
def chair(x, y, z, back):
    bx, by = back
    box(x-.21, x+.21, y-.21, y+.21, z+.43, z+.47, MADEIRA)
    for i in (-1, 1):
        for j in (-1, 1): box(x+i*.17-.02, x+i*.17+.02, y+j*.17-.02, y+j*.17+.02, z, z+.43, MADEIRA)
    box(x+bx*.19-(.02 if bx else .2), x+bx*.19+(.02 if bx else .2), y+by*.19-(.02 if by else .2), y+by*.19+(.02 if by else .2), z+.47, z+.98, MADEIRA)
def bed(x0, x1, y0, y1, z):
    box(x0, x1, y0, y1, z+.22, z+.42, MADEIRA)
    box(x0+.04, x1-.04, y0+.04, y1-.04, z+.42, z+.58, LINHO)
    box(x0+.03, x1-.03, y0+.6, y1-.03, z+.50, z+.61, ROUPA)
    box(x0, x1, y0-.06, y0, z, z+1.15, MADEIRA)
    for xx in (x0+.05, x1-.05):
        for yy in (y0+.05, y1-.05): box(xx-.04, xx+.04, yy-.04, yy+.04, z, z+.22, MADEIRA)
def chest(x0, x1, y0, y1, z, h=.9):
    box(x0, x1, y0, y1, z+.08, z+h, MADEIRA); box(x0-.03, x1+.03, y0-.03, y1+.03, z+h, z+h+.04, MADEIRA)

# ---------- habitação, 2.º andar ----------
z = Z[2]; zt = CEIL
floor(XE, X1, Y0, Y1, z, SOALHO); floor(X0, XE, 6.75, Y1, z, SOALHO)
box(XE, X1, Y0, Y1, zt, zt+.06, TETO); box(X0, XE, 6.75, Y1, zt, zt+.06, TETO)
W, H = 1.15, z+.06+2.55
# forros das paredes exteriores, abertos nos vãos
wall('y', X1-.012, Y0, Y1, z, zt, [(c-W/2, c+W/2, z, H) for c in SS], ESTUQUE, .024, dado=.95)
wall('x', Y0+.012, XE, X1, z, zt, [(-c-W/2, -c+W/2, z, H) for c in CS], ESTUQUE, .024, dado=.95)
for c in SS: shutters('S', c, W, z+.08, H)
for c in CS[:3]: shutters('A', c, W, z+.08, H)
wall('x', Y1-.012, X0, X1, z, zt, [], ESTUQUE, .024)
wall('y', X0+.012, 6.75, Y1, z, zt, [(14.02, 14.98, z, z+2.35)], ESTUQUE, .024)   # porta para o varandim do saguão
# compartimentos
F = -4.6                                          # frontal que separa as salas da rua dos interiores
dh = lambda c, w=1.0: (c-w/2, c+w/2, z, z+2.35)
wall('y', F, 4.3, 12.45, z, zt, [dh(5.6), dh(9.9)], ESTUQUE)
for c in (5.6, 9.9): doorframe('y', F, c, z)
wall('x', 6.77, F, X1-.02, z, zt, [dh(-1.6)], ESTUQUE_A); doorframe('x', 6.77, -1.6, z)
wall('x', 12.45, F, X1-.02, z, zt, [dh(-1.6)], ESTUQUE_V); doorframe('x', 12.45, -1.6, z)
wall('x', 4.3, XE, F, z, zt, [dh(-5.5)], ESTUQUE_A); doorframe('x', 4.3, -5.5, z)
wall('y', F, Y0, 4.3, z, zt, [dh(2.6, 1.3)], ESTUQUE); doorframe('y', F, 2.6, z, 1.3, leaf=False)
wall('x', 8.2, XE, F, z, zt, [dh(-5.5)], ESTUQUE); doorframe('x', 8.2, -5.5, z)
wall('y', -7.2, 4.36, 8.14, z, zt, [dh(6.2)], ESTUQUE_V); doorframe('y', -7.2, 6.2, z)
wall('x', 12.45, X0, F, z, zt, [dh(-6.0), dh(-10.9)], ESTUQUE); doorframe('x', 12.45, -6.0, z); doorframe('x', 12.45, -10.9, z, leaf=False)
wall('y', -8.3, 12.51, Y1, z, zt, [dh(13.4)], ESTUQUE); doorframe('y', -8.3, 13.4, z)
# escada/habitação
wall('y', XE, Y0, 12.4, z, zt, [dh(1.35), ], ESTUQUE); doorframe('y', XE, 1.35, z)
# frontal da gaiola à vista num troço, para se perceber como é feito (opção didática)
def frontal(y0, y1, x):
    box(x-.02, x, y0, y1, z, zt, TIJOLO)
    T = .1; px = x+.012
    def beam(a, b):
        (ya, za), (yb, zb) = a, b
        d = Vector((0, yb-ya, zb-za)); n = Vector((0, -d.z, d.y)).normalized()*T/2
        p = [Vector((0, ya, za))+n, Vector((0, yb, zb))+n, Vector((0, yb, zb))-n, Vector((0, ya, za))-n]
        mesh([(x, q.y, q.z) for q in p]+[(px+.02, q.y, q.z) for q in p],
             [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], MADEIRA)
    ys = [y0+(y1-y0)*i/3 for i in range(4)]; zs = [z+.05, (z+zt)/2, zt-.05]
    for yy in ys: beam((yy, z), (yy, zt))
    for zz in zs: beam((y0, zz), (y1, zz))
    for a, b in zip(ys, ys[1:]):
        for c, d in zip(zs, zs[1:]): beam((a, c), (b, d)); beam((a, d), (b, c))
frontal(7.0, 9.3, F+.085)
# mobiliário
table(-2.4, 9.6, z, 1.1, 1.9)
for yy in (9.1, 10.1): chair(-3.25, yy, z, (-1, 0)); chair(-1.55, yy, z, (1, 0))
chest(-4.5, -4.05, 10.7, 11.9, z, 1.0)
table(-2.2, 3.2, z, .9, .9); chair(-3.0, 3.2, z, (-1, 0)); chair(-2.2, 4.1, z, (0, 1))
chest(-4.5, -4.05, .7, 1.7, z)
bed(-3.0, -1.7, 13.1, 15.0, z); chest(-4.5, -4.05, 12.8, 13.9, z)
bed(-9.55, -8.35, 4.6, 6.5, z); chest(-9.65, -9.2, 6.9, 8.0, z)
bed(-7.05, -6.05, 4.5, 6.3, z)
table(-7.6, 10.3, z, 2.0, 1.0)
for xx in (-8.2, -7.6, -7.0): chair(xx, 9.55, z, (0, -1)); chair(xx, 11.05, z, (0, 1))
chest(-9.65, -9.2, 9.4, 11.2, z, 1.6)
# cozinha: lareira sob a chaminé, na meação
for xx in (-11.5, -9.3): box(xx-.1, xx+.1, Y1-.75, Y1-.02, z, z+1.5, PEDRA)
box(-11.6, -9.2, Y1-.8, Y1-.02, z+1.5, z+1.62, PEDRA)
mesh([(-11.55, Y1-.75, z+1.62), (-9.25, Y1-.75, z+1.62), (-9.25, Y1-.02, z+1.62), (-11.55, Y1-.02, z+1.62),
      (-10.75, Y1-.4, zt), (-10.05, Y1-.4, zt), (-10.05, Y1-.02, zt), (-10.75, Y1-.02, zt)],
     [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], ESTUQUE)
box(-11.4, -9.4, Y1-.7, Y1-.06, z, z+.28, PEDRA); box(-11.2, -9.6, Y1-.06, Y1-.03, z+.28, z+1.3, FULIGEM)
for xx, r in ((-10.8, .16), (-10.1, .12)):
    box(xx-r, xx+r, Y1-.45-r, Y1-.45+r, z+.28, z+.28+1.5*r, FERRO)
chest(-8.95, -8.4, 13.95, 15.2, z, .88); box(-8.95, -8.4, 14.0, 14.5, z+.93, z+1.05, LOUCA)
table(-10.5, 13.6, z, 1.2, .7)

# ---------- escada comum ----------
zone = 'escada'
floor(X0, XE, Y0, 2.2, Z[0], LAJEADO); floor(X0, XE, 2.2, 6.75, Z[0], LAJEADO)
for a, b in ((Z[0], Z[1]), (Z[1], Z[2])):
    mid = (a+b)/2; n = 11; rise = (mid-a)/n; run = 3.2/n
    for i in range(n):
        y = 2.2+run*i; h = a+rise*(i+1)
        box(X0, -11.06, y, y+run+.02, h-.2, h-.04, ESTUQUE); box(X0, -11.06, y, y+run+.04, h-.04, h, MADEIRA)
        y = 5.4-run*i; h = mid+rise*(i+1)
        box(-10.96, XE-.06, y-run-.02, y, h-.2, h-.04, ESTUQUE); box(-10.96, XE-.06, y-run-.04, y, h-.04, h, MADEIRA)
    floor(X0, XE-.06, 5.4, 6.75, mid, SOALHO, .14)
    floor(X0, XE-.06, Y0, 2.2, b, SOALHO, .14)
    # guarda central e corrimão
    for i in range(n+1):
        y = 2.2+run*i; h = a+rise*i; box(-11.07, -11.04, y-.012, y+.012, h, h+.92, FERRO)
        y = 5.4-run*i; h = mid+rise*i; box(-10.98, -10.95, y-.012, y+.012, h, h+.92, FERRO)
    for x, ya, za, yb, zb in ((-11.055, 2.2, a, 5.4, mid), (-10.965, 5.4, mid, 2.2, b)):
        mesh([(x-.03, ya, za+.92), (x+.03, ya, za+.92), (x+.03, yb, zb+.92), (x-.03, yb, zb+.92),
              (x-.03, ya, za+.98), (x+.03, ya, za+.98), (x+.03, yb, zb+.98), (x-.03, yb, zb+.98)],
             [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MADEIRA)
box(XE-.07, XE, .85, 1.85, Z[2]-.14, Z[2], SOALHO)                # soleira entre o patamar e a habitação
wall('y', XE-.07, Y0, 6.75, Z[0], Z[2], [(.85, 1.85, Z[1], Z[1]+2.35)], ESTUQUE, .02, dado=1.1)
box(XE-.1, XE-.08, .85, 1.85, Z[1], Z[1]+2.35, PINTADA)          # porta fechada do 1.º andar
wall('y', XE-.07, Y0, 6.75, Z[2], CEIL, [(.85, 1.85, Z[2], Z[2]+2.35)], ESTUQUE, .02, dado=1.1)
wall('y', X0+.012, Y0, 6.75, Z[0], CEIL, [], ESTUQUE, .024, dado=1.1)
wall('x', 6.76, X0, XE-.06, Z[0], CEIL, [], ESTUQUE, .03)
box(X0, XE-.06, Y0, 6.75, CEIL, CEIL+.06, TETO)
ex = CS[3]
wall('x', Y0+.012, X0, XE-.06, Z[0], CEIL, [(-ex-.68, -ex+.68, Z[0], 3.3)]+[(-ex-W/2, -ex+W/2, Z[k], Z[k]+2.61) for k in (1, 2)], ESTUQUE, .024)

# ---------- loja ----------
zone = 'loja'
floor(XE, X1, Y0, Y1, Z[0], LAJEADO)
def gbox(c, w, h): return (c-w/2, c+w/2, Z[0], h)
wall('y', X1-.012, Y0, Y1, Z[0], Z[1]-.1, [gbox(c, 1.75, 2.95) for c in SS], ESTUQUE, .024)
wall('x', Y0+.012, XE, X1, Z[0], Z[1]-.1, [gbox(-CS[0], 2.25, 3.05), gbox(-CS[1], 1.45, 3.15), gbox(-CS[2], 1.45, 3.15)], ESTUQUE, .024)
wall('x', Y1-.012, XE, X1, Z[0], Z[1]-.1, [], ESTUQUE, .024)
wall('y', XE, Y0, Y1, Z[0], Z[1]-.1, [], ESTUQUE)
XS = [XE+.06, -5.1, X1-.03]; YS = [Y0+.03, 5.4, 10.35, Y1-.03]
SPRING, RISE = Z[0]+2.55, 1.12
for x0, x1 in zip(XS, XS[1:]):
    for y0, y1 in zip(YS, YS[1:]):
        n = 24; v = []; f = []
        for i in range(n+1):
            for j in range(n+1):
                a, b = 2*i/n-1, 2*j/n-1
                v.append((x0+(x1-x0)*i/n, y0+(y1-y0)*j/n, SPRING+RISE*max(math.sqrt(max(0, 1-a*a)), math.sqrt(max(0, 1-b*b)))))
        for i in range(n):
            for j in range(n):
                k = i*(n+1)+j; f.append((k, k+1, k+n+2, k+n+1))
        mesh(v, f, ABOBADA)
for y in YS[1:-1]:
    x = XS[1]
    box(x-.3, x+.3, y-.3, y+.3, Z[0], Z[0]+.25, PEDRA); box(x-.22, x+.22, y-.22, y+.22, Z[0]+.25, SPRING-.14, PEDRA)
    box(x-.3, x+.3, y-.3, y+.3, SPRING-.14, SPRING+.02, PEDRA)
box(-6.2, -5.6, 6.3, 9.4, Z[0], Z[0]+.98, MADEIRA); box(-6.28, -5.52, 6.22, 9.48, Z[0]+.98, Z[0]+1.04, MADEIRA)
for y0 in (1.6, 5.9, 10.2):
    y1 = y0+3.4
    for yy in (y0, (y0+y1)/2, y1): box(XE+.07, XE+.45, yy-.03, yy+.03, Z[0], Z[0]+2.3, MADEIRA)
    for k in range(5):
        zz = Z[0]+.15+k*.5; box(XE+.07, XE+.45, y0, y1, zz, zz+.04, MADEIRA)
        y = y0+.12
        while y < y1-.3 and k < 4:
            w = random.uniform(.16, .34); h = random.uniform(.16, .36)
            box(XE+.12, XE+.38, y, y+w, zz+.04, zz+.04+h, random.choice([LOUCA, LINHO, TIJOLO, PINTADA, ROUPA]))
            y += w+random.uniform(.03, .2)
for x, y in ((-2.0, 12.4), (-2.9, 13.6), (-1.6, 13.9), (-7.8, 13.8)):
    box(x-.35, x+.35, y-.35, y+.35, Z[0], Z[0]+.75, MADEIRA)
    for zz in (.15, .55): box(x-.37, x+.37, y-.37, y+.37, Z[0]+zz, Z[0]+zz+.05, FERRO)

# ---------- luz ----------
for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o, do_unlink=True)
sun = bpy.data.lights.new('sol', 'SUN'); so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
sun.energy = 4.0; sun.color = (1, .88, .72); sun.angle = math.radians(1)
so.rotation_euler = (-Vector((.74, -.46, .52))).to_track_quat('-Z', 'Y').to_euler()
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = srgb('b4cdec'); bg.inputs['Strength'].default_value = 1.0
def lamp(x, y, zz, e, size=1.2, col=(1, .93, .84)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; l.color = col
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = (x, y, zz)
for x, y, e in ((-2.5, 3.2, 28), (-2.5, 9.6, 34), (-2.5, 14, 24), (-7, 2.3, 34), (-5.9, 6.2, 14), (-8.5, 6.2, 22),
                (-7.2, 10.3, 42), (-6.3, 13.9, 16), (-10.3, 13.6, 30), (-11, 10, 30)):
    lamp(x, y, CEIL-.05, e)
for y in (1.2, 6.0): lamp(-10.5, y, CEIL-.05, 30, .8)
lamp(-11, 4, 3.3, 18, .7); lamp(-11, 1.3, 6.9, 14, .7)
for x in (-7.3, -2.8):
    for y in (2.9, 7.9, 12.8): lamp(x, y, SPRING+.6, 26, 1.0)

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
sc.view_settings.look = 'None'
sc.view_settings.exposure = .95
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90

if views:                                         # vistas de verificação, sem cozer
    cam = bpy.data.cameras.new('v'); cam.lens = 17
    co = bpy.data.objects.new('v', cam); sc.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 800, 560
    sc.cycles.use_denoising = True
    for name, p, t in (('sala', (-4.2, 7.2, z+1.6), (-.5, 11.5, z+1.2)), ('frontal', (-1.2, 11.8, z+1.6), (-4.6, 8.0, z+1.3)),
                       ('jantar', (-5.0, 11.9, z+1.6), (-9.0, 8.6, z+.9)), ('cozinha', (-8.7, 12.8, z+1.6), (-11.0, 15.2, z+.9)),
                       ('escada', (-10.4, .9, 1.7), (-11.4, 5.5, 2.6)), ('loja', (-8.6, 1.2, 1.7), (-3.0, 10.0, 1.8))):
        co.location = p; co.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = f'{views}/int-{name}.jpg'; bpy.ops.render.render(write_still=True)
    raise SystemExit

# ---------- cozedura e exportação (só o interior) ----------
done = []
for name, objs in ZONES.items():
    parts = {'casa': ('paredes', 'planos', 'moveis'), 'escada': ('escada',), 'loja': ('loja',)}[name]
    def kind(o):
        if name != 'casa': return name
        m = mn(o)[4:]
        if m in ('soalho', 'teto'): return 'planos'
        if m in ('estuque', 'estuque ocre', 'estuque verde', 'azulejo', 'tijolo'): return 'paredes'
        return 'moveis'
    sels = {part: [o for o in objs if kind(o) == part] for part in parts}     # antes de juntar
    for part, sel in sels.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in sel: o.select_set(True)
        bpy.context.view_layer.objects.active = sel[0]
        bpy.ops.object.join()
        o = bpy.context.object; o.name = part
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.001, area_weight=0)
        bpy.ops.object.mode_set(mode='OBJECT')
        img = bpy.data.images.new(part, RES, RES, float_buffer=True)
        for slot in o.material_slots:                 # material próprio de cada atlas (senão cozem uns por cima dos outros)
            slot.material = slot.material.copy()
            nt = slot.material.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
        done.append((o, img, part))
for o, img, part in done:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, margin=4)
    print('COZIDO', part, flush=True)
for o, img, part in done:
    path = f'{bpy.app.tempdir}{part}.jpg'; img.save_render(path, scene=sc)
    tex = bpy.data.images.load(path); tex.pack()
    m = bpy.data.materials.new('COZIDO '+part); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = tex; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = 0
bpy.ops.object.select_all(action='DESELECT')
for o, _, _ in done: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                          export_normals=False, export_image_format='JPEG', export_image_quality=84)
print('GLB', out)
