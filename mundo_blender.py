"""blender -b --factory-startup -noaudio -P mundo_blender.py -- modelos/mundo [chave…]"""
import bpy,sys,os,math,random
from mathutils import Vector
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mundo_dados import M
import mundo_europa
args=sys.argv[sys.argv.index('--')+1:];out=args[0];only=args[1:];os.makedirs(out,exist_ok=True)
pts=[];mats={}
def mat(c,rough=.8):
    if c not in mats:
        m=bpy.data.materials.new(c);m.use_nodes=True;s=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        rgb=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)];s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Roughness'].default_value=rough;mats[c]=m
    return mats[c]
def mesh(v,f,c):
    me=bpy.data.meshes.new('p');me.from_pydata(v,[],f);me.materials.append(mat(c));o=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(o);pts.extend(Vector(p) for p in v)
def box(x0,y0,z0,x1,y1,z1,c):
    mesh([(x,y,z) for z in (z0,z1) for y in (y0,y1) for x in (x0,x1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],c)
def shade(c,k): return ''.join('%02x'%max(0,min(255,int(int(c[i:i+2],16)*k))) for i in (0,2,4))
def gable(x0,y0,x1,y1,z,pitch,over,rc,wall,axis='x'):
    """duas águas; axis = direção da cumeeira"""
    if axis=='y':
        cx=(x0+x1)/2;h=(x1-x0)/2*math.tan(math.radians(pitch));zo=z-over*math.tan(math.radians(pitch))
        for y in (y0,y1): mesh([(x0,y,z),(x1,y,z),(cx,y,z+h)],[(0,1,2)],wall)
        for s,xe in ((-1,x0),(1,x1)):
            v=[(xe+s*over,y0-over,zo),(xe+s*over,y1+over,zo),(cx,y1+over,z+h),(cx,y0-over,z+h)]
            mesh(v+[(a,b,c-.14) for a,b,c in v],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(3,2,6,7),(0,3,7,4)],rc)
    else:
        cy=(y0+y1)/2;h=(y1-y0)/2*math.tan(math.radians(pitch));zo=z-over*math.tan(math.radians(pitch))
        for x in (x0,x1): mesh([(x,y0,z),(x,y1,z),(x,cy,z+h)],[(0,1,2)],wall)
        for s,ye in ((-1,y0),(1,y1)):
            v=[(x0-over,ye+s*over,zo),(x1+over,ye+s*over,zo),(x1+over,cy,z+h),(x0-over,cy,z+h)]
            mesh(v+[(a,b,c-.14) for a,b,c in v],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(3,2,6,7),(0,3,7,4)],rc)
def hip(x0,y0,x1,y1,z,pitch,over,rc):
    a,b,c,d=x0-over,y0-over,x1+over,y1+over;t=math.tan(math.radians(pitch));z0=z-over*t;r=min(c-a,d-b)/2;top=z0+r*t
    if c-a>=d-b: p,q=(a+r,(b+d)/2,top),(c-r,(b+d)/2,top)
    else: p,q=((a+c)/2,b+r,top),((a+c)/2,d-r,top)
    v=[(a,b,z0),(c,b,z0),(c,d,z0),(a,d,z0),p,q]
    f=[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)] if c-a>=d-b else [(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)]
    mesh(v,f+[(0,3,2,1)],rc)
def window(face,u,z,w,h,plane,frame='eee8da',glass='33414a'):
    if face=='front': box(u-w/2-.09,plane-.05,z-.09,u+w/2+.09,plane,z+h+.09,frame);box(u-w/2,plane-.08,z,u+w/2,plane-.04,z+h,glass);box(u-.025,plane-.095,z,u+.025,plane-.07,z+h,frame)
    else: box(plane,u-w/2-.09,z-.09,plane+.05,u+w/2+.09,z+h+.09,frame);box(plane+.04,u-w/2,z,plane+.08,u+w/2,z+h,glass);box(plane+.07,u-.025,z,plane+.095,u+.025,z+h,frame)
def openings(x0,y0,x1,y1,z0,n,h,kind,door=True,frame='eee8da'):
    for face,a,b,plane in (('front',x0,x1,y0),('side',y0,y1,x1)):
        span=b-a
        if kind=='band':
            for i in range(n):
                z=z0+i*h+1.0;cnt=int(span//3)
                for j in range(cnt): window(face,a+(j+.5)*span/cnt,z,span/cnt*.82,1.25,plane,frame)
            continue
        ww,wh=(.55,.75) if kind=='small' else (min(1.1,span*.28),min(1.35,h*.46))
        cnt=max(1,int(span/(3.2 if kind=='small' else 2.4)))
        dj=cnt//2 if face=='front' and door else -1
        for i in range(n):
            for j in range(cnt):
                u=a+(j+.5)*span/cnt
                if i==0 and j==dj:
                    d=min(1.1,span/cnt*.7);box(u-d/2-.1,plane-.06,z0,u+d/2+.1,plane,z0+2.25,frame);box(u-d/2,plane-.09,z0,u+d/2,plane-.05,z0+2.12,'4b2f20')
                else: window(face,u,z0+i*h+min(1.0,h*.36),ww,wh,plane,frame)
def lines(x0,y0,x1,y1,z0,z1,wall,kind):
    if kind in('h','log'):
        step,th,pr=(.32,.2,.09) if kind=='log' else (.28,.04,.025)
        z=z0+.05
        while z<z1-th:
            box(x0-pr,y0-pr,z,x1+pr,y0,z+th,shade(wall,1.12 if kind=='log' else .82));box(x1,y0-pr,z,x1+pr,y1+pr,z+th,shade(wall,1.12 if kind=='log' else .82));z+=step
    elif kind=='v':
        x=x0+.1
        while x<x1: box(x,y0-.025,z0,x+.05,y0,z1,shade(wall,.82));x+=.3
        y=y0+.1
        while y<y1: box(x1,y,z0,x1+.025,y+.05,z1,shade(wall,.82));y+=.3
    elif kind=='beam':
        for i in range(1,int((z1-z0)/1.3)+1):
            z=z0+i*1.3
            if z<z1: box(x0-.04,y0-.04,z,x1+.04,y0,z+.14,'5a4028');box(x1,y0-.04,z,x1+.04,y1,z+.14,'5a4028')
def chimney(x,y,z,c='8a5a48'): box(x-.3,y-.3,z-.6,x+.3,y+.3,z+1.1,c);box(x-.38,y-.38,z+1.1,x+.38,y+.38,z+1.25,shade(c,.7))
def rail(x0,x1,y,z,c='2f3032'):
    box(x0,y-.04,z+.95,x1,y+.04,z+1.02,c);box(x0,y-.04,z+.08,x1,y+.04,z+.13,c);x=x0
    while x<=x1+.01: box(x-.02,y-.02,z,x+.02,y+.02,z+.95,c);x+=.18
def steps(x,y,top,c='9a9488',w=1.4):
    k=max(1,int(top/.19))
    for i in range(k): box(x-w/2,y-(k-i)*.28,0,x+w/2,y-(k-i-1)*.28,(i+1)*top/k,c)
def house(f,ox=0,wall=None,idx=0):
    L,D,n,h=f['L'],f['D'],f['n'],f['h'];wall=wall or f['wall'];rc=f.get('rc','8a5040');ext=f.get('ext',[])
    x0,x1,y0,y1=ox-L/2,ox+L/2,-D/2,D/2;z0=f.get('stilts',0) or f.get('plinth',0);z1=z0+n*h;pitch=f.get('pitch',30);over=f.get('over',.35)
    arc='arcade' in ext;ay=y0+2.2 if arc else y0
    if f.get('stilts'):
        nx=max(2,int(L/3)+1);ny=max(2,int(D/3)+1)
        for i in range(nx):
            for j in range(ny):
                px=x0+.15+(L-.3)*i/(nx-1);py=y0+.15+(D-.3)*j/(ny-1);box(px-.13,py-.13,0,px+.13,py+.13,z0,'e8e4da' if n>3 else '6b4a30')
        box(x0,y0,z0-.18,x1,y1,z0,shade(wall,.8))
        if n>3: box(ox-3,-D/4,0,ox+3,D/4,z0,'b9b4a8')
    elif z0: box(x0-.05,y0-.05,0,x1+.05,y1+.05,z0,'8b8578')
    if arc:
        box(x0,ay,z0,x1,y1,z0+h,shade(wall,.75));box(x0,y0,z0+h,x1,y1,z1,wall)
        for px in (x0+.2,x1-.2): box(px-.2,y0,z0,px+.2,y0+.4,z0+h,'e6e0d2')
        box(x0,y0,z0+h-.45,x1,y0+.3,z0+h,wall);box(x0,y0,z0,x1,ay,z0+.08,'b06a4c')
        openings(x0,ay,x1,y1,z0,1,h,f.get('win',''),True)
        openings(x0,y0,x1,y1,z0+h,n-1,h,f.get('win',''),False,'f2ecdc')
    else:
        box(x0,y0,z0,x1,y1,z1,wall)
        if f.get('base'): box(x0-.06,y0-.06,z0,x1+.06,y1+.06,z0+h,f['base'])
        lines(x0,y0,x1,y1,z0+(h if f.get('base') else 0),z1,wall,f.get('lines'))
        if f.get('lines')=='timber': timber(x0,y0,x1,y1,z0,n,h)
        if 'recess' in ext:
            box(ox-L*.22,y0-.03,z0,ox+L*.22,y0,z0+h*.82,'3a2a1e')
            for i in range(4):
                px=ox-L*.22+i*L*.44/3;box(px-.12,y0-.2,z0,px+.12,y0-.02,z0+h*.82,'6b4a30')
            for u in (ox-L*.37,ox+L*.37): window('front',u,z0+1.4,1.2,1.5,y0,'3f6c86','2c3a42')
            for u in (-D/4,D/4): window('side',u,z0+1.4,1.2,1.5,x1,'3f6c86','2c3a42')
        elif 'gallery' in ext:
            openings(x0,y0,x1,y1,z0,n,h,'',True,'7a5236')
        else:
            openings(x0,y0,x1,y1,z0,n,h,f.get('win',''),'gate' not in ext,'3f6c5a' if 'shutters' in ext else 'eee8da')
    if 'gallery' in ext:
        for i in range(1,n):
            z=z0+i*h;box(x0,y0-1.3,z-.14,x1,y0,z,'b9b0a0');rail(x0,x1,y0-1.25,z,'5a4632')
        for i in range(int(L//3)+1):
            px=x0+.1+i*(L-.2)/int(L//3);box(px-.08,y0-1.3,z0,px+.08,y0-1.14,z1,'6b4a30')
    if 'shutters' in ext:
        for i in range(1 if arc else 0,n):
            cnt=max(1,int(L/2.4))
            for j in range(cnt):
                u=x0+(j+.5)*L/cnt;w=min(1.1,L*.28)
                for s in (-1,1): box(u+s*(w/2+.12),y0-.12,z0+i*h+1.0,u+s*(w/2+.4),y0-.05,z0+i*h+1.0+min(1.35,h*.46),'2f5a4c')
    if 'lattice' in ext:
        x=x0+.2
        while x<x1-1.4: box(x,y0-.14,z0+.4,x+.05,y0-.09,z0+h*.82,'3a2a1e');x+=.16
    if 'eave' in ext: gable_eave(x0,x1,y0,z0+h,rc)
    roof=f.get('roof','gable')
    if roof=='gable':
        gable(x0,y0,x1,y1,z1,pitch,0 if f.get('shape')=='row' and f.get('ridge','x')=='x' and not f.get('gap') else over,rc,wall,f.get('ridge','x') if f.get('shape')!='row' or f.get('gap') or f.get('ridge')=='y' else 'x')
    elif roof=='hip': hip(x0,y0,x1,y1,z1,pitch,over,rc)
    else:
        box(x0,y0,z1,x1,y1,z1+.25,rc)
        for a,b,c,d in ((x0,y0,x1,y0+.25),(x0,y1-.25,x1,y1),(x0,y0,x0+.25,y1),(x1-.25,y0,x1,y1)): box(a,b,z1+.25,c,d,z1+.6,wall)
    if 'parapet' in ext:
        box(x0,y0-.12,z1-.05,x1,y0+.2,z1+.9,shade(wall,1.08));box(x0,y0-.2,z1+.9,x1,y0+.25,z1+1.05,'e6e0d2');box(ox-.8,y0-.12,z1+1.05,ox+.8,y0+.2,z1+1.5,shade(wall,1.08))
    rise=(D/2)*math.tan(math.radians(pitch)) if f.get('ridge','x')=='x' else (L/2)*math.tan(math.radians(pitch))
    if 'chimney' in ext: chimney(x1-.8,.4,z1+(rise*.8 if roof!='flat' else .4))
    if 'chimneys' in ext:
        for k in range(4): chimney(x0+L*(k+.5)/4,.2,z1+rise*.85,'6a625a')
    if 'chimneyside' in ext: box(x1+.35,y1-1.2,0,x1+.95,y1-.6,z1+1.6,'8a7a62')
    if 'porch' in ext:
        d=1.8;zp=z0+h*.92;box(x0,y0-d,z0-.16,x1,y0,z0,'8a6a48') if z0 else None
        for i in range(4):
            px=x0+.12+i*(L-.24)/3;box(px-.08,y0-d+.05,0,px+.08,y0-d+.21,zp,'6b4a30')
        v=[(x0-.2,y0-d-.3,zp-.25),(x1+.2,y0-d-.3,zp-.25),(x1+.2,y0,zp+.35),(x0-.2,y0,zp+.35)];mesh(v+[(a,b,c-.1) for a,b,c in v],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(3,2,6,7),(0,3,7,4)],rc)
        if z0: rail(x0,ox-.9,y0-d+.1,z0,'6b4a30');rail(ox+.9,x1,y0-d+.1,z0,'6b4a30')
    if 'steps' in ext and z0: steps(ox,y0-(1.8 if 'porch' in ext or 'baygable' in ext else 0),z0)
    if 'verandah' in ext:
        d=1.5
        for i in (1,):
            z=z0+h;box(x0,y0-d,z-.12,x1,y0,z,'c9c2b2');rail(x0,x1,y0-d+.05,z,'25282a')
        for px in (x0+.1,x1-.1): box(px-.06,y0-d,0,px+.06,y0-d+.12,z0+2*h-.5,'25282a')
        x=x0+.2
        while x<x1: box(x,y0-d,z0+h-.5,x+.05,y0-d+.04,z0+h-.12,'25282a');box(x,y0-d,z0+2*h-.9,x+.05,y0-d+.04,z0+2*h-.5,'25282a');x+=.22
        v=[(x0,y0-d-.15,z0+2*h-.75),(x1,y0-d-.15,z0+2*h-.75),(x1,y0,z0+2*h-.25),(x0,y0,z0+2*h-.25)];mesh(v,[(0,1,2,3)],'8d9397')
    if 'bay' in ext or 'baygable' in ext:
        bw=min(2.6,L*.55);bx=x0+bw/2+.25;top=z1 if 'baygable' in ext else z0+h*.95;d=.8
        v=[(bx-bw/2,y0,z0),(bx-bw/2+.6,y0-d,z0),(bx+bw/2-.6,y0-d,z0),(bx+bw/2,y0,z0)];v+= [(a,b,top) for a,b,c in v]
        mesh(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(4,5,6,7)],shade(wall,1.06))
        for i in range(n if 'baygable' in ext else 1): window('front',bx,z0+i*h+.9,bw-1.45,min(1.5,h*.5),y0-d)
        if 'baygable' in ext: gable(bx-bw/2-.15,y0-d,bx+bw/2+.15,y0+D*.35,z1,50,.2,rc,'e8e2d4','y');window('front',bx,z1+.35,.6,.6,y0-d)
        else: gable(bx-bw/2,y0-d,bx+bw/2,y0,top,25,.15,rc,shade(wall,1.06),'y')
    if 'dormer' in ext:
        box(ox-1.1,y0+1.2,z1,ox+1.1,y0+3.4,z1+1.15,wall);window('front',ox,z1+.3,1.4,.65,y0+1.2);gable(ox-1.1,y0+1.2,ox+1.1,y0+3.4,z1+1.15,30,.3,rc,wall,'y')
    if 'balcony' in ext: box(ox-1.6,y0-.8,z0+h-.12,ox+1.6,y0,z0+h,'6b4a30');rail(ox-1.6,ox+1.6,y0-.76,z0+h,'4a3222')
    if 'shapedgable' in ext:
        prof=[(-2.4,0),(-2.4,1.0),(-1.6,1.3),(-1.2,2.5),(-.6,2.7),(0,3.5),(.6,2.7),(1.2,2.5),(1.6,1.3),(2.4,1.0),(2.4,0)]
        v=[(ox+a,y0-.1,z1+b) for a,b in prof]+[(ox+a,y0+.35,z1+b) for a,b in prof];k=len(prof)
        mesh(v,[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)],wall)
        window('front',ox,z1+.7,.8,1.1,y0-.1,'2f5a4c')
    if 'wings' in ext:
        for wx in (x0,x1-6):
            box(wx,y1,0,wx+6,y1+6,z1,wall);openings(wx,y1,wx+6,y1+6,0,1,h,'',False,'2f5a4c');gable(wx,y1-1,wx+6,y1+6,z1,pitch,over,rc,wall,'y')
    if 'garage' in ext:
        box(x0-6,y0+1,0,x0,y1,h*.95,wall);box(x0-5.2,y0+.95,0,x0-1,y0+1,2.2,'efe9da');gable(x0-6,y0+1,x0,y1,h*.95,pitch,over,rc,wall,'x')
    if 'annex' in ext:
        box(x0-2.6,-1.6,0,x0,1.6,1.7,wall);hip(x0-2.6,-1.6,x0,1.6,1.7,45,.35,rc)
    if 'gate' in ext:
        box(ox-1.1,y0-.16,0,ox+1.1,y0,2.9,'cfc6b2');box(ox-.75,y0-.2,0,ox+.75,y0-.15,2.35,'33241c');box(ox-.02,y0-.22,0,ox+.02,y0-.2,2.35,'111111')
        mesh([(ox-1.1,y0-.16,2.9),(ox+1.1,y0-.16,2.9),(ox,y0-.16,3.45)],[(0,1,2)],'cfc6b2')
def gable_eave(x0,x1,y,z,rc):
    v=[(x0,y-1.0,z-.35),(x1,y-1.0,z-.35),(x1,y,z+.05),(x0,y,z+.05)];mesh(v+[(a,b,c-.08) for a,b,c in v],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(3,2,6,7),(0,3,7,4)],rc)
def court(f):
    L,D,n,h,r=f['L'],f['D'],f['n'],f['h'],f['ring'];wall,rc=f['wall'],f['rc'];ext=f.get('ext',[]);z=n*h;pitch=f.get('pitch',28)
    x0,x1,y0,y1=-L/2,L/2,-D/2,D/2
    wings=[(x0,y0,x1,y0+r,'x'),(x0,y1-r,x1,y1,'x'),(x0,y0+r,x0+r,y1-r,'y'),(x1-r,y0+r,x1,y1-r,'y')]
    for i,(a,b,c,d,ax) in enumerate(wings):
        top=z
        box(a,b,0,c,d,top,wall)
        if f['roof']=='gable':
            if ax=='x': gable(a,b,c,d,top,pitch,.45,rc,wall,ax)
            else: gable(a,y0+r/2+.45,c,y1-r/2-.45,top,pitch,.45,rc,wall,ax)
        else:
            box(a,b,top,c,d,top+.2,rc)
    if f['roof']=='flat':
        for a,b,c,d in ((x0,y0,x1,y0+.3),(x0,y1-.3,x1,y1),(x0,y0,x0+.3,y1),(x1-.3,y0,x1,y1),(x0+r-.3,y0+r-.3,x1-r+.3,y0+r),(x0+r-.3,y1-r,x1-r+.3,y1-r+.3),(x0+r-.3,y0+r,x0+r,y1-r),(x1-r,y0+r,x1-r+.3,y1-r)):
            box(a,b,z+.2,c,d,z+.65,shade(wall,1.06))
    openings(x0,y0,x1,y1,0,n,h,f.get('win','small'),True,'6b4a30')
    # vãos virados ao pátio
    for i in range(n):
        for k in (-.3,0,.3):
            window('front',k*(L-2*r),i*h+.8,.9,1.5,y1-r,'6b4a30')
            window('side',k*(D-2*r),i*h+.8,.9,1.5,x0+r,'6b4a30')
    box(x0+r,y0+r,0,x1-r,y1-r,.06,'b9a98c')
    if 'gallery' in ext:
        for i in range(1,n):
            zz=i*h;box(x0+r,y1-r-1.2,zz-.12,x1-r,y1-r,zz,'7a5a3c');rail(x0+r,x1-r,y1-r-1.15,zz,'5a4632');box(x0+r,y0+r,zz-.12,x0+r+1.2,y1-r,zz,'7a5a3c')
            yy=y0+r
            while yy<y1-r: box(x0+r+1.14,yy,zz,x0+r+1.18,yy+.04,zz+1,'5a4632');yy+=.2
            box(x0+r+1.12,y0+r,zz+.95,x0+r+1.2,y1-r,zz+1.02,'5a4632')
    if 'garden' in ext:
        cw,cd=L-2*r,D-2*r
        for sx in (-1,1):
            for sy in (-1,1):
                box(sx*.4,sy*.4,.06,sx*(cw/2-.3),sy*(cd/2-.3),.3,'4f7a3a') if sx>0 and sy>0 else box(min(sx*.4,sx*(cw/2-.3)),min(sy*.4,sy*(cd/2-.3)),.06,max(sx*.4,sx*(cw/2-.3)),max(sy*.4,sy*(cd/2-.3)),.3,'4f7a3a')
        box(-.4,-.4,.06,.4,.4,.5,'3f7c8a')
    if 'windtower' in ext:
        a,b=x0+1,y1-4
        top=z+6;box(a,b,z,a+3,b+3,z+1.2,wall)
        for px in (a,a+1.4,a+2.8):
            for py in (b,b+2.8): box(px,py,z+1.2,px+.2,py+.2,top,shade(wall,1.05))
        for py in (b+1.4,): box(a,py,z+1.2,a+.2,py+.2,top,wall);box(a+2.8,py,z+1.2,a+3,py+.2,top,wall)
        box(a,b,top,a+3,b+3,top+.35,wall);box(a+.2,b+1.4,z+1.2,a+2.8,b+1.6,top,'6b5438')
        for k in range(3): box(a-.5,b+.5+k,top-1.2,a,b+.62+k,top-1.08,'5a4028');box(a+.5+k,b-.5,top-1.2,a+.62+k,b,top-1.08,'5a4028')
def chorizo(f):
    L,D,h=f['L'],f['D'],f['h'];wall,rc=f['wall'],f['rc'];x0,x1,y0,y1=-L/2,L/2,-D/2,D/2;w=4.2
    box(x0,y0,0,x1,y0+5,h,wall);openings(x0,y0,x1,y0+5,0,1,h,'',True)
    box(x0,y0+5,0,x0+w,y1,h*.95,wall);y=y0+5.8
    while y<y1-1.6: box(x0+w,y,0,x0+w+.06,y+1.1,2.9,'2f5a4c');y+=2.6
    for a,b,c,d,z in ((x0,y0,x1,y0+5,h),(x0,y0+5,x0+w,y1,h*.95)):
        box(a,b,z,c,d,z+.2,rc);box(a,b,z+.2,a+.2,d,z+.6,wall);box(c-.2,b,z+.2,c,d,z+.6,wall)
    box(x0,y0-.1,h-.1,x1,y0+.15,h+.9,shade(wall,1.08));box(x0+w,y0+5,0,x1,y1,.06,'b06a4c');box(x1-.2,y0+5,0,x1,y1,2.6,shade(wall,.9))
    box(x0+w+1.6,y0+5,0,x0+w+1.66,y1,.1,'888888')
    for k in range(3):
        y=y0+8+k*5;box(x1-1.3,y,0,x1-.5,y+.8,.6,'a0573c');box(x1-1.45,y-.15,.6,x1-.35,y+.95,1.6,'4f7a3a')
def ring(cx,cy,r,z,k=32): return [(cx+r*math.cos(2*math.pi*i/k),cy+r*math.sin(2*math.pi*i/k),z) for i in range(k)]
def loft(a,b,c): 
    k=len(a);mesh(a+b,[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)],c)
def yurt(f):
    r=f['L']/2;h=f['h'];loft(ring(0,0,r,0),ring(0,0,r,h),f['wall']);loft(ring(0,0,r+.08,h),ring(0,0,.55,h+1.25),f['rc']);loft(ring(0,0,.55,h+1.25),ring(0,0,.45,h+1.5),'b5472f')
    for z in (.45,1.05,h): loft(ring(0,0,r+.03,z),ring(0,0,r+.03,z+.09),'8a6a4a')
    box(-.62,-r-.14,0,.62,-r+.25,1.55,'c4722f');box(-.5,-r-.17,0,.5,-r-.13,1.42,'8e3a24');chimney(.9,.3,h+.9,'55504a')
def cone(f):
    r=f['L']/2;H=f['h'];loft(ring(0,0,r,0,24),ring(0,0,.35,H,24),f['wall'])
    for i in range(24):
        a=2*math.pi*i/24;p=Vector((r*math.cos(a),r*math.sin(a),0));q=Vector((0,0,H*r/(r-.35)+.5))
        d=(q-p).normalized();s=d.cross(Vector((0,0,1))).normalized()*.045;o=Vector((math.cos(a),math.sin(a),0))*.06
        mesh([tuple(p+o-s),tuple(p+o+s),tuple(q+o+s),tuple(q+o-s)],[(0,1,2,3)],'6b4a30' if i%2==0 else 'a98a5a')
    for z in (1.3,2.8):
        rr=r-(r-.35)*z/H;loft(ring(0,0,rr+.04,z,24),ring(0,0,rr-(r-.35)*.25/H+.04,z+.25,24),'7a5a38')
    mesh([(-.7,-r-.05,0),(.7,-r-.05,0),(.42,-r+(r-.35)*2.0/H-.1,2.0),(-.42,-r+(r-.35)*2.0/H-.1,2.0)],[(0,1,2,3)],'3a2a1e')
def balagan(f):
    a,b,h=f['L']/2,f['D']/2,f['h'];i=.75
    bot=[(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0)];top=[(-a+i,-b+i,h),(a-i,-b+i,h),(a-i,b-i,h),(-a+i,b-i,h)]
    loft(bot,top,f['wall'])
    for x in [-a+.3+k*.42 for k in range(int((2*a-.6)/.42)+1)]:
        xt=x*(a-i)/a;mesh([(x-.1,-b-.08,0),(x+.1,-b-.08,0),(xt+.1,-b+i-.08,h),(xt-.1,-b+i-.08,h)],[(0,1,2,3)],shade(f['wall'],1.2))
    hip(-a+i,-b+i,a-i,b-i,h,16,.35,f['rc'])
    box(-.55,-b-.15,0,.55,-b+.7,1.65,'3a2a1e');window('side',-1.2,.9,.55,.55,a-.35,'8a6a48','b9d2dc');window('side',1.2,.9,.55,.55,a-.35,'8a6a48','b9d2dc');chimney(a-1.6,0,h+.7,'7d5a44')
def putuku(f):
    a=f['L']/2;box(-a,-a,0,a,a,1.6,f['wall']);z=1.6;s=a;random.seed(3)
    while s>.35:
        box(-s,-s,z,s,s,z+.24,shade(f['wall'],.9+random.random()*.18));z+=.24;s-=.15*(1+(a-s)*.35)
    box(-.45,-a-.04,0,.45,-a+.02,1.25,'3a2a1e')
    for x in (-a-3.2,):
        box(x-1.3,.2,0,x+1.3,2.8,1.3,f['wall']);gable(x-1.3,.2,x+1.3,2.8,1.3,38,.25,'b9a05c',f['wall'],'y')
def gables_row(f):
    n=f['units'];w=f['L']/n;D=f['D'];h=f['h']
    for i in range(n):
        x0=-f['L']/2+i*w;x1=x0+w;hh=h*(1.0 if i%2==0 else .85)
        box(x0,-D/2,0,x1,D/2,hh,f['wall'])
        box(x0+.25,-D/2-.08,.5,x1-.25,-D/2,hh,f['front'])
        gable(x0+.25,-D/2-.08,x1-.25,D/2,hh,f['pitch'],.05,f['rc'],f['front'],'y')
        xx=x0+.45
        while xx<x1-.4: box(xx,-D/2-.1,.5,xx+.04,-D/2-.08,hh,'8a8478');xx+=.3
        if i%2==0: box(x0+w/2-.45,-D/2-.14,0,x0+w/2+.45,-D/2-.08,1.9,'7a2f26')
        else: window('front',x0+w/2,1.0,.8,.75,-D/2-.08,'7a2f26')
        window('front',x0+w/2,hh+.15,.45,.45,-D/2-.08,'7a2f26')
    for x in [-f['L']/2+i*w for i in range(n+1)]: box(x-.3,-D/2-.35,0,x+.3,D/2,h*.82,'6b6456');box(x-.3,-D/2-.35,h*.82,x+.3,D/2,h*.95,f['rc'])
def timber(x0,y0,x1,y1,z0,n,h,c='4a2f1e'):
    for i in range(n+1):
        z=z0+i*h-(.1 if i==n else 0);box(x0-.03,y0-.11,z,x1+.03,y0,z+.12,c);box(x1,y0,z,x1+.11,y1,z+.12,c)
    def diag(p,q,axis):
        a,b=Vector(p),Vector(q);d=(b-a).normalized();o=d.cross(Vector((0,1,0) if axis=='y' else (1,0,0))).normalized()*.06
        mesh([tuple(a-o),tuple(a+o),tuple(b+o),tuple(b-o)],[(0,1,2,3)],c)
    for face,a,b in (('y',x0,x1),('x',y0,y1)):
        k=max(2,int((b-a)/1.6))
        for j in range(k+1):
            u=a+(b-a)*j/k
            if face=='y': box(u-.06,y0-.11,z0,u+.06,y0,z0+n*h,c)
            else: box(x1,u-.06,z0,x1+.11,u+.06,z0+n*h,c)
        for i in range(n):
            for j in (0,k-1):
                u,w=a+(b-a)*j/k,a+(b-a)*(j+1)/k;za,zb=(z0+i*h,z0+(i+1)*h) if j==0 else (z0+(i+1)*h,z0+i*h)
                if face=='y': diag((u,y0-.12,za),(w,y0-.12,zb),'y')
                else: diag((x1+.12,u,za),(x1+.12,w,zb),'x')
def door_round(r,h): box(-.55,-r-.12,0,.55,-r+.3,min(1.8,h),'3a2a1e');box(-.7,-r-.1,min(1.8,h),.7,-r+.3,min(1.8,h)+.18,'b9b0a0')
def roundhouse(f):
    r=f['L']/2;h=f['h'];rise=f['rise'];loft(ring(0,0,r,0),ring(0,0,r,h),f['wall']);loft(ring(0,0,r+.45,h-.15),ring(0,0,.12,h+rise),f['rc'])
    for k in range(1,int(h/.35)+1): loft(ring(0,0,r+.02,k*.35),ring(0,0,r+.02,k*.35+.03),shade(f['wall'],.8))
    door_round(r,h)
def trullo(f):
    a=f['L']/2;h=f['h'];rise=f['rise'];box(-a,-a,0,a,a,h,f['wall']);r=a*1.02;n=16
    for k in range(n):
        z=h+k*rise/n;rr=r*(1-k/n)+.18;loft(ring(0,0,rr,z),ring(0,0,rr-r/n*.45,z+rise/n),shade(f['rc'],1.0 if k%2 else .9));loft(ring(0,0,rr-r/n*.45,z+rise/n),ring(0,0,rr-r/n,z+rise/n),f['rc'])
    loft(ring(0,0,.24,h+rise),ring(0,0,.16,h+rise+.35),'ece7da');box(-.55,-a-.06,0,.55,-a+.02,1.85,'3a2a1e');window('side',0,1.0,.45,.55,a,'ece7da')
def dome(f):
    L,D,h,rise=f['L'],f['D'],f['h'],f['rise'];x0,x1,y0,y1=-L/2,L/2,-D/2,D/2;box(x0,y0,0,x1,y1,h,f['wall']);box(x0-.1,y0-.1,h,x1+.1,y1+.1,h+.18,f['rc'])
    for cx in (-L/4,L/4):
        rx,ry=L/4-.15,D/2-.3;prev=None
        for k in range(9):
            a=k/8*math.pi/2*.999;s=math.cos(a);z=h+.18+rise*math.sin(a)
            cur=[(cx+rx*s*math.cos(2*math.pi*i/32),ry*s*math.sin(2*math.pi*i/32),z) for i in range(32)]
            if prev: loft(prev,cur,f['rc'])
            prev=cur
    box(-.55,y0-.08,0,.55,y0,2.0,'3f6c5a');box(-.75,y0-.06,0,.75,y0-.02,2.2,'efebe0')
    for u in (-L*.33,L*.33): window('front',u,1.2,.6,.7,y0,'efebe0')
    window('side',0,1.2,.6,.7,x1,'efebe0')
def nave(f):
    L,D,H=f['L'],f['D'],f['h'];n=14
    for k in range(n):
        t_=k/n;w=(D/2)*math.cos(t_*math.pi/2*.93);l=L/2-(D/2-w)*.8
        box(-l,-w,k*H/n,l,w,(k+1)*H/n,shade(f['wall'],.93+.12*((k*7)%5)/5))
    box(-.55,-D/2-.05,0,.55,-D/2+.3,1.6,'2e241a');box(-.8,-D/2-.08,1.6,.8,-D/2+.3,1.85,'8f856f')
def build(f):
    s=f.get('shape','')
    if s=='court': court(f)
    elif s=='round': roundhouse(f)
    elif s=='trullo': trullo(f)
    elif s=='dome': dome(f)
    elif s=='nave': nave(f)
    elif s=='chorizo': chorizo(f)
    elif s=='yurt': yurt(f)
    elif s=='cone': cone(f)
    elif s=='balagan': balagan(f)
    elif s=='putuku': putuku(f)
    elif s=='gables': gables_row(f)
    elif s=='row':
        u=f['units'];g=f.get('gap',0);step=f['L']+g
        for i in range(u):
            house(f,(i-(u-1)/2)*step,f['colors'][i%len(f['colors'])] if 'colors' in f else shade(f['wall'],[1,1.1,.9,1.04,.95][i%5]),i)
            if not g and i: box((i-u/2)*step-.09,-f['D']/2-.05,0,(i-u/2)*step+.09,f['D']/2,f['n']*f['h']+f.get('plinth',0)+.5,'d8d2c4')
    else: house(f)
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;mats.clear();pts.clear()
    w=bpy.data.worlds.new('c');s.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs['Color'].default_value=(.8,.82,.85,1);bg.inputs['Strength'].default_value=.55
    l=bpy.data.lights.new('s','SUN');o=bpy.data.objects.new('s',l);s.collection.objects.link(o);l.energy=2.3;l.angle=.15
    cam=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cam);s.collection.objects.link(c);s.camera=c;cam.type='ORTHO'
    s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True
    try:
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.get_devices()
        for d in p.devices:d.use=True
        s.cycles.device='GPU'
    except Exception as e:print('CPU',e)
    s.render.resolution_x=900;s.render.resolution_y=760;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=86;s.view_settings.view_transform='Standard'
    return s,c,o
for key,v in M.items():
    if only and key not in only: continue
    s,c,sun=setup();f=v['forma'];eur=key in mundo_europa.FN
    mundo_europa.build(key,globals()) if eur else build(f);built=list(pts)
    bpy.ops.mesh.primitive_plane_add(size=900,location=(0,0,-.03));bpy.context.object.data.materials.append(mat('c2bba9' if key not in('svalbard','verkhoyansk','sakha-urasa','nera','yellowknife','mohe') else 'dfe3e4'))
    lo=Vector([min(p[i] for p in built) for i in range(3)]);hi=Vector([max(p[i] for p in built) for i in range(3)]);mid=(lo+hi)/2
    el=math.radians(42 if f.get('shape') in('court','chorizo') else 27 if eur else 26);az=math.radians(48 if f.get('shape')=='chorizo' else 30 if eur else 34)
    d=Vector((math.sin(az),-math.cos(az),0));view=Vector((d.x*math.cos(el),d.y*math.cos(el),math.sin(el)))
    c.location=mid+view*300;c.rotation_euler=(-view).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update()
    inv=c.matrix_world.inverted();q=[inv@p for p in built]
    x0,x1=min(p.x for p in q),max(p.x for p in q);y0,y1=min(p.y for p in q),max(p.y for p in q)
    c.location+=c.matrix_world.to_3x3()@Vector(((x0+x1)/2,(y0+y1)/2,0));c.data.ortho_scale=max(x1-x0,(y1-y0)*900/760)*(1.02 if eur else 1.14)
    sdir=Vector((.25,-.8,.9)).normalized();sun.rotation_euler=(-sdir).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=os.path.join(os.path.abspath(out),key+'.jpg');bpy.ops.render.render(write_still=True);print('FEITO',key,flush=True)
