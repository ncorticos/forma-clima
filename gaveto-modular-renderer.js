import * as THREE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { mergeGeometries } from './vendor/three/BufferGeometryUtils.js';
import './encosto-letras.js?v=2.64.0';

let kitPromise;
const variants = new Map();
const asset = new URL('./modelos/gaveto-modulos.glb', import.meta.url);
async function loadKit() {
 if (!kitPromise) kitPromise=(async()=>{
  let bytes;
  if(typeof DecompressionStream!=='undefined')try{const response=await fetch(asset.href+'.gz?v=2.64.0');if(!response.ok)throw Error('compressed kit');bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}catch{}
  if(!bytes){const response=await fetch(asset.href+'?v=2.29.0');if(!response.ok)throw Error('module kit unavailable');bytes=await response.arrayBuffer();}
  const {scene}=await new GLTFLoader().parseAsync(bytes,new URL('.',asset).href);
  scene.updateMatrixWorld(true);
  const modules=new Map(),materials=new Map();
  for(const node of scene.children){
   if(!node.name.startsWith('module_'))continue;
   const type=node.name.slice(7),meshes=[];
   node.traverse(o=>{if(o.isMesh){o.material.side=THREE.DoubleSide;materials.set(o.material.name,o.material);meshes.push(o);}});
   modules.set(type,meshes);
  }
  return {modules,materials};
 })();
 return kitPromise;
}
const world=([u,v,z])=>new THREE.Vector3(-v,z,u);
function geometryFor(layout,kit){
 const {L,W,Z,levels,faces}=layout,hu=L/2,hv=W/2,groups=new Map();
 for(const [name,color] of [['empena meeira','#e9d9ad'],['chaminé rebocada','#d8c6a2'],['interior da chaminé','#36332d'],['service-stone','#d9c9a5'],['service-tile','#a98c69'],['service-iron','#343b3c'],['encosto','#4a4236']])if(!kit.materials.has(name))kit.materials.set(name,new THREE.MeshStandardMaterial({name,color,roughness:.9,side:THREE.DoubleSide}));
 function add(geometry,material,matrix=null){
  if(matrix)geometry.applyMatrix4(matrix);
  for(const name of Object.keys(geometry.attributes))if(name!=='position'&&name!=='normal')geometry.deleteAttribute(name);
  if(!geometry.index)geometry.setIndex(Array.from({length:geometry.getAttribute('position').count},(_,i)=>i));
  if(!groups.has(material))groups.set(material,[]);groups.get(material).push(geometry);
 }
 function material(name){const value=kit.materials.get(name);if(!value)throw Error('Missing material '+name);return value;}
 function box(u0,u1,v0,v1,z0,z1,name){
  if(Math.min(u1-u0,v1-v0,z1-z0)<=.0005)return;
  const g=new THREE.BoxGeometry(v1-v0,z1-z0,u1-u0);g.translate(-(v0+v1)/2,(z0+z1)/2,(u0+u1)/2);add(g,material(name));
 }
 function facade(face,a,b,d0,d1,z0,z1,name){if(face===0)box(a,b,-hv-d1,-hv-d0,z0,z1,name);else if(face===2)box(a,b,hv+d0,hv+d1,z0,z1,name);else box(hu+d0,hu+d1,a,b,z0,z1,name);}
 function polygon(points,name){
  const vertices=[];for(let i=1;i<points.length-1;i++)vertices.push(...world(points[0]).toArray(),...world(points[i]).toArray(),...world(points[i+1]).toArray());
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,material(name));
 }
 function cylinder(a,b,r,name){
  const p=world(a),q=world(b),d=q.clone().sub(p);if(d.length()<.02)return;
  const g=new THREE.CylinderGeometry(r,r,d.length(),7,1),matrix=new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1));add(g,material(name),matrix);
 }
 for(const mod of layout.modules){
  const position=mod.face===0?new THREE.Vector3(hv,mod.z,mod.center):new THREE.Vector3(-mod.center,mod.z,hu);
  const rotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),mod.face===0?0:-Math.PI/2);
  const matrix=mod.face===2?new THREE.Matrix4().set(-mod.sd,0,0,-hv,0,mod.sz,0,mod.z,0,0,mod.sx,mod.center,0,0,0,1):new THREE.Matrix4().compose(position,rotation,new THREE.Vector3(mod.sd,mod.sz,mod.sx));
  for(const mesh of kit.modules.get(mod.type)||[])add(mesh.geometry.clone(),mesh.material,matrix.clone().multiply(mesh.matrixWorld));
 }
 for(const f of faces){
  const length=f.length;
  for(let i=0;i<layout.floors;i++){
   const level=levels[i],bottom=level.z,top=bottom+level.height,row=f.rows[i],end=f.rear&&layout.pombalino==='gaveto'?length/2-.4501:length/2,partyEnd=f.rear&&layout.pombalino==='gaveto'?layout.court.end:null,xs=[-length/2,end,...(partyEnd===null?[]:[partyEnd]),...row.flatMap(w=>[w.center-w.width/2,w.center+w.width/2])].sort((a,b)=>a-b);
   for(let j=0;j<xs.length-1;j++){
    const a=xs[j],b=xs[j+1],mid=(a+b)/2,hole=row.find(w=>Math.abs(mid-w.center)<w.width/2-1e-6);
    if(i===0&&!f.rear){
     for(let z=bottom;z<top-.18;z+=.52*level.scale){const z1=Math.min(top-.18,z+.52*level.scale),lo=hole?Math.max(z,hole.holeTop):z;
      if(z1-lo<.02)continue;for(let s=a;s<b-.015;s+=1.15)facade(f.face,s+.006,Math.min(b,s+1.15)-.006,-.45,.035,lo+.006,z1-.006,'lioz');}
    }else if(hole){facade(f.face,a,b,-.45,0,bottom,hole.holeBottom,'reboco');facade(f.face,a,b,-.45,0,hole.holeTop,top,'reboco');}
    else facade(f.face,a,b,-.45,0,bottom,top,partyEnd!==null&&mid>partyEnd?'empena meeira':'reboco');
   }
   if(i===0&&!f.rear){facade(f.face,-length/2,length/2,-.20,.16,top-.22,top-.02,'lioz claro');facade(f.face,-length/2,length/2,-.05,.07,0,.14,'lioz');}
  }
  if(f.rear){facade(f.face,layout.court.start,layout.court.end,-.10,.10,Z-.18,Z+.04,'lioz claro');facade(f.face,layout.court.start,layout.court.end,-.04,.04,0,.25,'lioz');}
  else for(const [d,z0,z1,name] of [[.10,Z-.28,Z-.16,'lioz claro'],[.20,Z-.16,Z-.02,'lioz claro'],[.30,Z-.02,Z+.10,'caixilho branco']])facade(f.face,-length/2,length/2,-.3,d,z0,z1,name);
 }
 // Alternating dressed-stone corner, solid party walls and slab edges.
 if(layout.pombalino!=='intercalar')for(let z=0,i=0;z<Z-.30;z+=.56,i++){
  const a=i%2?1:.82,b=i%2?.82:1;box(hu-a,hu+.07,-hv-.07,-hv+b,z+.007,Math.min(z+.553,Z-.28),'lioz');
 }
 if(layout.pombalino){
  box(-hu,-hu+.30,-hv+.4501,hv-.4501,0,Z,'empena meeira');
  // nomenclatura de encosto: trama a 45° e contorno nas paredes encostadas ao edifício do lado
  const trama=(comp,P)=>{for(let c=1-Z;c<comp;c++){const a=Math.max(0,-c),b=Math.min(Z,comp-c);if(b-a>.1)cylinder(P(c+a,a),P(c+b,b),.025,'encosto');}
   for(const [p,q] of [[[0,0],[comp,0]],[[comp,0],[comp,Z]],[[comp,Z],[0,Z]],[[0,Z],[0,0]]])cylinder(P(...p),P(...q),.04,'encosto');};
  trama(W,(s,z)=>[-hu-.02,s-hv,z]);
  // a palavra por cima da trama; direcao: +1 se o s cresce para a direita de quem olha
  const palavra=(comp,P,direcao)=>{const w=globalThis.Encosto27(comp,Z);if(!w)return;const [cx,cy]=w.cartela,pt=([x,y])=>P(comp/2+direcao*x,Z*.55+y);
   polygon([[-cx,-cy],[cx,-cy],[cx,cy],[-cx,cy]].map(pt),'reboco');for(const [a,b] of w.tracos)cylinder(pt(a),pt(b),w.esp,'encosto');};
  palavra(W,(s,z)=>[-hu-.07,s-hv,z],1);
  if(layout.pombalino==='intercalar')palavra(W,(s,z)=>[hu+.07,s-hv,z],-1);
  else palavra(hu-layout.court.end,(s,z)=>[layout.court.end+s,hv+.07,z],1);
  if(layout.pombalino==='intercalar')trama(W,(s,z)=>[hu+.02,s-hv,z]);
  else trama(hu-layout.court.end,(s,z)=>[layout.court.end+s,hv+.02,z]);
  if(layout.pombalino==='intercalar')box(hu-.30,hu,-hv+.4501,hv-.4501,0,Z,'empena meeira');
  for(const level of levels){const z=level.z??Z;box(-hu+.30,hu-.50,-hv+.50,hv-.30,Math.max(0,z-.06),z+.02,'aro escuro');}
  box(-hu+1.20,hu-1.20,-hv+1.30,hv-1.0,0,Z,'aro escuro');

 }else{
  box(-hu,-hu+.30,-hv+.45,hv,0,Z,'reboco');box(-hu+.30,hu-.45,hv-.30,hv,0,Z,'reboco');
  for(const level of levels){const z=level.z??Z;box(-hu+.30,hu-.50,-hv+.50,hv-.30,Math.max(0,z-.06),z+.02,'aro escuro');}
  box(-hu+.30,hu-1.30,-hv+1.30,hv-.30,0,Z,'aro escuro');
 }
 for(const part of layout.serviceParts||[])for(const face of part.faces)polygon(face.map(i=>part.vertices[i]),part.material);
 for(const p of layout.roof)polygon(p,'telha');for(const p of layout.roofWalls)polygon(p,layout.pombalino?'empena meeira':'reboco');
 for(const p of layout.pombalino?layout.roofWalls:[]){
  // encosto no desvão da cobertura
  const lado=p.every(q=>Math.abs(q[0]+hu)<.4)?0:layout.pombalino==='intercalar'?(p.every(q=>Math.abs(q[0]-hu)<.4)?1:null):(p.every(q=>Math.abs(q[1]-hv)<.4)?2:null);
  if(lado===null)continue;
  const P=(s,z)=>lado===2?[s,hv+.02,z]:[lado?hu+.02:-hu-.02,s-hv,z],poly=p.map(q=>[lado===2?q[0]:q[1]+hv,q[2]]),sides=poly.map((q,i)=>[q,poly[(i+1)%poly.length]]);
  const ss=poly.map(q=>q[0]),zs=poly.map(q=>q[1]);
  for(let c=1-Z+Math.floor(Math.min(...ss)-Math.max(...zs)+Z-1);c<Math.max(...ss);c++){const x=[];for(const [[a0,z0],[a1,z1]] of sides){const f=a0-z0-c,g=a1-z1-c;if(f>0!==g>0){const t=f/(f-g);x.push([a0+(a1-a0)*t,z0+(z1-z0)*t]);}}
   x.sort((q,r)=>q[0]-r[0]);for(let i=0;i+1<x.length;i+=2)if(x[i+1][0]-x[i][0]>.07)cylinder(P(...x[i]),P(...x[i+1]),.025,'encosto');}
  for(const [q,r] of sides)if(Math.hypot(r[0]-q[0],r[1]-q[1])>.02)cylinder(P(...q),P(...r),.04,'encosto');
 }
 for(const c of layout.chimneys||[]){
  const {u,v,z0,z1}=c;box(u-.325,u+.325,v-.275,v+.275,z0,z1,'chaminé rebocada');
  box(u-.39,u+.39,v-.34,v+.34,z1,z1+.10,'telha');
  box(u-.25,u+.25,v-.20,v+.20,z1+.10,z1+.115,'interior da chaminé');
 }
 const base=Z+.12,rise=hv*Math.tan(Math.PI/6);
 for(let u=-hu+.25;u<hu;u+=.27){const d=layout.pombalino==='intercalar'?hv:Math.min(hu-u,hv);cylinder([u,-hv-.12,base],[u,-hv+d,base+rise*d/hv],.04,'telha');if(layout.pombalino)cylinder([u,hv+.12,base],[u,hv-d,base+rise*d/hv],.04,'telha');}
 if(layout.pombalino!=='intercalar')for(let v=-hv+.25;v<hv;v+=.27){const d=layout.pombalino?Math.min(v+hv,hv-v,hv):Math.min(v+hv,hv);cylinder([hu+.12,v,base],[hu-d,v,base+rise*d/hv],.04,'telha');}
 const group=new THREE.Group();group.name='Gaveto modular '+layout.key;
 for(const [mat,items] of groups){const merged=mergeGeometries(items,false);for(const g of items)g.dispose();if(!merged)throw Error('Could not merge '+mat.name);const mesh=new THREE.Mesh(merged,mat);mesh.name=mat.name;group.add(mesh);}
 return group;
}
export async function modularModel(layout){
 if(!variants.has(layout.key)){
  const kit=await loadKit();if(!variants.has(layout.key))variants.set(layout.key,geometryFor(layout,kit));
  if(variants.size>5){const [key,model]=variants.entries().next().value;if(key!==layout.key){variants.delete(key);model.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}}
 }
 return variants.get(layout.key).clone(true);
}
