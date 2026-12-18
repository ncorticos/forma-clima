import csv,json,collections,statistics,math
from pathlib import Path
from flags import flags
def read(n):
 with open(n+'.csv') as f:return list(csv.DictReader(f))
def write(n,rows):
 with open(n+'.csv','w') as f:
  w=csv.DictWriter(f,fieldnames=rows[0],lineterminator='\n');w.writeheader();w.writerows(rows)
uses=['base','day','home']
def index(n):
 rows=read(n)
 d={(r['kg'],r['axis'],r['code']):r for r in rows}
 assert len(d)==len(rows)==2706
 return d
old=index('matriz26')
new=index('matriz27')
assert old.keys()==new.keys()
groups=collections.defaultdict(list)
for key,x in old.items():
 assert all(x[f]==new[key][f] for f in ['valid','sda','sda1024','over2000','over1024'])
 groups[key[:2]].append(key)
def pick(d,keys,field):
 match=[t for t in keys if d[t][field]=='1']
 assert len(match)==int(any(d[t]['valid']=='1' for t in keys))
 return match[0] if match else None
diff=[]
for (kg,a),keys in sorted(groups.items()):
 x=pick(old,keys,'selected');y=pick(new,keys,'selected')
 r=dict(kg=kg,city=old[keys[0]]['city'],axis=a,eligible=int(bool(y)),old=x[2] if x else '',kiva=y[2] if y else '',changed=int(x!=y))
 for f,span in [('wwr',slice(4)),('shade',slice(4,8)),('roof',slice(8,None))]:
  r[f]=int(r['old'][span]!=r['kiva'][span])
 r['regret_reduction']=round(float(new[x]['worst_loss'])-float(new[y]['worst_loss']),6) if y else ''
 if y:assert r['regret_reduction']>=-.000002
 for u in uses:
  for tag,d in [('old',old),('kiva',new)]:
   t=pick(d,keys,'best_'+u)
   r[tag+'_'+u]=t[2] if t else ''
  for label,d,t in [('before',old,x),('fixed',new,x),('after',new,y)]:
   r[u+'_'+label]=d[t][u] if t else ''
 diff.append(r)
write('comparacao27',diff)
main=[r for r in diff if r['kg']!='INETI']
changed=[r for r in main if r['changed']]
print('changed',len(changed), sorted(set(x['kg'] for x in changed)))
print('by feature',[sum(r[f] for r in main) for f in ('wwr','shade','roof')])
print('use',[sum(r['old_'+u]!=r['kiva_'+u] for r in main) for u in uses])
print('near',sum(r['regret_reduction']<.1 for r in changed))
print('Portugal',[(r['kg'],r['axis'],r['old'],r['kiva']) for r in main if r['kg'] in ('Csa','Csb')])
print('max',max(((r['regret_reduction'],r['kg'],r['axis']) for r in changed),default=None))
for tag in ['26','27']:
 rows=read('matriz'+tag)+read('lisboa'+tag)
 print(tag,'warnings',sum(int(r[u+'_warn'])>0 for r in rows for u in uses))
 print('Lisbon',[(r['station'],r['code'],[r[u] for u in uses]) for r in rows if 'station' in r and r['selected']=='1'])
counts=collections.defaultdict(collections.Counter)
def alerts(path):
 msg=path.read_text() if path.exists() else ''
 issues={v for key,v in flags.items() if key in msg}
 for line in msg.splitlines():
  if line.startswith('   ** Warning **'):assert any(key in line for key in flags),line
 return issues
for f in Path('complete').glob('*.json'):
 k,t,a,u,_=f.stem.split('_')
 x=counts[k];x['total']+=1
 v=alerts(f.with_suffix('.err'))
 assert bool(v)==bool(int(new[k,a,t][u+'_warn']))
 x['before']+=int(int(old[k,a,t][u+'_warn'])>0)
 x['after']+=int(bool(v))
 x.update(v)
write('avisos27',[dict(kg=k,**{j:x[j] for j in ('total','before','after',*flags.values())}) for k,x in sorted(counts.items())])
print('alerts',sum(counts.values(),collections.Counter()))
fine=[]
for f in sorted(Path('fine').glob('*.json')):
 k,t,a,u,_=f.stem.split('_')
 x=json.loads(f.read_text());y=new[k,a,t]
 assert x['unmet']==0
 value=x['H']+x['C']
 fine.append(dict(kg=k,code=t,axis=a,use=u,minutes15=y[u],minutes6=round(value,6),delta=round(value-float(y[u]),6),warnings15=y[u+'_warn'],warnings6=x['warn']))
assert len(fine)==90
write('sensibilidade27',fine)
print('finer timestep, median/max absolute change',statistics.median(abs(r['delta']) for r in fine),max(abs(r['delta']) for r in fine))
