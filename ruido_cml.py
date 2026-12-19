# Converte os shapefiles do Mapa de Ruído de Lisboa 2020 (CML, ETRS89 TM06) em PNG de cinzentos:
# valor do píxel = limite inferior da classe em dB(A); 0 = sem dados. Uso: python3 ruido_cml.py <pasta> <saida>
import sys,struct,zlib,json,math,os
src,out=sys.argv[1],sys.argv[2];RES=5.0
def dbf(p):
    b=open(p,'rb').read();n,h,r=struct.unpack('<IHH',b[4:12]);f=[];o=32
    while b[o]!=13: f.append((b[o:o+11].split(b'\0')[0].decode(),b[o+16]));o+=32
    rows=[]
    for i in range(n):
        rec=b[h+i*r+1:h+(i+1)*r];p=0;v={}
        for name,l in f: v[name]=rec[p:p+l].decode('latin1').strip();p+=l
        rows.append(v)
    return rows
def shp(p):
    b=open(p,'rb').read();o=100
    while o<len(b):
        length=struct.unpack('>i',b[o+4:o+8])[0]*2;c=b[o+8:o+8+length];o+=8+length
        t=struct.unpack('<i',c[:4])[0]
        if t==0: yield [];continue
        assert t in (5,15,25)
        np_,n=struct.unpack('<2i',c[36:44]);parts=list(struct.unpack('<%di'%np_,c[44:44+4*np_]))+[n]
        xy=struct.unpack('<%dd'%(2*n),c[44+4*np_:44+4*np_+16*n])
        yield [[(xy[2*i],xy[2*i+1]) for i in range(a,z)] for a,z in zip(parts,parts[1:])]
def extent(p):
    return struct.unpack('<4d',open(p,'rb').read(100)[36:68])
names={'lden':'Ruido_Global_Lden_2020','ln':'Ruido_Global_Ln_2020'}
ex=[extent(os.path.join(src,n+'.shp')) for n in names.values()]
x0=math.floor(min(e[0] for e in ex)/RES)*RES; y1=math.ceil(max(e[3] for e in ex)/RES)*RES
W=math.ceil((max(e[2] for e in ex)-x0)/RES); H=math.ceil((y1-min(e[1] for e in ex))/RES)
os.makedirs(out,exist_ok=True)
for key,name in names.items():
    img=bytearray(W*H)
    for rec,rings in zip(dbf(os.path.join(src,name+'.dbf')),shp(os.path.join(src,name+'.shp'))):
        val=int(float(rec['DB_LO']));rows={}
        for ring in rings:
            for (ax,ay),(bx,by) in zip(ring,ring[1:]):
                if ay==by: continue
                lo,hi=sorted((ay,by))
                # linhas cujo centro cai em [lo,hi)
                for j in range(max(0,math.floor((y1-hi)/RES-.5)+1),min(H-1,math.floor((y1-lo)/RES-.5))+1):
                    y=y1-(j+.5)*RES
                    if lo<=y<hi: rows.setdefault(j,[]).append(ax+(y-ay)*(bx-ax)/(by-ay))
        for j,xs in rows.items():
            xs.sort()
            for a,b in zip(xs[::2],xs[1::2]):
                i0=max(0,math.ceil((a-x0)/RES-.5));i1=min(W,math.ceil((b-x0)/RES-.5))
                if i1>i0: img[j*W+i0:j*W+i1]=bytes([val])*(i1-i0)
    def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    raw=b''.join(b'\0'+bytes(img[j*W:(j+1)*W]) for j in range(H))
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
    open(os.path.join(out,'lisboa-%s-2020.png'%key),'wb').write(png)
    from collections import Counter
    c=Counter(img);print(key,len(png),{k:round(v*RES*RES/1e6,2) for k,v in sorted(c.items())})
json.dump({'x0':x0,'y1':y1,'res':RES,'width':W,'height':H},open(os.path.join(out,'lisboa-2020.json'),'w'))
print(W,H,x0,y1)
