from thermal import *
from roof import roofs
import time
def candidates(axes):
 lux={}
 for file in ('day.csv','diag.csv'):
  if not Path(file).exists():continue
  for r in csv.DictReader(open(file)):
   lux[r['kg'],r['code'],int(r['axis'])]=[float(r[col]) for col in ['sda','udi','high']]
 for k in sel:
  for a in axes:
   rows=[]
   for t in profiles:
    path=cache/run((k,t,1,a,0))[-1]
    result=json.loads(path.read_text())
    sda,udi,high=lux[k,t,a]
    # shortfall in fraction of area plus excess in fraction of point-hours
    penalty=max(0,.5-sda)+max(0,high-.2)
    rows.append(dict(kg=k,axis=a,wwr=t,roof='flat',sda=sda,udi=udi,high=high,penalty=penalty,load=result['H']+result['C'],**{v:result[v] for v in ['H','C','glass','warn','unmet']}))
   yield rows,min(rows,key=lambda x:(x['penalty'],x['load'],-x['udi']))
if __name__=='__main__':
 axes=[45,135] if 'diag' in sys.argv else [90,0]
 assert sum(1 for f in cache.glob("*.json") if len(f.name.split("_")[1])==4 and int(f.name.split("_")[3]) in axes)==1020, "Verifique a campanha térmica e use uma cache limpa"
 cases=[(r['kg'],r['wwr']+code,1,r['axis'],0) for rows,r in candidates(axes) for code in roofs]
 batch(cases)
