from choose import *
import time
def refine(k,a):
 initial=get(k,a)
 if not initial:return None
 m,group=initial
 t=m['code']
 canopy=next(x[4:8] for x in group if x[:4]==t[:4] and x[4:8]!='0000')
 mid=t[:4]+canopy.replace('1','2')
 more=[t[:8]+r for r in ['p10','m10','g30']]
 more.extend([mid+t[8:],mid+('m20' if t[8:]=='p20' else 'p20')])
 return [x for x in more if x not in group]
if __name__=='__main__':
 assert len(check)==8160
 keys=list(sel)
 import lisbon
 with open('refinement.jsonl','w') as stream,cf.ThreadPoolExecutor(3) as pool:
  for a in axes:
   for k in keys:
    for _ in range(120):
     refresh()
     more=refine(k,a)
     if more:break
     time.sleep(5)
    assert more,(a,k)
    stream.write(json.dumps([k,a,more])+'\n');stream.flush()
    jobs=[(kg,t,a,u) for kg in ([k,'INETI'] if k=='Csa' else [k]) for t in more for u in uses]
    print(a,k,len(list(pool.map(run,jobs))),flush=True)
