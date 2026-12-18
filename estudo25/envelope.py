from core import model
import math,itertools
profiles=['2222']+[''.join(p) for p in itertools.product('13',repeat=4)]
def shape(t,n,a):
 w=math.sqrt(600/1.6);return 1.6*w,w,0
def geom(t,n,a,tg):
 # code digits relative to the original local north, east, south, west
 assert n==1
 rows=[];polys=[]
 for line in model(1.6,a,0,tg).splitlines():
  f=line[:-1].split(',')
  if f[0] in ('BuildingSurface:Detailed','FenestrationSurface:Detailed'):
   p=[tuple(map(float,f[i:i+3])) for i in range(len(f)-12,len(f),3)]
   win=f[0].startswith('Fenestration')
   if win:
    r=int(t[[2,1,0,3][int(f[1][-1])]])/2
    mid=[(p[0][j]+p[3][j])/2 for j in (0,1)]
    p=[(mid[0]+(x-mid[0])*r,mid[1]+(y-mid[1])*r,z) for x,y,z in p]
    line=','.join(f[:-12]+[str(c) for pt in p for c in pt])+';'
   polys.append((f[2],f[1],p))
  rows.append(line)
 rows.extend(['ElectricEquipment,Eq0,StudyZone,Always,Watts/Area,,5,,0,0.3,0;','ZoneVentilation:WindandStackOpenArea,Open0,StudyZone,3,Always,0.35,180,1.2,0.6,22,,40,,2,,16,,24,,10;'])
 return '\n'.join(rows)+'\n',polys
