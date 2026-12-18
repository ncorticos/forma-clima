"""Reproduce the annual EnergyPlus experiment with Python >=3.10, no external packages."""
import csv,math,sys,subprocess,tempfile,hashlib,gzip,os,json,statistics,concurrent.futures as cf
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def model(r,axis,court,Tg,w=.2,step=4,vent=.4,N=1):
    # AXIS is clockwise from geographic north. Coordinates are east, north, up.
    W=math.sqrt(600/N/((1-court**2)*r));L=W*r
    ang=math.radians(90-axis)
    def pt(x,y,z):
        return (round(x*math.cos(ang)-y*math.sin(ang),7),round(x*math.sin(ang)+y*math.cos(ang),7),z)
    def rect(f):
        return [(-L*f/2,-W*f/2),(L*f/2,-W*f/2),(L*f/2,W*f/2),(-L*f/2,W*f/2)]
    rows=[]
    def obj(*v):rows.append(','.join(map(str,v))+';')
    obj('Version','26.2')
    obj('SimulationControl','No','No','No','No','Yes')
    obj('Building','Study',0,'Suburbs',.04,.4,'FullExterior',50,6)
    obj('Timestep',step)
    obj('ShadowCalculation','PolygonClipping','Periodic',7)
    obj('RunPeriod','TMY',1,1,'',12,31,'','Monday','No','No','No','Yes','Yes')
    obj('GlobalGeometryRules','UpperLeftCorner','CounterClockWise','World')
    obj('Foundation:Kiva','Slab',21)
    obj('SurfaceProperty:ExposedFoundationPerimeter','Base0','ExposedPerimeterFraction','',1)
    obj('Foundation:Kiva:Settings',1.5,1800,900,.8,.9,.03,40,'Autoselect')
    obj('Zone','StudyZone',0,0,0,0,1,1,3,1800,600)
    obj('Material','Mass','MediumSmooth',.15,1.4,2200,880,.9,.55,.55)
    for name,R in [('Wall',1.8),('Roof',3.08),('Floor',2.24)]:
        if name=='Floor':obj('Material','InsFloor','MediumRough',.0896,.04,30,1400,.9,.55,.55);obj('Construction','CFloor','InsFloor','Mass');continue
        obj('Material:NoMass','Ins'+name,'MediumRough',R,.9,.55,.55)
        obj('Construction','C'+name,'Ins'+name,'Mass')
    obj('WindowMaterial:SimpleGlazingSystem','Pane',2,.50,.65)
    obj('Construction','Glazing','Pane')
    obj('ScheduleTypeLimits','Number')
    for n,v in [('Always',1),('Heat',18),('Cool',24),('Control',4)]:
        obj('Schedule:Constant',n,'Number',v)
    obj('ZoneInfiltration:DesignFlowRate','Leakage','StudyZone','Always','AirChanges/Hour','','','',vent,1,0,0,0)
    obj('ZoneControl:Thermostat','Stat','StudyZone','Control','ThermostatSetpoint:DualSetpoint','Limits')
    obj('ThermostatSetpoint:DualSetpoint','Limits','Heat','Cool')
    obj('ZoneHVAC:EquipmentConnections','StudyZone','Equipment','Supply','','ZoneNode','Return')
    obj('ZoneHVAC:EquipmentList','Equipment','SequentialLoad','ZoneHVAC:IdealLoadsAirSystem','Ideal',1,1)
    obj('ZoneHVAC:IdealLoadsAirSystem','Ideal','Always','Supply','','',50,13,.015,.009,'NoLimit','','','NoLimit','','','','','None','','None')
    def coords(pts):return [c for p in pts for c in p]
    def surf(name,kind,pts):
        floor=kind=='Floor'
        obj('BuildingSurface:Detailed',name,kind,'C'+kind,'StudyZone','','Foundation' if floor else 'Outdoors','Slab' if floor else '','NoSun' if floor else 'SunExposed','NoWind' if floor else 'WindExposed','',4,*coords(pts))
    outer,inner=rect(1),rect(court)
    for i in range(4):
        j=(i+1)%4
        if court or not i:
            ring=[outer[i],outer[j],inner[j],inner[i]] if court else outer
            surf('Top'+str(i),'Roof',[pt(*p,3) for p in ring])
            surf('Base'+str(i),'Floor',[pt(*p,0) for p in reversed(ring)])
        for label,A,B in [('Outside',outer[i],outer[j])]+([('Court',inner[j],inner[i])] if court else []):
            name=label+str(i)
            def face(t,z):return pt(A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),z)
            surf(name,'Wall',[face(0,3),face(0,0),face(1,0),face(1,3)])
            # Glazing height 1.5 m, width fraction twice WWR
            obj('FenestrationSurface:Detailed','Win'+name,'Window','Glazing',name,'','','',1,4,*coords([face(.5-w,2.25),face(.5-w,.75),face(.5+w,.75),face(.5+w,2.25)]))
    for k in ('Heating','Cooling'):
        obj('Output:Variable','*','Zone Ideal Loads Supply Air Sensible '+k+' Energy','RunPeriod')
        obj('Output:Variable','*','Zone '+k+' Setpoint Not Met Time','RunPeriod')
    obj('Output:Variable','*','Surface Outside Face Incident Solar Radiation Rate per Area','RunPeriod')
    obj('Output:SQLite','SimpleAndTabular')
    if N>1:
        original=rows[:];rows=[]
        obj('Construction','Partition','Mass')
        for line in original:
            fields=line[:-1].split(',')
            tag=fields[0]
            if tag not in ['Zone','ZoneInfiltration:DesignFlowRate','ZoneControl:Thermostat','ZoneHVAC:EquipmentConnections','ZoneHVAC:EquipmentList','ZoneHVAC:IdealLoadsAirSystem','BuildingSurface:Detailed','FenestrationSurface:Detailed']:
                rows.append(line);continue
            for b in range(N):
                f=fields[:]
                for i,key in enumerate(f):
                    if key in ['StudyZone','Leakage','Stat','Equipment','Supply','ZoneNode','Return','Ideal']:f[i]=key+str(b)
                if tag=='Zone':f[-2:]=[1800/N,600/N]
                if 'Surface:Detailed' in tag:
                    base=fields[1]
                    f[1]=base+'F'+str(b)
                    if tag.startswith('Fenestration'):f[4]+='F'+str(b)
                    elif (base.startswith('Base') and b>0) or (base.startswith('Top') and b<N-1):
                        up=base.startswith('Top')
                        f[2]='Ceiling' if up else 'Floor';f[3]='Partition'
                        f[6:10]=['Surface',('Base' if up else 'Top')+base[-1]+'F'+str(b+(1 if up else -1)),'NoSun','NoWind']
                    for j in [-1,-4,-7,-10]:f[j]=float(f[j])+3*b
                obj(*f)
    return '\n'.join(rows)+'\n'
