// Exporta a maqueta web do pátio de Lisboa (configuração de referência) para
// exportar_tipologia_blender.py. Uso: node exportar_patio.mjs saida.json
// Correr a partir de uma cópia com {"type":"module"} no package.json.
import fs from 'node:fs';
import * as THREE from './vendor/three/three.module.min.js';
import { typologyModel } from './typology-renderer.js';
import { pombalinoPaving } from './pombalino-paving.js';
await import('./typology-modules.js');await import('./urban-block-data.js');
const M=globalThis.TypologyModules,Blocks=globalThis.UrbanBlocks;
const d=Blocks.definition('pt-lisboa-patio',['Pátio',24,6,2,2.8]),block=Blocks.layout(d,Blocks.initial(d));
// Mesma fachada do arquétipo na aplicação: três vãos por piso para o pátio.
function house(b){
 const {L,W,Z}=b,h=Z/2,style={...M.style('urb','pt-lisboa-patio'),wall:'#f6f6f3',side:'#e1e6e6',trim:'#fbfbf8',base:'#b9c1c2',roof:'#c68f72',glass:'#90aabb',detail:'plain',texture:'tile',balcony:false,chimney:'rectangular'};
 const rects=[{u0:-L/2,v0:-W/2,u1:L/2,v1:W/2}],roof=M.wingPlanes({nx:1,ny:1,cells:[{i:0,j:0}]},L,W,Z,2,22);
 const windows=[];
 for(const floor of [1,2])for(const [t,r] of [[.076,.258],[.4,.6],[.742,.924]]){
  const door=floor===1&&t===.4;windows.push({t,r,floor,door,balcony:false,arc:0,bottom:door?0:(floor-1)*h+.84,top:door?2.352:(floor-1)*h+2.38});
 }
 const C=[[-L/2,-W/2],[L/2,-W/2],[L/2,W/2],[-L/2,W/2]],N=[[0,-1],[1,0],[0,1],[-1,0]];
 const edges=C.map((P,k)=>{let A=P,B=C[(k+1)%4];
  // empenas 4 mm recolhidas: faces coincidentes nos cantos ficam pretas no Cycles
  if(k%2){A=[A[0]*(1-.008/L),A[1]*(1-.008/W)];B=[B[0]*(1-.008/L),B[1]*(1-.008/W)];}
  const du=B[0]-A[0],dv=B[1]-A[1];return {A,du,dv,length:Math.hypot(du,dv),normal:N[k],k,windows:k===0?windows:[],party:k!==0,street:k===0,shadeDepth:0,
  profile:Array.from({length:17},(_,i)=>[i/16,M.roofHeight(roof,A[0]+du*i/16,A[1]+dv*i/16,Z)])};});
 const planes=roof.map(p=>({...p,main:true,normal:[0,0,1]}));
 return {key:'patio:'+[L,W,Z],L,W,Z,floors:2,style,rects,edges,roof:planes,dormers:[],lightwell:null,roofType:2,chimneys:M.chimneyLayout(style,rects,L,W,Z,roof)};
}
const palette=['#f4f0e4','#e6c47e','#f4f0e4','#dfa892','#eadfc4','#b9ccd2'],base=new THREE.Color('#f6f6f3');
const root=new THREE.Group();
block.buildings.forEach((b,i)=>{
 const model=typologyModel(house(b));
 model.traverse(o=>{if(o.isMesh&&['wall','party'].includes(o.material.userData.surfaceRole)&&o.material.color.equals(base)){o.material=o.material.clone();o.material.color.set(palette[i%palette.length]);}});
 model.position.set(-b.v,0,b.u);model.rotation.y=b.rotation;model.scale.z=.998;root.add(model);
});
const materials=new Map();
const material=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({name:'pátio '+c,color:c,roughness:.88}));return materials.get(c);};
function box(u0,v0,u1,v1,z0,z1,c){const m=new THREE.Mesh(new THREE.BoxGeometry(v1-v0,z1-z0,u1-u0),material(c));m.position.set(-(v0+v1)/2,(z0+z1)/2,(u0+u1)/2);root.add(m);}
const {L,W,yards,details}=block;
box(-L/2,-W/2,L/2,W/2,-.26,-.04,'#b4b1a2');
for(const [u0,v0,u1,v1] of yards){
 box(u0,v0,u1,v1,-.04,0,'#d8d1c0');
 for(let u=u0+.5;u<u1;u+=.5)box(u-.009,v0,u+.009,v1,.001,.006,'#b9b1a2');
 for(let v=v0+.5;v<v1;v+=.5)box(u0,v-.009,u1,v+.009,.001,.006,'#b9b1a2');
}
for(const b of details.boxes)box(...b);
for(const [u,v,z,r,c] of details.balls){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),material(c));m.position.set(-v,z,u);root.add(m);}
root.add(pombalinoPaving({L,W,streetSides:block.streetSides,pavement:'portuguese'}));
root.updateMatrixWorld(true);
const meshes=[],v=new THREE.Vector3();
root.traverse(o=>{
 if(!o.isMesh)return;const g=o.geometry,p=g.getAttribute('position'),colors=g.getAttribute('color'),vertices=[];
 // three (x, y para cima, z) -> Blender (u, -v, z)
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);vertices.push([v.z,v.x,v.y]);}
 const index=g.index?Array.from(g.index.array):Array.from({length:p.count},(_,i)=>i),faces=[];
 for(let i=0;i<index.length;i+=3)faces.push(index.slice(i,i+3));
 const m=o.material;
 meshes.push({name:o.name||'peça',vertices,faces,colors:colors?Array.from(colors.array):null,material:{name:(m.name||m.uuid)+" "+m.color.getHexString(),color:m.color.toArray(),metal:m.metalness,rough:m.roughness}});
});
fs.writeFileSync(process.argv[2],JSON.stringify({L,W,Z:block.buildings[0].Z,meshes}));
const seen=new Set();root.traverse(o=>{if(o.isMesh&&o.material.userData?.surfaceRole)seen.add(o.material.userData.surfaceRole+' '+o.material.color.getHexString());});console.log([...seen].join(' | '));
