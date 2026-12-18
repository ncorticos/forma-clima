from campaign import *
from collections import Counter
import math
def read_light(path):
 ans={}
 for r in csv.DictReader(open(path)):
  s,u,h=[float(r[v]) for v in ['sda','udi','high']]
  ans[r['kg'],int(r['axis']),r['code']]=(max(0,.5-s)+max(0,h-.2),s,u,h)
 return ans
check=read_light('light1024.csv')
ini=read_light('ineti.csv')
weather_extra=next(r for r in json.load(open('sites.json')) if r['code']=='085360')
files=defaultdict(list)
def refresh():
 files.clear()
 for path in cache.glob('*.json'):files[tuple(path.stem.split('_')[:4])].append(path)
refresh()
def load_case(k,a,t):
 vals=[]
 for u in uses:
  matches=files.get((k,t,str(a),u),[])
  if not matches:return None
  assert len(matches)==1
  m=json.loads(matches[0].read_text())
  assert m['unmet']==0 and math.isfinite(m['H']+m['C'])
  L,W,_=shape('',1,90)
  assert abs(m['glass']-sum(int(j)*.3*d for j,d in zip(t,[L,W,L,W])))<.001
  vals.append(m)
 return vals
def get(k,a,extra=(),pre=None):
 key='Csa' if k=='INETI' else k
 allcases=(pre or shortlist(key,a))+list(extra)
 group={}
 for t in allcases:
  vals=load_case(k,a,t)
  if not vals:return None
  vals2=[m['H']+m['C'] for m in vals]
  lo=lux[k,a][t[:8]] if k!='INETI' else ini[k,a,t[:8]]
  hi=check.get((k,a,t[:8]),lo) if k!='INETI' else lo
  group[t]=dict(code=t,wwr=t[:4],shade=t[4:8],roof=t[8:] or 'flat',slope=int(t[9:] or 0),loads=vals2,penalty=max(lo[0],hi[0]),sda=lo[1],udi=lo[2],high=lo[3],sda2=hi[1],high2=hi[3],warn=sum(x['warn'] for x in vals),thermal=vals,low=lo[0],highpen=hi[0])
 def rank(which):
  best_penalty=min(v[which] for v in group.values())
  feasible=[t for t,v in group.items() if v[which]==best_penalty]
  winners=[min(feasible,key=lambda t:(group[t]['loads'][i],t)) for i in range(3)]
  minima=[group[t]['loads'][i] for i,t in enumerate(winners)]
  def score(t):
   d=group[t]
   loss=[v-m for v,m in zip(d['loads'],minima)]
   return max(loss),sum(loss),-d['udi'],t
  ranked=sorted(feasible,key=score)
  return ranked,winners,minima,score
 ranked,winners,minima,score=rank('penalty')
 t=ranked[0]
 m=group[t]
 oldprofile=old[key][str(a)]
 prev=oldprofile['wwr']+'0000'+oldprofile['roof']
 summary=dict(kg=k,axis=a,lat=oldprofile['lat'],city=oldprofile['city'] if k!='INETI' else 'Lisboa INETI',**{v:m[v] for v in ['code','wwr','shade','roof','slope','loads','penalty','sda','udi','high','sda2','high2','warn']},gap=score(ranked[1])[0]-score(t)[0] if len(ranked)>1 else None,worst=score(t)[0],winners=winners,minimum=minima,base=group['22220000']['loads'],prior=group[prev]['loads'],priorCode=prev,stable=rank('low')[0][0]==rank('highpen')[0][0]==t,eligible=len(ranked) if not m['penalty'] else 0,count=len(group),skyWarnings=oldprofile['skyWarnings'] if k!='INETI' else len(Path('ineti.log').read_text().splitlines()))
 summary['best']=[{v:group[code][v] for v in ['code','wwr','shade','roof','slope','loads','sda','sda2','high','high2','udi','warn']} for code in winners]
 return summary,group
def rounded(o):
 if isinstance(o,list):return [rounded(x) for x in o]
 if isinstance(o,dict):return {k:rounded(v) for k,v in o.items()}
 return round(o,6) if isinstance(o,float) else o
