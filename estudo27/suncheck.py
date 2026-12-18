from lisbon import *
import pvlib,pandas as pd,numpy as np
from datetime import timezone,timedelta
with open('sol.csv','w') as stream:
 w=csv.writer(stream)
 w.writerow(['kg','city','longitude','utc','hours','MAE_midpoint_deg','MAE_deg','p99_abs_deg','max_abs_deg','MAE_minus60','MAE_plus60'])
 for k in ('BSh','BWk','Dwc'):
  h=raw[k].decode('latin1').splitlines()[0].split(',')
  lat,lon,tz,elev=map(float,h[6:10])
  idf=protected('22220000',90,sel[k]['Tground'])[0]+'Output:Variable,*,Site Solar Altitude Angle,Hourly;\n'
  with tempfile.TemporaryDirectory() as td:
   d=Path(td)
   (d/'site.epw').write_bytes(raw[k]);(d/'study.idf').write_text(idf)
   subprocess.run([exe,'-w','site.epw','study.idf'],cwd=d,capture_output=True,check=True)
   db=sqlite3.connect(d/'eplusout.sql')
   alt=np.array([r[0] for r in db.execute("select value from ReportData join ReportDataDictionary using(ReportDataDictionaryIndex) where name='Site Solar Altitude Angle' order by TimeIndex")])
   db.close()
   assert len(alt)==8760
  ts=pd.date_range('2001-01-01 00:37:30',periods=8760,freq='h',tz=timezone(timedelta(hours=tz)))
  def err(i):
   ref=pvlib.solarposition.get_solarposition(ts+pd.Timedelta(hours=i),lat,lon,altitude=elev).elevation.to_numpy()
   return np.abs(np.maximum(alt,0)-np.maximum(ref,0))
  diff=err(0)
  w.writerow([k,h[1],lon,tz,len(diff),err(-.125).mean(),diff.mean(),np.quantile(diff,.99),diff.max(),err(-1).mean(),err(1).mean()])
