// node exportar_tipos.mjs pasta-layouts pasta-geometria (correr numa cópia com {"type":"module"} no package.json)
import fs from 'node:fs';
import * as THREE from './vendor/three/three.module.min.js';
import {typologyModel} from './typology-renderer.js';
await import('./typology-modules.js');await import('./typology-features.js');
const [dir,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});const bad=[];
if(typeof globalThis.TypologyFeatures?.features!=='function')throw Error('sem TypologyFeatures');
for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.json'))){try{
 const layout=JSON.parse(fs.readFileSync(dir+'/'+file,'utf8')),model=typologyModel({...layout,edges:layout.edges.map(e=>{if(!(e.k%2))return e;const f=v=>[v[0]*(1-.008/layout.L),v[1]*(1-.008/layout.W)],A=f(e.A),B=f(e.B);return {...e,A,B,du:B[0]-A[0],dv:B[1]-A[1]};})});model.updateMatrixWorld(true);
 const meshes=[],p=new THREE.Vector3();
 model.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,a=g.getAttribute('position'),vertices=[];
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);vertices.push([p.z,p.x,p.y]);}
  const ids=g.index.array,faces=[];for(let i=0;i<ids.length;i+=3)faces.push([ids[i],ids[i+1],ids[i+2]]);
  meshes.push({v:vertices,f:faces,c:o.material.color.toArray(),m:o.material.metalness,r:o.material.roughness});});
 fs.writeFileSync(out+'/'+file,JSON.stringify(meshes));}catch(e){bad.push(file+': '+e.message)}}
console.log('falhas',bad.length,bad.slice(0,8));
