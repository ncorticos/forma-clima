/* One-way local refinement of block-scale wind. Coordinates u east, v south, z up.
 * Hydrostatic opening pressure + a well-mixed air heat balance (Boussinesq
 * volume continuity); finite-volume reconstruction of an incompressible,
 * irrotational velocity field with conservative normal boundary fluxes.
 * This is a reduced-order ventilation model, not a local turbulence solver. */
(function(root){
 'use strict';
 const g0=9.81,cp=1006,cd=.60,hSurface=2.5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const density=(t,pressure=101325)=>pressure/(287.05*(t+273.15));
 const bounds=P=>[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
 const contained=(p,r)=>p[0]>r[0]&&p[0]<r[2]&&p[1]>r[1]&&p[1]<r[3];
 const polygonArea=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-p[1]*q[0];},0))/2;
 const sum=a=>a.reduce((s,x)=>s+x,0);
 function domains(geometry){
  const solids=geometry.buildings.flatMap(b=>b.rects.map(bounds)),occupied=p=>solids.some(r=>contained(p,r));
  const ds=geometry.buildings.flatMap(b=>{const wells=b.wells||(b.well?[b.well]:[]);return wells.map((well,index)=>{
   const rect=bounds(well),rim=b.roof.filter(r=>r.main!==false).flatMap(r=>r.points.filter(p=>p[0]>=rect[0]-.001&&p[0]<=rect[2]+.001&&p[1]>=rect[1]-.001&&p[1]<=rect[3]+.001));
   // Use the effective opening level of each separate clipped opening.
   const height=rim.length?sum(rim.map(p=>p[2]))/rim.length:Math.max(b.Z,...b.roof.flatMap(r=>r.points.map(p=>p[2]))),suffix=wells.length>1?' · '+String.fromCharCode(65+index):'';
   return {id:'B'+(b.id+1)+(wells.length>1?'-S'+(index+1):''),building:b.id,wellIndex:index,name:'Saguão'+suffix+' · prédio '+(b.id+1),type:'well',rect,height:Math.max(b.Z,height),solids:[]};
  });});
  // Refine enclosed narrow common courts as well. Open-ended passages retain
  // the global solution: sealing their ends would produce a false stack.
  for(const [i,r] of geometry.yards.entries()){
   const W=r[2]-r[0],D=r[3]-r[1];if(Math.min(W,D)>6||Math.min(W,D)<.25)continue;
   const enclosed=[0,1,2,3].every(side=>Array.from({length:12},(_,k)=>{
    const t=(k+.5)/12,p=side===0?[r[0]-.05,r[1]+D*t]:side===1?[r[2]+.05,r[1]+D*t]:side===2?[r[0]+W*t,r[1]-.05]:[r[0]+W*t,r[3]+.05];return occupied(p);
   }).every(Boolean));
   if(!enclosed)continue;
   const neighbors=geometry.buildings.filter(b=>b.rects.some(P=>{const q=bounds(P);return q[0]<r[2]+.1&&q[2]>r[0]-.1&&q[1]<r[3]+.1&&q[3]>r[1]-.1;}));
   if(!neighbors.length)continue;
   ds.push({id:'C'+(i+1),name:'Saguão comum '+(i+1),type:'court',rect:r,height:Math.min(...neighbors.map(b=>b.Z)),solids:solids.filter(q=>q[0]<r[2]&&q[2]>r[0]&&q[1]<r[3]&&q[3]>r[1])});
  }
  for(const d of ds)d.decks=geometry.buildings.flatMap(b=>b.decks||[]).map(b=>b.bounds).filter(b=>b[0]<d.rect[2]&&b[3]>d.rect[0]&&b[1]<d.rect[3]&&b[4]>d.rect[1]&&b[5]<d.height);
  return ds;
 }
 const inVoid=(p,d)=>contained(p,d.rect)&&!d.solids.some(r=>contained(p,r));
 function windowGeometry(e,w){
  const a=e.A,b=e.B,at=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  const center=at((w.t+w.r)/2),z=(w.bottom+w.top)/2,area=w.panes?.length?sum(w.panes.map(p=>polygonArea(p)))*e.length:(w.r-w.t)*e.length*(w.top-w.bottom);
  return {center,z,area,floor:w.floor,ends:[at(w.t),at(w.r)],bottom:w.bottom,top:w.top,normal:e.normal.slice(0,2)};
 }
 function prepare(geometry,thermal,weather,wind,opening,interior,pressurePa=101325){
  const airPressure=Number.isFinite(pressurePa)&&pressurePa>=30000&&pressurePa<=110000?pressurePa:101325;
  const ds=domains(geometry),Ta=weather[9],rho=density(Ta,airPressure),angle=wind.local*Math.PI/180,source=[Math.sin(angle),-Math.cos(angle)],qWind=.5*rho*wind.speed**2;
  const pressure=n=>qWind*(Math.max(0,n[0]*source[0]+n[1]*source[1])*.6+Math.min(0,n[0]*source[0]+n[1]*source[1])*.3);
  const exterior=new Map(),windows=[];
  for(const b of geometry.buildings)for(const e of b.edges){if(e.party)continue;for(const w of e.windows){
   const a=windowGeometry(e,w);if(a.area<1e-6)continue;
   const outside=a.center.map((v,i)=>v+a.normal[i]*.05),well=ds.find(d=>a.z<d.height&&inVoid(outside,d)),inYard=geometry.yards.some(r=>contained(outside,r)),key=b.id+'|'+w.floor;
   if(well){windows.push({...a,key,domain:well.id});continue;}
   // Only a direct path to ambient air is treated as an inlet. Internal
   // lightwells, rear yards and walls on party boundaries are excluded.
   if(e.court||inYard)continue;
   const item=exterior.get(key)||{area:0,weighted:0};item.area+=a.area;item.weighted+=a.area*pressure(a.normal);exterior.set(key,item);
  }}
  const shares=new Map();for(const a of windows)shares.set(a.key,(shares.get(a.key)||0)+a.area);
  for(const d of ds){
   d.openings=windows.filter(w=>w.domain===d.id).flatMap(w=>{
    const ext=exterior.get(w.key);if(!ext||opening<=0)return [];
    const inlet=ext.area*w.area/shares.get(w.key)*opening,outlet=w.area*opening;
    return [{...w,effectiveArea:1/Math.hypot(1/inlet,1/outlet),pressure:ext.weighted/ext.area}];
   });
   let conductance=0,thermalPower=0;
   thermal.samples.forEach((s,i)=>{const t=thermal.values[i];if(!Number.isFinite(t)||s.center[2]>d.height+.01)return;
    const face=s.kind==='shaft-wall'||s.kind==='facade',ground=s.kind==='shaft'||s.kind==='court'||s.kind==='balcony';if(!face&&!ground)return;
    const point=face?s.center.map((v,j)=>v+(s.n[j]||0)*.05):s.center;if(!inVoid(point,d))return;
    const G=hSurface*s.area;conductance+=G;thermalPower+=G*t;
   });
   d.conductance=conductance;d.surfaceTemp=conductance?thermalPower/conductance:Ta;
   d.Ta=Ta;d.Ti=interior;d.rho=rho;d.airPressure=airPressure;d.wind=wind;
  }
  return ds;
 }
 // Interpolate only valid open coarse cells, so adjacent roof solids do not
 // introduce artificial zero velocities into the narrow shaft.
 function sampleWind(w,u,v){
  const x=u/w.dx+w.N/2-.5,y=v/w.dx+w.N/2-.5,i=Math.floor(x),j=Math.floor(y);let value=0,weight=0;
  for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const a=i+dx,b=j+dy;if(a<0||b<0||a>=w.N||b>=w.N)continue;const k=b*w.N+a;if(!w.region[k])continue;const t=(1-Math.abs(x-a))*(1-Math.abs(y-b));value+=(w.vertical[k]||0)*t;weight+=t;}
  return weight?value/weight*w.speed:0;
 }
 function roofWind(d){const [u0,v0,u1,v1]=d.rect,nx=Math.max(2,Math.ceil((u1-u0)/.4)),ny=Math.max(2,Math.ceil((v1-v0)/.4)),area=(u1-u0)*(v1-v0)/(nx*ny),samples=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=u0+(i+.5)*(u1-u0)/nx,v=v0+(j+.5)*(v1-v0)/ny;if(inVoid([u,v],d))samples.push(sampleWind(d.wind,u,v));}
  const mean=sum(samples)/Math.max(1,samples.length),roofArea=area*samples.length,sections=new Map();
  // Treat the free cross-section at each balcony level as a series opening.
  for(const b of d.decks||[]){const z=Math.round(b[5]*10)/10,overlap=Math.max(0,Math.min(u1,b[3])-Math.max(u0,b[0]))*Math.max(0,Math.min(v1,b[4])-Math.max(v0,b[1]));sections.set(z,(sections.get(z)||0)+overlap);}
  const free=Array.from(sections.values(),covered=>Math.max(.05*roofArea,roofArea-covered)),flowArea=1/Math.sqrt(1/Math.max(1e-8,roofArea)**2+sum(free.map(a=>1/a**2-1/Math.max(1e-8,roofArea)**2)));
  return {area:roofArea,flowArea,minimumSection:Math.min(roofArea,...free),exchange:sum(samples.map(v=>Math.max(0,v-mean)))*area};
 }
 function pressureNetwork(d,air,roof,thermal=true){
  const rho=d.rho,rhoS=thermal?density(air,d.airPressure):rho,buoyancy=g0*(rho-rhoS),area=roof.area;
  // Every shaft aperture has a direct exterior aperture on the same floor,
  // in series. Indoor temperature therefore affects heat exchange, while
  // the shaft/outdoor density difference produces the vertical stack head.
  const paths=d.openings.map(w=>({p:w.pressure+buoyancy*(d.height-w.z),A:w.effectiveArea})),q=(A,p)=>cd*A*Math.sign(p)*Math.sqrt(2*Math.abs(p)/rho);
  const range=Math.max(1,...paths.map(w=>Math.abs(w.p)))+1;let lo=-range,hi=range;
  for(let i=0;i<55;i++){const m=(lo+hi)/2,F=sum(paths.map(w=>q(w.A,w.p-m)))-q(roof.flowArea??area,m);if(F>0)lo=m;else hi=m;}
  const p=(lo+hi)/2,flows=paths.map(w=>q(w.A,w.p-p)),net=sum(flows);
  // Cooper horizontal opening model (EnergyPlus AirflowNetwork). The
  // maximum bidirectional exchange decreases to zero at purge pressure.
  const [x0,y0,x1,y1]=d.rect,W=x1-x0,L=y1-y0,Dh=4*area/(2*(W+L)),drho=Math.max(0,rho-rhoS),shape=.942*Math.min(W,L)/Math.max(W,L),purge=shape**2*g0*drho*Dh**5/(2*area**2),exchange=thermal&&purge>0?.055*Math.sqrt(g0*drho*Dh**5/rho)*Math.max(0,1-Math.abs(p)/purge):0;
  return {flows,net,exchange,pressure:p,stackHead:buoyancy*d.height,windowIn:sum(flows.map(q=>Math.max(0,q))),windowOut:sum(flows.map(q=>Math.max(0,-q)))};
 }
 function solveAir(d,thermal=true){
  const roof=roofWind(d);if(roof.area<1e-5)return null;
  function evaluate(air){
   const flow=pressureNetwork(d,air,roof,thermal),outside=roof.exchange+flow.exchange+Math.max(0,-flow.net),inside=flow.windowIn,G=d.conductance+d.rho*cp*(outside+inside);
   const residual=G?(d.conductance*(d.surfaceTemp-air)+d.rho*cp*(outside*(d.Ta-air)+inside*(d.Ti-air)))/G:0;
   return {...flow,air,roof,residual};
  }
  let result=evaluate(d.Ta);
  if(thermal&&Math.abs(result.residual)>.0005){
   // The mixture temperature lies between the three heat reservoirs.
   // A bracketed energy balance avoids oscillation when the stack reverses.
   let lo=Math.min(d.Ta,d.Ti,d.surfaceTemp),hi=Math.max(d.Ta,d.Ti,d.surfaceTemp);
   for(let i=0;i<48;i++){result=evaluate((lo+hi)/2);if(Math.abs(result.residual)<.0005)break;if(result.residual>0)lo=result.air;else hi=result.air;}
  }
  return {...result,energyResidual:thermal?Math.abs(result.residual):0};
 }
 function refinedField(d,flow,resolution,visual=false){
  const [x0,y0,x1,y1]=d.rect,W=x1-x0,L=y1-y0,ratio=resolution/.25,
   nx=Math.max(2,Math.min(Math.ceil(120/ratio),Math.ceil(W/resolution))),ny=Math.max(2,Math.min(Math.ceil(120/ratio),Math.ceil(L/resolution))),nz=Math.max(4,Math.min(Math.ceil(90/ratio),Math.ceil(d.height/(.5*ratio)))),dx=W/nx,dy=L/ny,dz=d.height/nz,P=nx*ny,M=P*nz,volume=dx*dy*dz;
  const mask=new Uint8Array(P),ids=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(inVoid([x0+(i+.5)*dx,y0+(j+.5)*dy],d))mask[j*nx+i]=1;
  const plate=new Float64Array(M).fill(1);
  for(const b of d.decks||[]){const k=Math.max(0,Math.min(nz-2,Math.round(b[5]/dz)-1));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=x0+i*dx,v=y0+j*dy,overlap=Math.max(0,Math.min(u+dx,b[3])-Math.max(u,b[0]))*Math.max(0,Math.min(v+dy,b[4])-Math.max(v,b[1])),c=k*P+j*nx+i;plate[c]=Math.max(0,plate[c]-overlap/(dx*dy));}}
  const boundary=new Float64Array(6*M),N=new Int32Array(6*M).fill(-1),diag=new Float64Array(M),rhs=new Float64Array(M),phi=new Float64Array(M),r=new Float64Array(M),p=new Float64Array(M),ap=new Float64Array(M),z=new Float64Array(M),G=[dy*dz/dx,dy*dz/dx,dx*dz/dy,dx*dz/dy,dx*dy/dz,dx*dy/dz],area=[dy*dz,dy*dz,dx*dz,dx*dz,dx*dy,dx*dy],conductance=(c,f)=>G[f]*(f===4?plate[c-P]:f===5?plate[c]:1);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const h=j*nx+i,c=k*P+h;if(!mask[h])continue;ids.push(c);const n=[i>0&&mask[h-1]?c-1:-1,i<nx-1&&mask[h+1]?c+1:-1,j>0&&mask[h-nx]?c-nx:-1,j<ny-1&&mask[h+nx]?c+nx:-1,k>0&&plate[c-P]>1e-8?c-P:-1,k<nz-1&&plate[c]>1e-8?c+P:-1];for(let f=0;f<6;f++){N[6*c+f]=n[f];if(n[f]>=0)diag[c]+=conductance(c,f);}
  }
  if(!ids.length)return null;
  // Map window flux to the actual raster boundary faces by overlap with
  // opening height and width. Search wall faces near the actual aperture.
  let missed=0;
  for(const [wi,w] of d.openings.entries()){
   const q=flow.flows[wi];if(Math.abs(q)<1e-12)continue;
   const axis=Math.abs(w.normal[0])>Math.abs(w.normal[1])?0:1,face=axis===0?(w.normal[0]>0?0:1):(w.normal[1]>0?2:3),along=1-axis,lo=Math.min(...w.ends.map(p=>p[along])),hi=Math.max(...w.ends.map(p=>p[along])),hits=[];
   let total=0;
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const h=j*nx+i;if(!mask[h]||N[6*h+face]>=0)continue;
    const normalCoordinate=axis===0?x0+(i+(face===1?1:0))*dx:y0+(j+(face===3?1:0))*dy,normalStep=axis===0?dx:dy;
    if(Math.abs(normalCoordinate-w.center[axis])>normalStep*.8+.01)continue;
    const low=along===0?x0+i*dx:y0+j*dy,high=low+(along===0?dx:dy),width=Math.max(0,Math.min(hi,high)-Math.max(lo,low));if(!width)continue;
    for(let k=0;k<nz;k++){const overlap=Math.max(0,Math.min(w.top,(k+1)*dz)-Math.max(w.bottom,k*dz))*width;if(overlap){hits.push([6*(k*P+h)+face,overlap]);total+=overlap;}}
   }
   if(!total){missed+=Math.abs(q);continue;}
   for(const [id,overlap] of hits)boundary[id]-=q*overlap/total;
  }
  const top=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const h=j*nx+i;if(mask[h])top.push({h,u:x0+(i+.5)*dx,v:y0+(j+.5)*dy,w:sampleWind(d.wind,x0+(i+.5)*dx,y0+(j+.5)*dy)});}
  const mean=sum(top.map(t=>t.w))/top.length,windQ=sum(top.map(t=>Math.max(0,t.w-mean)))*dx*dy;
  // Preserve the two-way exchange and the net forced flow separately.
  // Wind and Cooper buoyancy share the same up/down lanes; in calm weather
  // the roof is split transversely. This is a conservative spatial closure.
  const transverse=W<=L?'u':'v',mid=transverse==='u'?(x0+x1)/2:(y0+y1)/2;
  const split=top.some(t=>t[transverse]>=mid)&&top.some(t=>t[transverse]<mid);
  const upward=t=>windQ>1e-10?t.w>=mean:split?t[transverse]>=mid:top.indexOf(t)>=top.length/2;
  const plus=top.filter(upward),minus=top.filter(t=>!upward(t)),roofNet=-sum(boundary),twoWay=flow.roof.exchange+flow.exchange;
  let up=0,down=0;
  for(const t of top){
   const sign=upward(t)?1:-1,count=sign>0?plus.length:minus.length;
   const windFlux=windQ>1e-10?(t.w-mean)*dx*dy*flow.roof.exchange/windQ:sign*flow.roof.exchange/count;
   const buoyancy=plus.length&&minus.length?sign*flow.exchange/count:0;
   const forced=twoWay>1e-10&&plus.length&&minus.length?(roofNet*sign>0?roofNet/count:0):roofNet/top.length;
   const Q=windFlux+buoyancy+forced;boundary[6*((nz-1)*P+t.h)+5]=Q;up+=Math.max(0,Q);down+=Math.max(0,-Q);
  }
  // Poisson equation for the pressure potential. Face conductances are
  // area/distance, each internal edge transfers identical and opposite Q.
  let rr=0,rz=0,balance=0;for(const c of ids){const off=6*c;let v=0;for(let f=0;f<6;f++)v+=boundary[off+f];rhs[c]=v;balance+=v;}
  const correction=balance/ids.length;for(const c of ids){r[c]=rhs[c]-correction;z[c]=r[c]/Math.max(diag[c],1e-12);p[c]=z[c];rr+=r[c]**2;rz+=r[c]*z[c];}
  const initial=Math.sqrt(rr),tol=Math.max(1e-10,initial*1e-6);let iterations=0;
  for(;iterations<700&&Math.sqrt(rr)>tol;iterations++){
   let pap=0;for(const c of ids){let s=diag[c]*p[c];for(let f=0;f<6;f++){const n=N[6*c+f];if(n>=0)s-=conductance(c,f)*p[n];}ap[c]=s;pap+=p[c]*s;}
   if(pap<=1e-24)break;const alpha=rz/pap;rr=0;let next=0;for(const c of ids){phi[c]+=alpha*p[c];r[c]-=alpha*ap[c];rr+=r[c]**2;z[c]=r[c]/Math.max(diag[c],1e-12);next+=r[c]*z[c];}
   const beta=next/rz;for(const c of ids)p[c]=z[c]+beta*p[c];rz=next;
  }
  const velocity=new Float32Array(3*M);let maxDiv=0,div2=0,vPed=0,nPed=0,meanVertical=0,meanSpeed=0;
  for(const c of ids){const F=[];for(let f=0;f<6;f++){const n=N[6*c+f];F[f]=n>=0?conductance(c,f)*(phi[n]-phi[c]):boundary[6*c+f];}const div=sum(F)/volume;maxDiv=Math.max(maxDiv,Math.abs(div));div2+=div*div;const u=(F[1]-F[0])/(2*area[0]),v=(F[3]-F[2])/(2*area[2]),w=(F[5]-F[4])/(2*area[4]);velocity.set([u,v,w],3*c);const speed=Math.hypot(u,v,w);meanSpeed+=speed;meanVertical+=Math.abs(w);if(Math.floor(c/P)===Math.min(nz-1,Math.floor(1.5/dz))){vPed+=speed;nPed++;}}
  const result={nx,ny,nz,dx,dy,dz,cells:ids.length,meanSpeed:meanSpeed/ids.length,meanVertical:meanVertical/ids.length,pedestrian:vPed/Math.max(1,nPed),roofUp:up,roofDown:down,balance:Math.abs(balance),maxDiv,rmsDiv:Math.sqrt(div2/ids.length),iterations,missed,rect:d.rect,height:d.height};
  if(visual){result.velocity=velocity;result.mask=mask;}return result;
 }
 function solve(d){const flow=solveAir(d),isothermal=solveAir(d,false);if(!flow||!isothermal)return null;
  let coarse=refinedField(d,flow,.5),fine=refinedField(d,flow,.25,true);if(!coarse||!fine)return null;
  const sensitivity=(a,b)=>Math.max(Math.abs(a.meanSpeed-b.meanSpeed)/Math.max(.01,b.meanSpeed),Math.abs(a.meanVertical-b.meanVertical)/Math.max(.01,b.meanVertical));
  let relative=sensitivity(coarse,fine);
  if(relative>.05&&fine.cells<20000){const next=refinedField(d,flow,.125,true);if(next){coarse={...fine,velocity:undefined,mask:undefined};fine=next;relative=sensitivity(coarse,fine);}}
  const difference=Math.abs(fine.meanSpeed-coarse.meanSpeed);
  return {id:d.id,building:d.building,wellIndex:d.wellIndex,name:d.name,height:d.height,area:flow.roof.area,minimumSection:flow.roof.minimumSection,deckCount:d.decks?.length||0,air:flow.air,Ta:d.Ta,surfaceTemp:d.surfaceTemp,stackHead:flow.stackHead,net:flow.net,windOnlyNet:isothermal.net,windowIn:flow.windowIn,windowOut:flow.windowOut,windowInIsothermal:isothermal.windowIn,roofThermalExchange:flow.exchange,roofWindExchange:flow.roof.exchange,energyResidual:flow.energyResidual,openingCount:d.openings.length,openings:d.openings.map(({center,ends,normal,bottom,top,floor},i)=>({center,ends,normal,bottom,top,floor,flow:flow.flows[i]})),coarse,fine,difference,relative};
 }
 function compute(input){return prepare(input.geometry,input.thermal,input.weather,input.wind,input.opening,input.interior,input.pressurePa).map(solve).filter(Boolean);}
 const api={domains,prepare,solveAir,pressureNetwork,refinedField,solve,compute,density};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BlockVentilation=api;
})(globalThis);
