"""Interiores hipotéticos do gaveto pombalino: loja, escada comum e habitações do 1.º ao 4.º andar
(o 3.º mostra a gaiola à vista, como esquema didático).
Blender -b PASTA/pombalino-gaveto.blend -P interiores_gaveto.py -- saida.glb 2048 96 [pasta_de_vistas]
Publica-se o .glb comprimido em modelos/pombalino-gaveto-interior.glb.gz; o visor só o pede a quem entra.
A planta é uma interpretação (não é um levantamento): salas em enfiada nas frentes de rua, compartimentos
interiores sem janela, cozinha junto ao saguão, escada encostada à meação e loja abobadada."""
import bpy, bmesh, math, sys, random
from mathutils import Vector
import sys; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
import trapeiras_gaveto as trap

args = sys.argv[sys.argv.index('--')+1:]
out, RES, SPP = args[0], int(args[1]), int(args[2])
views = args[3] if len(args) > 3 else None
random.seed(11)
sc = bpy.context.scene
LA, LS = 12.7, 15.6
Z0 = .02                         # pavimento da loja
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
trap.abre(sc)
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

# ---------- habitações, 1.º ao 4.º andar ----------
ZE = [0, 4.0, 7.7, 11.3, 14.7, 18.0]                       # pavimentos do modelo exterior
PISO = {1: 3.98, 2: 7.68, 3: 11.28, 4: 14.68}              # pavimentos acabados por dentro
TETOS = {1: 7.50, 2: 11.10, 3: 14.50, 4: 17.75}
GAIOLA = mat('gaiola', '8a5f3a', .7, noise=('a5774c', 6, (3, 3, .6)))
F = -4.6                                                   # frontal que separa as salas da rua dos interiores

def vao(k):
    """(largura, peitoril, verga) do vão de sacada ou janela de cada piso, como na fachada"""
    base = ZE[k]
    if k == 3: return 1.15, base+.85, base+2.76
    if k == 4: return 1.05, base+.12, base+2.42
    return 1.15, base+.06, base+2.61

def frontal(axis, pos, a0, a1, z0, z1, portas=(), cheio=.35):
    """esquema didático da gaiola: prumos, travessas, cruzes de Santo André e algum enchimento"""
    P = lambda u, d, zz: (u, pos+d, zz) if axis == 'x' else (pos+d, u, zz)
    def peca(ua, za, ub, zb, m, t=.1, e=.05):
        d = Vector((ub-ua, zb-za)); n = Vector((-d.y, d.x)).normalized()*t/2
        q = [(ua+n.x, za+n.y), (ub+n.x, zb+n.y), (ub-n.x, zb-n.y), (ua-n.x, za-n.y)]
        mesh([P(u, -e, zz) for u, zz in q]+[P(u, e, zz) for u, zz in q],
             [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)
    cortes = sorted({a0, a1, *[h[0] for h in portas], *[h[1] for h in portas]})
    for a, b in zip(cortes, cortes[1:]):
        porta = next((h for h in portas if h[0] <= a+.01 and b-.01 <= h[1]), None)
        n = max(1, round((b-a)/1.05)); us = [a+(b-a)*i/n for i in range(n+1)]
        zs = [porta[3]+.05, z1-.05] if porta else [z0+.05, z0+.55, z0+1.35, z0+2.35, z1-.05]
        for u in us: peca(min(max(u, a+.05), b-.05), z0, min(max(u, a+.05), b-.05), z1, GAIOLA)
        for zz in zs: peca(a, zz, b, zz, GAIOLA, e=.052)
        if porta: continue
        for u0, u1 in zip(us, us[1:]):
            for za, zb in zip(zs, zs[1:]):
                if zb-za < .3: continue
                peca(u0, za, u1, zb, GAIOLA, .07, .042); peca(u0, zb, u1, za, GAIOLA, .07, .04)
                if random.random() < cheio: peca(u0, (za+zb)/2, u1, (za+zb)/2, TIJOLO, zb-za, .025)

def vigamento(x0, x1, y0, y1, zt):
    """vigas do sobrado à vista, com o soalho do andar de cima por forro"""
    box(x0, x1, y0, y1, zt+.06, zt+.09, SOALHO)
    y = y0+.2
    while y < y1-.1:
        box(x0, x1, y-.05, y+.05, zt-.13, zt+.06, GAIOLA); y += .55

SOT = 18.09                                  # pavimento do sótão
BURACO = (-9.69, -8.95, 9.0, 12.35)        # abertura da escada para o sótão
def com_buraco(x0, x1, y0, y1, z0, z1, m):
    a, b, c, d = BURACO
    box(x0, a, y0, y1, z0, z1, m); box(b, x1, y0, y1, z0, z1, m)
    box(a, b, y0, c, z0, z1, m); box(a, b, d, y1, z0, z1, m)

def inclinada(x, ya, za, yb, zb, lx, lz, m):
    """barra inclinada no plano y-z"""
    mesh([(x-lx, ya, za-lz), (x+lx, ya, za-lz), (x+lx, yb, zb-lz), (x-lx, yb, zb-lz),
          (x-lx, ya, za+lz), (x+lx, ya, za+lz), (x+lx, yb, zb+lz), (x-lx, yb, zb+lz)],
         [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)

def escada_sotao(z):
    a, b, c, d = BURACO; n = 17; rise = (SOT-z)/n; run = (d-c)/n
    for i in range(n):
        box(a+.02, b-.02, c+run*i, c+run*(i+1)+.03, z+rise*(i+1)-.05, z+rise*(i+1), MADEIRA)
    for x in (a+.02, b-.02):                      # pernas e corrimão
        inclinada(x, c, z+.05, d, SOT-.1, .025, .12, MADEIRA)
        inclinada(x, c, z+.95, d, SOT+.85, .03, .03, MADEIRA)
        for i in range(0, n, 3):
            y = c+run*(i+.5); h = z+rise*(i+1); box(x-.015, x+.015, y-.015, y+.015, h-.1, h+.85, FERRO)

def habitacao(k):
    z, zt = PISO[k], TETOS[k]
    w, peit, verga = vao(k)
    floor(XE, X1, Y0, Y1, z, SOALHO); floor(X0, XE, 6.75, Y1, z, SOALHO)
    obra = k == 3
    if obra: vigamento(XE, X1, Y0, Y1, zt); vigamento(X0, XE, 6.75, Y1, zt)
    elif k == 4: com_buraco(XE, X1, Y0, Y1, zt, zt+.06, TETO); box(X0, XE, 6.75, Y1, zt, zt+.06, TETO)
    else: box(XE, X1, Y0, Y1, zt, zt+.06, TETO); box(X0, XE, 6.75, Y1, zt, zt+.06, TETO)
    lambril = {1: 1.15, 2: .95, 3: None, 4: None}[k]
    forroA = [(-c-w/2, -c+w/2, peit, verga) for c in CS]
    forroS = [(c-w/2, c+w/2, peit, verga) for c in SS]
    if obra:          # a gaiola também está por dentro das paredes de fachada
        frontal('y', X1-.07, Y0, Y1-.1, z, zt, forroS, .75)
        frontal('x', Y0+.07, XE, X1-.14, z, zt, forroA, .75)
        wall('y', X1-.012, Y0, Y1, z, zt, forroS, PEDRA, .024)      # alvenaria das fachadas, sem reboco
        wall('x', Y0+.012, XE, X1, z, zt, forroA, PEDRA, .024)
    else:
        wall('y', X1-.012, Y0, Y1, z, zt, forroS, ESTUQUE, .024, dado=lambril)
        wall('x', Y0+.012, XE, X1, z, zt, forroA[:], ESTUQUE, .024, dado=lambril)
        for c in SS: shutters('S', c, w, peit, verga)
        for c in CS[:3]: shutters('A', c, w, peit, verga)
    wall('x', Y1-.012, X0, X1, z, zt, [], ESTUQUE, .024)
    wall('y', X0+.012, 6.75, Y1, z, zt, [(14.02, 14.98, z, z+2.35)], ESTUQUE, .024)   # porta para o varandim do saguão
    def par(axis, pos, a0, a1, portas, m):
        """compartimento; portas = (eixo, largura, com folha)"""
        hs = [(c-lw/2, c+lw/2, z, z+2.35) for c, lw, _ in portas]
        if obra: frontal(axis, pos, a0, a1, z, zt, hs)
        else:
            wall(axis, pos, a0, a1, z, zt, hs, m)
            for c, lw, folha in portas: doorframe(axis, pos, c, z, lw, leaf=folha)
    p = lambda c, lw=1.0, folha=True: (c, lw, folha)
    par('y', F, 4.3, 12.45, [p(5.6), p(9.9)], ESTUQUE)
    par('x', 6.77, F, X1-.02, [p(-1.6)], ESTUQUE_A)
    par('x', 12.45, F, X1-.02, [p(-1.6)], ESTUQUE_V)
    par('x', 4.3, XE, F, [p(-5.5)], ESTUQUE_A)
    par('y', F, Y0, 4.3, [p(2.6, 1.3, False)], ESTUQUE)
    par('x', 8.2, XE, F, [p(-5.5)], ESTUQUE)
    par('y', -7.2, 4.36, 8.14, [p(6.2)], ESTUQUE_V)
    par('x', 12.45, X0, F, [p(-6.0), p(-10.9, 1.0, False)], ESTUQUE)
    par('y', -8.3, 12.51, Y1, [p(13.4)], ESTUQUE)
    wall('y', XE, Y0, 12.4, z, zt, [(.85, 1.85, z, z+2.35)], ESTUQUE); doorframe('y', XE, 1.35, z)
    if k == 2:        # um troço de frontal à vista no meio das salas rebocadas
        box(F+.065, F+.085, 7.0, 9.3, z, zt, ESTUQUE)
        frontal('y', F+.13, 7.0, 9.3, z, zt, (), .9)
    # cozinha: lareira sob a chaminé, na meação
    for xx in (-11.5, -9.3): box(xx-.1, xx+.1, Y1-.75, Y1-.02, z, z+1.5, PEDRA)
    box(-11.6, -9.2, Y1-.8, Y1-.02, z+1.5, z+1.62, PEDRA)
    mesh([(-11.55, Y1-.75, z+1.62), (-9.25, Y1-.75, z+1.62), (-9.25, Y1-.02, z+1.62), (-11.55, Y1-.02, z+1.62),
          (-10.75, Y1-.4, zt), (-10.05, Y1-.4, zt), (-10.05, Y1-.02, zt), (-10.75, Y1-.02, zt)],
         [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], ESTUQUE)
    box(-11.4, -9.4, Y1-.7, Y1-.06, z, z+.28, PEDRA); box(-11.2, -9.6, Y1-.06, Y1-.03, z+.28, z+1.3, FULIGEM)
    if obra:          # materiais de obra: vigas, tábuas e tijolo em pilha
        for i in range(5): box(-3.6+i*.22, -3.46+i*.22, 8.0, 11.6, z, z+.14, GAIOLA)
        for i in range(4): box(-8.6, -7.0, 9.4+i*.02, 10.2, z+i*.06, z+i*.06+.045, SOALHO)
        box(-2.6, -1.7, 2.6, 3.5, z, z+.55, TIJOLO); table(-6.4, 6.6, z, 1.4, .7)
        return
    for xx, r in ((-10.8, .16), (-10.1, .12)):
        box(xx-r, xx+r, Y1-.45-r, Y1-.45+r, z+.28, z+.28+1.5*r, FERRO)
    chest(-8.95, -8.4, 13.95, 15.2, z, .88); box(-8.95, -8.4, 14.0, 14.5, z+.93, z+1.05, LOUCA)
    table(-10.5, 13.6, z, 1.2, .7)
    bed(-9.55, -8.35, 4.6, 6.5, z); chest(-9.65, -9.2, 6.9, 8.0, z); bed(-7.05, -6.05, 4.5, 6.3, z)
    bed(-3.0, -1.7, 13.1, 15.0, z); chest(-4.5, -4.05, 12.8, 13.9, z)
    if k == 4:        # andar de cima, mais modesto: mais camas, menos mobília
        bed(-3.6, -2.5, .9, 2.8, z); bed(-2.2, -1.1, 7.2, 9.1, z); bed(-6.9, -5.9, 12.9, 14.8, z)
        table(-2.4, 10.4, z, 1.0, 1.0); chair(-3.2, 10.4, z, (-1, 0)); chair(-1.6, 10.4, z, (1, 0))
        chest(-4.5, -4.05, 4.9, 5.9, z, .7); table(-7.2, 10.3, z, 1.4, .8)
        for xx in (-7.6, -6.8): chair(xx, 9.65, z, (0, -1))
        escada_sotao(z)
        return
    table(-7.6, 10.3, z, 2.0, 1.0)
    for xx in (-8.2, -7.6, -7.0): chair(xx, 9.55, z, (0, -1)); chair(xx, 11.05, z, (0, 1))
    chest(-9.65, -9.2, 9.4, 11.2, z, 1.6); chest(-4.5, -4.05, .7, 1.7, z)
    if k == 1:        # canapé, mesa de centro e secretária
        box(-.95, -.55, 8.3, 10.5, z+.25, z+.5, ROUPA); box(-.62, -.52, 8.3, 10.5, z+.5, z+1.05, MADEIRA)
        for yy in (8.3, 10.4): box(-1.0, -.55, yy, yy+.1, z, z+.72, MADEIRA)
        table(-2.4, 9.4, z-.25, .7, 1.1)
        chair(-3.4, 8.8, z, (-1, 0)); chair(-3.4, 10.2, z, (-1, 0))
        table(-2.2, 2.6, z, 1.4, .75); chair(-2.2, 3.35, z, (0, 1)); chest(-4.5, -4.05, 10.7, 11.9, z, 1.9)
    else:
        table(-2.4, 9.6, z, 1.1, 1.9)
        for yy in (9.1, 10.1): chair(-3.25, yy, z, (-1, 0)); chair(-1.55, yy, z, (1, 0))
        chest(-4.5, -4.05, 10.7, 11.9, z, 1.0)
        table(-2.2, 3.2, z, .9, .9); chair(-3.0, 3.2, z, (-1, 0)); chair(-2.2, 4.1, z, (0, 1))

for k in (1, 2, 3, 4):
    zone = f'p{k}'; habitacao(k)

# ---------- sótão das trapeiras ----------
zone = 'sotao'
FORRO = mat('forro de madeira', 'b89a72', .8, cell=(1/.16, 1/2.4, 1), noise=('c8ad86', 4, (5, .6, 1)))
def agua(x, y): return trap.ZB - .09 + trap.T*min(-x, x+LA, y)     # face de baixo do forro
def virada(pts, m, para):
    """face solta voltada para `para` (a cozedura só ilumina o lado da normal)"""
    o = mesh(pts, [tuple(range(len(pts)))], m); o.data.update()
    if o.data.polygons[0].normal.dot(Vector(para)) < 0: o.data.polygons[0].flip()
    return o
def plano(pts):
    virada([(x, y, agua(x, y)) for x, y in pts], FORRO, (0, 0, -1))
    trap.fura(ZONES[zone][-1], .015)
D = LA/2
plano([(0, 0), (-LA, 0), (-D, D)])
plano([(0, 0), (-D, D), (-D, LS-.3), (0, LS-.3)])
plano([(-LA, 0), (-LA, LS-.3), (-D, LS-.3), (-D, D)])
com_buraco(X0, X1, Y0, Y1, SOT-.05, SOT, SOALHO)
# empena norte, em alvenaria rebocada
virada([(0, LS-.31, SOT-.05), (-LA, LS-.31, SOT-.05), (-LA, LS-.31, agua(-LA, LS)), (-D, LS-.31, agua(-D, LS)), (0, LS-.31, agua(0, LS))],
       ESTUQUE, (0, -1, 0))
# madeiramento: cumeeira, rincões, varas e asnas
def viga(p, q, l=.07, m=GAIOLA):
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); s = d.orthogonal().normalized()*l; t = d.cross(s).normalized()*l
    mesh([p+s+t, p-s+t, p-s-t, p+s-t, q+s+t, q-s+t, q-s-t, q+s-t],
         [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)
    me = ZONES[zone][-1].data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
topo = agua(-D, LS)
viga((-D, D, topo-.09), (-D, LS-.3, topo-.09), .09)
viga((-D, D, topo-.09), (-.3, .3, agua(-.3, .3)-.09)); viga((-D, D, topo-.09), (-LA+.3, .3, agua(-LA+.3, .3)-.09))
livre = lambda u, face: all(not (f == face and uc-w/2-.1 < u < uc+w/2+.1) for f, uc, w, _ in trap.TRAPEIRAS)
y = D+.3
while y < LS-.6:
    if livre(y, 'S'): viga((-.3, y, agua(-.3, y)-.06), (-D, y, topo-.06), .045)
    viga((-LA+.3, y, agua(-LA+.3, y)-.06), (-D, y, topo-.06), .045)
    y += .75
for yy in (8.0, 11.3):                               # asnas: linha alta, pendural e escoras
    zl = 20.75; meio = (zl-agua(-D, LS)+trap.T*D)/trap.T
    viga((-meio, yy, zl), (-LA+meio, yy, zl)); viga((-D, yy, zl), (-D, yy, topo-.1))
    for s in (-1, 1): viga((-D, yy, zl+.05), (-D+s*1.4, yy, agua(-D+1.4, LS)-.07), .045)
# interior das trapeiras
for face, uc, w, h in trap.TRAPEIRAS:
    U, V = trap.eixos(face)
    P = lambda u, d, zz: tuple(U*u+V*d+Vector((0, 0, zz)))
    u0, u1, vw, zt2 = uc-w/2+.255, uc+w/2-.255, w-.75, trap.Z0+h-.015
    chao = lambda d: trap.ZB-.09+trap.T*d
    fundo = (zt2-chao(0))/trap.T
    for u, s in ((u0, 1), (u1, -1)):
        virada([P(u, trap.FRENTE, chao(trap.FRENTE)), P(u, fundo, zt2), P(u, trap.FRENTE, zt2)], ESTUQUE, U*s)
    virada([P(u0, trap.FRENTE, zt2), P(u1, trap.FRENTE, zt2), P(u1, fundo, zt2), P(u0, fundo, zt2)], ESTUQUE, (0, 0, -1))
    d = trap.FRENTE+.015
    for a, b, za in ((u0, uc-vw/2, chao(d)), (uc+vw/2, u1, chao(d)), (uc-vw/2, uc+vw/2, trap.Z0+h-.35)):
        if b-a > .01: virada([P(a, d, za), P(b, d, za), P(b, d, zt2), P(a, d, zt2)], ESTUQUE, V)
    virada([P(uc-vw/2, trap.FRENTE-.04, chao(d)+.04), P(uc+vw/2, trap.FRENTE-.04, chao(d)+.04),
            P(uc+vw/2, d+.14, chao(d)+.04), P(uc-vw/2, d+.14, chao(d)+.04)], PINTADA, (0, 0, 1))
# chaminés, resguardo da escada e arrumos
z = SOT
for yy in (7.02, 12.17):
    box(-8.915, -8.365, yy-.325, yy+.325, z, agua(-8.64, yy)+.05, ESTUQUE)
a, b, c, d = BURACO
for h in (.55, .95):
    for x in (a, b): box(x-.03, x+.03, c, d-.3 if x == b else d, z+h, z+h+.06, MADEIRA)
    box(a, b, c-.03, c+.03, z+h, z+h+.06, MADEIRA)
for x in (a, b):
    for y in (c, (c+d)/2, d-.35): box(x-.04, x+.04, y-.04, y+.04, z, z+1.0, MADEIRA)
table(-2.9, 6.2, z, .8, 1.2); chair(-3.6, 6.2, z, (-1, 0))
bed(-4.6, -3.5, 12.6, 14.5, z); bed(-7.6, -6.5, 12.9, 14.8, z)
chest(-5.6, -4.3, 3.6, 4.1, z, .6); chest(-3.3, -2.5, 8.8, 9.9, z, .55); chest(-10.9, -10.2, 9.0, 10.4, z, .5)
for x, y in ((-7.4, 3.6), (-2.4, 10.8), (-10.6, 7.4)): box(x-.3, x+.3, y-.3, y+.3, z, z+.45, MADEIRA)

# ---------- escada comum ----------
zone = 'escada'
floor(X0, XE, Y0, 2.2, Z0, LAJEADO); floor(X0, XE, 2.2, 6.75, Z0, LAJEADO)
niveis = [Z0, PISO[1], PISO[2], PISO[3], PISO[4]]
for a, b in zip(niveis, niveis[1:]):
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
topo = TETOS[4]
for a, b in zip(niveis[1:], niveis[2:]+[topo]):               # parede da escada, piso a piso
    box(XE-.07, XE, .85, 1.85, a-.14, a, SOALHO)              # soleira
    wall('y', XE-.07, Y0, 6.75, a if a != niveis[1] else Z0, b, [(.85, 1.85, a, a+2.35)], ESTUQUE, .02, dado=1.1)
wall('y', X0+.012, Y0, 6.75, Z0, topo, [], ESTUQUE, .024, dado=1.1)
wall('x', 6.76, X0, XE-.06, Z0, topo, [], ESTUQUE, .03)
box(X0, XE-.06, Y0, 6.75, topo, topo+.06, TETO)
ex = CS[3]
wall('x', Y0+.012, X0, XE-.06, Z0, topo,
     [(-ex-.68, -ex+.68, Z0, 3.3)]+[(-ex-vao(k)[0]/2, -ex+vao(k)[0]/2, vao(k)[1], vao(k)[2]) for k in (1, 2, 3, 4)], ESTUQUE, .024)

# ---------- loja ----------
zone = 'loja'
floor(XE, X1, Y0, Y1, Z0, LAJEADO)
def gbox(c, w, h): return (c-w/2, c+w/2, Z0, h)
wall('y', X1-.012, Y0, Y1, Z0, 3.88, [gbox(c, 1.75, 2.95) for c in SS], ESTUQUE, .024)
wall('x', Y0+.012, XE, X1, Z0, 3.88, [gbox(-CS[0], 2.25, 3.05), gbox(-CS[1], 1.45, 3.15), gbox(-CS[2], 1.45, 3.15)], ESTUQUE, .024)
wall('x', Y1-.012, XE, X1, Z0, 3.88, [], ESTUQUE, .024)
wall('y', XE, Y0, Y1, Z0, 3.88, [], ESTUQUE)
XS = [XE+.06, -5.1, X1-.03]; YS = [Y0+.03, 5.4, 10.35, Y1-.03]
SPRING, RISE = Z0+2.55, 1.12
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
    box(x-.3, x+.3, y-.3, y+.3, Z0, Z0+.25, PEDRA); box(x-.22, x+.22, y-.22, y+.22, Z0+.25, SPRING-.14, PEDRA)
    box(x-.3, x+.3, y-.3, y+.3, SPRING-.14, SPRING+.02, PEDRA)
box(-6.2, -5.6, 6.3, 9.4, Z0, Z0+.98, MADEIRA); box(-6.28, -5.52, 6.22, 9.48, Z0+.98, Z0+1.04, MADEIRA)
for y0 in (1.6, 5.9, 10.2):
    y1 = y0+3.4
    for yy in (y0, (y0+y1)/2, y1): box(XE+.07, XE+.45, yy-.03, yy+.03, Z0, Z0+2.3, MADEIRA)
    for k in range(5):
        zz = Z0+.15+k*.5; box(XE+.07, XE+.45, y0, y1, zz, zz+.04, MADEIRA)
        y = y0+.12
        while y < y1-.3 and k < 4:
            w = random.uniform(.16, .34); h = random.uniform(.16, .36)
            box(XE+.12, XE+.38, y, y+w, zz+.04, zz+.04+h, random.choice([LOUCA, LINHO, TIJOLO, PINTADA, ROUPA]))
            y += w+random.uniform(.03, .2)
for x, y in ((-2.0, 12.4), (-2.9, 13.6), (-1.6, 13.9), (-7.8, 13.8)):
    box(x-.35, x+.35, y-.35, y+.35, Z0, Z0+.75, MADEIRA)
    for zz in (.15, .55): box(x-.37, x+.37, y-.37, y+.37, Z0+zz, Z0+zz+.05, FERRO)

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
for k in (1, 2, 3, 4):
  for x, y, e in ((-2.5, 3.2, 28), (-2.5, 9.6, 34), (-2.5, 14, 24), (-7, 2.3, 34), (-5.9, 6.2, 14), (-8.5, 6.2, 22),
                (-7.2, 10.3, 42), (-6.3, 13.9, 16), (-10.3, 13.6, 30), (-11, 10, 30)):
    lamp(x, y, TETOS[k]-(.18 if k == 3 else .05), e*(1.15 if k == 3 else 1))
  for y in (1.2, 6.0): lamp(-10.5, y, TETOS[k]-(.18 if k == 3 else .05), 16, .8)
lamp(-11, 4, 3.3, 18, .7)
for x, y, e in ((-6.35, 5.5, 75), (-6.35, 9.8, 90), (-6.35, 13.6, 70), (-9.4, 8.0, 18), (-3.3, 8.0, 18)): lamp(x, y, 21.2 if e > 30 else 19.4, e, .9)
for k in (1, 2, 3): lamp(-11, 1.3, PISO[k]-.3, 14, .7)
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
    for name, p, t in (('p1', (-4.0, 7.3, 5.6), (-.6, 11.0, 4.9)), ('p3', (-4.0, 7.2, 12.9), (-.8, 11.6, 12.4)),
                       ('p3b', (-5.0, 11.9, 12.9), (-9.0, 8.0, 12.2)), ('p4', (-4.0, 7.2, 16.3), (-.6, 11.0, 15.6)),
                       ('sotao', (-6.2, 9.6, 19.7), (-1.0, 6.0, 19.0)), ('sotao2', (-4.2, 10.5, 19.6), (-6.5, 2.5, 18.9)),
                       ('sobe', (-9.3, 7.6, 16.3), (-9.3, 11.5, 17.0)),
                       ('sala', (-4.2, 7.2, 9.3), (-.5, 11.5, 8.9)), ('escada', (-10.4, .9, 12.9), (-11.4, 5.5, 13.6))):
        co.location = p; co.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = f'{views}/int-{name}.jpg'; bpy.ops.render.render(write_still=True)
    raise SystemExit

# ---------- cozedura e exportação (só o interior) ----------
done = []
for name, objs in ZONES.items():
    andar = name[0] == 'p' or name == 'sotao'
    parts = ('paredes', 'planos', 'moveis') if andar else (name,)
    def kind(o):
        if not andar: return name
        m = mn(o)[4:]
        if m in ('soalho', 'teto', 'forro de madeira'): return 'planos'
        if m in ('estuque', 'estuque ocre', 'estuque verde', 'azulejo', 'tijolo', 'gaiola', 'pedra') and (m != 'pedra' or name == 'p3'): return 'paredes'
        return 'moveis'
    sels = {part: [o for o in objs if kind(o) == part] for part in parts}     # antes de juntar
    sels = {p: v for p, v in sels.items() if v}
    for part, sel in sels.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in sel: o.select_set(True)
        bpy.context.view_layer.objects.active = sel[0]
        bpy.ops.object.join()
        o = bpy.context.object; o.name = f'{name} {part}' if andar else part
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        if name != 'sotao': bpy.ops.mesh.normals_make_consistent(inside=False)   # no sótão vêm já orientadas
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.001, area_weight=0)
        bpy.ops.object.mode_set(mode='OBJECT')
        lado = {'paredes': RES*3//4, 'planos': RES//2, 'moveis': RES//2}.get(part, RES)
        img = bpy.data.images.new(o.name, lado, lado, float_buffer=True)
        for slot in o.material_slots:                 # material próprio de cada atlas (senão cozem uns por cima dos outros)
            slot.material = slot.material.copy()
            nt = slot.material.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
        done.append((o, img, o.name))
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
