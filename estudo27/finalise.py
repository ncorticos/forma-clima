from choose import *
import statistics
def main(partial=False):
 extra={(k,a):ts for k,a,ts in map(json.loads,open('refinement.jsonl'))}
 mid={}
 for r in csv.DictReader(open('mid.csv')):
  sd,ud,hi=(float(r[x]) for x in ('sda','udi','high'))
  mid[r['kg'],int(r['axis']),r['code'],int(r['ad'])]=(max(0,.5-sd)+max(0,hi-.2),sd,ud,hi)
 db={};rows=[];short=[];extra_count=0;agreement=[]
 for a in axes:
  for k in [*sel,'INETI']:
   key='Csa' if k=='INETI' else k
   more=extra.get((key,a),[])
   if not more:
    if partial:continue
    raise RuntimeError([key,a])
   t=next(t[:8] for t in more if '2' in t[4:8])
   if (k,a,t,1024) not in mid:
    if partial:continue
    raise RuntimeError([k,a,t])
   if k=='INETI':
    ini[k,a,t]=mid[k,a,t,512]
   else:
    # Step one must not change after refinement
    pass
   pre=shortlist(key,a)
   if k!='INETI':
    lux[k,a][t]=mid[k,a,t,512]
   check[k,a,t]=mid[k,a,t,1024]
   out=get(k,a,more,pre)
   if k!='INETI':del lux[k,a][t]
   if not out:
    if partial:continue
    raise RuntimeError([k,a,'incomplete'])
   m,group=out
   db.setdefault(k,{})[a]=rounded(m)
   extra_count+=len(more)
   if k!='INETI':
    ref=group[m['priorCode']]
    agreement.append(abs(ref['loads'][0]-old[k][str(a)]['load']))
   direction=[(a-90+j*90)%360 for j in range(4)]
   for t,v in group.items():
    record=dict(kg=k,city=m['city'],axis=a,code=t,roof=v['roof'],slope=v['slope'],sda=v['sda'],udi=v['udi'],over2000=v['high'],sda1024=v['sda2'] if k!='INETI' else '',over1024=v['high2'] if k!='INETI' else '',valid=int(v['penalty']==0),selected=int(t==m['code'] and m['eligible']>0),skyWarnings=m['skyWarnings'])
    for j in range(4):
     record[f'az{j}']=direction[j];record[f'wwr{j}']=int(t[j])*10;record[f'overhang{j}']=[0,1.2,.6][int(t[j+4])]
    record['downslope']={'p':str(direction[0]),'m':str(direction[2]),'g':str(direction[0])+'/'+str(direction[2]),'f':'-'}[v['roof'][0]]
    for i,u in enumerate(uses):
     x=v['thermal'][i]
     record.update({u+'_'+f:x[f] for f in ['H','C','warn','unmet']})
     record[u]=v['loads'][i];record['best_'+u]=int(t==m['winners'][i] and m['eligible']>0)
    record['worst_loss']=max(y-z for y,z in zip(v['loads'],m['minimum'])) if record['valid'] else ''
    rows.append(rounded(record))
    if t==m['code']:short.append(rounded(record))
 for a,r in db.get('INETI',{}).items():
  if a in db['Csa']:
   g=db['Csa'][a]
   other=next(x for x in rows if x['kg']=='INETI' and x['axis']==a and x['code']==g['code'])
   g['checkSite']=dict(code=r['code'],same=g['code']==r['code'],delta=other['worst_loss'],valid=other['valid'],loads=[other[x] for x in uses])
 summary=[v for k,sub in db.items() if k!='INETI' for v in sub.values()]
 valid=[v for v in summary if v['eligible']]
 print('total',len(rows)*3,'primary',sum(r['kg']!='INETI' for r in rows)*3,'warnings',sum(r[u+'_warn']>0 for r in rows for u in uses))
 print('eligible',len(valid),'stable',sum(v['stable'] for v in valid),'same',sum(len(set(v['winners']))==1 for v in valid))
 print('coverage',Counter(v['roof'] for v in valid),Counter(max(v['shade']) for v in valid))
 print('change from constant-ground baseline',max(agreement,default=0),'similar',sum(v['gap']!=None and v['gap']<.1 for v in valid))
 print('failed',[(v['kg'],v['axis']) for v in summary if not v['eligible']])
 if 'Csa' in db and 90 in db['Csa']:print('Lisboa',str(db['Csa'][90])[:730],db['Csa'][90].get('checkSite'))
 if not partial:
  assert len(check)==8284 and len(short)==124 and len(rows)==len(list(cases()))//3+sum(len(shortlist('Csa',a)) for a in axes)+extra_count
  assert len(agreement)==120 and all(math.isfinite(x) for x in agreement)
  for dest,data in [('matriz27',rows),('selecao27',short)]:
   with open(dest+'.csv','w') as stream:
    writer=csv.DictWriter(stream,fieldnames=data[0].keys());writer.writeheader();writer.writerows(data)
 Path('preview.json' if partial else 'final.json').write_text(json.dumps(db,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':main('partial' in sys.argv)
