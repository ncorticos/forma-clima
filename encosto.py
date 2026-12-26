"""Nomenclatura de encosto (meação com o edifício do lado), para as paredes sem vãos encostadas a outro prédio:
trama a 45° de 1 m, contorno a traço-ponto e legenda «ENCOSTO · edifício contíguo»."""
import bpy, math
from mathutils import Matrix, Vector

def marca(mat, o, n, comprimento, altura, topo=None):
    """o = canto inferior esquerdo visto de fora; n = normal exterior da parede; topo = perfil (a, z) do desvão, de a=0 até ao fim"""
    poli = [(0, 0), (comprimento, 0)] + list(reversed(topo or [(0, altura), (comprimento, altura)]))
    arestas = list(zip(poli, poli[1:]+poli[:1])); alto = max(z for a, z in poli)
    o, n = Vector(o), Vector(n); cima = Vector((0, 0, 1)); u = cima.cross(n)
    verts, faces = [], []
    def P(a, z, d=.02): return o+u*a+cima*z+n*d
    def barra(a0, z0, a1, z1, l):
        v = Vector((a1-a0, z1-z0)); p = Vector((-v.y, v.x)).normalized()*l/2
        k = len(verts)
        verts.extend([P(a0-p.x, z0-p.y), P(a1-p.x, z1-p.y), P(a1+p.x, z1+p.y), P(a0+p.x, z0+p.y)])
        faces.append((k, k+1, k+2, k+3))
    c = -altura+1.0
    while c-math.floor(alto-altura) > -alto: c -= 1.0
    while c < comprimento:                             # retas z = a - c, recortadas pelo polígono
        x = []
        for (a0, z0), (a1, z1) in arestas:
            f0, f1 = a0-z0-c, a1-z1-c
            if (f0 > 0) != (f1 > 0):
                t = f0/(f0-f1); x.append((a0+(a1-a0)*t, z0+(z1-z0)*t))
        x.sort()
        for p, q in zip(x[::2], x[1::2]):
            if q[0]-p[0] > .07: barra(p[0], p[1], q[0], q[1], .045)
        c += 1.0
    for (a0, z0), (a1, z1) in arestas:
        L = math.hypot(a1-a0, z1-z0); t = 0
        while t < L:                                   # traço, espaço, ponto, espaço
            for ini, fim in ((0, .6), (.8, .92)):
                s0, s1 = min(L, t+ini), min(L, t+fim)
                if s1 > s0: barra(a0+(a1-a0)*s0/L, z0+(z1-z0)*s0/L, a0+(a1-a0)*s1/L, z0+(z1-z0)*s1/L, .09)
            t += 1.12
    me = bpy.data.meshes.new('encosto'); me.from_pydata(verts, [], faces); me.materials.append(mat)
    obj = bpy.data.objects.new('encosto', me); bpy.context.scene.collection.objects.link(obj)
    objetos = [obj]
    # legenda sobre uma cartela lisa, para se ler por cima da trama
    meio, zm = comprimento/2, altura*.55; largo = min(comprimento-.6, 6.4); k = largo/6.4
    fundo = bpy.data.materials.get('encosto fundo') or bpy.data.materials.new('encosto fundo')
    fundo.use_nodes = True
    next(x for x in fundo.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.82, .78, .66, 1)
    me = bpy.data.meshes.new('encosto fundo')
    me.from_pydata([P(meio-largo/2, zm-1.1*k, .03), P(meio+largo/2, zm-1.1*k, .03), P(meio+largo/2, zm+1.1*k, .03), P(meio-largo/2, zm+1.1*k, .03)], [], [(0, 1, 2, 3)])
    me.materials.append(fundo)
    obj = bpy.data.objects.new('encosto fundo', me); bpy.context.scene.collection.objects.link(obj); objetos.append(obj)
    for texto, alto, dz in (('ENCOSTO', 1.0*k, .15*k), ('edifício contíguo', .55*k, -.7*k)):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = texto; cu.size = alto; cu.align_x = 'CENTER'; cu.resolution_u = 3
        cu.materials.append(mat)
        t = bpy.data.objects.new('encosto texto', cu); bpy.context.scene.collection.objects.link(t)
        t.matrix_world = Matrix((u, cima, n)).transposed().to_4x4(); t.location = P(meio, zm+dz, .045)
        bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.context.view_layer.objects.active = t
        bpy.ops.object.convert(target='MESH'); objetos.append(bpy.context.object)
    return objetos
