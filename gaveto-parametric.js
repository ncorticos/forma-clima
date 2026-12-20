/* Modular Pombalino geometry, in local metres (u,v,z). The façade ornaments,
 * glazing and dormers are repeated from the original Blender components. */
(function(root){
 'use strict';
 const specs={shop:{width:1.75,low:.12,top:2.95,arc:0,base:0},wideShop:{width:2.25,low:.12,top:3.05,arc:0,base:0},arcShop:{width:1.45,low:.12,top:3.15,arc:.5,base:0},entry:{width:1.35,low:0,top:3.3,arc:.55,base:0},balcony:{width:1.15,low:.06,top:2.61,arc:0,base:4},arch:{width:1.15,low:.85,top:2.76,arc:.36,base:11.3},top:{width:1.05,low:.12,top:2.42,arc:0,base:14.7}};
 const cache=new Map(),clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const keyOf=f=>[f.L,f.W,f.Z,f.floors].map(v=>Number(v).toFixed(4)).join('/');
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
 function layout(form,original,shadows={}){
  const key=keyOf(form);if(cache.has(key))return cache.get(key);
  const {L,W,Z,floors}=form,halfL=L/2,halfW=W/2,levels=levelsFor(form),modules=[],openings=[],parts=[],dormers=[],faces=[{face:0,length:L,rows:[]},{face:1,length:W,rows:[]}];
  const world=(m,[s,d,z])=>m.face===0?[m.center+s*m.sx,-halfW-d*m.sd,m.z+z*m.sz]:[halfL+d*m.sd,m.center+s*m.sx,m.z+z*m.sz];
  function part(kind,vertices,faces){const bounds=[0,1,2].map(i=>Math.min(...vertices.map(p=>p[i]))).concat([0,1,2].map(i=>Math.max(...vertices.map(p=>p[i]))));parts.push({id:'m'+parts.length,kind,bounds,vertices,faces});}
  function boxPart(m,s0,s1,d0,d1,z0,z1,kind){part(kind,[[s0,d0,z0],[s1,d0,z0],[s1,d1,z0],[s0,d1,z0],[s0,d0,z1],[s1,d0,z1],[s1,d1,z1],[s0,d1,z1]].map(p=>world(m,p)),[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]);}
  function module(m){modules.push(m);for(const p of shadows[m.type]||[])part(p.kind,p.vertices.map(v=>world(m,v)),p.faces);}
  function pane(m,floor,ordinal){const ref=templateFor(m.type,original);if(!ref)return;const [lo,hi]=span(ref.outline),center=(lo+hi)/2,offset=m.type.startsWith('dormer')?18:specs[m.type].base;
   const transform=([s,z])=>[m.center+(s-center)*m.sx,m.z+(z-offset)*m.sz],planeDepth=m.type==='dormerBig'?-.77:m.type==='dormerSmall'?-1.12:-.2;
   const plane=m.face===0?-halfW-planeDepth*m.sd:halfL+planeDepth*m.sd;
   openings.push({id:`${key}|${floor}|${m.face}|${ordinal}`,floor,face:m.face,plane,outline:ref.outline.map(transform),panes:ref.panes.map(r=>r.map(transform)),grossArea:ref.grossArea*m.sx*m.sz,clearArea:ref.clearArea*m.sx*m.sz,clearCentroid:transform(ref.clearCentroid)});
  }
  for(const face of faces){
   const n=bayCount(face.length),margin=Math.min(1.05,face.length*.20),end=Math.min(.25,face.length*.08),pitch=(face.length-margin-end)/n;
   face.count=n;face.pitch=pitch;face.centers=Array.from({length:n},(_,i)=>{const d=margin+(i+.5)*pitch;return face.face===0?halfL-d:-halfW+d;});
   for(let floor=0;floor<floors;floor++){
    const level=levels[floor],row=[];
    for(let i=0;i<n;i++){
     const type=floor===0?(face.face===0?'shop':i===0?'wideShop':i===n-1?'entry':'arcShop'):level.type;
     const spec=specs[type],sx=Math.min(1,Math.max(.3,(pitch-.22)/(spec.width+.35))),sz=level.scale,center=face.centers[i],m={type,face:face.face,center,z:level.z,sx,sd:1,sz,floor:floor+1};
     module(m);pane(m,floor+1,i);
     row.push({cx:face.face===0?center+halfL:center+halfW,center,width:spec.width*sx,height:(spec.top-spec.low)*sz,arc:spec.arc*sz,bottom:level.z+spec.low*sz,door:type==='entry',nobre:type==='balcony',arched:spec.arc>0,story:floor,holeBottom:floor===0?0:level.z+spec.low*sz,holeTop:level.z+spec.top*sz});
    }
    face.rows.push(row);
   }
   if(floors>1){const z=levels[floors-1].z,spacing=face.length/n;for(let i=0;i<n;i++)module({type:'railing',face:face.face,center:-face.length/2+(i+.5)*spacing,z,sx:spacing/2.85,sd:1,sz:levels[floors-1].scale});}
   for(const [d,z0,z1] of [[.10,-.28,-.16],[.20,-.16,-.02],[.30,-.02,.10]])boxPart({face:face.face,center:0,z:Z,sx:1,sd:1,sz:1},-face.length/2,face.length/2,-.30,d,z0,z1,'beiral / cornija');
   // One dormer per approximately two bays, leaving the corner hip clear.
   const start=Math.min(face.length*.54,Math.max(2.4,halfW*.65+1.1)),endDorm=Math.max(start,face.length-1.6),usable=endDorm-start,count=Math.max(1,Math.floor(usable/4.5)+1);
   for(let i=0;i<count;i++){
    const distance=start+(i+.5)*usable/count,center=face.face===0?halfL-distance:-halfW+distance,big=i%2===0&&face.length>=6,kind=big?'dormerBig':'dormerSmall',s=Math.min(1,W/9,Math.max(.55,(face.length-start)/((big?3.84:2.44)*count))),sz=clamp(W/12.7,.55,1),recuo=(big?.55:.9)*s;
    const m={type:kind,face:face.face,center,z:Z,sx:s,sd:s,sz,floor:floors+1};module(m);pane(m,floors+1,i);
    dormers.push({ux:face.face===1,sign:face.face===1?1:-1,u:face.face===0?center:halfL-recuo,v:face.face===0?-halfW+recuo:center,z:Z+.1*sz,w:(big?1.5:.8)*s,p:(big?2.8:1.8)*s,ht:(big?2.35:1.4)*sz,rr:.85*sz,e:.42*s,eave:.14*sz,hip:true});
   }
  }
  const base=Z+.09,rise=halfW*Math.tan(Math.PI/6),top=base+rise,k=halfL-halfW,e=.12;
  const roof=[[[halfL+e,-halfW-e,base],[halfL+e,halfW,base],[k,halfW,top],[k,0,top]],[[halfL+e,-halfW-e,base],[k,0,top],[-halfL,0,top],[-halfL,-halfW-e,base]],[[k,0,top],[k,halfW,top],[-halfL,halfW,top],[-halfL,0,top]]];
  for(const points of roof)part('água de cobertura',points,[[0,1,2,3]]);
  const roofWalls=[[[-halfL,-halfW,Z],[-halfL,0,Z],[-halfL,0,top]],[[-halfL,0,Z],[-halfL,halfW,Z],[-halfL,halfW,top],[-halfL,0,top]],[[halfL,halfW,Z],[-halfL,halfW,Z],[-halfL,halfW,top],[k,halfW,top]]];
  for(const points of roofWalls)part('empena',points,[points.map((_,i)=>i)]);
  const result={key,L,W,Z,floors,levels,faces,modules,dormers,roof,roofWalls,openings,parts,sourceSha256:'modular-'+key,floorBounds:[-halfL+.3,-halfW+.5,halfL-.5,halfW-.3]};
  if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
 }
 const api={layout,keyOf,bayCount,get:key=>cache.get(key)};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GavetoParametric=api;
})(typeof window==='undefined'?globalThis:window);
