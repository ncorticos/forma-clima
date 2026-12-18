# Sensitivity to Kiva's automatic fallback for the three affected stations
import json,csv,collections
from pathlib import Path
uses=['base','day','home']
def gather(where):
 out=collections.defaultdict(dict)
 for f in Path(where).glob('*.json'):
  k,t,a,u,_=f.stem.split('_')
  if k not in ('Aw','Cfb','Dsc'):continue
  d=json.loads(f.read_text())
  out[k,a,t][u]=d['H']+d['C']
 assert len(out)==262 and all(len(g)==3 for g in out.values())
 return out
auto,explicit=map(gather,('results','complete'))
def rank(data,rows):
 def value(t,u):return data[k,a,t][u]
 minima={u:min(value(t,u) for t in rows) for u in uses}
 def score(t):
  loss=[value(t,u)-minima[u] for u in uses]
  return max(loss),sum(loss),-float(rows[t]['udi']),t
 return min(rows,key=score)
with open('profundidade27.csv','w') as stream:
 w=csv.writer(stream,lineterminator='\n')
 w.writerow(['kg','axis','auto','explicit','max_abs_load_change'])
 matrix=list(csv.DictReader(open('matriz27.csv')))
 for k in ('Aw','Cfb','Dsc'):
  for a in ('0','45','90','135'):
   rows={r['code']:r for r in matrix if r['kg']==k and r['axis']==a and r['valid']=='1'}
   t=rank(explicit,rows)
   assert rows[t]['selected']=='1'
   w.writerow([k,a,rank(auto,rows),t,max(abs(auto[k,a,c][u]-explicit[k,a,c][u]) for c in rows for u in uses)])
