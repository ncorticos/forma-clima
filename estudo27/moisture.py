from lisbon import *
import psychrolib as p,numpy as np
p.SetUnitSystem(p.SI)
names=['Site Outdoor Air Drybulb Temperature','Site Outdoor Air Humidity Ratio','Site Outdoor Air Barometric Pressure','Site Outdoor Air Wetbulb Temperature']
def compare(k):
 epw=raw[k].decode('latin1').splitlines()[8:]
 data=np.array([list(map(float,r.split(',')[6:10])) for r in epw if r.strip()])
 assert data.shape==(8760,4)
 idf=protected('22220000',90,sel[k]['Tground'])[0]
 if k in ('Aw','Cfb','Dsc'):idf=idf.replace('Autoselect;','GroundWater,2;')
 for v in names:idf+=f'Output:Variable,*,{v},Timestep;\n'
 with tempfile.TemporaryDirectory() as td:
  d=Path(td)
  (d/'site.epw').write_bytes(raw[k]);(d/'study.idf').write_text(idf)
  subprocess.run([exe,'-w','site.epw','study.idf'],cwd=d,capture_output=True,check=True)
  db=sqlite3.connect(d/'eplusout.sql')
  def vector(name):
   arr=np.array([r[0] for r in db.execute('select value from ReportData join ReportDataDictionary using(ReportDataDictionaryIndex) where name=? order by TimeIndex',(name,))])
   assert len(arr)==35040,(name,len(arr),(d/'eplusout.err').read_text()[:1000])
   return arr
  t,w,b,wb=map(vector,names)
  db.close()
 wet=np.array([p.GetTWetBulbFromHumRatio(*v) for v in zip(t,w,b)])
 delta=np.abs(wet-wb)
 assert np.isfinite(delta).all()
 print(k,round(delta.mean(),4),round(delta.max(),4),flush=True)
 return [k,data[:,0].min(),data[:,0].max(),data[:,2].min(),data[:,2].max(),sum(data[:,1]>data[:,0]),len(t),wb.min(),wb.max(),delta.mean(),np.quantile(delta,.99),delta.max(),sum(delta>1)]
with open('humidade27.csv','w') as stream,cf.ThreadPoolExecutor(2) as pool:
 writer=csv.writer(stream,lineterminator='\n')
 writer.writerow('kg dry_min dry_max rh_min rh_max dew_gt_dry steps wb_min wb_max MAE p99_abs max_abs gt1C'.split())
 for row in pool.map(compare,sel):writer.writerow(row);stream.flush()
print('Cwc',p.GetTWetBulbFromHumRatio(13.55,4.464926e-4,64930))
