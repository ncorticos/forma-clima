import * as THREE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { modularModel } from './gaveto-modular-renderer.js?v=2.64.0';
import { typologyModel } from './typology-renderer.js?v=2.68.12';
import { pombalinoPaving } from './pombalino-paving.js?v=2.68.12';

const states=window.urbanBlockUI||(window.urbanBlockUI=new Map());
const modelCache=new Map();let exactPromise,renderer,frame=0,request=0;
function state(key){
 const d=window.urbanBlockDefinition27(key);
 if(!states.has(d.id))states.set(d.id,{d,values:UrbanBlocks.initial(d),open:false,yaw:35,pitch:57,zoom:1});
 return states.get(d.id);
}
function reference(d,values){const initial=UrbanBlocks.initial(d);return Object.keys(initial).every(key=>Math.abs(initial[key]-values[key])<.00001);}
async function blenderBlock(){
 if(!exactPromise)exactPromise=(async()=>{
  const asset=new URL('./modelos/pombalino-quarteirao.glb',import.meta.url);let bytes;
  if(typeof DecompressionStream!=='undefined')try{const r=await fetch(asset.href+'.gz?v=2.64.0');if(!r.ok)throw Error('compressed model');bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}catch{}
  if(!bytes){const r=await fetch(asset.href+'?v=2.29.0');if(!r.ok)throw Error('modelo Blender indisponível');bytes=await r.arrayBuffer();}
  const {scene}=await new GLTFLoader().parseAsync(bytes,new URL('.',asset).href);
  return scene;
 })().catch(error=>{exactPromise=null;throw error;});
 return (await exactPromise).clone(true);
}
function groundGeometry(layout){
 const group=new THREE.Group(),materials=new Map(),{L,W,ground,yards}=layout;
 function box(name,u0,v0,u1,v1,z0,z1,color){
  if(u1-u0<.001||v1-v0<.001)return;
  if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));
  const g=new THREE.BoxGeometry(v1-v0,z1-z0,u1-u0),m=new THREE.Mesh(g,materials.get(color));m.userData.blockOwned=true;
  m.name=name;m.position.set(-(v0+v1)/2,(z0+z1)/2,(u0+u1)/2);group.add(m);
 }
 box('Base do quarteirão',-L/2,-W/2,L/2,W/2,-.26,-.04,'#b4b1a2');
 const groundColor=ground==='paved'?'#d8d1c0':'#8e9b71';
 for(const [u0,v0,u1,v1] of yards){
  box(ground==='paved'?'Saguão ou passagem':'Logradouros interiores',u0,v0,u1,v1,-.04,.0,groundColor);
  if(ground==='paved'){
   const pitch=.5;for(let u=u0+pitch;u<u1;u+=pitch)box('Junta de pavimento',u-.009,v0,u+.009,v1,.001,.006,'#b9b1a2');
   for(let v=v0+pitch;v<v1;v+=pitch)box('Junta de pavimento',u0,v-.009,u1,v+.009,.001,.006,'#b9b1a2');
  }else if(ground==='gardens'){
   const middle=(v0+v1)/2;
   box('Limite dos logradouros',u0,middle-.05,u1,middle+.05,.0,.95,'#b8b2a1');
   const fronts=layout.buildings.filter(b=>b.variant==='mid'&&Math.abs(b.rotation)<.01).map(b=>b.u+b.L/2).filter(u=>u>u0+.2&&u<u1-.2);
   for(const u of fronts)box('Muro entre logradouros',u-.05,v0,u+.05,v1,.0,.8,'#b8b2a1');
  }else if(ground==='garden-suburban'){
   if(v1-v0>3){const middle=(v0+v1)/2;box('Sebe entre quintais',u0,middle-.11,u1,middle+.11,.0,.55,'#637449');
    for(const b of layout.buildings){if(b.v<0){const u=b.u+b.L/2;if(u<u1-.15)box('Sebe de parcela',u-.08,v0,u+.08,middle,.0,.48,'#637449');}else{const u=b.u+b.L/2;if(u<u1-.15)box('Sebe de parcela',u-.08,middle,u+.08,v1,.0,.48,'#637449');}}
   }else for(const b of layout.buildings){if((v0+v1)*b.v>0)box('Acesso ao jardim frontal',b.u-.45,v0,b.u+.45,v1,.001,.02,'#c6c1ae');}
  }else if(ground==='garden'){
   const middle=(v0+v1)/2;box('Percurso interior',u0,middle-.5,u1,middle+.5,.001,.02,'#c7c1af');
  }
 }
 for(const [u0,v0,u1,v1,z0,z1,color] of layout.details?.boxes||[])box('Pátio',u0,v0,u1,v1,z0,z1,color);
 for(const [u,v,z,radius,color] of layout.details?.balls||[]){
  if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));
  const m=new THREE.Mesh(new THREE.IcosahedronGeometry(radius,1),materials.get(color));m.userData.blockOwned=true;m.name='Vegetação do pátio';m.position.set(-v,z,u);group.add(m);
 }
 // Streets are the presentation base only; no buildings overlap their extent.
 group.add(pombalinoPaving({L,W,streetSides:layout.streetSides,pavement:'portuguese'}));
 return group;
}
// The reference photographs show variation between adjoining street façades.
// Keep the geometry and all joinery, trim and roof materials of each archetype.
const streetPalettes={
 patio:{base:'#f6f6f3',colors:['#f4f0e4','#e6c47e','#f4f0e4','#dfa892','#eadfc4','#b9ccd2']},
 porto:{base:'#9ebbb4',colors:['#a4b9b4','#d4c9a9','#adc4cb','#d0d5c9','#a4baa2','#bdc8cd','#c9c4ac']},
 gaioleiro:{base:'#e4c990',colors:['#e4c990','#ddd4b5','#d7b48e','#dfd8c8','#d7c498']}
};
function streetFinish(model,kind,index){
 const palette=streetPalettes[kind];if(!palette)return;
 const base=new THREE.Color(palette.base),color=new THREE.Color(palette.colors[index%palette.colors.length]),materials=new Map();
 model.traverse(o=>{
  if(!o.isMesh||o.material.userData.surfaceRole!=='wall'||!o.material.color.equals(base))return;
  if(!materials.has(o.material)){const original=o.material,copy=original.clone();copy.color.copy(color);copy.userData.blockOwned=true;materials.set(original,copy);}o.material=materials.get(o.material);
 });
}
async function modularBlock(d,values){
 const arrangement=UrbanBlocks.layout(d,values),group=new THREE.Group(),bases=new Map();
 for(const b of arrangement.buildings){
  // Reuse the same model geometry for every repeated parcel module.
  const id=JSON.stringify([b.key,b.L,b.W,b.Z,b.variant,b.closedRear]);
  if(!bases.has(id)){
   const descriptor=window.urbanBlockBuilding27(b);
   bases.set(id,descriptor.modular?modularModel(descriptor.layout):Promise.resolve(typologyModel({...descriptor.layout,inBlock:true})));
  }
 }
 for(const [index,b] of arrangement.buildings.entries()){
  const id=JSON.stringify([b.key,b.L,b.W,b.Z,b.variant,b.closedRear]),model=(await bases.get(id)).clone(true);
  streetFinish(model,d.kind,index);model.position.set(-b.v,0,b.u);model.rotation.y=b.rotation;if(b.mirror)model.scale.z=-1;
  group.add(model);
 }
 group.add(groundGeometry(arrangement));return group;
}
async function sceneFor(d,values){
 const key=JSON.stringify([d.id,values,d.kind==='gaioleiro'?window.gaioLightwellSignature27?.():'']);
 if(!modelCache.has(key))modelCache.set(key,(async()=>{
  const actual=d.kind==='pombalino'&&reference(d,values);
  const model=actual?await blenderBlock():await modularBlock(d,values);
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  const scene=new THREE.Scene();scene.background=new THREE.Color('#d4d3ce');scene.add(model,new THREE.HemisphereLight(0xfff9ef,0x95948c,2));
  const radius=Math.max(size.x,size.y,size.z)*.78,light=new THREE.DirectionalLight(0xfff5e6,2.4);
  light.position.copy(center).add(new THREE.Vector3(radius*.7,radius*1.4,radius*.7));light.target.position.copy(center);scene.add(light,light.target);
  light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*4});light.shadow.normalBias=.035;light.shadow.bias=-.00015;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return {scene,bounds,center,size,actual,shadows:false};
 })().catch(error=>{modelCache.delete(key);throw error;}));
 const result=await modelCache.get(key);
 if(modelCache.size>3){for(const [id,promise] of modelCache)if(id!==key){modelCache.delete(id);promise.then(x=>{const geometries=new Set(),materials=new Set();x.scene.traverse(o=>{if(o.isLight)o.shadow?.map?.dispose();if(!o.isMesh)return;if(o.userData.blockOwned||o.material.userData.surfaceRole==='street'){geometries.add(o.geometry);materials.add(o.material);}else if(o.material.userData.blockOwned)materials.add(o.material);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}).catch(()=>{});if(modelCache.size<=3)break;}}
 return result;
}
function getRenderer(){
 if(!renderer){renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;}
 return renderer;
}
function updateControls(panel,s){
 for(const input of panel.querySelectorAll('[data-block-field]')){
  const field=input.dataset.blockField;input.value=field==='ratio'?(s.values.length/s.values.width).toFixed(2):Number(s.values[field].toFixed(2));
 }
 const layout=UrbanBlocks.layout(s.d,s.values),description=panel.querySelector('[data-block-info]');
 const count=layout.buildings.filter(b=>b.variant!=='closure').length;
 description.textContent=`${count} edifícios · ${layout.L.toFixed(1)} × ${layout.W.toFixed(1)} m · espaço interior ${layout.court.toFixed(1)} m`;
}
async function draw(panel){
 if(!panel?.isConnected||!panel.open)return;
 const id=++request,s=state(panel.dataset.urbanBlock),canvas=panel.querySelector('canvas'),status=panel.querySelector('[data-block-status]');
 try{
  const key=JSON.stringify([s.d.id,s.values,s.d.kind==='gaioleiro'?window.gaioLightwellSignature27?.():'']);if(canvas.dataset.geometry!==key)status.textContent='A preparar a maqueta 3D…';
  const view=await sceneFor(s.d,{...s.values});if(id!==request||!panel.isConnected||!panel.open)return;
  const r=getRenderer(),width=Math.max(300,Math.min(1400,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.8)))),height=Math.round(width*0.77),angle=s.yaw*Math.PI/180,elevation=s.pitch*Math.PI/180;
  const camera=new THREE.OrthographicCamera();camera.position.copy(view.center).addScaledVector(new THREE.Vector3(Math.cos(angle)*Math.cos(elevation),Math.sin(elevation),Math.sin(angle)*Math.cos(elevation)),Math.max(view.size.x,view.size.z,view.size.y)*2.5);camera.lookAt(view.center);camera.updateMatrixWorld();
  const extents=[];for(const x of [view.bounds.min.x,view.bounds.max.x])for(const y of [view.bounds.min.y,view.bounds.max.y])for(const z of [view.bounds.min.z,view.bounds.max.z])extents.push(new THREE.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse));
  const aspect=width/height,half=Math.max(...extents.map(p=>Math.max(Math.abs(p.y),Math.abs(p.x)/aspect)))*1.12/s.zoom;
  Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half,near:.1,far:Math.max(view.size.x,view.size.z,view.size.y)*6});camera.updateProjectionMatrix();
  r.setSize(width,height,false);if(!view.shadows){r.shadowMap.needsUpdate=true;view.shadows=true;}r.render(view.scene,camera);
  canvas.width=width;canvas.height=height;canvas.getContext('2d').drawImage(r.domElement,0,0);
  panel.classList.add('blockReady');canvas.dataset.geometry=key;canvas.dataset.yaw=String(s.yaw);canvas.dataset.pitch=String(s.pitch);canvas.dataset.zoom=String(s.zoom);canvas.dataset.reference=String(view.actual);status.textContent='';
 }catch(error){if(id===request&&panel.isConnected){status.textContent='Não foi possível carregar a maqueta. Feche e volte a abrir para repetir.';console.warn('Quarteirão 3D:',error);}}
}
function schedule(panel){if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=0;draw(panel);});}
function rotate(panel,dy,dp){const s=state(panel.dataset.urbanBlock);s.yaw=(s.yaw+dy+360)%360;s.pitch=Math.max(8,Math.min(89,s.pitch+dp));schedule(panel);}
function bind(panel){
 if(panel.dataset.blockBound)return;panel.dataset.blockBound='true';const s=state(panel.dataset.urbanBlock),canvas=panel.querySelector('canvas');updateControls(panel,s);
 const points=new Map();let last=null;
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);last=null;canvas.classList.add('dragging');});
 canvas.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;const old=points.get(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);
  if(points.size===1){rotate(panel,(e.clientX-old[0])*.42,(e.clientY-old[1])*.35);return;}
  if(points.size===2){const [a,b]=[...points.values()],distance=Math.hypot(a[0]-b[0],a[1]-b[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
   if(last){s.zoom=Math.min(3,Math.max(.7,s.zoom*distance/last.distance));rotate(panel,((angle-last.angle+540)%360-180),0);}last={distance,angle};}
 });
 const release=e=>{points.delete(e.pointerId);last=null;if(!points.size)canvas.classList.remove('dragging');};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||Math.abs(e.deltaY)>Math.abs(e.deltaX)){s.zoom=Math.min(3,Math.max(.7,s.zoom*Math.exp(-e.deltaY*.002)));schedule(panel);}else rotate(panel,e.deltaX*.25,0);},{passive:false});
 canvas.addEventListener('keydown',e=>{const movement={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,7],ArrowDown:[0,-7]}[e.key];if(movement){e.preventDefault();rotate(panel,...movement);}else if(e.key==='+'||e.key==='-'){e.preventDefault();s.zoom=Math.min(3,Math.max(.7,s.zoom*(e.key==='+'?1.12:1/1.12)));schedule(panel);}});
 canvas.addEventListener('dblclick',()=>{s.yaw=35;s.pitch=57;s.zoom=1;schedule(panel);});
 panel.addEventListener('change',e=>{if(!e.target.matches('[data-block-field]'))return;s.values=UrbanBlocks.normalize(s.d,s.values,e.target.dataset.blockField,e.target.value);updateControls(panel,s);schedule(panel);});
 panel.addEventListener('click',e=>{const button=e.target.closest('[data-block-action]');if(!button)return;const action=button.dataset.blockAction;if(action==='reset'){s.values=UrbanBlocks.initial(s.d);s.yaw=35;s.pitch=57;s.zoom=1;updateControls(panel,s);}else if(action==='top'){s.pitch=89;s.zoom=1;}else if(action==='orbit'){s.yaw=35;s.pitch=57;s.zoom=1;}schedule(panel);});
 panel.addEventListener('toggle',()=>{s.open=panel.open;if(panel.open)schedule(panel);});
 if(s.open){panel.open=true;schedule(panel);}
}
window.urbanBlockSync=()=>document.querySelectorAll('details[data-urban-block]').forEach(bind);
window.addEventListener('resize',()=>{const panel=document.querySelector('details[data-urban-block][open]');if(panel)schedule(panel);});
window.urbanBlockSync();
// Analysis tabs share the editable block state and the same scene geometry.
export {state as blockState,sceneFor as blockSceneFor};
