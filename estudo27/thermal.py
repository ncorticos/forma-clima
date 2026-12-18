from envelope import *
import subprocess,sqlite3,csv,hashlib,gzip,json,sys,tempfile,concurrent.futures as cf
from pathlib import Path
sel={}
for s in json.load(open('sites.json')):
 if s['KG'] not in sel or s['city'] in ('Lisboa','Porto','Tóquio','Polo_Sul'):sel[s['KG']]=s
exe=str(Path(sys.argv[1]).resolve());cache=Path(sys.argv[2]).resolve();cache.mkdir(exist_ok=True,parents=True)
raw={k:gzip.open('weather/'+s['code']+'.epw.gz').read() for k,s in sel.items()}
assert all(hashlib.sha256(raw[k]).hexdigest()==s['sha256'] for k,s in sel.items())
from uses import apply
def run(case):
 k,t,a,use=case
 idf=apply(protected(t,a,sel[k]['Tground'])[0],use)
 # Pilot runs identified invalid automatic depths for these three EPWs.
 if k in ('Aw','Cfb','Dsc') and 'automatic' not in sys.argv:
  assert 'Autoselect;' in idf
  idf=idf.replace('Autoselect;', 'GroundWater,2;')
 if len(t)>8:
  from roof import attic
  idf=attic(idf,a,t[8:])
 key=f'{k}_{t}_{a}_{use}_'+hashlib.sha256(idf.encode()+sel[k]['sha256'].encode()).hexdigest()[:10]
 out=cache/(key+'.json')
 if not out.exists():
  with tempfile.TemporaryDirectory(dir=cache) as tmp:
   d=Path(tmp);(d/'site.epw').write_bytes(raw[k]);(d/'study.idf').write_text(idf)
   cp=subprocess.run([exe,'-w','site.epw','study.idf'],cwd=d,capture_output=True,timeout=150)
   err=(d/'eplusout.err').read_text()
   if cp.returncode or 'Completed Successfully' not in err:raise RuntimeError((case,err[-1600:]))
   db=sqlite3.connect(d/'eplusout.sql')
   vals=db.execute('select keyvalue,name,value from ReportData join ReportDataDictionary using(ReportDataDictionaryIndex) order by TimeIndex')
   temps={};heat=cool=unmet=0
   for zone,name,x in vals:
    if name=='Zone Operative Temperature':temps.setdefault(zone,[]).append(round(x,3))
    if name.endswith('Sensible Heating Energy'):heat+=x
    if name.endswith('Sensible Cooling Energy'):cool+=x
    if 'Setpoint Not Met' in name:unmet+=x
   area,volume,glass=db.execute('select sum(floorarea),sum(volume),sum(extwindowarea) from zones where ZoneName="STUDYZONE"').fetchone();db.close()
   assert abs(area-600)<.01 and abs(volume-1800)<.01 and glass>0

   if sum(line.startswith('   ** Warning **') for line in err.splitlines()):(cache/(key+'.err')).write_text(err)
   out.write_text(json.dumps(dict(H=heat/2160000000,C=cool/2160000000,glass=glass,unmet=unmet,warn=sum(line.startswith('   ** Warning **') for line in err.splitlines()),temps=temps)))
 return [*case,out.name]

def batch(cases):
 with cf.ThreadPoolExecutor(15) as pool:
  for i,row in enumerate(pool.map(run,cases)):
   if i%30==0:print(i,row,flush=True)
