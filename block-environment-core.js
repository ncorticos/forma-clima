/* Block-scale solar and daylight calculations, with a shared metric geometry.
 * Coordinates in the block are u (east at axis 90°), v (south), z (up), in m.
 * Direct visibility uses convex roof polygons as the top of solid masses;
 * the sky is isotropic, and interior illumination is transmitted light only. */
(function(root){
 'use strict';
 const Service=root.ServiceBalconies||(typeof require==='function'?require('./service-balconies.js'):null);
 const TAU=2*Math.PI,AZ=144,EPS=.035,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a);
 const centroid=P=>P[0].map((_,i)=>P.reduce((s,p)=>s+p[i],0)/P.length);
 const projected=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-p[1]*q[0];},0))/2;
 function normal(P){for(let i=1;i<P.length-1;i++){const n=cross(sub(P[i],P[0]),sub(P[i+1],P[0])),l=length(n);if(l>1e-8)return n.map(x=>x/l*(n[2]<0?-1:1));}return [0,0,1];}
 function area(P){let a=0;for(let i=1;i<P.length-1;i++)a+=length(cross(sub(P[i],P[0]),sub(P[i+1],P[0])))/2;return a;}
 function inside(p,P){let hit=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
 function transform(b,p){const c=Math.cos(b.rotation),s=Math.sin(b.rotation),u=p[0]*(b.mirror?-1:1),v=p[1];return [b.u+u*c+v*s,b.v-u*s+v*c,p[2]||0];}
 function normalTransform(b,n){const p=transform(b,n);return [p[0]-b.u,p[1]-b.v,p[2]];}
 function polygonRect(r,z=0){return [[r.u0,r.v0,z],[r.u1,r.v0,z],[r.u1,r.v1,z],[r.u0,r.v1,z]];}
 function convert(b,desc,index){
  const l=desc.layout,L=b.L,W=b.W,Z=b.Z,hu=L/2,hv=W/2,ring=[[-hu,-hv],[hu,-hv],[hu,hv],[-hu,hv]];
  let edges,rects,roofs,levels;
  if(desc.modular){
   rects=[{u0:-hu,v0:-hv,u1:hu,v1:hv}];levels=l.levels.map((v,i)=>i===l.floors?Z:v.z??v.base??i*Z/l.floors);
   edges=ring.map((A,k)=>{const B=ring[(k+1)%4],du=B[0]-A[0],dv=B[1]-A[1],len=Math.hypot(du,dv),windows=[];
    for(const w of l.openings.filter(o=>o.face===k&&o.floor<=l.floors)){
     const t=s=>k===2?(hu-s)/L:k%2?(s+hv)/W:(s+hu)/L;
     const panes=(w.panes||[]).map(P=>P.map(([s,z])=>[t(s),z])),p=(panes.length?panes.flat():w.outline.map(([s,z])=>[t(s),z]));
     windows.push({t:Math.min(...p.map(q=>q[0])),r:Math.max(...p.map(q=>q[0])),bottom:Math.min(...p.map(q=>q[1])),top:Math.max(...p.map(q=>q[1])),panes,floor:w.floor,door:false});
    }
    return {A,B,normal:[dv/len,-du/len],party:!l.faces.some(f=>f.face===k),windows,k};
   });
   if(l.pombalino==='gaveto'&&l.court){
    const rear=edges.find(e=>e.k===2),t0=(hu-l.court.end)/L,t1=(hu-l.court.start)/L;
    function segment(t,r,party){const at=x=>[rear.A[0]+x*(rear.B[0]-rear.A[0]),rear.A[1]+x*(rear.B[1]-rear.A[1])];return {...rear,A:at(t),B:at(r),party,windows:party?[]:rear.windows.filter(w=>w.r>=t&&w.t<=r).map(w=>({...w,t:clamp((w.t-t)/(r-t),0,1),r:clamp((w.r-t)/(r-t),0,1),panes:w.panes.map(P=>P.map(([x,z])=>[(x-t)/(r-t),z]))}))};}
    edges=edges.flatMap(e=>e!==rear?[e]:[...(t0>1e-8?[segment(0,t0,true)]:[]),segment(t0,t1,false),...(t1<1-1e-8?[segment(t1,1,true)]:[])]);
   }
   roofs=l.roof.map((P,i)=>({name:'Água '+(i+1),points:P,main:true}));
  }else{rects=l.rects;levels=Array.from({length:b.floors+1},(_,i)=>i*Z/b.floors);edges=l.edges;roofs=l.roof.filter(p=>p.normal[2]>.01);}
  const worldRects=rects.map(r=>polygonRect(r).map(p=>transform(b,p)));
  const worldRoof=roofs.filter(p=>projected(p.points)>1e-7).map(p=>{const P=p.points.map(q=>transform(b,q));return {name:p.name,points:P,normal:normal(P),main:p.main!==false,building:index};});
  edges=edges.map(e=>{const A=transform(b,e.A),B=transform(b,e.B),n=normalTransform(b,[...e.normal,0]);const len=Math.hypot(B[0]-A[0],B[1]-A[1]);
   const windows=e.windows.filter(w=>!w.door).map(w=>{if(desc.modular)return w;const inset=Math.min(.085/len,(w.r-w.t)*.13),fz=Math.min(.075,(w.top-w.bottom)*.12),t=w.t+inset,r=w.r-inset,bottom=w.bottom+fz,top=w.top-fz,middle=(t+r)/2,rail=Math.min(.017/len,(r-t)*.10);const panes=[[t,middle-rail],[middle+rail,r]].filter(([a,b])=>b>a).map(([a,b])=>[[a,bottom],[b,bottom],[b,top],[a,top]]);return {...w,t,r,bottom,top,panes};});
   return {...e,A,B,normal:n,length:len,windows,building:index};});
  const style=l.style||{},wall=style.detail==='porto'?'wallPorto':style.detail==='stone'?'wallStone':style.detail==='wood'||style.detail==='striped'?'wallWood':'wallLight',roof=desc.modular?'roofTile':l.roofType?style.texture==='slate'?'roofSlate':'roofTile':'roofWhite';
  const wells=(l.lightwells||(l.lightwell?[l.lightwell]:[])).map(c=>polygonRect(c).map(p=>transform(b,p))),well=wells[0]||null;
  const decks=(l.serviceParts||[]).filter(p=>p.deck).map(p=>({bounds:Service.rotateBox(p.bounds,q=>transform(b,q)),building:index,material:p.material}));
  return {id:index,name:b.key,L,W,Z,rects:worldRects,roof:worldRoof,edges,levels,well,wells,wall,roofMaterial:roof,decks,raw:b};
 }
 function prepareGeometry(arrangement,descriptors){return {...arrangement,buildings:arrangement.buildings.map((b,i)=>convert(b,descriptors[i],i))};}
 function plane(P){const n=normal(P),z=P[0][2],x=P[0][0],y=P[0][1],gx=-n[0]/n[2],gy=-n[1]/n[2];const orientation=P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-p[1]*q[0];},0)>0?1:-1;
  return {P,gx,gy,z0:z-gx*x-gy*y,limits:[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))],edges:P.map((p,i)=>{const q=P[(i+1)%P.length],a=-(q[1]-p[1])*orientation,b=(q[0]-p[0])*orientation;return [a,b,a*p[0]+b*p[1]];})};}
 function clipRect(P,R){let out=P;const u=R.map(p=>p[0]),v=R.map(p=>p[1]);for(const [axis,bound,sign] of [[0,Math.min(...u),1],[0,Math.max(...u),-1],[1,Math.min(...v),1],[1,Math.max(...v),-1]]){const result=[];for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length],da=sign*(a[axis]-bound),db=sign*(b[axis]-bound);if(da>=-1e-8)result.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);result.push(a.map((x,j)=>x+(b[j]-x)*t));}}out=result;}return out.length>=3&&projected(out)>1e-7?out:null;}
 // Only roof areas vertically over an occupied floor are solid obstructions.
 // An eave is a thin projection, never a solid column down to the ground.
 function blockers(g){return g.buildings.flatMap(b=>b.roof.filter(p=>p.normal[2]>.01&&projected(p.points)>1e-7).flatMap(p=>b.rects.map(r=>clipRect(p.points,r)).filter(Boolean).map(plane)));}
 function decks(g){return g.buildings.flatMap(b=>b.decks||[]);}
 function deckBoxes(g){return decks(g).map(d=>d.bounds);}
 function windDecks(g){return decks(g).map(({bounds:b})=>({polygon:[[b[0],b[1]],[b[3],b[1]],[b[3],b[4]],[b[0],b[4]]],z:b[5]}));}
 function rayInterval(o,dx,dy,p,minT){
  const [x0,y0,x1,y1]=p.limits,x=o[0],y=o[1];let lo=minT,hi=Infinity;
  if(Math.abs(dx)<1e-10){if(x<x0-1e-7||x>x1+1e-7)return null;}else{const a=(x0-x)/dx,b=(x1-x)/dx;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}
  if(Math.abs(dy)<1e-10){if(y<y0-1e-7||y>y1+1e-7)return null;}else{const a=(y0-y)/dy,b=(y1-y)/dy;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}
  if(hi<lo+1e-8)return null;
  for(const [a,b,c] of p.edges){const q=a*dx+b*dy,r=c-a*x-b*y;if(Math.abs(q)<1e-10){if(r>1e-7)return null;}else if(q>0)lo=Math.max(lo,r/q);else hi=Math.min(hi,r/q);if(hi<lo+1e-8)return null;}
  return [lo,hi];
 }
 function horizon(origin,dx,dy,planes,minT=EPS){let h=0;for(const p of planes){const t=rayInterval(origin,dx,dy,p,minT);if(!t)continue;const z=p.z0+p.gx*origin[0]+p.gy*origin[1]-origin[2],s=p.gx*dx+p.gy*dy;h=Math.max(h,z/t[0]+s,z/t[1]+s);}return h;}
 const directions=Array.from({length:AZ},(_,i)=>[Math.cos(i*TAU/AZ),Math.sin(i*TAU/AZ)]);
 const bin=(x,y)=>(Math.round(Math.atan2(y,x)*AZ/TAU)+AZ)%AZ;
 function skyFactor(n,h,slabs=[]){if(n[2]>.9999)return h.reduce((sum,s,i)=>sum+Service.subtract([[Math.max(0,s),Infinity]],slabs[i]||[]).reduce((a,[lo,hi])=>a+1/(1+lo*lo)-1/(1+hi*hi),0),0)/AZ;let yes=0,all=0;
  for(let i=0;i<AZ;i++){const [x,y]=directions[i],min=Math.atan(h[i]),a=n[0]*x+n[1]*y;
   for(let j=0;j<12;j++){const el=(j+.5)*Math.PI/24,ca=Math.cos(el),w=Math.max(0,a*ca+n[2]*Math.sin(el))*ca;all+=w;if(el>min&&!Service.blocked(slabs[i]||[],Math.tan(el)))yes+=w;}}
  return all?yes/all*(1+n[2])/2:0;
 }
 function makeSurface(g,coarse=false){const samples=[];function add(points,n,kind,b,mat,extra={}){const center=centroid(points),point=center.map((v,i)=>v+n[i]*EPS);samples.push({points,n,point,center,kind,building:b,material:mat,area:area(points),...extra});}
  for(const b of g.buildings){
   for(const e of b.edges){if(e.party)continue;const du=e.B[0]-e.A[0],dv=e.B[1]-e.A[1],count=coarse?1:Math.max(1,Math.min(3,Math.ceil(e.length/7)));for(let m=0;m<b.levels.length-1;m++)for(let j=0;j<count;j++){const t=j/count,r=(j+1)/count,z=b.levels[m],top=b.levels[m+1],P=[[e.A[0]+t*du,e.A[1]+t*dv,z],[e.A[0]+r*du,e.A[1]+r*dv,z],[e.A[0]+r*du,e.A[1]+r*dv,top],[e.A[0]+t*du,e.A[1]+t*dv,top]];add(P,e.normal,e.court?'shaft-wall':'facade',b.id,b.wall,{floor:m+1});}}
   for(const p of b.roof)if(p.main)add(p.points,p.normal,'roof',b.id,b.roofMaterial);
   for(const deck of b.decks||[]){const [x0,y0,z0,x1,y1,z1]=deck.bounds,P=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];add(P,[0,0,1],'balcony',b.id,deck.material==='service-stone'?'groundStone':'groundConcrete');}
  }
  const occupied=p=>g.buildings.some(b=>b.rects.some(r=>inside(p,r))),inWell=p=>g.buildings.some(b=>(b.wells||(b.well?[b.well]:[])).some(w=>inside(p,w))),inYard=p=>g.yards.some(r=>p[0]>r[0]&&p[0]<r[2]&&p[1]>r[1]&&p[1]<r[3]);
  function raster(rect,step,kind,material,skip){const [u0,v0,u1,v1]=rect;const nx=Math.max(1,Math.ceil((u1-u0)/step)),ny=Math.max(1,Math.ceil((v1-v0)/step)),du=(u1-u0)/nx,dv=(v1-v0)/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=u0+i*du,v=v0+j*dv,p=[u+du/2,v+dv/2];if(occupied(p)||skip?.(p))continue;add([[u,v,.025],[u+du,v,.025],[u+du,v+dv,.025],[u,v+dv,.025]],[0,0,1],kind,-1,material);}}
  const step=Math.max(coarse?3:2,Math.sqrt(g.L*g.W/(coarse?180:450))),mat=g.ground==='paved'?'groundStone':'groundGreen';
  raster([-g.L/2,-g.W/2,g.L/2,g.W/2],step,'ground',mat,p=>inWell(p)||inYard(p));
  for(const r of g.yards){const narrow=Math.min(r[2]-r[0],r[3]-r[1]),s=Math.min(step,Math.max(.65,narrow/3));raster(r,s,'court',mat,p=>inWell(p));}
  for(const b of g.buildings)for(const well of b.wells||(b.well?[b.well]:[])){const u=well.map(p=>p[0]),v=well.map(p=>p[1]);raster([Math.min(...u),Math.min(...v),Math.max(...u),Math.max(...v)],coarse?1.5:1,'shaft','groundConcrete');}
  let x0=-g.L/2,y0=-g.W/2,x1=g.L/2,y1=g.W/2;const sides=g.streetSides||['north','south','east','west'];
  for(const [w,kind,mat] of [[1.90,'sidewalk','groundStone'],[.16,'sidewalk','groundStone'],[3.20,'street','groundAsphalt']]){const left=x0-(sides.includes('west')?w:0),right=x1+(sides.includes('east')?w:0),bottom=y0-(sides.includes('south')?w:0),top=y1+(sides.includes('north')?w:0);for(const r of [[left,y0,x0,y1],[x1,y0,right,y1],[left,bottom,right,y0],[left,y1,right,top]])if(r[2]-r[0]>.01&&r[3]-r[1]>.01)raster(r,step,kind,mat);[x0,y0,x1,y1]=[left,bottom,right,top];}
  return samples;
 }
 function prepareSurface(g,coarse=false){const planes=blockers(g),boxes=deckBoxes(g);return makeSurface(g,coarse).map(s=>{const h=Float32Array.from(directions,d=>horizon(s.point,d[0],d[1],planes)),slabs=boxes.length?directions.map(d=>Service.intervals(boxes,s.point,d[0],d[1],EPS)):[];return {...s,h,slabs,sky:skyFactor(s.n,h,slabs),groundView:(1-s.n[2])/2};});}
 function aperture(w,t){if(!w.panes?.length)return [[w.bottom,w.top]];const out=[];for(const P of w.panes){const ys=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],d=b[0]-a[0];if(Math.abs(d)<1e-9){if(Math.abs(t-a[0])<1e-8)ys.push(a[1],b[1]);}else{const f=(t-a[0])/d;if(f>=-1e-8&&f<=1+1e-8)ys.push(a[1]+f*(b[1]-a[1]));}}if(ys.length>=2)out.push([Math.min(...ys),Math.max(...ys)]);}return out;}
 function firstEdge(o,dx,dy,edges){let closest=Infinity,edge=null,t=0;for(const e of edges){const ux=e.B[0]-e.A[0],uy=e.B[1]-e.A[1],den=dx*uy-dy*ux;if(Math.abs(den)<1e-9)continue;const ax=e.A[0]-o[0],ay=e.A[1]-o[1],d=(ax*uy-ay*ux)/den,f=(ax*dy-ay*dx)/den;if(d>EPS&&f>=-1e-8&&f<=1+1e-8&&d<closest){closest=d;edge=e;t=f;}}return {distance:closest,edge,t};}
 function intervals(o,dx,dy,b,planes,floor,boxes=[]){const {distance,edge,t}=firstEdge(o,dx,dy,b.edges);if(!edge||edge.party)return [];const h=horizon(o,dx,dy,planes,distance+EPS),out=[];for(const w of edge.windows){if(w.floor!==floor||t<w.t||t>w.r)continue;for(const [low,high] of aperture(w,t)){const a=Math.max(0,h,(low-o[2])/distance),z=(high-o[2])/distance;if(z>a)out.push([a,z]);}}return boxes.length?Service.subtract(out,Service.intervals(boxes,o,dx,dy,distance+EPS)):out;}
 function makeInterior(g,floor,building,workHeight){const planes=blockers(g),boxes=deckBoxes(g),chosen=g.buildings.filter(b=>(building<0||b.id===building)&&floor<b.levels.length),total=chosen.reduce((s,b)=>s+b.rects.reduce((x,r)=>x+projected(r),0),0),step=Math.max(.6,Math.sqrt(total/(building<0?620:240))),out=[];
  for(const b of chosen){const z=b.levels[floor-1]+Math.min(workHeight,(b.levels[floor]-b.levels[floor-1])*.45);for(const r of b.rects){const u=r.map(p=>p[0]),v=r.map(p=>p[1]),u0=Math.min(...u),u1=Math.max(...u),v0=Math.min(...v),v1=Math.max(...v),nx=Math.max(1,Math.ceil((u1-u0)/step)),ny=Math.max(1,Math.ceil((v1-v0)/step)),du=(u1-u0)/nx,dv=(v1-v0)/ny;
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=u0+i*du,y=v0+j*dv,p=[x+du/2,y+dv/2,z];if(!inside(p,r))continue;const ranges=directions.map(([x,y])=>intervals(p,x,y,b,planes,floor,boxes));let sky=0;for(const q of ranges)for(const [a,z] of q)sky+=(z*z/(1+z*z)-a*a/(1+a*a))/AZ;out.push({points:[[x,y,z],[x+du,y,z],[x+du,y+dv,z],[x,y+dv,z]],center:p,point:p,n:[0,0,1],kind:'interior',building:b.id,floor,area:du*dv,ranges,sky:clamp(sky,0,1),groundView:0});}
  }}return out;}
 function localWeather(weather,axis){const angle=(axis-90)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);return weather.map(w=>{const u=w[0]*c+w[1]*s,v=-w[0]*s+w[1]*c;return [u,v,w[2],...w.slice(3)];});}
 function calculate(samples,rows,metric,interior,tau,hourly,axis,target=300,geometry=null){const exact=hourly&&geometry?blockers(geometry):null,boxes=exact?deckBoxes(geometry):[];let selected=localWeather(rows,axis),daylight=selected.filter(w=>w[2]>0);if(metric==='light'&&!hourly)selected=daylight;let globalDirect=0,diffuse=0,global=0;const flux=metric==='light'?[6,7,8]:[3,4,5];for(const w of selected){diffuse+=w[flux[1]];global+=w[flux[2]];globalDirect+=w[flux[0]];}
  const values=new Float32Array(samples.length),directs=new Float32Array(samples.length),skyValues=new Float32Array(samples.length),adequate=new Float32Array(samples.length),over=new Float32Array(samples.length),zones=new Uint8Array(samples.length),den=metric==='light'?(hourly?1:Math.max(1,selected.length)):hourly?1:1000;
  for(const [i,s] of samples.entries()){let direct=0,ok=0,excess=0;const reflected=interior?0:.2*global*s.groundView,fac=interior?tau:1;
   for(const w of selected){const [u,v,z]=w;if(z<=0)continue;const d=bin(u,v),slope=z/Math.max(1e-9,Math.hypot(u,v)),horizontal=Math.hypot(u,v),visible=exact?(interior?intervals(s.point,u/Math.max(1e-9,horizontal),v/Math.max(1e-9,horizontal),geometry.buildings[s.building],exact,s.floor,boxes).some(([lo,hi])=>slope>lo&&slope<hi):slope>horizon(s.point,u/Math.max(1e-9,horizontal),v/Math.max(1e-9,horizontal),exact)&&!Service.blocked(Service.intervals(boxes,s.point,u/Math.max(1e-9,horizontal),v/Math.max(1e-9,horizontal),EPS),slope)):interior?s.ranges[d].some(([lo,hi])=>slope>lo&&slope<hi):slope>s.h[d]&&!Service.blocked(s.slabs?.[d]||[],slope),inc=interior?z:Math.max(0,u*s.n[0]+v*s.n[1]+z*s.n[2]),beam=visible?inc*w[flux[0]]:0;direct+=beam;
    if(interior&&metric==='light'){const lux=fac*(beam+w[flux[1]]*s.sky);if(lux>=target)ok++;if(lux>3000)excess++;}
   }
   values[i]=fac*(direct+diffuse*s.sky+reflected)/den;directs[i]=fac*direct/den;skyValues[i]=s.sky;adequate[i]=ok/Math.max(1,daylight.length);over[i]=excess/Math.max(1,daylight.length);const counts=[daylight.length-ok,ok-excess,excess];zones[i]=counts.indexOf(Math.max(...counts));
  }return {values,directs,skyValues,adequate,over,zones,hours:selected.length,daylight:daylight.length};
 }
 function heightGrid(g,N,dx){const planes=blockers(g),heights=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const p=[(i+.5-N/2)*dx,(j+.5-N/2)*dx];let z=0;for(const q of planes){const [x0,y0,x1,y1]=q.limits;if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1||!inside(p,q.P))continue;z=Math.max(z,q.z0+q.gx*p[0]+q.gy*p[1]);}heights[j*N+i]=z;}return heights;}
 const api={AZ,prepareGeometry,prepareSurface,makeSurface,makeInterior,calculate,heightGrid,blockers,decks,deckBoxes,windDecks,horizon,skyFactor,transform,inside,projected,localWeather};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BlockEnvironment=api;
})(globalThis);
