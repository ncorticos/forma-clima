from campaign import *
extra=next(r for r in json.load(open('sites.json')) if r['code']=='085360')
sel['INETI']=extra
raw['INETI']=gzip.open('weather/085360.epw.gz').read()
assert hashlib.sha256(raw['INETI']).hexdigest()==extra['sha256']
if __name__=='__main__':
 jobs=[('INETI',t,a,u) for a in axes for t in shortlist('Csa',a) for u in uses]
 with cf.ThreadPoolExecutor(2) as pool:
  for i,x in enumerate(pool.map(run,jobs)):
   if i%50==0:print(i,x,flush=True)
