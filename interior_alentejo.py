"""Interior hipotético da casa pt-alentejo (planta SVG A4 1:75 e IFC).
node exportar_tipos_layouts.cjs . lay ; python interior_alentejo.py   (precisa de ifcopenshell)"""
import sys, json
from pathlib import Path
import numpy as np, ifcopenshell, exportar_ifc
from ifcopenshell.api import run
aqui=Path(__file__).parent; lay=json.loads((aqui/'lay/pt-alentejo.json').read_text())
f=exportar_ifc.build(lay)
piso=f.by_type('IfcBuildingStorey')[0]
corpo=[c for c in f.by_type('IfcGeometricRepresentationSubContext') if c.ContextIdentifier=='Body'][0]
# coordenadas da app: u (comprimento), v (negativo = fachada da porta); IFC: x=u, y=-v
def solido(e,u0,u1,v0,v1,z0,z1):
    pts=[(u0,-v1),(u1,-v1),(u1,-v0),(u0,-v0)]
    pl=f.createIfcPolyline([f.createIfcCartesianPoint((float(a),float(b))) for a,b in pts+pts[:1]])
    pos=f.createIfcAxis2Placement3D(f.createIfcCartesianPoint((0.,0.,float(z0))))
    s=f.createIfcExtrudedAreaSolid(f.createIfcArbitraryClosedProfileDef('AREA',None,pl),pos,f.createIfcDirection((0.,0.,1.)),float(z1-z0))
    rep=f.createIfcShapeRepresentation(corpo,'Body','SweptSolid',[s])
    run('geometry.assign_representation',f,product=e,representation=rep)
    run('geometry.edit_object_placement',f,product=e)
def novo(classe,nome,box,fonte,contido=True):
    e=run('root.create_entity',f,ifc_class=classe,name=nome); solido(e,*box)
    if contido: run('spatial.assign_container',f,products=[e],relating_structure=piso)
    p=run('pset.add_pset',f,product=e,name='Pset_FormaClima')
    run('pset.edit_pset',f,pset=p,properties={'Certeza':'hipótese','Fonte':fonte})
    return e
H=2.5; CH='L. Chaves 1929, via Wikipédia'; PT='patrimonios.pt, Casas Alentejanas'; PR='hipótese de projeto'
salas=[('Casa de fora',-1.75,1.75,-2.25,2.25),('Cozinha',1.85,6.5,-2.25,2.25),('Quarto',-6.5,-3.9,-2.25,2.25),('Alcova',-3.8,-1.85,-0.4,2.25),('Passagem',-3.8,-1.85,-2.25,-0.5)]
for n,u0,u1,v0,v1 in salas:
    s=novo('IfcSpace',n,(u0,u1,v0,v1,0,H),PR,False); run('aggregate.assign_object',f,products=[s],relating_object=piso)
# tabiques 0,10 com vãos livres 0,80 x 2,00
tab=[]
def parede(nome,eixo,c,a,b,vaos):
    def box(s,t,z0,z1): return (c-.05,c+.05,s,t,z0,z1) if eixo=='u' else (s,t,c-.05,c+.05,z0,z1)
    ant=a
    for s,t in sorted(vaos):
        tab.append(box(ant,s,0,H)); novo('IfcWall',nome,box(ant,s,0,H),PR); novo('IfcWall',nome+' (verga)',box(s,t,2.0,H),PR); ant=t
    novo('IfcWall',nome,box(ant,b,0,H),PR); tab.append(box(ant,b,0,H))
parede('Tabique cozinha','u',1.8,-2.25,2.25,[(-.4,.4)])
parede('Tabique nascente da casa de fora','u',-1.8,-2.25,2.25,[(-1.75,-.95),(.55,1.35)])
parede('Tabique do quarto','u',-3.85,-2.25,2.25,[(-1.75,-.95)])
parede('Tabique da alcova','v',-.45,-3.8,-1.85,[])
moveis=[ # nome, u0,u1,v0,v1,z0,z1, fonte
 ('Lar raso',2.3,3.9,.75,2.25,0,.05,CH),('Pano da chaminé',2.3,3.9,.7,.8,1.7,2.2,CH),
 ('Banco encostado',4.1,5.3,1.9,2.25,0,.45,CH),('Cantareira',6.15,6.5,.55,1.75,0,1.3,CH),
 ('Mesa de cozinha',3.3,4.5,-2.25,-1.55,0,.75,CH),('Arca da cozinha',5.4,6.45,-2.2,-1.7,0,.6,CH),
 ('Mesa',.5,1.75,1.4,2.2,0,.75,PR),('Arca',-1.7,-.65,1.75,2.2,0,.6,PR),
 ('Cama do quarto',-6.45,-4.55,.7,2.1,0,.5,PR),('Arca do quarto',-6.45,-5.95,-2.15,-1.15,0,.6,PR),
 ('Cama da alcova',-3.75,-2.85,.3,2.2,0,.5,PR)]
for n,u0,u1,v0,v1,z0,z1,fo in moveis: novo('IfcFurniture',n,(u0,u1,v0,v1,z0,z1),fo)
f.write(str(aqui/'modelos/ifc/pt-alentejo-interior.ifc'))
# planta A4 deitada, 1:75
k=1000/75; X=lambda u:148.5+u*k; Y=lambda v:100-v*k   # porta em baixo
o=[]
def R(u0,u1,v0,v1,fill,st='#222',w=.25,extra=''):
    o.append(f'<rect x="{X(u0):.2f}" y="{Y(v1):.2f}" width="{(u1-u0)*k:.2f}" height="{(v1-v0)*k:.2f}" fill="{fill}" stroke="{st}" stroke-width="{w}" {extra}/>')
def T(x,y,s,sz=3,a='middle',extra=''): o.append(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{sz}" text-anchor="{a}" {extra}>{s}</text>')
R(-7,7,-2.75,2.75,'#555','#000',.5); R(-6.5,6.5,-2.25,2.25,'#fff','#000',.5)
def vao(u0,u1,v0,v1): R(u0,u1,v0,v1,'#fff','#000',.3)
for e in lay['edges']:
    A,B=np.array(e['A']),np.array(e['B'])
    for w in e['windows']:
        p,q=A+(B-A)*w['t'],A+(B-A)*w['r']
        if e['dv']==0:
            v=p[1]; v0,v1=(v,v+.5) if v<0 else (v-.5,v); vao(min(p[0],q[0]),max(p[0],q[0]),v0,v1)
            if not w['door']: o.append(f'<line x1="{X(p[0]):.2f}" x2="{X(q[0]):.2f}" y1="{Y((v0+v1)/2):.2f}" y2="{Y((v0+v1)/2):.2f}" stroke="#36a" stroke-width=".7"/>')
        else:
            u=p[0]; u0,u1=(u,u+.5) if u<0 else (u-.5,u); vao(u0,u1,min(p[1],q[1]),max(p[1],q[1]))
            o.append(f'<line x1="{X((u0+u1)/2):.2f}" x2="{X((u0+u1)/2):.2f}" y1="{Y(p[1]):.2f}" y2="{Y(q[1]):.2f}" stroke="#36a" stroke-width=".7"/>')
for b in tab: R(b[0],b[1],b[2],b[3],'#999','#222',.2)
for i,(n,u0,u1,v0,v1,z0,z1,fo) in enumerate(moveis,1):
    dash=n=='Pano da chaminé'
    R(u0,u1,v0,v1,'none','#a33' if dash else '#666',.25,'stroke-dasharray="1.5 1"' if dash else '')
    if not dash: T(X((u0+u1)/2),Y((v0+v1)/2)+.9,str(i),2.4,extra='fill="#444"')
rot={'Casa de fora':(0,-.3),'Cozinha':(4.2,-.35),'Quarto':(-5.2,-.25),'Alcova':(-2.4,.9),'Passagem':(-2.8,-1.4)}
for n,u0,u1,v0,v1 in salas:
    u,v=rot[n]; T(X(u),Y(v),n,3,extra='font-weight="bold"'); T(X(u),Y(v)+3.6,f'{(u1-u0)*(v1-v0):.1f} m²'.replace('.',','),2.6)
def cota(u0,u1,y,s):
    o.append(f'<path d="M{X(u0):.2f} {y}H{X(u1):.2f}M{X(u0):.2f} {y-1.5}v3M{X(u1):.2f} {y-1.5}v3" stroke="#000" stroke-width=".25" fill="none"/>'); T((X(u0)+X(u1))/2,y-1,s,2.8)
cota(-7,7,53,'14,00'); cuts=[-7,-6.5,-3.9,-3.8,-1.85,-1.75,1.75,1.85,6.5,7]
for u0,u1,s in [(-6.5,-3.9,'2,60'),(-3.8,-1.85,'1,95'),(-1.75,1.75,'3,50'),(1.85,6.5,'4,65')]: cota(u0,u1,59,s)
xd=X(-7)-6; o.append(f'<path d="M{xd:.2f} {Y(2.75):.2f}V{Y(-2.75):.2f}M{xd-1.5:.2f} {Y(2.75):.2f}h3M{xd-1.5:.2f} {Y(-2.75):.2f}h3" stroke="#000" stroke-width=".25"/>')
T(xd-2,100,'5,50',2.8,extra=f'transform="rotate(-90 {xd-2:.2f} 100)"')
T(X(0),Y(-2.75)+5,'entrada',2.8)
T(15,18,'Casa popular alentejana: planta de interior (hipótese)',5,'start','font-weight="bold"')
T(15,25,'Escala 1:75 em A4. Envolvente do modelo Forma e Clima; interior não é levantamento.',3,'start')
for i,(n,*_,fo) in enumerate(moveis,1):
    c,l=divmod(i-1,4); T(15+c*90,154+l*5,('tracejado' if n=='Pano da chaminé' else str(i))+f'  {n} ({"lit." if fo==CH else "hip."})',2.8,'start')
T(15,180,'lit. = elemento referido em L. Chaves, «Chaminés de Portugal», 1929 (citado na Wikipédia; original não lido); a posição exata é hipótese.',2.6,'start')
T(15,185,'hip. = hipótese de projeto. Cozinha como divisão principal e chaminé ampla: também em patrimonios.pt. Áreas e cotas em m.',2.6,'start')
(aqui/'modelos/pt-alentejo-interior.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210" font-family="Helvetica, Arial, sans-serif"><rect width="297" height="210" fill="#fff"/>'+''.join(o)+'</svg>')
g=ifcopenshell.open(str(aqui/'modelos/ifc/pt-alentejo-interior.ifc'))
import ifcopenshell.validate as val
lg=val.json_logger(); val.validate(g,lg)
print({c:len(g.by_type(c)) for c in ('IfcWall','IfcSpace','IfcFurniture')}, 'erros de esquema', len(lg.statements))
