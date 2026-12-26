"""Maquetas europeias desenhadas a partir de fotografias (ver modelos/mundo/FOTOGRAFIAS.json).
São maquetas do tipo, não levantamentos de um edifício. Usado por mundo_blender.py."""
import math,random
from mathutils import Vector

def build(key,G):
    random.seed(sum(map(ord,key)))
    g=_Kit(G);FN[key](g);g.surroundings(*LAND[key])

class _Kit:
    def __init__(s,G): s.mesh,s.box,s.shade=G['mesh'],G['box'],G['shade'];s.ext=[1e9,-1e9,1e9,-1e9]
    def mark(s,x0,y0,x1,y1):
        e=s.ext;e[0]=min(e[0],x0);e[1]=max(e[1],x1);e[2]=min(e[2],y0);e[3]=max(e[3],y1)
    def vary(s,c,a=.12): return s.shade(c,1+random.choice((-1,-.5,0,.5,1))*a)
    def quad(s,v,c,t=.1):
        "placa com espessura (quatro vértices)"
        s.mesh(v+[(a,b,z-t) for a,b,z in v],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(3,2,6,7),(0,3,7,4)],c)
    # --- faces: 'f' = fachada (y fixo, virada a -y), 's' = empena direita (x fixo, virada a +x)
    def face(s,face,p,u0,u1,z0,z1,d,c):
        if face=='f': s.box(u0,p-d,z0,u1,p+.02,z1,c)
        else: s.box(p-.02,u0,z0,p+d,u1,z1,c)
    def stones(s,x0,y0,x1,y1,z0,z1,c,bw=.6,bh=.3,d=.035,a=.16,keep=.75):
        for f,u0,u1,p in (('f',x0,x1,y0),('s',y0,y1,x1)):
            z=z0;row=0
            while z<z1-.05:
                u=u0-(row%2)*bw/2
                while u<u1:
                    w=bw*random.uniform(.6,1.35)
                    if random.random()<keep:
                        a0,b0=max(u,u0),min(u+w-.05,u1)
                        if b0>a0: s.face(f,p,a0,b0,z,min(z+bh-.05,z1),d*random.uniform(.4,1.4),s.vary(c,a))
                    u+=w
                z+=bh;row+=1
    def walls(s,x0,y0,x1,y1,z0,z1,c,stone=False,**k):
        s.box(x0,y0,z0,x1,y1,z1,c);s.mark(x0,y0,x1,y1)
        if stone: s.stones(x0,y0,x1,y1,z0,z1,c,**k)
    def win(s,f,p,u,z,w=.8,h=1.0,frame='eee8da',glass='2c3a44',shut=None,lintel=None,sill=True,arch=False,grille=False,flowers=False):
        s.face(f,p,u-w/2-.08,u+w/2+.08,z-.08,z+h+.08,.06,frame);s.face(f,p,u-w/2,u+w/2,z,z+h,.075,glass)
        s.face(f,p,u-.025,u+.025,z,z+h,.095,frame);s.face(f,p,u-w/2,u+w/2,z+h*.55,z+h*.55+.04,.095,frame)
        if arch: s.arc(f,p,u,z+h,w/2+.08,.07,frame);s.arc(f,p,u,z+h,w/2,.085,glass)
        if sill: s.face(f,p,u-w/2-.18,u+w/2+.18,z-.18,z-.08,.16,'b9b2a2')
        if lintel: s.face(f,p,u-w/2-.25,u+w/2+.25,z+h+.08,z+h+.3,.1,lintel)
        if shut:
            for k in (-1,1):
                a=u+k*(w/2+.09);s.face(f,p,min(a,a+k*w*.48),max(a,a+k*w*.48),z-.02,z+h+.02,.09,shut)
                for j in (.2,.8): s.face(f,p,min(a,a+k*w*.48),max(a,a+k*w*.48),z+h*j,z+h*j+.05,.11,s.shade(shut,.7))
        if grille:
            for j in range(5): s.face(f,p,u-w/2+j*w/4-.012,u-w/2+j*w/4+.012,z,z+h,.14,'222426')
        if flowers:
            s.face(f,p,u-w/2,u+w/2,z-.3,z-.08,.24,'6b4a30')
            for j in range(9): s.face(f,p,u-w/2+j*w/9,u-w/2+(j+.8)*w/9,z-.1,z+random.uniform(0,.14),.27,random.choice(('b8322e','d4453a','4f7a3a','c0392b')))
    def arc(s,f,p,u,z,r,d,c,n=14):
        pts=[(u+r*math.cos(math.pi*i/n),z+r*math.sin(math.pi*i/n)) for i in range(n+1)]
        v=[(a,p-d,b) for a,b in pts] if f=='f' else [(p+d,a,b) for a,b in pts]
        s.mesh(v,[tuple(range(n+1))],c)
    def door(s,f,p,u,z=0,w=1.1,h=2.1,c='4b2f20',frame='cfc6b2',arch=False,voussoir=False,lintel=None):
        s.face(f,p,u-w/2-.14,u+w/2+.14,z,z+h+(0 if arch else .14),.06,frame);s.face(f,p,u-w/2,u+w/2,z,z+h,.08,c)
        for j in range(1,5): s.face(f,p,u-w/2+j*w/5-.008,u-w/2+j*w/5+.008,z,z+h,.09,s.shade(c,.6))
        if arch:
            s.arc(f,p,u,z+h,w/2+.14,.065,frame);s.arc(f,p,u,z+h,w/2,.085,c)
        if voussoir:
            r=w/2+.34
            for i in range(11):
                a=math.pi*(i+.5)/11;cu,cz=u+r*math.cos(a),z+h+r*math.sin(a)
                s.face(f,p,cu-.13,cu+.13,cz-.15,cz+.15,.1+.02*(i%2),s.vary('cdbf9f',.08))
        if lintel: s.face(f,p,u-w/2-.35,u+w/2+.35,z+h+.1,z+h+.4,.11,lintel)
    # --- coberturas
    def gable(s,x0,y0,x1,y1,z,pitch,c,wall,axis='x',over=.35,kind='tile',t=.16):
        tn=math.tan(math.radians(pitch))
        if axis=='x':
            cy=(y0+y1)/2;H=(y1-y0)/2*tn
            for x in (x0,x1): s.mesh([(x,y0,z),(x,y1,z),(x,cy,z+H)],[(0,1,2)],wall)
            for ye,k in ((y0-over,1),(y1+over,-1)):
                s.slope((x0-over,ye,z-over*tn),(x1+over,ye,z-over*tn),(x1+over,cy,z+H),(x0-over,cy,z+H),c,kind,t)
            s.box(x0-over,cy-.1,z+H-.05,x1+over,cy+.1,z+H+.09,s.shade(c,.8))
        else:
            cx=(x0+x1)/2;H=(x1-x0)/2*tn
            for y in (y0,y1): s.mesh([(x0,y,z),(x1,y,z),(cx,y,z+H)],[(0,1,2)],wall)
            for xe in (x0-over,x1+over):
                s.slope((xe,y0-over,z-over*tn),(xe,y1+over,z-over*tn),(cx,y1+over,z+H),(cx,y0-over,z+H),c,kind,t)
            s.box(cx-.1,y0-over,z+H-.05,cx+.1,y1+over,z+H+.09,s.shade(c,.8))
        s.mark(x0-over,y0-over,x1+over,y1+over)
        return z+H
    def slope(s,a,b,c_,d,col,kind,t):
        "água da cobertura: a-b beiral, d-c cumeeira (ou ponto)"
        a,b,c_,d=map(Vector,(a,b,c_,d));s.quad([tuple(a),tuple(b),tuple(c_),tuple(d)],s.shade(col,.85),t)
        run=((d-a).length+(c_-b).length)/2;wide=(b-a).length
        rows=max(3,int(run/{'tile':.42,'slate':.5,'thatch':.55,'board':.6}[kind]))
        up=Vector((0,0,1))
        for r in range(rows):
            v0,v1=r/rows,(r+1.12)/rows;v1=min(v1,1)
            p0,q0,p1,q1=a.lerp(d,v0),b.lerp(c_,v0),a.lerp(d,v1),b.lerp(c_,v1)
            if kind=='thatch':
                col2=s.vary(col,.09);s.quad([tuple(x+up*.11) for x in (p0,q0)]+[tuple(q1+up*.02),tuple(p1+up*.02)],col2,.1);continue
            n=max(1,int((q0-p0).length/(.3 if kind=='tile' else .55)));off=(r%2)*.5 if kind=='slate' else 0
            for i in range(n):
                u0,u1=max(0,(i-off)/n),min(1,(i+1-off)/n-(.012 if kind=='slate' else .25/n))
                pts=[p0.lerp(q0,u0),p0.lerp(q0,u1),p1.lerp(q1,u1),p1.lerp(q1,u0)]
                h=(.07,.05) if kind!='tile' else (.09,.06)
                s.quad([tuple(pts[0]+up*h[0]),tuple(pts[1]+up*h[0]),tuple(pts[2]+up*.02),tuple(pts[3]+up*.02)],s.vary(col,.14 if kind=='slate' else .08),.05)
    def hip(s,x0,y0,x1,y1,z,pitch,c,over=.5,kind='tile',t=.16):
        a,b,cc,d=x0-over,y0-over,x1+over,y1+over;tn=math.tan(math.radians(pitch));z0=z-over*tn;r=min(cc-a,d-b)/2;top=z0+r*tn
        if cc-a>=d-b: p,q=(a+r,(b+d)/2,top),(cc-r,(b+d)/2,top)
        else: p,q=((a+cc)/2,b+r,top),((a+cc)/2,d-r,top)
        A,B,C,D=(a,b,z0),(cc,b,z0),(cc,d,z0),(a,d,z0)
        if cc-a>=d-b:
            for v in ((A,B,q,p),(C,D,p,q),(B,C,q,q),(D,A,p,p)): s.slope(*v,c,kind,t)
        else:
            for v in ((A,B,p,p),(B,C,q,p),(C,D,q,q),(D,A,p,q)): s.slope(*v,c,kind,t)
        s.mark(a,b,cc,d);return top
    def timber(s,f,p,u0,u1,z0,z1,c,bay=1.0,cross=True):
        n=max(1,round((u1-u0)/bay))
        for j in range(n+1):
            u=u0+(u1-u0)*j/n;s.face(f,p,u-.07,u+.07,z0,z1,.07,c)
        for z in (z0,(z0+z1)/2,z1-.14): s.face(f,p,u0,u1,z,z+.14,.08,c)
        if cross:
            for j in range(n):
                if j in (0,n-1) or j%3==1: s.brace(f,p,u0+(u1-u0)*j/n,u0+(u1-u0)*(j+1)/n,z0,(z0+z1)/2,c,j%2)
    def brace(s,f,p,u0,u1,z0,z1,c,flip=0):
        a,b=(u0,u1) if not flip else (u1,u0);k=.09
        P=lambda u,z:(u,p-.078,z) if f=='f' else (p+.078,u,z)
        s.mesh([P(a-k,z0),P(a+k,z0),P(b+k,z1),P(b-k,z1)],[(0,1,2,3)],c)
    def chimney(s,x,y,z,c='8a7a68',h=1.3,cap=True,w=.34):
        s.box(x-w,y-w,z-1.2,x+w,y+w,z+h,c)
        if cap:
            s.box(x-w-.1,y-w-.1,z+h,x+w+.1,y+w+.1,z+h+.1,s.shade(c,.7))
            s.box(x-w*.6,y-w*.6,z+h+.1,x+w*.6,y+w*.6,z+h+.35,'8f4f38')
    def rail(s,x0,x1,y,z,c='3a2a1e',step=.17,h=.95):
        s.box(x0,y-.05,z+h,x1,y+.05,z+h+.08,c);x=x0
        while x<=x1+.01: s.box(x-.025,y-.025,z,x+.025,y+.025,z+h,c);x+=step
    def stairs(s,x0,x1,y0,y1,top,c):
        "escada exterior encostada à fachada, sobe no sentido de x"
        n=max(4,int(top/.2))
        for i in range(n): s.box(x0+(x1-x0)*i/n,y0,0,x0+(x1-x0)*(i+1)/n,y1,top*(i+1)/n,s.vary(c,.08))
        s.mark(min(x0,x1),y0,max(x0,x1),y1)
    def cyl(s,cx,cy,r0,r1,z0,z1,c,n=28,ry=1):
        a=[(cx+r0*math.cos(2*math.pi*i/n),cy+r0*ry*math.sin(2*math.pi*i/n),z0) for i in range(n)]
        b=[(cx+r1*math.cos(2*math.pi*i/n),cy+r1*ry*math.sin(2*math.pi*i/n),z1) for i in range(n)]
        s.mesh(a+b,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n,2*n))],c);s.mark(cx-r0,cy-r0*ry,cx+r0,cy+r0*ry)
    def roundstones(s,cx,cy,r0,r1,z0,z1,c,bh=.22,a=.18,ry=1):
        rows=max(1,int((z1-z0)/bh))
        for k in range(rows):
            r=r0+(r1-r0)*(k+.5)/rows;z=z0+(z1-z0)*k/rows;n=max(6,int(2*math.pi*r/.45));o=random.random()
            for i in range(n):
                t0,t1=2*math.pi*(i+o)/n,2*math.pi*(i+o+.86)/n;rr=r+random.uniform(.02,.09)
                P=lambda t,q,zz:(cx+q*math.cos(t),cy+q*ry*math.sin(t),zz)
                col=s.vary(c,a);zt=z+(z1-z0)/rows*.86
                s.mesh([P(t0,rr,z),P(t1,rr,z),P(t1,rr,zt),P(t0,rr,zt),P(t0,r-.05,z),P(t1,r-.05,z),P(t1,r-.05,zt),P(t0,r-.05,zt)],[(0,1,2,3),(3,2,6,7),(1,5,6,2),(0,3,7,4)],col)
    # --- envolvente
    def blob(s,x,y,z,r,c,sz=.8):
        n=9;rows=[(-.8,.55),(-.3,.95),(.25,1),(.72,.68),(.98,.2)];prev=None
        for k,(h,w) in enumerate(rows):
            cur=[(x+r*w*math.cos(2*math.pi*(i+.5*(k%2))/n)*random.uniform(.85,1.15),y+r*w*math.sin(2*math.pi*(i+.5*(k%2))/n)*random.uniform(.85,1.15),z+r*sz*h) for i in range(n)]
            if prev: s.mesh(prev+cur,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],s.vary(c,.07))
            prev=cur
        s.mesh(prev,[tuple(range(n))],c)
    def tree(s,x,y,kind):
        if kind=='cypress':
            s.box(x-.09,y-.09,0,x+.09,y+.09,.6,'5a4028');s.cyl(x,y,.55,.62,.4,2.2,'34502f',10);s.cyl(x,y,.62,.02,2.2,5.6,'34502f',10)
        elif kind=='palm':
            for i in range(14): s.box(x-.13+i*.012,y-.13,i*.34,x+.13+i*.012,y+.13,i*.34+.3,'8a7252' if i%2 else '7a6246')
            top=(x+.17,y,4.8)
            for i in range(9):
                a=2*math.pi*i/9;d=Vector((math.cos(a),math.sin(a),0));q=Vector((-d.y,d.x,0))*.28;o=Vector(top)
                m=o+d*1.1+Vector((0,0,.45));e=o+d*2.1+Vector((0,0,-.5))
                s.mesh([tuple(o),tuple(m-q),tuple(e),tuple(m+q)],[(0,1,2,3)],'4f7a35')
        else:
            h,r,c={'oak':(2.2,1.9,'4d6b33'),'olive':(1.1,1.15,'7d8a62'),'plane':(2.8,1.8,'6b8240'),'pine':(2.6,1.3,'3a5a34'),'fruit':(1.3,1.0,'58793a')}[kind]
            s.box(x-.14,y-.14,0,x+.14,y+.14,h,'6a5238')
            s.blob(x,y,h+r*.45,r,c)
            for _ in range(4):
                a=random.uniform(0,6.28);s.blob(x+r*.65*math.cos(a),y+r*.65*math.sin(a),h+r*.45+random.uniform(-.35,.4),r*.55,c)
    def drystone(s,x0,y0,x1,y1,c='8f887a',h=.8):
        d=Vector((x1-x0,y1-y0,0));n=max(1,int(d.length/.55))
        for i in range(n):
            p=Vector((x0,y0,0))+d*((i+.5)/n)
            s.blob(p.x,p.y,h*.28,.36,s.vary(c),1.0);s.blob(p.x+random.uniform(-.1,.1),p.y,h*.72,.29,s.vary(c),.9)
        s.mark(min(x0,x1)-.3,min(y0,y1)-.3,max(x0,x1)+.3,max(y0,y1)+.3)
    def surroundings(s,ground,trees,wall=None,bush='4f6b34',rocks=0,water=None):
        x0,x1,y0,y1=s.ext;m=max(2.6,(x1-x0)*.16);a,b,c,d=x0-m,x1+m,y0-m,y1+m
        cx,cy=(a+b)/2,(c+d)/2;n=40
        v=[(cx+(b-a)*.66*math.cos(2*math.pi*i/n)*random.uniform(.93,1.05),cy+(d-c)*.7*math.sin(2*math.pi*i/n)*random.uniform(.93,1.05),0) for i in range(n)]
        s.mesh(v,[tuple(range(n))],ground)
        if water: s.quad([(a-1,c-.4,.04),(b+1,c-.4,.04),(b+1,c+.9,.04),(a-1,c+.9,.04)],water,.02)
        for i in range(int((x1-x0)*1.6)):
            x=random.uniform(a,b);y=random.uniform(c,d)
            if not(x0-.8<x<x1+.8 and y0-.8<y<y1+.8): s.blob(x,y,.06,random.uniform(.08,.2),s.vary(ground,.2),.5)
        for i,k in enumerate(trees):
            # atrás e aos lados, para não taparem as fachadas
            x,y=[(a+.3,d-.4),(b-.2,cy+(d-c)*.3),(a-.2,cy-(d-c)*.1),(cx+(b-a)*.18,d+.3),(b+.3,c+.6),(cx-(b-a)*.25,d+.5)][i%6]
            s.tree(x,y,k)
        for x,y in ((a+.8,c+1),(b-.6,d-1.4),(x0-1,y1+.3),(x1+1.2,y0-.2)):
            s.blob(x,y,.25,.42,bush);s.blob(x+.5,y+.2,.18,.3,bush)
        for i in range(rocks): s.blob(random.choice((a,b))+random.uniform(-.5,.9),random.uniform(c,d),.2,random.uniform(.3,.8),'a9a298',.65)
        if wall: s.drystone(a,d-.2,cx,d+.2,wall);s.drystone(b,cy-1,b,d-1,wall)
        for i in range(5): s.box(cx-.45+random.uniform(-.12,.12),y0-.7-i*.62,0,cx+.45,y0-.25-i*.62,.03,'b3a68a')

# ---------------------------------------------------------------- tipos
def barraca(g):
    w,l=5.2,9
    g.walls(-w/2,-l/2,w/2,l/2,0,2.5,'f4f1e8')
    top=g.gable(-w/2,-l/2,w/2,l/2,2.5,56,'a88a4c','f4f1e8','y',over=.45,kind='thatch',t=.32)
    y=-l/2
    g.door('f',y,-.55,w=1.05,h=2.0,c='3f6b80',frame='5b87a0');g.win('f',y,1.35,.9,.7,.85,frame='5b87a0')
    g.win('f',y,0,3.2,.6,.7,frame='5b87a0');g.face('f',y,-w/2,w/2,0,.45,.03,'9fb3bd')
    for u in (-2.4,1.2): g.win('s',w/2,u,.9,.7,.85,frame='5b87a0')
    # cruz na cumeeira, nas duas empenas
    for yy in (y-.45,l/2+.45): g.box(-.05,yy-.05,top,.05,yy+.05,top+1.0,'e8e4d8');g.box(-.35,yy-.05,top+.62,.35,yy+.05,top+.72,'e8e4d8')
    g.chimney(w/2-.7,1.5,3.6,'f4f1e8',h=1.1,cap=False,w=.26)

def palloza(g):
    st='9d968a'
    g.cyl(0,0,6.4,6.4,0,2.1,st,ry=.78);g.roundstones(0,0,6.4,6.4,0,2.1,st,.3,ry=.78)
    g.door('f',-4.99,-1.2,w=1.1,h=1.7,frame='b9b0a0',lintel='c5bfb2')
    for u in (1.3,2.9): g.win('f',-4.9,u,.9,.55,.65,frame='d8d2c4')
    # colmo em camadas, cume arredondado e desviado
    rows=13
    for k in range(rows):
        a,b=k/rows,(k+1)/rows;r=lambda t:7.0*(1-t**1.35)+.25
        g.cyl(.9*a,0,r(a)+.1,r(b),2.0+4.6*a,2.0+4.6*b+.03,g.vary('a89058',.09),36,ry=.8)
    g.box(-2.3,-4.4,3.0,-1.5,-3.3,3.55,'3a2a1e');g.gable(-2.4,-4.5,-1.4,-3.0,3.55,42,'9a824e','8a7248','y',over=.15,kind='thatch',t=.12)
    # hórreo ao lado, sobre pés
    for x in (8.4,10.2):
        for y in (-1.2,1.0): g.box(x-.18,y-.18,0,x+.18,y+.18,1.3,st);g.box(x-.34,y-.34,1.3,x+.34,y+.34,1.45,'c5bfb2')
    g.walls(8.0,-1.5,10.6,1.3,1.45,3.1,'8a6a48')
    for i in range(9): g.face('f',-1.5,8.05+i*.29,8.1+i*.29,1.45,3.1,.04,'5a4028')
    g.gable(8.0,-1.5,10.6,1.3,3.1,45,'a89058','8a6a48','y',kind='thatch',t=.22)

def masia(g):
    st='c4a87e';w,d=13,11
    g.walls(-w/2,-d/2,w/2,d/2,0,8.1,st,stone=True,keep=.5)
    g.gable(-w/2,-d/2,w/2,d/2,8.1,21,'b0603f',st,'y',over=.55)
    y=-d/2
    g.door('f',y,0,w=1.6,h=1.9,voussoir=True,frame='bfae8c')
    for u in (-3.6,3.6): g.win('f',y,u,1.1,.8,.8,lintel='d8c9a6',grille=True,frame='d8c9a6')
    for u in (-3.4,0,3.4): g.win('f',y,u,3.9,1.0,1.45,shut='6b4a30',lintel='d8c9a6',frame='d8c9a6')
    g.box(-.9,y-.7,3.72,.9,y,3.86,'bfae8c');g.rail(-.88,.88,y-.66,3.86,'26282a',.13)
    for u in (-3.4,0,3.4): g.win('f',y,u,6.35,.8,.6,arch=True,frame='d8c9a6',sill=False)
    for u in (-2.8,.2,3.0): g.win('s',w/2,u,6.35,.7,.6,arch=True,frame='d8c9a6',sill=False)
    for u in (-2.8,.2,3.0): g.win('s',w/2,u,3.9,.8,1.1,lintel='d8c9a6',frame='d8c9a6')
    g.win('s',w/2,-1,1.2,.6,.7,grille=True,frame='d8c9a6')
    g.chimney(2.6,1,9.6,'b59a72')
    g.walls(w/2,-1.5,w/2+5,d/2,0,3.2,st,stone=True,keep=.5)
    for u in (w/2+1.4,w/2+3.6): g.door('f',-1.5,u,w=1.5,h=1.8,arch=True,c='3a2a1e')
    g.gable(w/2,-1.5,w/2+5,d/2,3.2,20,'a85a3a',st,'x')
    g.drystone(-w/2-3.5,y-2.6,-1.8,y-2.6,'b59f7c',1.0)

def pasiega(g):
    st='9e988a';w,d=7,9.5;y=-d/2
    g.walls(-w/2,y,w/2,d/2,0,4.4,st,stone=True,bw=.55,bh=.3,keep=.9,a=.2)
    g.gable(-w/2,y,w/2,d/2,4.4,23,'8e8a80',st,'y',over=.45,kind='slate',t=.2)
    g.door('f',y,1.3,w=1.15,h=1.85,lintel='b9b3a4',frame='7d776a')
    # entrada do palheiro, no andar de cima, por patim de pedra
    g.door('f',y,-1.4,z=2.35,w=1.1,h=1.65,lintel='b9b3a4',frame='7d776a')
    g.box(-2.4,y-1.2,2.15,-.4,y,2.35,'a8a294');g.stairs(-w/2-2.6,-2.4,y-1.15,y-.05,2.3,st)
    g.win('f',y,1.4,3.0,.55,.55,frame='7d776a',lintel='b9b3a4');g.win('f',y,0,4.75,.45,.4,frame='7d776a',sill=False)
    for u in (-2,1.8): g.win('s',w/2,u,1.1,.45,.5,frame='7d776a',lintel='b9b3a4')
    g.win('s',w/2,.2,3.0,.6,.6,frame='7d776a',lintel='b9b3a4')

def casona(g):
    st='cbb896';w,d=13,10;y=-d/2
    g.walls(-w/2,y,w/2,d/2,0,6.4,st,stone=True,bw=.9,bh=.38,keep=.35,a=.09,d=.02)
    g.hip(-w/2,y,w/2,d/2,6.4,23,'a85438',over=.75)
    # corta-fogos (muros salientes) e solana entre eles
    for x in (-w/2,w/2-.55): g.walls(x,y-1.25,x+.55,y,0,6.2,st,stone=True,bw=.5,bh=.38,keep=.4,a=.09)
    g.box(-w/2+.55,y-1.2,3.05,w/2-.55,y,3.22,'6a4a32');g.rail(-w/2+.55,w/2-.55,y-1.12,3.22,'4a2e1c',.2)
    for u in (-3.9,-1.3,1.3,3.9): g.box(u-.08,y-1.18,3.22,u+.08,y-1.02,6.0,'5a3a24')
    g.box(-w/2+.55,y-1.2,5.9,w/2-.55,y-1.0,6.05,'5a3a24')
    for u in (-4,-1.35,1.35,4): g.win('f',y,u,3.45,.95,1.7,shut='6b4a30',frame='d8ccb0',sill=False)
    # soportal de arcos no rés-do-chão
    for u in (-3.5,0,3.5): g.door('f',y,u,w=2.3,h=1.6,arch=True,c='3a2c22',frame='d8ccb0')
    for u in (-3,0,3):
        g.win('s',w/2,u,3.9,.9,1.25,frame='d8ccb0',lintel='d8ccb0');g.win('s',w/2,u,1.2,.7,.8,frame='d8ccb0',grille=True)
    g.face('f',y,-.5,.5,6.05,6.35,.12,'d8ccb0');g.chimney(3.6,1.4,7.8,'b9a684')

def alqueria(g):
    wh='f1ebdc';y=-4.5
    g.walls(-6,y,3,4.5,0,5.8,wh);g.gable(-6,y,3,4.5,5.8,22,'b0603f',wh,'x',over=.45)
    g.walls(3,y-.6,7.2,3.4,0,8.4,'ece3cd');g.hip(3,y-.6,7.2,3.4,8.4,22,'a85a3a',over=.45)
    g.face('f',y,-6,3,0,.55,.04,'b7a98c');g.face('f',y-.6,3,7.2,0,.55,.04,'b7a98c')
    g.door('f',y,-1.5,w=1.5,h=2.0,arch=True,frame='c9b893')
    for u in (-4.6,1.4): g.win('f',y,u,1.1,.85,1.15,grille=True)
    for u in (-4.6,-1.5,1.4): g.win('f',y,u,3.6,.85,1.25,shut='3f5f4a')
    # secadouro: fiada de vãos pequenos sob o beiral
    for i in range(9): g.door('f',y,-5.4+i*.98,z=5.0,w=.5,h=.45,c='3a2c22',frame=wh,arch=True)
    for z in (1.2,3.8): g.win('f',y-.6,5.1,z,.8,1.1,grille=z<2)
    for u in (-2,1.6): g.win('s',7.2,u,3.6,.7,.95)
    # torreta do secadouro com galeria de arcos acima da fachada
    for u in (3.75,4.75,5.75,6.6): g.door('f',y-.6,u,z=6.5,w=.6,h=.85,arch=True,c='3a2c22',frame='d8ccb0')
    for u in (-2.4,-1,.4,1.8): g.door('s',7.2,u,z=6.5,w=.8,h=.85,arch=True,c='3a2c22',frame='d8ccb0')
    g.chimney(-3.8,1,7.2,wh)

def pizarra(g):
    sl='5b5750';w,d=8.5,7.5;y=-d/2
    g.walls(-w/2,y,w/2,d/2,0,4.4,sl,stone=True,bw=.42,bh=.16,keep=.95,a=.26,d=.05)
    g.gable(-w/2,y,w/2,d/2,4.4,25,'4a4d51',sl,'x',over=.4,kind='slate',t=.2)
    g.door('f',y,-1.6,w=1.15,h=1.95,frame='6a4a30',lintel='7a5636')
    g.win('f',y,1.8,1.2,.65,.7,frame='7a5636',lintel='7a5636');g.win('f',y,-1.5,2.9,.7,.8,frame='7a5636',lintel='7a5636');g.win('f',y,1.8,2.9,.7,.8,frame='7a5636',lintel='7a5636')
    g.win('s',w/2,0,2.9,.6,.7,frame='7a5636',lintel='7a5636')
    # forno saliente e corte
    g.cyl(w/2+.2,1.2,1.3,1.25,0,1.5,sl,18);g.roundstones(w/2+.2,1.2,1.3,1.25,0,1.5,sl,.18,.26);g.cyl(w/2+.2,1.2,1.4,.2,1.5,2.3,'4a4d51',18)
    g.walls(-w/2-3.8,-1,-w/2,d/2,0,2.4,sl,stone=True,bw=.4,bh=.16,keep=.95,a=.26);g.gable(-w/2-3.8,-1,-w/2,d/2,2.4,24,'4a4d51',sl,'x',kind='slate')
    for x in (1.6,3.2): g.walls(x,y-2.8,x+.55,y-2.25,0,2.3,sl,stone=True,bw=.3,bh=.16,keep=1,a=.26)
    g.gable(1.5,y-2.9,3.85,y-2.15,2.3,28,'4a4d51',sl,'x',over=.25,kind='slate')
    g.chimney(-2.6,.6,6.0,sl,h=.9)

def longere(g):
    st='bdb5a4';w,d=19,6;y=-d/2
    g.walls(-w/2,y,w/2,d/2,0,2.9,st,stone=True,keep=.6,a=.13)
    g.gable(-w/2,y,w/2,d/2,2.9,46,'4f545b',st,'x',over=.25,kind='slate')
    R='8c2f2a'
    for u,wd in ((-6.6,False),(-2,True),(4.6,False)): g.door('f',y,u,w=1.2 if not wd else 2.0,h=2.15,c=R,frame='d9d3c4',arch=wd,lintel=None if wd else 'd9d3c4')
    for u in (-8.4,-4.8,.4,2.6,6.6,8.4): g.win('f',y,u,.95,.75,1.05,frame='d9d3c4',lintel='d9d3c4',glass='33414a')
    for u in (-5.6,1.4,6.2):
        g.box(u-.65,y-.05,2.9,u+.65,y+1.6,4.15,st);g.win('f',y-.05,u,3.1,.65,.8,frame='d9d3c4');g.gable(u-.65,y-.1,u+.65,y+2.2,4.15,48,'4f545b',st,'y',over=.12,kind='slate',t=.1)
    for x in (-w/2+.45,w/2-.45): g.chimney(x,0,6.0,'b0a794',h=.8,w=.42)
    g.win('s',w/2,0,3.5,.55,.65,frame='d9d3c4')

def mas(g):
    st='d9bf8e';y=-4.2
    g.walls(-8,y,6,4.2,0,6.4,st,stone=True,keep=.25,a=.08);g.gable(-8,y,6,4.2,6.4,19,'bd7048',st,'x',over=.4)
    g.walls(6,y,10,4.2,0,4.4,'d4b886');g.gable(6,y,10,4.2,4.4,19,'b56840','d4b886','x',over=.3)
    S='7a8c8a'
    g.door('f',y,-1,w=1.4,h=2.2,c='6a3f2c',frame='e8ddc2',arch=True)
    for u in (-6.2,-3.6,1.8,4.2): g.win('f',y,u,1.0,.85,1.2,shut=S,frame='e8ddc2');g.win('f',y,u,3.6,.85,1.2,shut=S,frame='e8ddc2')
    g.win('f',y,-1,3.6,.85,1.2,shut=S,frame='e8ddc2')
    for u in (-5,-1,3): g.win('f',y,u,5.45,.55,.45,frame='e8ddc2',sill=False)
    g.door('f',y,8,w=2.2,h=1.9,c='6a3f2c',arch=True,frame='e8ddc2');g.win('s',10,0,2.9,.7,.7,shut=S)
    for u in (-2,1.6): g.win('s',6,u,4.9,.5,.6,frame='e8ddc2')
    g.chimney(-5,.8,7.6,'d0b482');g.chimney(3,.8,7.6,'d0b482')
    for x in (-8.5,-5,4.5,8): g.tree(x,y-4,'plane')

def alsace(g):
    wh='efe2bf';br='53301f';w,d=8,10;y=-d/2
    g.walls(-w/2,y,w/2,d/2,0,.8,'b08872',stone=True,bh=.26,keep=.8)
    g.walls(-w/2,y,w/2,d/2,.8,6.0,wh)
    for z0,z1 in ((.8,3.4),(3.4,6.0)):
        g.timber('f',y,-w/2+.07,w/2-.07,z0,z1,br,1.0);g.timber('s',w/2,y+.07,d/2-.07,z0,z1,br,1.25)
    top=g.gable(-w/2,y,w/2,d/2,6.0,54,'8e4634',wh,'y',over=.55)
    # enxaimel na empena e telheiros por piso
    for z,hw in ((6.0,3.9),(7.9,2.5),(9.6,1.3)):
        g.face('f',y,-hw,hw,z,z+.14,.09,br)
    for u in (-2.6,-1.3,0,1.3,2.6): g.face('f',y,u-.07,u+.07,6.0,top-abs(u)*1.4-.2,.07,br)
    g.brace('f',y,-2.6,-1.3,6.1,7.8,br,0);g.brace('f',y,1.3,2.6,6.1,7.8,br,1)
    for z in (3.3,5.9): g.slope((-w/2-.35,y-.75,z-.22),(w/2+.35,y-.75,z-.22),(w/2+.35,y,z+.2),(-w/2-.35,y,z+.2),'8e4634','tile',.1)
    for u in (-2.4,0,2.4): g.win('f',y,u,1.55,.85,1.15,shut='6a3f2c',flowers=True,sill=False)
    for u in (-2.4,0,2.4): g.win('f',y,u,4.1,.85,1.15,flowers=True,sill=False)
    for u in (-.65,.65): g.win('f',y,u,6.55,.7,.95,flowers=True,sill=False)
    g.win('f',y,0,8.4,.55,.7)
    g.door('s',w/2,-2.8,z=0,w=1.1,h=2.25,c='6a3f2c',frame=br)
    for u in (-.2,2.8): g.win('s',w/2,u,1.55,.85,1.1,shut='6a3f2c');g.win('s',w/2,u,4.1,.85,1.1)
    g.chimney(1.6,1.5,8.9,'9a5a44')

def basque(g):
    wh='f6f2e8';R='8e2b24';y=-7
    g.walls(-7,y,6,7,0,5.6,wh)
    # empena larga e assimétrica virada a nascente: uma água mais comprida
    cx,H=-1.2,8.6;zl,zr=4.6,5.6
    g.mesh([(-7,y,5.6),(6,y,5.6),(cx,y,H)],[(0,1,2)],wh);g.mesh([(-7,7,5.6),(6,7,5.6),(cx,7,H)],[(0,1,2)],wh)
    k=(H-5.6)/(cx+7)
    g.slope((-7.8,y-.9,5.6-.8*k),(-7.8,7.4,5.6-.8*k),(cx,7.4,H),(cx,y-.9,H),'b0573a','tile',.2)
    k=(H-5.6)/(6-cx)
    g.slope((6.8,7.4,5.6-.8*k),(6.8,y-.9,5.6-.8*k),(cx,y-.9,H),(cx,7.4,H),'b0573a','tile',.2)
    g.mark(-7.8,y-.9,6.8,7.4)
    for z in (2.9,4.3,5.55): g.face('f',y,-7,6,z,z+.17,.07,R)
    for i in range(16):
        u=-6.6+i*.82
        g.face('f',y,u-.06,u+.06,3.0,min(5.6+(u+7)*(H-5.6)/(cx+7) if u<cx else 5.6+(6-u)*(H-5.6)/(6-cx),7.6)-.1,.06,R)
    for x,z in ((-7,0),(5.6,0)):
        for j in range(9): g.face('f',y,x+(0 if x<0 else -.1*(j%2)),x+.4+(.1*(j%2) if x<0 else 0),j*.32,j*.32+.28,.06,'c6ad8c')
    # lorio: entrada recolhida em arco
    g.door('f',y,-1.2,w=2.6,h=1.7,arch=True,c='2e241e',frame='c6ad8c');g.door('f',y-.02,-1.2,w=1.2,h=1.9,c=R,frame='c6ad8c')
    for u in (-5,3.6): g.win('f',y,u,1.0,.9,1.15,shut=R,frame=R)
    for u in (-4.6,-1.2,2.6): g.win('f',y,u,3.5,.95,1.25,shut=R,frame=R)
    for u in (-2.2,-.2): g.win('f',y,u,6.0,.65,.8,shut=R,frame=R)
    g.win('s',6,-2,3.5,.6,.8,shut=R,frame=R);g.win('s',6,3,1.2,.5,.6,frame=R)  # fachadas secundárias quase cegas
    g.chimney(2.4,1,7.8,wh)

def buron(g):
    st='8b867a';y=-3.2
    g.walls(-6,y,5,3.2,0,2.0,st,stone=True,bw=.75,bh=.34,keep=.95,a=.22,d=.08)
    g.gable(-6,y,5,3.2,2.0,38,'6f706c',st,'x',over=.25,kind='slate',t=.28)
    g.stones(-6,y,5,3.2,2.0,2.3,st)
    g.door('f',y,-2.2,w=1.1,h=1.65,lintel='b3ada0',frame='6f6a5e');g.win('f',y,1.4,.8,.55,.55,frame='6f6a5e',lintel='b3ada0');g.win('f',y,3.4,.8,.45,.45,frame='6f6a5e',lintel='b3ada0')
    # boca da cave abobadada, na empena
    g.door('s',5,-.4,w=1.9,h=.6,arch=True,c='1d1813',frame='9d978a',voussoir=False)
    g.chimney(-5.4,0,4.6,st,h=.6,w=.45,cap=False)
    for i in range(26): g.blob(random.uniform(-7,6),random.uniform(3.3,5.2),random.uniform(.2,.9),random.uniform(.6,1.3),'6f7f46',.65)

def borie(g):
    st='b9ad92';L,D,H=16,6.6,4.25;n=22
    for k in range(n):
        t=k/n;w=D/2*math.cos(t*math.pi/2*.86)**.8;l=L/2-(D/2-w)*.85;z=H*k/n
        g.box(-l+.12,-w+.12,z,l-.12,w-.12,z+H/n,g.shade(st,.8))
        g.stones(-l,-w,l,w,z,z+H/n,st,bw=.55,bh=H/n+.03,d=.07,a=.2,keep=.97)
    g.box(-l-.1,-.35,H,l+.1,.35,H+.22,'9d9278');g.mark(-L/2,-D/2,L/2,D/2)
    y=-D/2-.12
    g.door('f',y,0,w=1.0,h=1.45,c='241c14',frame='cdc3a8',lintel='ded5bc');g.win('f',y,4.6,.7,.35,.45,frame='a09578',sill=False)
    g.drystone(-10,-6.2,-2,-6.2,st,1.0);g.drystone(2,-6.2,9.5,-6.2,st,1.0);g.drystone(-10,-6.2,-10,3,st,1.0)

def bresse(g):
    br='b4684a';wd='5a3a26';w,d=22,7.5;y=-d/2
    g.walls(-w/2,y,w/2,d/2,0,4.6,'d9c29a')
    g.walls(-w/2,y,w/2,d/2,0,.9,br,stone=True,bw=.35,bh=.14,keep=1,a=.12,d=.02)
    for f,p,a,b in (('f',y,-w/2+.07,w/2-.07),('s',w/2,y+.07,d/2-.07)):
        g.timber(f,p,a,b,.9,2.8,wd,1.35);g.timber(f,p,a,b,2.8,4.6,wd,1.35,False)
    g.hip(-w/2,y,w/2,d/2,4.6,38,'8d5240',over=1.5)
    # galeria de madeira sob o beiral e espigas de milho penduradas
    g.box(-w/2,y-1.2,2.75,w/2,y,2.9,wd);g.rail(-w/2,w/2,y-1.12,2.9,wd,.3,.85)
    for i in range(8):
        u=-w/2+.1+i*(w-.2)/7;g.box(u-.09,y-1.2,0,u+.09,y-1.02,4.1,wd)
    for i in range(40):
        u=-w/2+1+i*.3
        if i%8<5: g.box(u,y-1.24,2.25+random.uniform(-.05,.05),u+.17,y-1.12,2.74,g.vary('d9a02c',.12))
    for u,z in ((-7,0),(0,0),(7,0)): g.door('f',y,u,w=1.4,h=2.1,c=wd,frame=wd)
    for u in (-9,-4.6,-2.4,2.4,4.6,9): g.win('f',y,u,1.15,.75,1.0,frame=wd)
    for u in (-6,-1,4,8): g.win('f',y,u,3.3,.65,.8,frame=wd)
    # chaminé sarracena
    g.box(-4.6,-.5,6.0,-3.6,.5,8.4,br)
    for x in (-4.6,-3.75):
        for yy in (-.5,.35): g.box(x,yy,8.4,x+.15,yy+.15,9.1,br)
    g.hip(-4.6,-.5,-3.6,.5,9.1,62,'7a4434',over=.22);g.box(-4.15,-.04,10.2,-4.07,.04,10.8,'3a3a3a')

def lande(g):
    wh='ece2c8';wd='6a4430';br='b8735a';y=-5.5
    g.walls(-7,y+2,7,5.5,0,2.9,wh)
    for x0,x1 in ((-7,-3.6),(3.6,7)): g.walls(x0,y,x1,y+2,0,2.9,wh)
    top=g.gable(-7,y,7,5.5,2.9,27,'b0603f',wh,'y',over=.9)
    for x0,x1 in ((-7,-3.6),(3.6,7)): g.timber('f',y,x0+.07,x1-.07,0,2.9,wd,1.1)
    g.timber('f',y+2,-3.6,3.6,0,2.9,wd,1.2,False)
    # estandad: alpendre recolhido na empena nascente
    g.box(-3.7,y-.02,2.72,3.7,y+.18,2.95,wd)
    for u in (-1.2,1.2): g.box(u-.11,y,0,u+.11,y+.22,2.75,wd)
    g.door('f',y+2,0,w=1.5,h=2.2,c='4a5a48',frame=wd)
    for u in (-2.3,2.3): g.win('f',y+2,u,.9,.85,1.1,shut='7a8f9a',frame=wd)
    for u in (-5.3,5.3): g.win('f',y,u,.9,.85,1.1,shut='7a8f9a',frame=wd)
    for i,u in enumerate((-4.2,-2.8,-1.4,0,1.4,2.8,4.2)): g.face('f',y,u-.07,u+.07,3.0,top-abs(u)*.5-.3,.07,wd)
    g.face('f',y,-4.6,4.6,4.1,4.24,.08,wd);g.win('f',y,0,4.45,.7,.75,frame=wd,shut='7a8f9a')
    for u in (-2.8,.4,3.4):
        g.win('s',7,u,.9,.85,1.1,shut='7a8f9a',frame=wd)
    g.stones(-7,y,7,5.5,0,.5,br,bw=.3,bh=.13,keep=1)
    g.chimney(-2.6,1.4,4.6,br)
    g.tree(-10,y-1.5,'oak')

def trullo(g):
    wh='f0ebe0';rc='8b857a'
    for cx,cy,a,H in ((0,0,2.7,4.4),(-4.6,.9,1.9,3.2),(3.9,1.2,1.6,2.7)):
        g.walls(cx-a,cy-a,cx+a,cy+a,0,2.3,wh);n=20
        for k in range(n):
            r=a*1.12*(1-(k/n)**1.15*.9);r2=a*1.12*(1-((k+1)/n)**1.15*.9);z=2.3+H*k/n
            g.cyl(cx,cy,r+.04,r2,z,z+H/n,g.vary(rc,.1),24)
        z=2.3+H;g.cyl(cx,cy,a*.16,a*.14,z,z+.3,wh,12);g.cyl(cx,cy,a*.14,a*.05,z+.3,z+.55,wh,12);g.blob(cx,cy,z+.78,a*.09,wh,1)
        g.box(cx-a-.08,cy-a-.08,2.2,cx+a+.08,cy+a+.08,2.34,'d8d2c4')
    g.door('f',-2.7,0,w=1.2,h=1.65,arch=True,c='4a5a6a',frame='d8d2c4')
    g.win('f',-1.0,-4.6,1.1,.55,.6,frame='4a5a6a');g.win('s',2.7,0,1.1,.6,.65,frame='d8d2c4');g.win('f',-.4,3.9,1.0,.45,.55,frame='4a5a6a')
    g.chimney(1.9,1.9,3.2,wh,h=.7,w=.22)
    g.drystone(-8,-5,-2,-5,'bdb6a6',.9);g.drystone(2,-5,8,-5,'bdb6a6',.9)

def dammuso(g):
    lv='5a524a';wh='eee9dd';y=-3.6
    g.walls(-5,y,5,3.6,0,3.0,lv,stone=True,bw=.55,bh=.32,keep=.95,a=.3,d=.1)
    g.box(-5.15,y-.15,3.0,5.15,3.75,3.22,wh)
    for cx in (-2.5,2.5):
        for k in range(9):
            a0,a1=k/9*math.pi/2,(k+1)/9*math.pi/2
            g.cyl(cx,0,2.35*math.cos(a0),2.35*math.cos(a1),3.22+1.25*math.sin(a0),3.22+1.25*math.sin(a1),wh,32,ry=1.3)
    g.door('f',y-.08,-1.4,w=1.1,h=1.85,arch=True,c='3f6c5a',frame=wh);g.win('f',y-.08,1.7,1.1,.65,.75,arch=True,frame=wh,glass='3f6c5a')
    g.win('s',5.08,0,1.1,.65,.75,arch=True,frame=wh)
    # ducchena (banco corrido), terraço e jardim murado circular
    g.box(-5,y-.9,0,-2.4,y-.1,.55,wh);g.box(-.4,y-.9,0,5,y-.1,.55,wh)
    n=26
    for i in range(n):
        a=2*math.pi*i/n
        if i not in (0,1): g.blob(8.2+2.1*math.cos(a),-.5+2.1*math.sin(a),.5,.42,g.vary(lv,.2),1.3);g.blob(8.2+2.1*math.cos(a),-.5+2.1*math.sin(a),1.2,.36,g.vary(lv,.2),1)
    g.tree(8.2,-.5,'fruit');g.mark(6,-2.8,10.5,2)

def pinnetta(g):
    st='bab3a4'
    g.cyl(0,0,2.3,2.15,0,1.5,st);g.roundstones(0,0,2.3,2.15,0,1.5,st,.25,.22)
    for i in range(130):
        a=random.uniform(0,6.283);r=random.uniform(2.1,2.55);top=random.uniform(3.9,4.55)
        p=Vector((r*math.cos(a),r*math.sin(a),1.25+random.uniform(-.1,.25)));q=Vector((.12*math.cos(a),.12*math.sin(a),top))
        o=Vector((-math.sin(a),math.cos(a),0))*.045
        g.mesh([tuple(p-o),tuple(p+o),tuple(q+o*.4),tuple(q-o*.4)],[(0,1,2,3)],g.vary('7d6a52',.22))
    g.cyl(0,0,2.1,.1,1.45,3.95,'6a5640')
    g.door('f',-2.28,0,w=.95,h=1.3,c='241c14',frame='9a9284',lintel='d0c9ba')
    n=18
    for i in range(n):
        a=2*math.pi*i/n
        if not(12<=i<=14): g.blob(4.4*math.cos(a),4.4*math.sin(a),.25,.42,g.vary(st,.18),1)
    g.mark(-4.6,-4.6,4.6,4.6)

def stazzo(g):
    gr='b59d7a';y=-3
    g.walls(-7,y,5,3,0,2.8,gr,stone=True,bw=.7,bh=.36,keep=.9,a=.16,d=.06)
    g.gable(-7,y,5,3,2.8,21,'b4673f',gr,'x',over=.2)
    g.walls(5,y+.6,8.4,3,0,2.3,gr,stone=True,bw=.6,bh=.34,keep=.9,a=.16);g.gable(5,y+.6,8.4,3,2.3,20,'a85f3a',gr,'x',over=.15)
    for u in (-3.8,1.2): g.door('f',y,u,w=1.0,h=1.95,c='5a3f2a',frame='d6cbb6',lintel='d6cbb6')
    for u in (-5.8,-1.6,3.4): g.win('f',y,u,1.1,.55,.7,frame='d6cbb6',lintel='d6cbb6')
    g.door('f',y+.6,6.7,w=1.0,h=1.6,c='5a3f2a',frame='d6cbb6')
    g.cyl(-7.4,.6,1.1,1.05,0,1.0,gr,18);g.cyl(-7.4,.6,1.1,.15,1.0,2.0,g.shade(gr,.92),18)
    g.chimney(-6.2,0,3.8,gr,h=.5,w=.3);g.box(-4.9,y-.55,0,-2.7,y-.1,.45,'a89a86')

def cascina(g):
    pl='cf9a6e';br='a85a40';w,d,r=42,34,8
    wings=((-w/2,-d/2,w/2,-d/2+r,'x',5.6),(-w/2,d/2-r,w/2,d/2,'x',8.2),(-w/2,-d/2+r,-w/2+r,d/2-r,'y',5.6),(w/2-r,-d/2+r,w/2,d/2-r,'y',6.4))
    for x0,y0,x1,y1,ax,h in wings:
        g.walls(x0,y0,x1,y1,0,h,pl)
        if ax=='x': g.gable(x0,y0,x1,y1,h,20,'ad6040',pl,'x',over=.5)
        else: g.gable(x0,y0-.6,x1,y1+.6,h,20,'a85c3c',pl,'y',over=.4)
    y=-d/2
    g.door('f',y,0,w=3.6,h=2.7,arch=True,c='5a3f2a',frame='e6dcc6')
    for i in range(11):
        u=-19+i*3.8
        if abs(u)>3: g.win('f',y,u,1.0,.9,1.2,frame='e6dcc6',shut='5f6f52');g.win('f',y,u,3.6,.9,1.2,frame='e6dcc6',shut='5f6f52')
    # barchessa: pórtico de pilares de tijolo virado ao pátio, e habitação em frente
    by=d/2-r
    for i in range(9):
        u=-12+i*3
        g.box(u-.3,by-1.9,0,u+.3,by-1.3,4.6,br)
    g.slope((-13,by-2.4,4.6),(13,by-2.4,4.6),(13,by,6.0),(-13,by,6.0),'ad6040','tile',.16)
    for i in range(8): g.door('f',by,-10.5+i*3,w=1.9,h=2.4,arch=True,c='3a2a1e',frame=br)
    for u in (-10,-6,-2,2,6,10): g.win('f',by,u,6.6,.8,1.0,frame='e6dcc6')
    for i in range(6):
        u=-13+i*5;g.win('s',w/2,u,1.0,.9,1.2,frame='e6dcc6',shut='5f6f52');g.win('s',w/2,u,3.9,.9,1.2,frame='e6dcc6')
    g.box(-w/2+r,-d/2+r,0,w/2-r,d/2-r,.05,'b7a687')
    g.box(-2.6,-2,0,2.6,2,.14,'9a9488');g.chimney(-14,d/2-4,10,br);g.chimney(14,d/2-4,10,br)

def rascard(g):
    st='a29c90';wd='6f4a2e';y=-4
    g.walls(-4,y,4,4,0,2.3,st,stone=True,keep=.85,a=.18,d=.06)
    g.door('f',y,0,w=1.1,h=1.8,frame='6f6a5e',lintel='7a5636');g.win('f',y,2.4,.9,.55,.55,frame='7a5636')
    # «cogumelos»: pé de madeira e laje redonda separam o celeiro da base
    for x in (-3.6,0,3.6):
        for yy in (y+.35,0,4-.35): g.box(x-.2,yy-.2,2.3,x+.2,yy+.2,2.95,'7a5636');g.cyl(x,yy,.55,.55,2.95,3.12,'b0aa9c',14)
    z=3.12
    while z<5.9:
        g.box(-4.35,y-.35+.12,z,4.35,4.35-.12,z+.27,g.vary(wd,.14))
        g.box(-4.35+.12,y-.35,z+.14,4.35-.12,4.35,z+.3,g.vary(wd,.14));z+=.3
    for u in (-2.2,2.2): g.win('f',y-.35,u,4.0,.6,.7,frame='4a2e1c',sill=False)
    g.door('f',y-.35,0,z=3.15,w=.95,h=1.7,c='3a2416',frame='8a6038')
    g.win('s',4.35,0,4.1,.6,.7,frame='4a2e1c')
    g.gable(-4.35,y-.35,4.35,4.35,z,27,'767874',wd,'y',over=1.0,kind='slate',t=.3)
    g.box(-4.6,y-1.25,2.98,4.6,y-.35,3.12,'6a4a30');g.rail(-4.5,4.5,y-1.18,3.12,'5a3a24',.3,.9);g.stairs(-7.4,-4.6,y-1.2,y-.35,3.05,'8a6a48')

def walser(g):
    st='d5d0c4';wd='6a4128';y=-4.5
    g.walls(-4.5,y,4.5,4.5,0,2.6,st,stone=True,keep=.3,a=.1)
    z=2.6
    while z<7.9: g.box(-4.5,y,z,4.5,4.5,z+.3,g.vary(wd,.13));z+=.3
    g.gable(-4.5,y,4.5,4.5,z,26,'7b7d78',wd,'y',over=1.6,kind='slate',t=.3)
    # «lobbie»: galerias de madeira a toda a volta com varas verticais
    for zz in (2.6,5.25):
        g.box(-5.6,y-1.1,zz-.16,5.6,y,zz,'7a5030');g.box(4.5,y,zz-.16,5.6,4.5,zz,'7a5030')
        g.rail(-5.55,5.55,y-1.02,zz,'5a3620',.24,.9)
        yy=y
        while yy<4.5: g.box(5.48,yy-.025,zz,5.54,yy+.025,zz+.9,'5a3620');yy+=.24
        g.box(5.45,y,zz+.9,5.57,4.5,zz+.98,'5a3620')
    u=-5.5
    while u<=5.51: g.box(u-.06,y-1.08,0 if abs(abs(u)-5.5)<.1 else 2.6,u+.06,y-.96,7.9,'6a4128');u+=1.1
    g.door('f',y,-1.4,w=1.1,h=2.0,frame='8a6038');g.win('f',y,1.8,.9,.75,.85,frame='8a6038',shut='8a3a2a')
    for zz in (3.1,5.75):
        for u in (-2.6,0,2.6): g.win('f',y,u,zz,.65,.8,frame='e8e2d2',flowers=zz<4,sill=False)
        for u in (-2,2): g.win('s',4.5,u,zz,.65,.8,frame='e8e2d2',sill=False)
    g.win('f',y,0,8.3,.6,.6,frame='e8e2d2');g.chimney(2,1,9.3,'b9b4a8')

def masseria(g):
    wh='f2eee2';st='d9cdb2';y=-9
    g.walls(-13,y,13,-3,0,6.6,wh);g.walls(-13,-3,-8,9,0,4.2,wh);g.walls(8,-3,13,9,0,4.2,wh);g.walls(-8,5,8,9,0,4.6,wh)
    def parapet(x0,y0,x1,y1,h):
        g.box(x0,y0,h,x1,y1,h+.12,'cfc5ae')
        for a,b,c,d in ((x0-.1,y0-.1,x1+.1,y0+.25),(x0-.1,y1-.25,x1+.1,y1+.1),(x0-.1,y0+.25,x0+.25,y1-.25),(x1-.25,y0+.25,x1+.1,y1-.25)): g.box(a,b,h+.12,c,d,h+.75,wh)
    for p in ((-13,y,13,-3,6.6),(-13,-3,-8,9,4.2),(8,-3,13,9,4.2),(-8,5,8,9,4.6)): parapet(*p)
    g.walls(8.6,y-.5,13.4,-4.4,0,9.6,wh);parapet(8.6,y-.5,13.4,-4.4,9.6)
    # portal em arco e escada exterior para o piso do senhorio
    g.walls(-2.6,y-.5,2.6,y,0,5.0,st,stone=True,keep=.3,a=.07);g.door('f',y-.5,0,w=2.6,h=2.6,arch=True,c='4a6a62',frame='ece2c8')
    g.face('f',y-.5,-2.8,2.8,5.0,5.3,.18,'ece2c8')
    for u in (-10.5,-6.5,4.8,7):
        g.win('f',y,u,1.1,.7,.9,frame=st,grille=True);g.win('f',y,u,4.2,1.0,1.6,frame=st,shut='4a6a62')
    for z in (1.2,4.2,7.2): g.win('f',y-.5,11,z,.9,1.2,frame=st)
    for u in (-5,0,5): g.win('s',13,u,1.4,.8,.9,frame=st,grille=True)
    g.stairs(-12.6,-4,y-1.6,y,3.2,wh);g.box(-4,y-1.6,0,-3,y,3.2,wh);g.door('f',y,-3.5,z=3.2,w=1.0,h=2.0,c='4a6a62',frame=st)
    g.box(-8,-3,0,8,5,.05,'cbbd9a')

def baglio(g):
    tf='d6b377';y=-13
    for x0,y0,x1,y1,ax,h in ((-15,-13,15,-7,'x',6.0),(-15,7,15,13,'x',4.6),(-15,-7,-9,7,'y',4.0),(9,-7,15,7,'y',4.0)):
        g.walls(x0,y0,x1,y1,0,h,tf,stone=True,bw=.8,bh=.4,keep=.3,a=.11)
        if ax=='x': g.gable(x0,y0,x1,y1,h,17,'b56a44',tf,'x',over=.35)
        else: g.gable(x0,y0-.4,x1,y1+.4,h,17,'ad623e',tf,'y',over=.3)
    g.walls(-16,-14,-10.5,-8.5,0,10,tf,stone=True,bw=.8,bh=.4,keep=.3,a=.11);g.hip(-16,-14,-10.5,-8.5,10,16,'b56a44',over=.3)
    for z in (4.0,7.4): g.win('f',-14,-13.2,z,.8,1.2,frame='eadfc2',lintel='eadfc2');g.win('s',-10.5,-11.2,z,.7,1.0,frame='eadfc2')
    g.door('f',y,0,w=3.0,h=2.6,arch=True,voussoir=True,c='5a3f2a',frame='eadfc2')
    for u in (-7,-4,4,7,11): g.win('f',y,u,3.8,.9,1.3,frame='eadfc2',lintel='eadfc2',shut='6a5238');g.win('f',y,u,1.3,.6,.7,frame='eadfc2',grille=True)
    g.win('f',y,0,4.4,1.0,1.1,frame='eadfc2',arch=True)
    for u in (-9,-5,-1,3,7,11): g.win('s',15,u,1.6,.7,.9,frame='eadfc2')
    for u in (-6,0,6): g.door('f',7,u,w=1.8,h=2.2,arch=True,c='3a2a1e',frame='eadfc2')
    g.box(-9,-7,0,9,7,.05,'c2ad86');g.cyl(3,0,.8,.8,0,.9,'d9ccae',14);g.tree(-4,0,'palm')

def pajara(g):
    st='c4bba4'
    g.cyl(0,0,3.6,3.15,0,2.3,g.shade(st,.82));g.roundstones(0,0,3.6,3.15,0,2.3,st,.28,.2)
    g.cyl(0,0,3.3,3.3,2.3,2.45,'b0a790')
    g.cyl(0,0,2.45,2.05,2.45,3.9,g.shade(st,.82));g.roundstones(0,0,2.45,2.05,2.45,3.9,st,.25,.2)
    g.cyl(0,0,2.2,2.2,3.9,4.05,'b0a790');g.cyl(0,0,1.9,.3,4.05,4.5,'a89f8a')
    # escada exterior em espiral até ao terraço
    for i in range(15):
        a=math.radians(-55+i*8);r=3.75-i*.03;g.blob(r*math.cos(a),r*math.sin(a),.08+i*.15,.34,g.vary(st,.14),.6+i*.12)
    g.door('f',-3.55,-.3,w=1.25,h=1.2,arch=True,c='241c14',frame='d6cdb6',voussoir=False,lintel=None)
    g.drystone(-7,-5.6,-1.5,-5.6,st,.8);g.drystone(1.5,-5.6,7,-5.6,st,.8)

def cicladas(g):
    wh='f8f7f2';B='2c6390';y=-2
    g.walls(-2,y,1,2,0,2.5,wh);g.walls(1,-.4,3.2,2,0,2.0,wh)
    for x0,y0,x1,y1,h in ((-2,y,1,2,2.5),(1.02,-.4,3.2,2,2.0)):
        for a,b,c,d in ((x0,y0,x1,y0+.28),(x0,y1-.28,x1,y1),(x0,y0+.28,x0+.28,y1-.28),(x1-.28,y0+.28,x1,y1-.28)): g.box(a,b,h+.01,c,d,h+.28,wh)
        g.box(x0+.28,y0+.28,h+.01,x1-.28,y1-.28,h+.05,'d9d5c8')
    g.door('f',y,-1.0,w=.95,h=1.95,c=B,frame=B);g.win('f',y,.35,.95,.6,.7,frame=B,glass='22303a',sill=False)
    g.door('f',-.4,2.1,w=.75,h=1.65,c=B,frame=B);g.win('s',3.2,.8,1.0,.45,.55,frame=B,sill=False)
    g.chimney(-1.4,1.3,3.0,wh,h=.5,cap=False,w=.2);g.cyl(-1.4,1.3,.26,.12,3.5,3.8,'b86a46',10)
    # forno abobadado, banco e muro de pátio caiado
    g.box(1.02,y,0,2.4,-.4,.9,wh);g.blob(1.7,-1.2,1.0,.68,wh,.9);g.door('f',y,1.7,z=.35,w=.45,h=.3,arch=True,c='1d1813',frame=wh)
    g.box(-2,y-.55,0,-1.6,y-.05,.45,wh)
    for a,b,c,d in ((-4.6,-4.6,-1.6,-4.25),(.3,-4.6,4.8,-4.25),(-4.6,-4.25,-4.25,.5)): g.box(a,b,0,c,d,.85,wh);g.mark(a,b,c,d)
    for x,yy in ((-3.6,-3.4),(3.4,-3.3)):
        g.cyl(x,yy,.26,.34,0,.45,'b86a46',10);g.blob(x,yy,.75,.45,'4f7a3a');g.blob(x+.15,yy-.1,.95,.2,'c2417a')

def pelion(g):
    # planta em L; paredes de 0,9–1 m, piso alto leve saliente 0,5 m, beiral 0,7 m (fontes em FOTOGRAFIAS.json)
    st='b3ab9b';wh='efe9da';wd='6a4a32';y=-4
    g.walls(-5,y,5,2,0,5.6,st,stone=True,keep=.75,a=.15,d=.05)
    g.walls(1,2,5,5,0,5.6,st,stone=True,keep=.75,a=.15,d=.05)
    g.walls(-5.5,y-.5,5.5,2,5.6,8.4,wh);g.walls(1,2,5.5,5,5.6,8.4,wh)
    for u in [-4.8+i*1.37 for i in range(8)]:
        g.mesh([(u-.08,y,4.8),(u+.08,y,4.8),(u+.08,y-.48,5.6),(u-.08,y-.48,5.6)],[(0,1,2,3)],wd)
    g.face('f',y-.5,-5.5,5.5,5.55,5.75,.1,wd);g.face('s',5.5,y-.5,5,5.55,5.75,.1,wd)
    g.hip(1,1,5.5,5,8.4,23,'767875',over=.7,kind='slate',t=.2)
    g.hip(-5.5,y-.5,5.5,2,8.4,23,'7d7f7c',over=.7,kind='slate',t=.24)
    for u in (-4.4,-3,-1.6,-.2,1.2,2.6,4.2): g.win('f',y-.5,u,6.35,.55,.95,frame=wd,sill=False);g.win('f',y-.5,u,7.6,.55,.35,frame=wd,glass='7a9a8a',sill=False)
    for u in (-2.4,-.9,.6): g.win('s',5.5,u,6.35,.55,.95,frame=wd,sill=False)
    g.door('f',y,0,w=1.5,h=1.9,arch=True,voussoir=True,c=wd,frame='d8d0bc')
    for u in (-3.2,3.2): g.win('f',y,u,1.3,.45,.95,frame='d8d0bc',grille=True);g.win('f',y,u,3.4,.45,.95,frame='d8d0bc',shut=wd)
    g.win('f',y,0,3.4,.45,.95,frame='d8d0bc',shut=wd)
    for u in (-2,.6,3.6): g.win('s',5,u,3.4,.45,.95,frame='d8d0bc');g.win('s',5,u,1.3,.45,.95,frame='d8d0bc',grille=True)
    g.chimney(-2.6,0,9.4,wh);g.chimney(3,3.4,9.2,wh)

def zagori(g):
    st='a8a294';y=-3.6
    g.walls(-5.5,y,4.5,3.6,0,3.8,st,stone=True,bw=.6,bh=.24,keep=.92,a=.15,d=.05)
    g.hip(-5.5,y,4.5,3.6,3.8,25,'80807a',over=.55,kind='slate',t=.24)
    wd='6a4a30'
    for u in (-3.8,-1.6,2.6): g.win('f',y,u,2.1,.65,.95,frame=wd,lintel='c9c2b0',shut=None)
    g.door('f',y,.8,w=1.05,h=1.95,arch=True,c=wd,frame='c9c2b0')
    for u in (-3.8,2.6): g.win('f',y,u,.7,.4,.45,frame=wd,lintel='c9c2b0',grille=True)
    for u in (-1.6,1.6): g.win('s',4.5,u,2.1,.6,.9,frame=wd,lintel='c9c2b0')
    # muro alto do pátio com portão coberto de lajes
    for a,b in ((-7.5,-2.0),(.2,6.4)): g.walls(a,-6.6,b,-6.1,0,2.0,st,stone=True,bw=.5,bh=.22,keep=.95,a=.16);g.box(a,-6.7,2.0,b,-6.0,2.12,'75756f')
    for x in (-2.0,-.25): g.walls(x,-6.75,x+.45,-5.95,0,2.5,st,stone=True,bw=.4,bh=.22,keep=1)
    g.door('f',-6.35,-.9,w=1.3,h=2.0,c=wd,frame='c9c2b0');g.gable(-2.25,-6.95,.45,-5.75,2.5,27,'80807a',st,'x',over=.2,kind='slate')
    g.walls(6.0,-6.1,6.5,1,0,2.0,st,stone=True,bw=.5,bh=.22,keep=.95);g.box(5.95,-6.1,2.0,6.55,1,2.12,'75756f')
    g.chimney(-3,.8,5.4,st,h=1.2);g.chimney(2.4,.8,5.4,st,h=1.2)

# chave -> (chão, árvores, muro, arbustos, rochas, água)
LAND={
 'es-barraca':('8a9a58',['palm','fruit','palm'],None,'4f7a3a',0,'7f9a9a'),
 'es-palloza':('6f8a47',['oak','pine'],'9d968a'),
 'es-masia':('a89c68',['cypress','olive','cypress','olive']),
 'es-pasiega':('5f8a3e',['oak'],'9e988a','4f6b34',5),
 'es-casona':('6b8a45',['oak','fruit','oak'],'b9a684'),
 'es-alqueria':('a8a070',['cypress','olive','cypress','olive']),
 'es-pizarra':('8c8862',['oak','pine'],'66625a','5f6b3a',6),
 'fr-longere':('6f8c48',['fruit','oak','fruit'],'bdb5a4','6a5a8a'),
 'fr-mas':('b0a472',['cypress','cypress','olive','cypress']),
 'fr-alsace':('769048',['fruit','fruit'],None,'4f7a3a'),
 'fr-basque':('63903f',['plane','oak','fruit'],None,'b8495a'),
 'fr-buron':('75864a',[],None,'6a6a3a',14),
 'fr-borie':('a89c74',['olive','pine','olive','pine'],None,'6b7346',8),
 'fr-bresse':('759049',['oak','fruit','oak']),
 'fr-lande':('8f9458',['pine','pine','oak','pine']),
 'it-trullo':('a5764c',['olive','olive','olive','cypress']),
 'it-dammuso':('9a8462',['palm','olive'],'5a524a','5f7a3a',7),
 'it-pinnetta':('96965e',['olive','oak','olive'],None,'4f6b34',8),
 'it-stazzo':('a29a6c',['olive','oak','olive'],'b7a894','4f6b34',9),
 'it-cascina':('83964e',['plane','plane','plane'],None,'4f6b34'),
 'it-rascard':('6a8648',['pine','pine','pine'],None,'4f6b34',5),
 'it-walser':('64884a',['pine','pine','pine','pine'],None,'b8495a',3),
 'it-masseria':('b09a66',['olive','olive','olive','olive'],'d9d2c0'),
 'it-baglio':('b3a26e',['palm','olive','cypress','olive']),
 'it-pajara':('a87c54',['olive','olive','olive']),
 'gr-cicladas':('bcae86',['olive'],None,'7a7f50',9),
 'gr-pelion':('6b8444',['plane','oak','cypress','plane'],'a8a294','7a6aa0'),
 'gr-zagori':('748a4a',['oak','pine','oak'],None,'b8495a',4),
}
FN={'es-barraca':barraca,'es-palloza':palloza,'es-masia':masia,'es-pasiega':pasiega,'es-casona':casona,'es-alqueria':alqueria,'es-pizarra':pizarra,
 'fr-longere':longere,'fr-mas':mas,'fr-alsace':alsace,'fr-basque':basque,'fr-buron':buron,'fr-borie':borie,'fr-bresse':bresse,'fr-lande':lande,
 'it-trullo':trullo,'it-dammuso':dammuso,'it-pinnetta':pinnetta,'it-stazzo':stazzo,'it-cascina':cascina,'it-rascard':rascard,'it-walser':walser,'it-masseria':masseria,'it-baglio':baglio,'it-pajara':pajara,
 'gr-cicladas':cicladas,'gr-pelion':pelion,'gr-zagori':zagori}
