from light import *
import time
sel['INETI']=next(r for r in json.load(open('sites.json')) if r['code']=='085360')
skies={k:weather(k) for k in sel}
todo=Path('refinement.jsonl')
with open('mid.csv','w') as stream:
 w=csv.writer(stream);w.writerow(['kg','code','axis','ad','sda','udi','high'])
 for i in range(120):
  for j in range(180):
   lines=todo.read_text().splitlines() if todo.exists() else []
   if len(lines)>i:break
   time.sleep(2)
  k,a,extra=json.loads(lines[i])
  for t in sorted(set(x[:8] for x in extra if '2' in x[4:8])):
   for ad in (512,1024):
    m,_=coeff(t,1,a,ad=ad)
    for kg in ([k,'INETI'] if k=='Csa' else [k]):
     lux=m@skies[kg]
     w.writerow([kg,t,a,ad,np.mean((lux>=300).mean(axis=1)>=.5),((lux>=100)&(lux<=2000)).mean(),(lux>2000).mean()])
  stream.flush()
