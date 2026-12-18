# Same 22 alternatives, ratio 3, two Lisbon files. Run after refinement.
from choose import *
import lisbon,envelope,roof,choose
def dimensions(t,n,a):
 w=math.sqrt(600/3);return 3*w,w,0
roof.shape=envelope.shape=choose.shape=dimensions
orig=envelope.model
envelope.model=lambda r,*args:orig(3,*args)
# Avoid a name collision between Radiance and EnergyPlus caches.
arguments=sys.argv[:]
sys.argv[1]='rad3'
import light
sys.argv[:]=arguments
light.shape=dimensions
base=shortlist('Csa',90)
extra=next(l for k,a,l in map(json.loads,open('refinement.jsonl')) if k=='Csa' and a==90)
codes=base+extra
locations=['Csa','INETI']
jobs=[(k,t,90,u) for k in locations for t in codes for u in uses]
with cf.ThreadPoolExecutor(3) as pool:
 running=list(pool.submit(run,j) for j in jobs)
 light.sel['INETI']=sel['INETI']
 sky={k:light.weather(k) for k in locations}
 for t in sorted(set(x[:8] for x in codes)):
  for ad in (512,1024):
   m,pts=light.coeff(t,1,90,ad=ad)
   for k,h in sky.items():
    values=m@h
    s=float(((values>=300).mean(axis=1)>=.5).mean())
    u=float(((values>=100)&(values<=2000)).mean())
    e=float((values>2000).mean())
    v=(max(0,.5-s)+max(0,e-.2),s,u,e)
    if ad==512:
     if k=='Csa':lux[k,90][t]=v
     else:ini[k,90,t]=v
    else:check[k,90,t]=v
 for future in running:future.result()
refresh()
out={};rows=[]
for k in locations:
 result,group=get(k,90,extra,base)
 out[k]=rounded(result)
 print(k,result['code'],result['loads'],result['winners'],flush=True)
 for t,v in group.items():
  record=dict(station=sel[k]['station'],axis=90,ratio=3,code=t,sda=v['sda'],sda1024=v['sda2'],high=v['high'],high1024=v['high2'],valid=int(not v['penalty']),selected=int(t==result['code'] and not v['penalty']))
  for j,side in enumerate('NESW'):
   record['WWR_'+side]=int(t[j])*10;record['shade_'+side]=[0,1.2,.6][int(t[j+4])]
  for i,u in enumerate(uses):
   record.update({u+'_'+f:v['thermal'][i][f] for f in ['H','C','warn','unmet']});record[u]=v['loads'][i]
  rows.append(rounded(record))
v=group[out['Csa']['code']]
out['Csa']['checkSite']=dict(code=out['INETI']['code'],same=out['INETI']['code']==out['Csa']['code'],loads=v['loads'],delta=max(x-y for x,y in zip(v['loads'],result['minimum'])),valid=int(not v['penalty']))
Path('local.json').write_text(json.dumps(out))
with open('lisboa26.csv','w') as stream:
 w=csv.DictWriter(stream,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
