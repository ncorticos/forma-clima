"""Abre a cobertura por dentro das três trapeiras do gaveto (usado por cozer_gaveto.py e interiores_gaveto.py):
tira a água principal e os canudos de dentro de cada trapeira e a parte das faces laterais abaixo do telhado.
Por fora nada muda, porque tudo isto fica tapado pela própria trapeira."""
import bpy, bmesh, math
from mathutils import Vector

T = math.tan(math.radians(30)); ZB = 18.09; Z0 = 18.1
# (face, centro u, largura, altura): 'A' Rua da Assunção (u=-x, fundo=y); 'S' rua lateral (u=y, fundo=-x)
TRAPEIRAS = (('A', 6.3, 3.0, 2.35), ('S', 6.2, 3.0, 2.35), ('S', 10.6, 1.6, 1.4))
FRENTE = .8                                  # fundo da face interior da parede da janela

def eixos(face):
    """(vetor de u, vetor para dentro do prédio)"""
    return (Vector((-1, 0, 0)), Vector((0, 1, 0))) if face == 'A' else (Vector((0, 1, 0)), Vector((-1, 0, 0)))

def _corta(o, cortes, fora):
    me = o.data; M = o.matrix_world; Mi = M.inverted()
    bm = bmesh.new(); bm.from_mesh(me); bm.transform(M)
    for co, no in cortes:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=co, plane_no=no)
    mortas = [f for f in bm.faces if fora(f.calc_center_median())]
    if mortas:
        bmesh.ops.delete(bm, geom=mortas, context='FACES')
        bm.transform(Mi); bm.to_mesh(me)
    bm.free()

def fura(o, baixo=0.0):
    """tira de o o que estiver dentro das trapeiras, abaixo do teto de cada uma"""
    for face, uc, w, h in TRAPEIRAS:
        U, D = eixos(face); u0, u1 = uc-w/2+.24, uc+w/2-.24; zc = Z0+h-baixo
        cortes = [(U*u0, U), (U*u1, U), (D*FRENTE, D), (Vector((0, 0, zc)), Vector((0, 0, 1)))]
        _corta(o, cortes, lambda p: u0 < p.dot(U) < u1 and FRENTE < p.dot(D) < 5.5 and p.z < zc)

def abre(sc):
    """aplica ao modelo exterior já carregado"""
    bpy.context.view_layer.update()
    mn = lambda o: o.material_slots[0].material.name if o.material_slots and o.material_slots[0].material else ''
    curvas = [o for o in sc.objects if o.type == 'CURVE' and mn(o).startswith('telha')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in curvas: o.data.bevel_resolution = 0; o.data.resolution_u = 2; o.select_set(True)
    bpy.context.view_layer.objects.active = curvas[0]; bpy.ops.object.convert(target='MESH')
    bpy.context.view_layer.update()
    # as águas são planos soltos: virá-las para cima antes de as cortar, senão cozem a preto
    for o in [o for o in sc.objects if o.type == 'MESH' and mn(o).startswith('telha') and len(o.data.polygons) <= 2]:
        M = o.matrix_world.to_3x3()
        for p in o.data.polygons:
            if (M @ p.normal).z < 0: p.flip()
    n = 0
    for o in [o for o in sc.objects if o.type == 'MESH']:
        if mn(o).startswith('telha'): fura(o); continue
        if mn(o) != 'reboco': continue
        pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
        if abs(min(p.z for p in pts)-Z0) > .02: continue
        c = sum(pts, Vector())/8
        for face, uc, w, h in TRAPEIRAS:
            U, D = eixos(face); us = [p.dot(U) for p in pts]
            if abs(max(us)-min(us)-.24) < .02 and abs(abs(c.dot(U)-uc)-(w/2-.12)) < .03 and 0 < c.dot(D) < 5.5:
                no = Vector((0, 0, 1))-D*T
                _corta(o, [(Vector((0, 0, ZB)), no)], lambda p: p.z-ZB-T*p.dot(D) < -.001); n += 1
    print('TRAPEIRAS abertas, faces laterais aparadas:', n)
