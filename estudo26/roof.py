from envelope import *
# local coordinates: +Y has geographic azimuth axis-90. p/m slopes drain to +Y/-Y.
roofs=['p10','m10','p20','m20','g15','g30']
def attic(idf,a,roof):
 L,W,_=shape('',1,a)
 X,Y=L/2,W/2
 slope=math.tan(math.radians(int(roof[1:])))
 g=roof[0]=='g'
 z=3
 rise=Y*slope*(1 if g else 2)
 low=3.3
 def height(y):return low+rise*(1-abs(y/Y) if g else (.5-y/W if roof[0]=='p' else .5+y/W))
 lines=[x.replace('Top0,Roof,CRoof,StudyZone,,Outdoors,,SunExposed,WindExposed','Top0,Ceiling,CRoof,StudyZone,,Surface,AtticFloor,NoSun,NoWind') for x in idf.splitlines()]
 assert any('Surface,AtticFloor' in x for x in lines)
 lines+=['Zone,Attic,0,0,0,0,1,1,'+str(.3+rise/2)+','+str(600*(.3+rise/2))+',600,,,No;',
 'ZoneInfiltration:DesignFlowRate,AtticLeakage,Attic,Always,AirChanges/Hour,,,,1,1,0,0,0;',
 'Construction,Reverse,Mass,InsRoof;',
 'Material,Skin,MediumRough,0.025,0.25,850,900,0.9,0.55,0.55;',
 'Construction,Shell,Skin;']
 def surface(name,kind,p):
  tr=math.radians(90-a);c,s=math.cos(tr),math.sin(tr)
  xyz=[round(v,7) for x,y,h in p for v in (x*c-y*s,x*s+y*c,h)]
  attrs='Reverse,Attic,,Surface,Top0,NoSun,NoWind' if kind=='Floor' else 'Shell,Attic,,Outdoors,,SunExposed,WindExposed'
  lines.append(','.join(map(str,['BuildingSurface:Detailed',name,kind,attrs,'',len(p),*xyz]))+';')
 surface('AtticFloor','Floor',[(-X,Y,z),(X,Y,z),(X,-Y,z),(-X,-Y,z)])
 for j,(u,v) in enumerate([(-Y,0),(0,Y)] if g else [(-Y,Y)]):
  surface('Pitch'+str(j),'Roof',[(-X,u,height(u)),(X,u,height(u)),(X,v,height(v)),(-X,v,height(v))])
  for x in (-X,X):
   b,d=(u,v) if x>0 else (v,u)
   surface('End'+str(j)+str(x>0),'Wall',[(x,b,height(b)),(x,b,z),(x,d,z),(x,d,height(d))])
 for y in [-Y,Y]:
  b,d=(-X,X) if y<0 else (X,-X)
  surface('Side'+str(y>0),'Wall',[(b,y,height(y)),(b,y,z),(d,y,z),(d,y,height(y))])
 return '\n'.join(lines)+'\n'
