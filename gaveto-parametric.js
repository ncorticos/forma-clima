/* Modular Pombalino geometry, in local metres (u,v,z). The façade ornaments,
 * glazing and dormers are repeated from the original Blender components. */
(function(root){
 'use strict';
 const Service=root.ServiceBalconies||(typeof require==='function'?require('./service-balconies.js'):null);
 const specs={shop:{width:1.75,low:.12,top:2.95,arc:0,base:0},wideShop:{width:2.25,low:.12,top:3.05,arc:0,base:0},arcShop:{width:1.45,low:.12,top:3.15,arc:.5,base:0},entry:{width:1.35,low:0,top:3.3,arc:.55,base:0},rear:{width:.90,low:.80,top:2.40,arc:0,base:0},rearDoor:{width:.95,low:.12,top:2.35,arc:0,base:0},balcony:{width:1.15,low:.06,top:2.61,arc:0,base:4},arch:{width:1.15,low:.85,top:2.76,arc:.36,base:11.3},top:{width:1.05,low:.12,top:2.42,arc:0,base:14.7}};
 const cache=new Map(),clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const typeOf=f=>f.archKey==='pt-pombalino-gaveto'?'gaveto':f.archKey==='pt-pombalino'?'intercalar':null;
 const isReference=f=>!!typeOf(f)&&f.floors===5&&Math.abs(f.Z-18)<.06&&Math.abs(f.W-(typeOf(f)==='gaveto'?12.7:12))<.06&&Math.abs(f.L-(typeOf(f)==='gaveto'?15.6:14))<.06;
 const keyOf=f=>isReference(f)?'reference-pombalino-'+typeOf(f):[...(typeOf(f)?['pombalino-'+typeOf(f)]:[]),...[f.L,f.W,f.Z,f.floors].map(v=>Number(v).toFixed(4))].join('/');
 const bayCount=length=>Math.max(1,Math.round((length-1.30)/2.86));
 const span=ring=>{const a=ring.map(p=>p[0]);return [Math.min(...a),Math.max(...a)];};
 function levelsFor(f){
  const n=f.floors,types=Array.from({length:n},(_,i)=>i===0?'ground':i===n-1?'top':i===n-2&&n>=4?'arch':'balcony');
  const nominal=types.map((t,i)=>t==='ground'?4:t==='top'?3.3:t==='arch'?3.4:i===1?3.7:3.6),factor=f.Z/nominal.reduce((a,b)=>a+b,0),levels=[];let z=0;
  for(let i=0;i<n;i++){const height=nominal[i]*factor;levels.push({type:types[i],z,height,scale:factor,base:z+.02*factor,top:z+height-.06*factor});z+=height;}
  levels.push({base:f.Z+.02*factor,top:null});return levels;
 }
 function templateFor(type,original){
  const openings=original.openings;
  const by=(f,face,width)=>openings.find(w=>w.floor===f&&(face===null||w.face===face)&&Math.abs(span(w.outline)[1]-span(w.outline)[0]-width)<.02);
  return {shop:by(1,0,1.75),wideShop:by(1,1,2.25),arcShop:by(1,1,1.45),balcony:by(2,0,1.15),arch:by(4,0,1.15),top:by(5,0,1.05),dormerBig:by(6,0,2.25),dormerSmall:by(6,1,.85)}[type];
 }
 function layout(form,original,shadows={},referenceParts=[],measured=null){
  const key=keyOf(form);if(cache.has(key))return cache.get(key);
  const {L,W,Z,floors}=form,type=typeOf(form),exact=isReference(form),corner=type!=='intercalar',halfL=L/2,halfW=W/2,levels=levelsFor(form),courtLength=type==='gaveto'?Math.min(L,2.2):L,courtStart=-halfL,courtEnd=courtStart+courtLength,modules=[],openings=[],parts=[],dormers=[],chimneys=[],faces=[{face:0,length:L,rows:[]},...(corner?[{face:1,length:W,rows:[]}]:[]),...(type?[{face:2,length:L,rows:[],rear:true}]:[])];
  const world=(m,[s,d,z])=>m.face===0?[m.center+s*m.sx,-halfW-d*m.sd,m.z+z*m.sz]:m.face===2?[m.center+s*m.sx,halfW+d*m.sd,m.z+z*m.sz]:[halfL+d*m.sd,m.center+s*m.sx,m.z+z*m.sz];
  function part(kind,vertices,faces){const bounds=[0,1,2].map(i=>Math.min(...vertices.map(p=>p[i]))).concat([0,1,2].map(i=>Math.max(...vertices.map(p=>p[i]))));parts.push({id:'m'+parts.length,kind,bounds,vertices,faces});}
  function boxPart(m,s0,s1,d0,d1,z0,z1,kind){part(kind,[[s0,d0,z0],[s1,d0,z0],[s1,d1,z0],[s0,d1,z0],[s0,d0,z1],[s1,d0,z1],[s1,d1,z1],[s0,d1,z1]].map(p=>world(m,p)),[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]);}
  function module(m){modules.push(m);for(const p of shadows[m.type]||[])part(p.kind,p.vertices.map(v=>world(m,v)),p.faces);}
  function rearTemplate(kind){
   const q=specs[kind],rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]],panes=[];
   // Clear panes of the same rectangular timber joinery built in Blender.
   const edges=[[-q.width/2+.105,-.035],[.035,q.width/2-.105]],z=[q.low+.07,q.low+(q.top-q.low)/3,q.low+2*(q.top-q.low)/3,q.top-.07];
   for(const [a,b] of edges)for(let i=0;i<3;i++){const lo=Math.max(z[i]+(i?.018:0),kind==='rearDoor'?q.low+.45:q.low),hi=z[i+1]-(i<2?.018:0);if(hi>lo)panes.push(rect(a,lo,b,hi));}
   const area=p=>(p[1][0]-p[0][0])*(p[2][1]-p[1][1]),clearArea=panes.reduce((sum,p)=>sum+area(p),0),clearCentroid=[0,panes.reduce((sum,p)=>sum+area(p)*(p[0][1]+p[2][1])/2,0)/clearArea];
   return {outline:rect(-q.width/2,q.low,q.width/2,q.top),panes,grossArea:q.width*(q.top-q.low),clearArea,clearCentroid};
  }
  function pane(m,floor,ordinal){const ref=m.type==='dormerHistoric'?measured?.openings.find(w=>w.face===0&&w.floor===6):m.face===2?(measured?.openings.find(w=>w.face===2&&w.floor===1&&Math.abs(span(w.outline)[1]-span(w.outline)[0]-specs[m.type].width)<.01)||rearTemplate(m.type)):templateFor(m.type,original);if(!ref)return;const [lo,hi]=span(ref.outline),center=(lo+hi)/2,offset=m.type.startsWith('dormer')?18:specs[m.type].base;
   const transform=([s,z])=>[m.center+(s-center)*m.sx,m.z+(z-offset)*m.sz],planeDepth=m.type==='dormerBig'?-.77:m.type.startsWith('dormer')?-1.12:-.2;
   const plane=m.face===0?-halfW-planeDepth*m.sd:m.face===2?halfW+planeDepth*m.sd:halfL+planeDepth*m.sd;
   openings.push({id:`${key}|${floor}|${m.face}|${ordinal}`,floor,face:m.face,plane,outline:ref.outline.map(transform),panes:ref.panes.map(r=>r.map(transform)),grossArea:ref.grossArea*m.sx*m.sz,clearArea:ref.clearArea*m.sx*m.sz,clearCentroid:transform(ref.clearCentroid)});
  }
  for(const face of faces){
   const n=face.rear&&type==='gaveto'?1:bayCount(face.length),margin=face.rear?Math.min(.65,face.length*.15):Math.min(1.05,face.length*.20),end=face.rear?margin:Math.min(.25,face.length*.08),pitch=face.rear&&type==='gaveto'?courtLength:(face.length-margin-end)/n;
   face.count=n;face.pitch=pitch;face.centers=face.rear&&type==='gaveto'?[courtStart+courtLength/2]:Array.from({length:n},(_,i)=>{const d=margin+(i+.5)*pitch;return face.face%2===0?halfL-d:-halfW+d;});
   for(let floor=0;floor<floors;floor++){
    const level=levels[floor],row=[];
    for(let i=0;i<n;i++){
     const serviceDoor=face.rear&&floor>0&&Service.doorIndices(n,corner?'gaveto':'intercalar').includes(i);
     const type=face.rear?(serviceDoor||!corner&&floor===0&&i===Math.floor(n/2)?'rearDoor':'rear'):floor===0?(face.face===0&&corner?'shop':i===0?'wideShop':i===n-1?'entry':'arcShop'):level.type;
     const spec=specs[type],sx=Math.min(1,Math.max(.3,(pitch-.22)/(spec.width+.35))),sz=level.scale,center=face.centers[i],m={type,face:face.face,center,z:level.z,sx,sd:1,sz,floor:floor+1};
     module(m);pane(m,floor+1,i);
     row.push({cx:face.face===0?center+halfL:face.face===2?halfL-center:center+halfW,center,width:spec.width*sx,height:(spec.top-spec.low)*sz,arc:spec.arc*sz,bottom:level.z+spec.low*sz,door:type==='entry',serviceDoor,nobre:type==='balcony',arched:spec.arc>0,story:floor,holeBottom:floor===0&&!face.rear||type==='rearDoor'?level.z:level.z+spec.low*sz,holeTop:level.z+spec.top*sz});
    }
    face.rows.push(row);
   }
   if(face.rear){boxPart({face:2,center:0,z:Z,sx:1,sd:1,sz:1},courtStart,courtEnd,-.10,.10,-.18,.04,'beiral / cornija');continue; }
   if(floors>1){const z=levels[floors-1].z,spacing=face.length/n;for(let i=0;i<n;i++)module({type:'railing',face:face.face,center:-face.length/2+(i+.5)*spacing,z,sx:spacing/2.85,sd:1,sz:levels[floors-1].scale});}
   for(const [d,z0,z1] of [[.10,-.28,-.16],[.20,-.16,-.02],[.30,-.02,.10]])boxPart({face:face.face,center:0,z:Z,sx:1,sd:1,sz:1},-face.length/2,face.length/2,-.30,d,z0,z1,'beiral / cornija');
   // One dormer per approximately two bays, leaving the corner hip clear.
   const start=Math.min(face.length*.54,Math.max(2.4,halfW*.65+1.1)),endDorm=Math.max(start,face.length-1.6),usable=endDorm-start;
   const fixed=type==='intercalar'?face.centers.filter((_,i)=>i%2===0).map(c=>halfL-c):exact?(face.face===0?[6.2,10.6]:[6.3]):null,count=fixed?fixed.length:Math.max(1,Math.floor(usable/4.5)+1);
   let last=-Infinity;
   for(let i=0;i<count;i++){
    let distance=fixed?fixed[i]:start+(i+.5)*usable/count;
    const big=type!=='intercalar'&&i%2===0&&face.length>=6,kind=type==='intercalar'?'dormerHistoric':big?'dormerBig':'dormerSmall',s=exact?1:type==='intercalar'?Math.min(1,W/8,face.pitch/2.5):Math.min(1,W/9,Math.max(.55,(face.length-start)/((big?3.84:2.44)*count))),sz=exact?1:clamp(W/12.7,.55,1),recuo=(big?.55:.9)*s;
    // fora da referência, a mansarda tem de caber na água sem cavalgar um rincão; senão sai
    if(!exact&&type==='gaveto'){const clear=(big?6:4.2)*s,max=face.face===1?face.length-clear:face.length-(big?1.9:1.1)*s;distance=Math.min(Math.max(distance,clear),max);if(distance<clear-.01||distance-last<(big?3.8:2.4)*s)continue;last=distance;}
    const center=face.face===0?halfL-distance:-halfW+distance;
    const m={type:kind,face:face.face,center,z:Z,sx:s,sd:s,sz,floor:floors+1};module(m);pane(m,floors+1,i);
    dormers.push({ux:face.face===1,sign:face.face===1?1:-1,u:face.face===0?center:halfL-recuo,v:face.face===0?-halfW+recuo:center,z:Z+(type==='intercalar'?.42:.1)*sz,w:(big?1.5:.8)*s,p:(big?2.8:1.8)*s,ht:(type==='intercalar'?1.55:big?2.35:1.4)*sz,rr:.85*sz,e:(type==='intercalar'?.22:.42)*s,eave:.14*sz,hip:true});
   }
  }
  const base=Z+.09,rise=halfW*Math.tan(Math.PI/6),top=base+rise,k=halfL-halfW,e=.12;
  let roof=[[[halfL+e,-halfW-e,base],[halfL+e,halfW,base],[k,halfW,top],[k,0,top]],[[halfL+e,-halfW-e,base],[k,0,top],[-halfL,0,top],[-halfL,-halfW-e,base]],[[k,0,top],[k,halfW,top],[-halfL,halfW,top],[-halfL,0,top]]];
  let roofWalls=[[[-halfL,-halfW,Z],[-halfL,0,Z],[-halfL,0,top]],[[-halfL,0,Z],[-halfL,halfW,Z],[-halfL,halfW,top],[-halfL,0,top]],[[halfL,halfW,Z],[-halfL,halfW,Z],[-halfL,halfW,top],[k,halfW,top]]];
  if(type){
   const end=corner?halfL+e:halfL,ridge=corner?k:halfL;
   roof=[[[end,-halfW-e,base],[ridge,0,top],[-halfL,0,top],[-halfL,-halfW-e,base]],[[end,halfW+e,base],[-halfL,halfW+e,base],[-halfL,0,top],[ridge,0,top]]];
   if(corner)roof.push([[end,-halfW-e,base],[end,halfW+e,base],[ridge,0,top]]);
   roofWalls=[[[-halfL,-halfW,Z],[-halfL,halfW,Z],[-halfL,0,top]]];
   if(!corner)roofWalls.push([[halfL,-halfW,Z],[halfL,0,top],[halfL,halfW,Z]]);
  }
  // The detailed street-side reference glazing and projecting pieces are the
  // original Blender extraction. Only the new rear modules are substituted.
  if(exact&&corner){
    const rear=openings.filter(o=>o.face===2);openings.splice(0,openings.length,...original.openings,...rear);
    if(referenceParts.length){const rearParts=parts.filter(p=>p.bounds[1]>halfW-.5);parts.splice(0,parts.length,...referenceParts.filter(p=>p.kind!=='água de cobertura'&&!(p.kind==='parede de trapeira / empena'&&Math.max(p.bounds[3]-p.bounds[0],p.bounds[4]-p.bounds[1])>5)),...rearParts);}
  }
  if(exact&&measured){openings.splice(0,openings.length,...measured.openings);levels.forEach((level,i)=>Object.assign(level,measured.levels[i]));}
  if(type){
   const n=Math.max(1,Math.ceil(faces[0].count/3)),v=W*.18,tangent=Math.tan(Math.PI/6);
   for(let i=0;i<n;i++){
    const u=corner?-halfL+L*(.22+.33*i/Math.max(1,n-1)):-halfL+L*(i+.5)/n;
    const z0=base+tangent*Math.max(0,Math.min(halfW-v-.31,corner?halfL-u-.35:halfW))-.12,z1=top+.40;
    chimneys.push({u,v,z0,z1});
    const m={face:2,center:u,z:0,sx:1,sd:1,sz:1},d=v-halfW;
    boxPart(m,-.325,.325,d-.275,d+.275,z0,z1,'chaminé');
    boxPart(m,-.39,.39,d-.34,d+.34,z1,z1+.10,'chaminé');
   }
  }
  const rear=faces.find(f=>f.rear),service=rear?Service.build({family:'pombalino',type,L,W,Z,rows:rear.rows,start:courtStart,end:courtEnd,levels:levels.map(l=>l.z??Z)}):{balconies:[],parts:[]};
  parts.push(...service.parts.filter(p=>p.shade));
  for(const points of roof)part('água de cobertura',points,[points.map((_,i)=>i)]);
  for(const points of roofWalls)part('empena',points,[points.map((_,i)=>i)]);
  const result={key,L,W,Z,floors,levels,faces,modules,dormers,chimneys,roof,roofWalls,openings,parts,serviceBalconies:service.balconies,serviceParts:service.parts,pombalino:type,reference:exact,court:type?{width:3.0,length:courtLength,side:2,start:courtStart,end:courtEnd}:null,sourceSha256:'modular-'+key,floorBounds:exact&&measured?measured.floorBounds:[-halfL+.3,-halfW+.5,halfL-(corner?.5:.3),halfW-.3]};
  if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
 }
 const api={layout,keyOf,bayCount,get:key=>cache.get(key)};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GavetoParametric=api;
})(typeof window==='undefined'?globalThis:window);
