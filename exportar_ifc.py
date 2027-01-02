"""Modelo BIM (IFC4) de um tipo do Forma e Clima, para abrir e alterar no Archicad.
node exportar_tipos_layouts.cjs . lay ; python exportar_ifc.py lay/pt-alentejo.json modelos/ifc/pt-alentejo.ifc
Coordenadas: x = u, y = -v, z = altura. Espessuras são hipóteses. Só casas retangulares de 1 piso."""
import json, math, sys
from pathlib import Path
import numpy as np
import ifcopenshell
from ifcopenshell.api import run
from ifcopenshell.util.data import Clipping

PAREDE, LAJE, COBERTURA, FOLHA = 0.50, 0.20, 0.15, 0.05


def validar(d):
    rect = len(d['rects']) == 1 and len(d['edges']) == 4 and all(0 in (e['du'], e['dv']) for e in d['edges'])
    if d['floors'] != 1 or not rect or d.get('roofType') != 2:
        raise ValueError(f"{d.get('archKey')}: só casas retangulares de 1 piso com cobertura de duas águas")


def build(d):
    validar(d)
    L, W, Z = d['L'], d['W'], d['Z']
    tan = d['rise'] / (W / 2)
    ang = math.atan(tan)
    beiral = d['overhang']
    f = ifcopenshell.file(schema='IFC4')

    def criar(classe, nome, **kw):
        return run('root.create_entity', f, ifc_class=classe, name=nome, **kw)

    projeto = criar('IfcProject', 'Forma e Clima')
    metro = f.createIfcSIUnit(None, 'LENGTHUNIT', None, 'METRE')
    radiano = f.createIfcSIUnit(None, 'PLANEANGLEUNIT', None, 'RADIAN')
    run('unit.assign_unit', f, units=[metro, radiano])
    modelo = run('context.add_context', f, context_type='Model')
    corpo = run('context.add_context', f, context_type='Model', context_identifier='Body', target_view='MODEL_VIEW', parent=modelo)
    eixo = run('context.add_context', f, context_type='Model', context_identifier='Axis', target_view='GRAPH_VIEW', parent=modelo)
    sitio, edificio = criar('IfcSite', 'Terreno'), criar('IfcBuilding', d['archKey'])
    piso = criar('IfcBuildingStorey', 'Piso 0')
    piso.Elevation = 0.0
    run('aggregate.assign_object', f, products=[sitio], relating_object=projeto)
    run('aggregate.assign_object', f, products=[edificio], relating_object=sitio)
    run('aggregate.assign_object', f, products=[piso], relating_object=edificio)

    def elemento(classe, nome, no_piso=True, **kw):
        e = criar(classe, nome, **kw)
        if no_piso:
            run('spatial.assign_container', f, products=[e], relating_structure=piso)
        pset = run('pset.add_pset', f, product=e, name='Pset_FormaClima')
        run('pset.edit_pset', f, pset=pset, properties={'Certeza': 'hipótese'})
        return e

    def colocar(e, origem, x=(1, 0, 0), z=(0, 0, 1)):
        m = np.eye(4)
        x, z = np.array(x, float), np.array(z, float)
        m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, np.cross(z, x), z, origem
        run('geometry.edit_object_placement', f, product=e, matrix=m, is_si=True)

    def representar(e, item_ou_rep, tipo='SweptSolid'):
        rep = item_ou_rep if item_ou_rep.is_a('IfcShapeRepresentation') else f.createIfcShapeRepresentation(corpo, 'Body', tipo, [item_ou_rep])
        run('geometry.assign_representation', f, product=e, representation=rep)

    def extrusao(pontos, comprimento, origem=(0, 0, 0), x=(1, 0, 0), z=(0, 0, 1)):
        linha = f.createIfcPolyline([f.createIfcCartesianPoint((float(a), float(b))) for a, b in [*pontos, pontos[0]]])
        perfil = f.createIfcArbitraryClosedProfileDef('AREA', None, linha)
        pos = f.createIfcAxis2Placement3D(
            f.createIfcCartesianPoint(tuple(map(float, origem))),
            f.createIfcDirection(tuple(map(float, z))), f.createIfcDirection(tuple(map(float, x))))
        return f.createIfcExtrudedAreaSolid(perfil, pos, f.createIfcDirection((0.0, 0.0, 1.0)), float(comprimento))

    def caixa(comp, larg, alt):
        return extrusao([(0, 0), (comp, 0), (comp, larg), (0, larg)], alt)

    material = run('material.add_material', f, name='Taipa (hipótese)')
    camadas = run('material.add_material_set', f, name='Taipa 0,50', set_type='IfcMaterialLayerSet')
    camada = run('material.add_layer', f, layer_set=camadas, material=material)
    camada.LayerThickness = PAREDE

    # paredes: percorridas no sentido anti-horário, a espessura fica para dentro (+y local)
    nomes = ('Fachada norte', 'Empena nascente', 'Fachada sul', 'Empena poente')
    for nome, a in zip(nomes, d['edges']):
        # na app a aresta vai de A para B; aqui a parede vai de B para A
        ini = np.array([a['B'][0], -a['B'][1], 0.0])
        fim = np.array([a['A'][0], -a['A'][1], 0.0])
        comp = float(np.linalg.norm(fim - ini))
        x = (fim - ini) / comp
        empena = abs(x[1]) > 0.5
        recuo = PAREDE if empena else 0.0  # as empenas encaixam entre as fachadas
        origem = ini + x * recuo
        util = comp - 2 * recuo
        s, c = math.sin(ang), math.cos(ang)
        if empena:
            altura = Z + d['rise'] + 0.1
            cortes = [Clipping((-recuo, 0, Z), (-s, 0, c)), Clipping((comp - recuo, 0, Z), (s, 0, c))]
        else:
            altura = Z + PAREDE * tan + 0.1
            cortes = [Clipping((0, 0, Z), (0, -s, c))]
        parede = elemento('IfcWall', nome, predefined_type='STANDARD')
        colocar(parede, origem, x)
        representar(parede, run('geometry.add_wall_representation', f, context=corpo, length=util, height=altura,
                                thickness=PAREDE, clippings=cortes))
        linha = f.createIfcPolyline([f.createIfcCartesianPoint((0.0, 0.0)), f.createIfcCartesianPoint((float(util), 0.0))])
        representar(parede, f.createIfcShapeRepresentation(eixo, 'Axis', 'Curve2D', [linha]))
        run('material.assign_material', f, products=[parede], type='IfcMaterialLayerSetUsage', material=camadas)

        for i, v in enumerate(sorted(a['windows'], key=lambda v: v['t']), 1):
            larg = (v['r'] - v['t']) * comp
            alt = v['top'] - v['bottom']
            s0 = (1 - v['r']) * comp - recuo
            porta = v['door']
            rotulo = f"{'Porta' if porta else 'Janela'} {nome.lower()} {i}"
            vao = criar('IfcOpeningElement', 'Vão ' + rotulo.lower(), predefined_type='OPENING')
            colocar(vao, origem + x * s0 + np.cross((0, 0, 1), x) * -0.05 + (0, 0, v['bottom']), x)
            representar(vao, caixa(larg, PAREDE + 0.10, alt))
            run('feature.add_feature', f, feature=vao, element=parede)
            peca = elemento('IfcDoor' if porta else 'IfcWindow', rotulo)
            peca.OverallWidth, peca.OverallHeight = float(larg), float(alt)
            colocar(peca, origem + x * s0 + np.cross((0, 0, 1), x) * 0.15 + (0, 0, v['bottom']), x)
            representar(peca, caixa(larg, FOLHA, alt))
            run('feature.add_filling', f, opening=vao, element=peca)

    pavimento = elemento('IfcSlab', 'Pavimento térreo', predefined_type='BASESLAB')
    colocar(pavimento, (-L / 2, -W / 2, -LAJE))
    representar(pavimento, caixa(L, W, LAJE))

    # cobertura: perfil (y, z) de cada água, extrudido ao longo de x
    telhado = elemento('IfcRoof', 'Cobertura', predefined_type='GABLE_ROOF')
    vert = COBERTURA / math.cos(ang)
    ye, ze, zc = W / 2 + beiral, Z - beiral * tan, Z + d['rise']
    for nome, lado in (('Água norte', 1), ('Água sul', -1)):
        agua = elemento('IfcSlab', nome, no_piso=False, predefined_type='ROOF')
        colocar(agua, (0, 0, 0))
        perfil = [(lado * ye, ze), (0, zc), (0, zc + vert), (lado * ye, ze + vert)]
        representar(agua, extrusao(perfil, L + 2 * beiral, (-L / 2 - beiral, 0, 0), x=(0, 1, 0), z=(1, 0, 0)))
        run('aggregate.assign_object', f, products=[agua], relating_object=telhado)

    for c in d.get('chimneys', []):
        ch = elemento('IfcChimney', 'Chaminé')
        colocar(ch, (c['u'] - c['width'] / 2, -c['v'] - c['depth'] / 2, c['z0']))
        representar(ch, caixa(c['width'], c['depth'], c['z1'] - c['z0']))
    return f


if __name__ == '__main__':
    entrada, saida = sys.argv[1:3]
    Path(saida).parent.mkdir(parents=True, exist_ok=True)
    build(json.loads(Path(entrada).read_text())).write(saida)
    print(saida)
