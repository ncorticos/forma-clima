from light import *
from experiment import *
import concurrent.futures as cf
skies={k:weather(k) for k in sel}
def calc(x):
 t,a=x
 m,pts=coeff(t,1,a,ad=1024)
 rows=[]
 for k,h in skies.items():
  if t[4:] not in awnings(a,sel[k]['latitude']):continue
  lux=m@h
  rows.append([k,t,a,np.mean((lux>=300).mean(axis=1)>=.5),((lux>=100)&(lux<=2000)).mean(),(lux>2000).mean()])
 return rows
with open('light1024.csv','w') as stream,cf.ThreadPoolExecutor(2) as pool:
 w=csv.writer(stream);w.writerow(['kg','code','axis','sda','udi','high'])
 for i,rows in enumerate(pool.map(calc,[(t+b,a) for a in axes for t in profiles for b in sorted(set(awnings(a,30)+awnings(a,-30)))])):
  w.writerows(rows);stream.flush()
  if i%17==0:print(i,rows[0][:3],flush=True)
