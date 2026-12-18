from experiment import *
from thermal import *
from collections import defaultdict
uses=['base','day','home']
lux=defaultdict(dict)
for r in csv.DictReader(open('light.csv')):
 k,a,t=r['kg'],int(r['axis']),r['code']
 sd,ud,hi=[float(r[v]) for v in ['sda','udi','high']]
 lux[k,a][t]=(max(0,.5-sd)+max(0,hi-.2),sd,ud,hi)
def shortlist(k,a):
 grid=lux[k,a]
 award=old[k][str(a)]
 assert len(grid)==68,(k,a,len(grid))
 # retain previous winner and a daylight-screened contrasting profile
 prev=award['wwr']
 def rank(t):
  gap,sd,ud,hi=grid[t]
  diff=sum(1 for i in range(4) if prev[i]!=t[i])
  return (gap, sum(map(int,t[:4])), -diff,-ud,hi,t)
 second=min([t for t in grid if t[:4]!=prev and t[4:]!='0000' and t[4:]!='1111'],key=rank)[:4]
 cases=[]
 for w in [prev,second]:
  shade=min([t for t in grid if t[:4]==w and t[4:]!='0000'],key=lambda t:(grid[t][0],-grid[t][2],grid[t][3],t))
  for t in [w+'0000',shade]:
   cases.extend(t+roof for roof in ('','p20','m20','g15'))
 cases.extend(['22220000',prev+'0000'+award['roof']])
 return list(dict.fromkeys(cases))
def cases():
 for a in axes:
  for k in sel:
   for t in shortlist(k,a):
    for use in uses:yield (k,t,a,use)
if __name__=='__main__':
 jobs=list(cases())
 print(len(jobs),shortlist('Csa',90),flush=True)
 batch(jobs)
