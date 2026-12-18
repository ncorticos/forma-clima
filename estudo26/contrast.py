from light import *
sel['INETI']=next(r for r in json.load(open('sites.json')) if r['code']=='085360')
h=weather('INETI')
with open('ineti.csv','w') as stream:
 w=csv.writer(stream);w.writerow(['kg','code','axis','sda','udi','high'])
 for path in cache.glob('*_512_*.npy'):
  t,a=path.name.split('_')[:2]
  if len(t)!=9:continue
  lux=np.load(path)@h
  w.writerow(['INETI',t[:8],a,np.mean((lux>=300).mean(axis=1)>=.5),((lux>=100)&(lux<=2000)).mean(),(lux>2000).mean()])
