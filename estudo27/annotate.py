import json,csv
from pathlib import Path
with open('comparacao27.csv') as f: comparisons={(r['kg'],r['axis']):r for r in csv.DictReader(f)}
for file in ['final.json','local.json']:
 data=json.loads(Path(file).read_text())
 for k,v in data.items():
  for a,x in (v.items() if file=='final.json' else [('90',v)]):
   if not x['eligible']:continue
   if file=='final.json':
    r=comparisons[k,a]
    prior=[r['old']]+[r['old_'+u] for u in ['base','day','home']]
   else:
    station='Lisboa-Geof' if k=='Csa' else 'Lisboa'
    rows=[r for r in csv.DictReader(open('lisboa26.csv')) if r['station']==station and r['valid']=='1']
    prior=[next(r['code'] for r in rows if r['selected']=='1')]+[min(rows,key=lambda y:float(y[u]))['code'] for u in ['base','day','home']]
   for choice,before in zip([x]+x['best'],prior):
    now=choice['code']
    choice['changes']=[s for s,j in [('WWR',slice(4)),('palas',slice(4,8)),('cobertura',slice(8,None))] if now[j]!=before[j]]
 Path(file).write_text(json.dumps(data))
