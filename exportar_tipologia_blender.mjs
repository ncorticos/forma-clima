// Export the same parametric geometry used by the browser for local Blender rendering.
// node exportar_tipologia_blender.mjs layout.json geometry.json
import fs from 'node:fs';
import {typologyModel} from './typology-renderer.js';
import {pombalinoPaving} from './pombalino-paving.js';
import * as THREE from './vendor/three/three.module.min.js';
const [source,output]=process.argv.slice(2);
const layout=JSON.parse(fs.readFileSync(source,'utf8'));
layout.espelho=true; // (u,v,z) no Blender é o espelho da vista do browser: a palavra vai invertida aqui para se ler lá
const model=typologyModel(layout);model.add(pombalinoPaving(layout));model.updateMatrixWorld(true);
const meshes=[];
model.traverse(object=>{
 if(!object.isMesh)return;
 const geometry=object.geometry,position=geometry.getAttribute('position'),color=geometry.getAttribute('color'),p=new THREE.Vector3(),vertices=[];
 for(let i=0;i<position.count;i++){p.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld);vertices.push([p.z,-p.x,p.y]);}
 const ids=geometry.index?.array||Array.from({length:position.count},(_,i)=>i),faces=[];
 for(let i=0;i<ids.length;i+=3)faces.push([ids[i],ids[i+1],ids[i+2]]);
 const material=object.material;
 meshes.push({name:object.name,vertices,faces,colors:color?Array.from(color.array):null,material:{name:material.name,color:material.color.toArray(),metal:material.metalness,rough:material.roughness,role:material.userData.surfaceRole||''}});
});
fs.writeFileSync(output,JSON.stringify({L:layout.L,W:layout.W,Z:layout.Z,meshes}));
