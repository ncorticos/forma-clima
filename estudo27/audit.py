import csv,math,statistics,collections
from pathlib import Path
def read(n):
 with open(n+'.csv') as stream:return list(csv.DictReader(stream))
full=read('matriz27')
selected=read('selecao27')
local=read('lisboa27')
groups=collections.defaultdict(list)
for r in full:
 groups[r['kg'],r['axis']].append(r)
assert len(groups)==len(selected)==124
uses=['base','day','home']
def verify(rows):
 eligible=[x for x in rows if int(x['valid'])]
 winners=[x for x in rows if int(x['selected'])]
 if not eligible:
  assert not winners
  return
 assert len(winners)==1
 minima=[min(float(x[u]) for x in eligible) for u in uses]
 def regret(x):return max(float(x[u])-v for u,v in zip(uses,minima))
 assert abs(min(map(regret,eligible))-regret(winners[0]))<.000003
 for x in eligible:
  assert float(x['sda'])>=.5 and float(x['high'] if 'high' in x else x['over2000'])<=.2
  if x['sda1024']:assert float(x['sda1024'])>=.5 and float(x.get('high1024',x.get('over1024')))<=.2
for (kg,a),rows in groups.items():
 verify(rows)
 for x in rows:
  for i in range(4):
   assert int(x[f'az{i}'])==(int(a)+90*i-90)%360
   assert int(x['wwr'+str(i)])==int(x['code'][i])*10
   assert float(x['overhang'+str(i)])==[0,1.2,.6][int(x['code'][i+4])]
  assert all(float(x[u+'_unmet'])==0 for u in uses)
for station in set(x['station'] for x in local):verify([x for x in local if x['station']==station])
assert len(local)==44
print('verificações OK')
print('matriz principal, INETI e local',3*sum(x['kg']!='INETI' for x in full),3*sum(x['kg']=='INETI' for x in full),3*len(local))
print('seleções',collections.Counter(x['kg'] for x in selected if not int(x['selected'])))
print('palas',collections.Counter(max(float(x['overhang'+str(i)]) for i in range(4)) for x in selected if x['kg']!='INETI' and x['selected']=='1'))
print('coberturas',collections.Counter(x['roof'] for x in selected if x['kg']!='INETI' and x['selected']=='1'))
print('avisos',sum(int(r[u+'_warn'])>0 for r in full+local for u in uses))
