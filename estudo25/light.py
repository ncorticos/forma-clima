import os
for k in ('OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','OMP_NUM_THREADS'):os.environ[k]='1'
import numpy as np,subprocess as sp,gzip,json,csv,sys,hashlib
from pathlib import Path
import pyradiance
from envelope import *
rad=Path(pyradiance.__file__).resolve().parent
os.environ['PATH']=str(rad/'bin')+':'+os.environ['PATH'];os.environ['RAYPATH']='.:'+str(rad/'lib')
cache=Path(sys.argv[1]).resolve();cache.mkdir(exist_ok=True,parents=True)
sky=cache/'sky.rad'
sky.write_text("""#@rfluxmtx h=u
void glow groundglow 0 0 4 1 1 1 0
groundglow source ground 0 0 4 0 0 -1 180
#@rfluxmtx h=r1 u=Y
void glow skyglow 0 0 4 1 1 1 0
skyglow source sky 0 0 4 0 0 1 180
""")
sel={}
for s in json.load(open('sites.json')):
 if s['KG'] not in sel or s['city'] in ('Lisboa','Porto','Tóquio','Polo_Sul'):sel[s['KG']]=s
def weather(k):
 s=sel[k];raw=gzip.open('weather/'+s['code']+'.epw.gz').read();assert hashlib.sha256(raw).hexdigest()==s['sha256']
 lines=raw.decode('latin1').splitlines();h=lines[0].split(',')
 wea=f'place {k}\nlatitude {h[6]}\nlongitude {-float(h[7])}\ntime_zone {-15*float(h[8])}\nsite_elevation {h[9]}\nweather_data_file_units 1\n'
 for l in lines[8:]:
  x=l.split(',');hr=int(x[3])-.5
  if 8<hr<18:wea+=f'{x[1]} {x[2]} {hr} {x[14]} {x[15]}\n'
 data=sp.check_output(['gendaymtx','-h','-of','-m','1','-g','.2','.2','.2'],input=wea.encode())
 mat=np.frombuffer(data,dtype=np.float32).reshape(146,3650,3)
 assert np.isfinite(mat).all() and mat.max()>0
 return mat@np.array([47.435,119.93,11.635],np.float32)
def scene(t,n,a,spacing):
 L,W,c=shape(t,n,a)
 polys=geom(t,n,a,15)[1]
 windows={name[3:]:np.array(p) for kind,name,p in polys if kind=='Window'}
 text=['void glass pane 0 0 3 .708 .708 .708']
 for mat,r in [('floor',.2),('wall',.5),('ceiling',.8),('shade',.35)]:
  text.append(f'void plastic {mat} 0 0 5 {r} {r} {r} 0 0')
 def polygon(m,p):
  text.append(f'{m} polygon poly{len(text)} 0 0 12 '+' '.join(str(round(float(x),6)) for x in np.ravel(p)))
 for kind,name,p in polys:
  if kind=='Window':polygon('pane',p)
  elif name in windows:
   w=windows[name]
   for j in range(4):polygon('wall',[p[j-1],p[j],w[j],w[j-1]])
  elif kind=='Ceiling':continue
  elif kind=='Floor' and min(x[2] for x in p)>2.9:
   polygon('floor',p);polygon('ceiling',[(x,y,z-.01) for x,y,z in p])
  else:polygon({'Wall':'wall','Roof':'ceiling','Floor':'floor','Shade':'shade'}[kind],p)
 def xy(x,y):
  r=np.radians(90-a);return (x*np.cos(r)-y*np.sin(r),x*np.sin(r)+y*np.cos(r))
 if c:polygon('floor',[(*xy(i*L*c/2,j*W*c/2),0) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]])
 pts=[]
 step=8 if t=='H' else 4;nx,ny=[max(step,step*round(x/spacing/step)) for x in [L,W]]
 for b in range(n):
  for i in range(nx):
   for j in range(ny):
    u,v=(i+.5)/nx,(j+.5)/ny
    if c and abs(u-.5)<c/2 and abs(v-.5)<c/2:continue
    if v>.5 and ((t=='L' and u>.5) or (t=='U' and .25<u<.75)):continue
    pts.append((*xy((u-.5)*L,(v-.5)*W),.8+b*3+(2.4 if t=='A' else 0)))
 assert abs(len(pts)*L*W/nx/ny-600)<.01
 return '\n'.join(text)+'\n',pts
def coeff(t,n,a,spacing=1.6,ad=512):
 txt,pts=scene(t,n,a,spacing)
 inp=''.join(f'{x} {y} {z} 0 0 1\n' for x,y,z in pts).encode()
 key=f'{t}{n}_{a}_{ad}_'+hashlib.sha256(txt.encode()+inp).hexdigest()[:10]
 path=cache/(key+'.npy');f=cache/(key+'.rad')
 if not path.exists():
  f.write_text(txt)
  raw=sp.check_output(['rfluxmtx','-I+','-h','-y',str(len(pts)),'-faf','-ab','3','-ad',str(ad),'-lw',str(.1/ad),'-',str(sky),str(f)],input=inp)
  m=np.frombuffer(raw,dtype=np.float32).reshape(len(pts),146,3)
  assert np.isfinite(m).all() and m.max()>0
  np.save(path,m.mean(axis=2))
 return np.load(path),pts

if __name__=='__main__':
 skies={k:weather(k) for k in sel}
 axes=[45,135] if 'diag' in sys.argv else [90,0]
 with open('diag.csv' if 'diag' in sys.argv else 'day.csv','w') as stream:
  w=csv.writer(stream);w.writerow(['kg','code','axis','sda','udi','high'])
  for t in profiles:
   for a in axes:
    m,pts=coeff(t,1,a)
    for k,h in skies.items():
     lux=m@h
     w.writerow([k,t,a,np.mean((lux>=300).mean(axis=1)>=.5),((lux>=100)&(lux<=2000)).mean(),(lux>2000).mean()])
    print(t,a,flush=True);stream.flush()
