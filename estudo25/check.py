from light import *
import collections
skies={k:weather(k) for k in sel}
deltas=[]
with open('sampling.csv','w') as stream:
 w=csv.writer(stream);w.writerow(['kg','code','axis','sda1024','udi1024','high1024'])
 for a in [90,0,45,135]:
  for t in profiles:
   m,_=coeff(t,1,a,ad=1024)
   for k,h in skies.items():
    lux=m@h
    w.writerow([k,t,a,np.mean((lux>=300).mean(axis=1)>=.5),((lux>=100)&(lux<=2000)).mean(),(lux>2000).mean()])
   stream.flush()
  print(a,flush=True)
