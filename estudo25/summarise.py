from select25 import *
import collections
check={(r['kg'],r['code'],int(r['axis'])):r for r in csv.DictReader(open('sampling.csv'))}
assert len(check)==2040
summary={};rawrows=[];selected=[]
for rows,b in candidates([0,45,90,135]):
 k,a,t=b['kg'],b['axis'],b['wwr']
 city=sel[k]['city'].replace('_',' ')
 for row in rows:
  r=check[k,row['wwr'],a]
  row.update({v:float(r[v]) for v in ['sda1024','udi1024','high1024']})
  row['penalty1024']=max(0,.5-row['sda1024'])+max(0,row['high1024']-.2)
 stable=min(rows,key=lambda x:(x['penalty1024'],x['load'],-x['udi1024']))['wwr']==t
 rr=[b]
 for code in roofs:
  m=json.loads((cache/run((k,t+code,1,a,0))[-1]).read_text())
  rr.append(dict(b,roof=code,load=m['H']+m['C'],**{v:m[v] for v in ['H','C','glass','warn','unmet']}))
 rr.sort(key=lambda x:x['load'])
 best=rr[0]
 sky=len(Path('rad/'+k+'.log').read_text().splitlines())
 data=dict(city=city,lat=sel[k]['latitude'],lon=sel[k]['longitude'],base=rows[0]['load'],stable=stable,skyWarnings=sky,gap=rr[1]['load']-best['load'],flat=b['load'])
 az=[(a-90+j*90)%360 for j in range(4)]
 for r in rows+[v for v in rr if v!=b]:
  expected=6*sum(l*int(v)/10 for l,v in zip(shape('',1,a)[:2], [int(t1)+int(t2) for t1,t2 in zip(r['wwr'][:2],r['wwr'][2:])]))/2
  assert abs(expected-r['glass'])<.001
  r.update({f'az{i}':d for i,d in enumerate(az)})
  r.update({f'wwr{i}':int(v)*10 for i,v in enumerate(r['wwr'])})
  r['slope']=int(r['roof'][1:]) if r['roof']!='flat' else 0
  r['downslope']={'p':str(az[0]),'m':str(az[2]),'g':str(az[0])+'/'+str(az[2]),'f':'-'}[r['roof'][0]]
  rawrows.append(r)
 selected.append(dict(best,**data))
 summary.setdefault(k,{})[a]={name:round(v,5) if type(v)==float else v for name,v in selected[-1].items() if not name.startswith(('az','wwr0','wwr1','wwr2','wwr3'))}
assert len(selected)==120 and len(rawrows)==2760
Path('data.json').write_text(json.dumps(summary,ensure_ascii=False,separators=(',',':')))
for name,rows in [('envolvente',rawrows),('selecao25',selected)]:
 with open(name+'.csv','w') as stream:
  w=csv.DictWriter(stream,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print('choices',collections.Counter(x['roof'] for x in selected),collections.Counter(x['wwr'] for x in selected))
print('stable,limits,unmet,warn',sum(r['stable'] for r in selected),sum(r['penalty']==0 for r in selected),max(r['unmet'] for r in rawrows),sum(r['warn']>0 for r in rawrows))
print('sda change',sum(abs(x['sda']-x['sda1024']) for x in rawrows[:])/len(rawrows))
print(summary['Csa'][90])
