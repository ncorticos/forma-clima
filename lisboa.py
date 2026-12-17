# Executar com Python, pvlib 0.16.1 e o EPW original em work/lis.epw
from pathlib import Path
import subprocess
Path('work').mkdir(exist_ok=True)
Path('outputs').mkdir(exist_ok=True)
base='https://re.jrc.ec.europa.eu/api/v5_3/seriescalc?lat=38.72&lon=-9.14&startyear=2011&endyear=2023&raddatabase=PVGIS-SARAH3&components=1&usehorizon=0&outputformat=csv'
for opt in ['sarah','trackingtype=2','angle=90&aspect=0','angle=90&aspect=-28.9','angle=90&aspect=29.5']:
 fn=Path('work',opt+'.csv')
 if not fn.exists():subprocess.run(['curl','-fsSL',base+('' if opt=='sarah' else '&'+opt),'-o',str(fn)],check=True)
import pandas as pd,numpy as np,pvlib
def read(n):
 f=pd.read_csv('work/'+n+'.csv',skiprows=8,nrows=113952)
 f.index=pd.to_datetime(f.time,format='%Y%m%d:%H%M',utc=True)
 assert len(f)==113952 and f.index.is_unique and np.isfinite(f.iloc[:,1:].values).all()
 return f
h=read('sarah');d=read('trackingtype=2');assert d.index.equals(h.index)
t=h.index
pos=pvlib.solarposition.get_solarposition(t,38.72,-9.14,altitude=68)
def curve(pos,dni,dhi,ghi):
 z=pos.zenith.values;a=np.radians(pos.azimuth.values)
 beam=np.where(z<90,dni*np.sin(np.radians(z)),0)
 E=beam*np.sin(a);N=beam*np.cos(a)
 base=(dhi*.5+ghi*.1).sum()/1000
 return lambda deg:base+np.maximum(0,E*np.sin(np.deg2rad(deg))+N*np.cos(np.deg2rad(deg))).sum()/1000
def calc(f):
 angles=np.arange(360)
 i=np.argmax([f(x) for x in angles])
 peak,o=max((f(j/10),j/10) for j in range(i*10-10,i*10+11))
 return [o,peak,f(151.1),f(180),f(209.5),100*(peak/f(180)-1)]
dni=d['Gb(i)'].values;dhi=h['Gd(i)'].values;ghi=h['Gb(i)'].values+dhi
print('reconstructed',h.Int.sum(),'closure',np.abs(ghi-dhi-dni*np.maximum(0,np.cos(np.deg2rad(pos.zenith.values)))).mean())
def sub(m):return curve(pos[m],dni[m],dhi[m],ghi[m])
out=[calc(sub(t.year==y)) for y in range(2011,2024)]
f=sub(t.year>0);agg=calc(f);agg[1:5]=np.array(agg[1:5])/13
out.append(agg)
df=pd.DataFrame(out,index=list(range(2011,2024))+['Média'],columns=['Azimute máximo','Máximo','151,1°','180°','209,5°','Ganho %'])
print(df.round(2))
print('1%', [a for a in range(360) if f(a)/13>=agg[1]*.99])
epw,meta=pvlib.iotools.read_epw('work/lis.epw')
et=epw.index+pd.Timedelta(minutes=30)
ef=curve(pvlib.solarposition.get_solarposition(et,38.72,-9.14,altitude=77.8),epw.dni.values,epw.dhi.values,epw.ghi.values)
print('epw',calc(ef))
np.savetxt('work/curves',[[a,f(a)/13,ef(a)] for a in range(360)])
for a in ['-28.9','0','29.5']:
 v=read('angle=90&aspect='+a)
 assert v.index.equals(t)
 print('PVGIS',a,v[['Gb(i)','Gd(i)','Gr(i)']].sum().sum()/13000)
print(et[:2],et[-2:])
yms=set(zip(et.year,et.month))
mask=np.array([(u,v) in yms and not (v==2 and j==29) for u,v,j in zip(t.year,t.month,t.day)])
m=et.year<=2023
print(mask.sum(),m.sum(),yms)
print('coincident',calc(sub(mask)),calc(curve(pvlib.solarposition.get_solarposition(et[m],38.72,-9.14,altitude=77.8),epw.dni.values[m],epw.dhi.values[m],epw.ghi.values[m])))

df.to_csv('outputs/Lisboa-anual.csv',sep=';',decimal=',',float_format='%.3f',encoding='utf-8-sig')
hh=pd.Series(ghi,index=t)
for minutes in [-80,-20,40]:
 ts=et[m]+pd.Timedelta(minutes=minutes)
 solar=hh.reindex(ts).values;v=epw.ghi.values[m]
 print(minutes,np.nanmean(abs(v-solar)),pd.Series(v).corr(pd.Series(solar)))
for a in [151.1,180,206.4,209.5]:
 print(a,sum(f1(a)>f1(180) for f1 in [sub(t.year==y) for y in range(2011,2024)]))
