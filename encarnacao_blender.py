# Casa do Poço, Bairro da Encarnação (moradias geminadas de Paulino Montez, 1940-1946).
# Gera modelos/lisboa-encarnacao.js e o render do catálogo. Uso:
#   blender -b -P encarnacao_blender.py -- [pasta_de_renders_de_controlo]
# Medidas lidas nos desenhos 1:100 publicados por [i]da arquitectos (https://www.i-da.eu/casa-do-poco);
# sem levantamento. x = fachada (esquerda -> direita vista da rua), y = profundidade (rua em -y).
import bpy, json, math, os, sys
from mathutils import Vector

W, D, Z = 10.55, 8.20, 5.90          # frente, profundidade, beirado (acima do passeio)
OV, RISE = 0.49, 2.05                # beiral e subida da cobertura (cerca de 24 graus)
PARTY = 6.55                         # meação, a partir do cunhal esquerdo
X0, Y0 = -W/2, -D/2
groups = {}                          # (papel, cor) -> (vértices, faces)


def poly(role, color, pts):
    v, f = groups.setdefault((role, color), ([], []))
    n = len(v)
    v.extend([tuple(p) for p in pts])
    f.append(list(range(n, n+len(pts))))


SIDES = ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))


def box(role, color, x0, x1, y0, y1, z0, z1):
    p = [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    for f in SIDES:
        poly(role, color, [p[i] for i in f])


WALL, SOCO, STONE, FRAME, GLASS = '#eeece4', '#d5d2c9', '#dcd7ca', '#f6f5f0', '#3b4d58'
DOOR, TILE, TILE2, RIDGE, WOOD = '#2f6a60', '#b4603f', '#a05236', '#8f482f', '#e4e0d6'

box('wall', WALL, X0, -X0, Y0, -Y0, 0, Z)
box('detail', SOCO, X0-.025, -X0+.025, Y0-.025, -Y0+.025, 0, .50)


def face_box(role, color, face, s0, s1, z0, z1, d0, d1):
    """Caixa sobre a fachada: s medido da esquerda (visto de fora), d para fora do paramento."""
    if face == 'front':
        box(role, color, X0+s0, X0+s1, Y0-d1, Y0-d0, z0, z1)
    else:
        box(role, color, -X0-s1, -X0-s0, -Y0+d0, -Y0+d1, z0, z1)


def window(face, s0, s1, z0, z1):
    face_box('detail', STONE, face, s0-.09, s1+.09, z0-.10, z0, 0, .09)
    face_box('detail', STONE, face, s0-.08, s1+.08, z1, z1+.09, 0, .06)
    face_box('detail', STONE, face, s0-.08, s0, z0, z1, 0, .05)
    face_box('detail', STONE, face, s1, s1+.08, z0, z1, 0, .05)
    face_box('glass', GLASS, face, s0, s1, z0, z1, .028, .032)
    for a, b in ((s0, s0+.06), (s1-.06, s1), ((s0+s1)/2-.035, (s0+s1)/2+.035)):
        face_box('detail', FRAME, face, a, b, z0, z1, .03, .055)
    h = (z1-z0)/3
    for z, t in ((z0, .06), (z0+h, .03), (z0+2*h, .03), (z1-.06, .06)):
        face_box('detail', FRAME, face, s0, s1, z, z+t, .03, .052)


def door(face, s0, s1, z1):
    face_box('detail', STONE, face, s0-.09, s1+.09, z1, z1+.10, 0, .07)
    for a, b in ((s0-.09, s0), (s1, s1+.09)):
        face_box('detail', STONE, face, a, b, .50, z1, 0, .06)
    face_box('door', DOOR, face, s0, s1, .50, z1, .025, .04)
    for k in range(3):
        for a, b in ((s0+.10, (s0+s1)/2-.04), ((s0+s1)/2+.04, s1-.10)):
            face_box('glass' if k == 2 else 'door', GLASS if k == 2 else '#275a52', face, a, b, .68+k*.36, .96+k*.36, .04, .05)
    for k in range(3):                 # três degraus
        face_box('detail', STONE, face, s0-.18, s1+.18, 0, .50-k*.165, k*.28, (k+1)*.28)


def ledge(s0, s1):
    face_box('detail', STONE, 'front', s0, s1, 3.70, 3.80, 0, .30)
    for s in (s0+.18, s1-.43):
        face_box('detail', STONE, 'front', s, s+.25, 3.46, 3.70, 0, .18)


# Fachada nordeste (alçado e fotografia da obra): posições lidas no desenho.
for z0, z1 in ((1.30, 2.35), (4.14, 5.20)):
    for s0, s1 in ((1.37, 2.47), (4.12, 5.25), (7.97, 9.10)):
        window('front', s0, s1, z0, z1)
for s0, s1 in ((.99, 2.85), (3.75, 5.62), (7.64, 9.45)):
    ledge(s0, s1)
door('front', 5.55, 6.33, 2.33)
door('front', 6.81, 7.64, 2.33)
face_box('detail', '#77726a', 'front', 4.55, 4.85, .16, .34, .02, .035)   # respiro da caixa de ar

# Tardoz original: HIPÓTESE (só a metade vizinha aparece no alçado sudoeste).
# s medido da esquerda vista do tardoz.
for z0, z1 in ((1.30, 2.35), (4.14, 5.20)):
    window('back', 1.45, 2.50, z0, z1)
for s0, s1 in ((5.00, 6.05), (8.05, 9.10)):
    window('back', s0, s1, 4.14, 5.20)
window('back', 8.05, 9.10, 1.30, 2.35)
door('back', 5.15, 5.95, 2.33)

# Cobertura de quatro águas, contínua sobre as duas casas.
ex, ey = W/2+OV, D/2+OV
rx = ex-ey                                   # meia cumeeira
ze, zr = Z+.02, Z+.02+RISE
E = [(-ex,-ey,ze),(ex,-ey,ze),(ex,ey,ze),(-ex,ey,ze)]
R0, R1 = (-rx,0,zr), (rx,0,zr)
planes = [[E[0],E[1],R1,R0], [E[1],E[2],R1], [E[2],E[3],R0,R1], [E[3],E[0],R0]]
for pl in planes:
    poly('roof', TILE, pl)
    a, b = Vector(pl[0]), Vector(pl[1])      # beirado (a -> b)
    top = [Vector(p) for p in pl[2:]]
    ta, tb = top[-1], top[0]
    normal = (b-a).cross(ta-a).normalized()
    if normal.z < 0:
        normal = -normal
    # canudos: tiras do beirado até à cumeeira ou ao rincão
    length = (b-a).length
    along = (b-a)/length
    up = (ta-a) - along*(ta-a).dot(along)
    run = up.length
    updir = up/run
    sa, sb = (ta-a).dot(along), (tb-a).dot(along)
    s = .14
    while s < length-.08:
        h = run
        if s < sa:
            h = run*s/sa
        elif s > sb:
            h = run*(length-s)/(length-sb)
        p = a+along*s+normal*.022
        q = p+updir*max(0, h-.04)
        poly('roof', TILE2, [p-along*.055, p+along*.055, q+along*.055, q-along*.055])
        s += .28


def beam(role, color, a, b, r):
    a, b = Vector(a), Vector(b)
    d = (b-a).normalized()
    s = d.cross(Vector((0,0,1))).normalized()*r
    t = s.cross(d).normalized()*r
    p = [a-s-t, a+s-t, a+s+t, a-s+t, b-s-t, b+s-t, b+s+t, b-s+t]
    for f in SIDES:
        poly(role, color, [p[i] for i in f])


for a, b in ((R0,R1),(E[0],R0),(E[3],R0),(E[1],R1),(E[2],R1)):
    beam('roof', RIDGE, a, b, .085)
for i in range(4):
    beam('detail', TILE2, E[i], E[(i+1) % 4], .055)
box('detail', WOOD, -ex+.04, ex-.04, -ey+.04, ey-.04, Z-.03, Z+.015)
x = -W/2+.2                                   # cachorros do beirado à vista
while x < W/2-.1:
    for y0, y1 in ((-ey+.07, -D/2), (D/2, ey-.07)):
        box('detail', WOOD, x, x+.09, y0, y1, Z-.14, Z-.03)
    x += .55
y = -D/2+.2
while y < D/2-.1:
    for x0, x1 in ((-ex+.07, -W/2), (W/2, ex-.07)):
        box('detail', WOOD, x0, x1, y, y+.09, Z-.14, Z-.03)
    y += .55

# Chaminés nas duas extremidades (alçado e fotografia); a posição em profundidade é HIPÓTESE.
for cx in (X0+.475, -X0-.31):
    box('wall', WALL, cx-.21, cx+.21, -.75, -.30, Z, 8.35)
    box('detail', STONE, cx-.26, cx+.26, -.80, -.25, 8.35, 8.44)
    box('detail', '#6a625a', cx-.13, cx+.13, -.66, -.39, 8.44, 8.52)

# Envolvente ilustrativa: logradouro, muretes, sebes, passeio e rua.
FY = Y0-5.4
box('street', '#a8a293', X0-3.2, -X0+2.0, FY, -Y0+5.0, -.07, 0)
box('street', '#c9c4b6', X0-3.2, -X0+2.0, FY-1.6, FY, -.07, .005)
box('street', '#5d5d5f', X0-3.2, -X0+2.0, FY-4.2, FY-1.6, -.09, -.02)
for s0, s1 in ((5.55, 6.33), (6.81, 7.64)):
    box('street', '#cfcabd', X0+s0-.1, X0+s1+.1, FY, Y0-.84, 0, .012)
for a, b in ((0, 5.35), (6.55, 6.75), (7.70, W)):
    box('detail', SOCO, X0+a, X0+b, FY, FY+.16, 0, .55)
box('detail', SOCO, X0+PARTY-.07, X0+PARTY+.07, FY, Y0-.9, 0, .55)
for x in (X0, -X0):
    box('detail', SOCO, x-.08, x+.08, FY, -Y0+4.9, 0, .75)
for a, b in ((.15, 4.9), (7.9, W-.15)):
    x = X0+a
    while x < X0+b-.3:
        box('detail', '#4f6b3a', x, x+.55, FY+.2, FY+.72, 0, .62+.08*(int(x*10) % 3))
        x += .52
box('street', '#b9b4a6', X0-2.7, X0-.2, FY, -Y0, 0, .012)                  # entrada lateral

out = []
for (role, color), (v, f) in groups.items():
    out.append([role, color, [[round(p[1],3), round(p[0],3), round(p[2],3)] for p in v], f])
head = ('/* Casa do Poço (Bairro da Encarnação): malha gerada por encarnacao_blender.py (revisão de 2027-01-02).\n'
        ' * Metros; u = para o tardoz (sudoeste), v = direita vista da rua. Cotas estimadas pelos desenhos publicados. */\n')
with open('modelos/lisboa-encarnacao.js', 'w') as h:
    h.write(head+'(function(root){\n const groups = '+json.dumps(out, separators=(',', ':'))+';\n'
            ' root.Encarnacao = {groups};\n if(typeof module !== \'undefined\' && module.exports) module.exports = root.Encarnacao;\n'
            '})(typeof window === \'undefined\' ? globalThis : window);\n')

# Cena e renders
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def lin(c):
    return tuple((int(c[i:i+2], 16)/255)**2.2 for i in (1, 3, 5))+(1,)


for (role, color), (v, f) in groups.items():
    me = bpy.data.meshes.new(role)
    me.from_pydata(v, [], f)
    m = bpy.data.materials.new(color)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(color)
    b.inputs['Roughness'].default_value = .2 if role == 'glass' else .85
    me.materials.append(m)
    sc.collection.objects.link(bpy.data.objects.new(role, me))
world = bpy.data.worlds.new('w')
sc.world = world
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = (.62, .68, .75, 1)
bg.inputs['Strength'].default_value = .55
sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
sc.collection.objects.link(sun)
sun.data.energy = 2.6
sun.data.angle = .02
sun.rotation_euler = (math.radians(50), 0, math.radians(-32))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
sc.collection.objects.link(cam)
sc.camera = cam
sc.render.engine = 'CYCLES'
sc.cycles.samples = 48
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 88


def shot(path, pos, target, lens=55, ortho=None, size=(900, 760)):
    cam.location = pos
    cam.rotation_euler = (Vector(target)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.type = 'ORTHO' if ortho else 'PERSP'
    cam.data.lens = lens
    if ortho:
        cam.data.ortho_scale = ortho
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)


shot('modelos/tipos/pt-lisboa-encarnacao.jpg', (-17, -27, 15), (0, -1.6, 2.6), 58)
if '--' in sys.argv:
    d = sys.argv[sys.argv.index('--')+1]
    shot(d+'/frente.jpg', (0, -60, 4.2), (0, 0, 4.2), ortho=15, size=(1200, 800))
    shot(d+'/topo.jpg', (0, -1, 60), (0, -1, 0), ortho=20, size=(900, 900))
    shot(d+'/lado.jpg', (-60, -1, 4.2), (0, -1, 4.2), ortho=18, size=(1200, 700))
    shot(d+'/rua.jpg', (-4, -17, 1.8), (0, -2, 3.4), 32, size=(1200, 800))
    shot(d+'/tardoz.jpg', (15, 22, 13), (0, 0, 3), 55)
