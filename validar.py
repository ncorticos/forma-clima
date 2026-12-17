import sys,json,subprocess,pvlib,numpy as np,pandas as pd,hashlib
from pathlib import Path
from datetime import timezone,timedelta
path=Path(__file__).parent
html,epw,lat,lon=sys.argv[1:]
app=json.loads(subprocess.check_output(['node',path/'motor.cjs',html,epw,lat,lon]))
df,meta=pvlib.iotools.read_epw(epw)
assert len(df)==8760
ts=pd.DatetimeIndex(pd.to_datetime(df[['year','month','day']]))+pd.to_timedelta(df.hour.values-.5,unit='h')
ts=ts.tz_localize(timezone(timedelta(hours=meta['TZ'])))
p=pvlib.solarposition.get_solarposition(ts,float(lat),float(lon),altitude=meta['altitude'],method='nrel_numpy')
z,a=p.zenith.values,p.azimuth.values
def plane(az):
 return pvlib.irradiance.get_total_irradiance(90,az,z,a,np.where(z<90,df.dni,0),df.ghi.values,df.dhi.values,albedo=.2,model='isotropic')['poa_global'].sum()/1000
vals=np.array([plane(i) for i in range(360)])
best=max((plane(i/10),i/10) for i in range(3600))
err=max(abs(vals-(np.array(app['vals'])+app['sky']+app['ground'])))
print(epw,hashlib.sha256(Path(epw).read_bytes()).hexdigest(),pvlib.__version__,app['best'],app['peak']+app['sky']+app['ground'],best,err,app['offsets'])
assert abs((best[1]-app['best']+180)%360-180)<.5 and err<1
