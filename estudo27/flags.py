from pathlib import Path
import csv,json
from collections import Counter
flags={'Site:GroundTemperature:BuildingSurface':'solo','Temperature out of range':'psicrometria','Standard Time Meridian':'fuso horário','WetBulb not converged':'convergência do bolbo húmido','Calculated Relative Humidity':'humidade relativa'}
def summarise(directory,db,local=False):
 lookup={}
 for path in Path(directory).glob('*.err'):
  k,t,a,u,_=path.stem.split('_')
  text=path.read_text()
  alerts={v for key,v in flags.items() if key in text}
  lookup[k,t,a,u]=alerts
 for k,sub in db.items():
  for a,r in ({'90':sub} if local else sub).items():
   for candidate in [r]+r['best']:
    candidate['issues']=sorted(set().union(*(lookup.get((k,candidate['code'],a,u),set()) for u in ['base','day','home'])))
 print(directory,len(lookup),Counter(m for alerts in lookup.values() for m in alerts))
 return db
if __name__=='__main__':
 data=summarise('complete',json.load(open('final.json')))
 local=summarise('results3',json.load(open('local.json')),True)
 Path('final.json').write_text(json.dumps(data))
 Path('local.json').write_text(json.dumps(local))
 print('Selected warnings',sum(bool(r['issues']) for k,d in data.items() if k!='INETI' for r in d.values() if r['eligible']))
