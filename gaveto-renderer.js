import * as THREE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { modularModel } from './gaveto-modular-renderer.js?v=2.64.0';
import { typologyModel } from './typology-renderer.js?v=2.68.22';
import { pombalinoPaving, disposePaving } from './pombalino-paving.js?v=2.68.22';
import { dress, skyLight, refine } from './realce.js?v=2.68.22';
import { entorno } from './entorno.js?v=2.68.22';

const modelPromises=new Map();
function loadModel(key='reference') {
  if(!modelPromises.has(key)){
    const asset=key==='reference'?'pombalino-gaveto.glb':key==='reference-pombalino-intercalar'?'pombalino-intercalar-saguao.glb':'pombalino-gaveto-saguao.glb';
    const assetURL=new URL('./modelos/'+asset,import.meta.url);
    modelPromises.set(key,(async () => {
      let bytes;
      if (typeof DecompressionStream !== 'undefined') {
        try {
          const response = await fetch(assetURL.href + '.gz?v=2.64.0');
          if (!response.ok) throw new Error('compressed model unavailable');
          bytes = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        } catch { /* Compatibility fallback uses the standard GLB. */ }
      }
      if (!bytes) {
        const response = await fetch(assetURL.href+'?v=2.29.0');
        if (!response.ok) throw new Error('model unavailable');
        bytes = await response.arrayBuffer();
      }
      const { scene } = await new GLTFLoader().parseAsync(bytes, new URL('.', assetURL).href);
      scene.traverse(object => {
        if (object.isMesh) object.material.side = THREE.DoubleSide;
      });
      return scene;
    })());
  }
  return modelPromises.get(key);
}

function litScene(model, detailed = false) {
  const scene = new THREE.Scene();
  scene.add(model, new THREE.HemisphereLight(0xfff9ea, 0x7d7a71, 1.75));
  const sun = new THREE.DirectionalLight(0xfff3db, 2.2);
  sun.position.set(8, 32, 20);
  if (detailed) {
    model.traverse(object => { if (object.isMesh) {object.castShadow=true;object.receiveShadow=object.material.name!=='empena meeira'&&object.material.userData.surfaceRole!=='party';} });
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {left:-19, right:19, top:24, bottom:-15, near:1, far:70});
    sun.shadow.normalBias = .025;
    sun.shadow.bias = -.00007;
  }
  scene.add(sun);
  return scene;
}

// Casas do catálogo: o mesmo estúdio dos renders Blender (sol 2,3; céu uniforme
// 0,55; chão quente; sem mapeamento de tom), para qualquer rácio de planta.
// O sol acompanha a câmara (24° ao lado, 49° de altura), como nos renders: as
// faces vistas ficam iluminadas em qualquer rotação. Não é o sol geográfico.
function studioSun(scene, direction) {
  const {sun, centre, radius} = scene.userData.studio, up = THREE.MathUtils.degToRad(49);
  const flat = new THREE.Vector3(direction.x, 0, direction.z).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(24));
  sun.position.copy(centre).addScaledVector(flat.multiplyScalar(Math.cos(up)).setY(Math.sin(up)), radius * 3);
}
function typologyScene(model) {
  const scene = new THREE.Scene(), box = new THREE.Box3().setFromObject(model);
  const linear = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
  const centre = box.getCenter(new THREE.Vector3()), radius = box.getSize(new THREE.Vector3()).length() / 2 || 8;
  scene.background = linear(.44, .451, .468);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({color: linear(.55, .52, .45), roughness: .9}));
  ground.name = 'chão de estúdio'; ground.rotation.x = -Math.PI / 2; ground.position.y = Math.min(box.min.y, 0) - .06; ground.receiveShadow = true;
  model.traverse(object => { if (object.isMesh) {object.castShadow = true; object.receiveShadow = true;} });
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.target.position.copy(centre);
  scene.userData.studio = {sun, centre, radius};
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, {left: -radius * 1.5, right: radius * 1.5, top: radius * 1.5, bottom: -radius * 1.5, near: .5, far: radius * 6});
  sun.shadow.normalBias = 0; sun.shadow.bias = -.0016;
  const hemisphere = new THREE.HemisphereLight(linear(.8, .82, .85), linear(.5, .49, .45), Math.PI * .55);
  dress(renderer, model, ground);
  Object.assign(scene.userData.studio, {hemisphere, sky: skyLight(scene, centre, radius)});
  scene.add(model, ground, sun, sun.target, hemisphere);
  return scene;
}

let renderer, scene, camera, bounds, previewShadows=false;
const modularPreviews=new Map();
const modelKey=config=>config?.layoutKey||'reference';
async function modelFor(key,maquette=false){
 if(key==='reference')return (await loadModel(key)).clone(true);
 if(key.startsWith('typology:')){const layout=window.getTypologyLayout27(key);if(!layout)throw Error('Typology layout unavailable');const model=typologyModel(layout);if(maquette)model.add(pombalinoPaving(layout));return model;}
 const layout=window.GavetoParametric.get(key);if(!layout)throw Error('Modular layout unavailable: '+key);
 const model=key.startsWith('reference-pombalino-')?(await loadModel(key)).clone(true):await modularModel(layout);
 if(layout.pombalino&&(maquette||layout.court))model.add(pombalinoPaving(layout,maquette));
 return model;
}
async function previewFor(key){
 if(key==='reference'){await referencePreview();return {scene,bounds,reference:true};}
 if(!modularPreviews.has(key)){
  const studio=key.startsWith('typology:'),model=await modelFor(key,!studio),box=new THREE.Box3().setFromObject(model);
  const scene=studio?typologyScene(model):litScene(model,true);
  // o entorno fica fora do enquadramento: a câmara continua a medir só o edifício
  if(studio){const around=entorno(window.getTypologyLayout27(key),model);around.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(around);}
  if(studio)box.expandByVector(new THREE.Vector3(1.8,0,1.8)); // folga para se ver o entorno
  modularPreviews.set(key,{scene,bounds:box,shadows:false,studio});
  if(modularPreviews.size>4){const old=modularPreviews.keys().next().value;disposePaving(modularPreviews.get(old).scene);modularPreviews.get(old).scene.traverse(o=>{if(o.isLight){o.shadow?.map?.dispose();o.shadow?.mapPass?.dispose();}if(o.isMesh&&o.material.userData.realce)o.material.dispose();});modularPreviews.delete(old);}
 }
 return modularPreviews.get(key);
}
async function referencePreview(){if(scene)return;const model=(await loadModel()).clone(true);if(scene)return;bounds=new THREE.Box3().setFromObject(model);scene=litScene(model,true);}
async function preview() {
  if (renderer) return;
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  camera = new THREE.OrthographicCamera();
}

let request = 0;
export async function redraw(yaw, pitch) {
  const id = ++request;
  if (!document.querySelector('.gavetoCanvas')) return;
  try {
    await preview();
    if (id !== request) return;
    const elevation = THREE.MathUtils.degToRad(pitch);
    // Keep the camera in its geographic direction while the plan rotates.
    // Each card has its own orientation; equal views share a single render.
    const views = new Map();
    for (const canvas of document.querySelectorAll('.gavetoCanvas')) {
      const angle = ((yaw + Number(canvas.dataset.modelAngle || 0)) % 360 + 360) % 360;
      const key=canvas.dataset.layoutKey||'reference',viewKey=key+'|'+angle;
      if(!views.has(viewKey))views.set(viewKey,{key,angle,canvases:[]});
      views.get(viewKey).canvases.push(canvas);
    }
    const later = [];
    for (const {key,angle,canvases} of views.values()) {
      const width = Math.min(1400, Math.max(320, ...canvases.map(canvas => Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)))));
      const height = Math.round(width * 226 / 320);
      const pending = canvases.filter(canvas => canvas.dataset.renderLayout!==key||canvas.dataset.renderYaw !== String(angle) || canvas.dataset.renderPitch !== String(pitch) || canvas.width !== width || canvas.height !== height || !canvas.parentElement.classList.contains('gavetoReady'));
      if (!pending.length && canvases.every(canvas => canvas.dataset.refined || !key.startsWith('typology:'))) continue;
      const view=await previewFor(key);if(id!==request)return;
      const bounds=view.bounds,centre=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
      const theta = THREE.MathUtils.degToRad(angle);
      // Browser local coordinates (u,v,z) correspond to glTF (−v,z,u).
      const direction = new THREE.Vector3(-Math.cos(theta) * Math.cos(elevation), Math.sin(elevation), Math.sin(theta) * Math.cos(elevation));
      camera.position.copy(centre).addScaledVector(direction, 65);
      camera.lookAt(centre);
      camera.updateMatrixWorld();
      const corners = [];
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z]) corners.push(new THREE.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse));
      const extentX = Math.max(...corners.map(p => Math.abs(p.x))) * 1.09;
      const extentY = Math.max(...corners.map(p => Math.abs(p.y))) * 1.09;
      const aspect = width / height;
      const halfHeight = Math.max(extentY, extentX / aspect, size.y * .44);
      Object.assign(camera, { left: -halfHeight * aspect, right: halfHeight * aspect, top: halfHeight, bottom: -halfHeight, near: .1, far: 150 });
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (view.reference?!previewShadows:!view.shadows) { renderer.shadowMap.needsUpdate=true;if(view.reference)previewShadows=true;else view.shadows=true; }
      renderer.toneMapping = view.studio ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
      if (view.studio) { studioSun(view.scene, direction); renderer.shadowMap.needsUpdate = true; }
      if (view.studio) later.push({view, direction, frame: camera.clone(), width, height, canvases});
      if (!pending.length) continue;
      renderer.render(view.scene, camera);
      for (const canvas of pending) {
        delete canvas.dataset.refined;
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        const context = canvas.getContext('2d');
        context.clearRect(0, 0, width, height);
        context.drawImage(renderer.domElement, 0, 0);
        canvas.dataset.streetBase=String(!!view.scene.getObjectByName('Passeio em calçada portuguesa · meia rua'));canvas.dataset.renderLayout=key;canvas.dataset.renderYaw = String(angle);
        canvas.dataset.renderPitch = String(pitch);
        canvas.parentElement.classList.add('gavetoReady');
      }
    }
    // Com o modelo parado, substitui a imagem rápida pela versão com sombra suave.
    await new Promise(resolve => setTimeout(resolve, 350));
    for (const {view, direction, frame, width, height, canvases} of later) {
      if (id !== request) return;
      if (canvases.every(canvas => !canvas.clientWidth)) continue; // escondidos: ficam com a imagem rápida
      studioSun(view.scene, direction);
      const image = await refine(renderer, view.scene, frame, width, height, () => id !== request);
      if (!image) return;
      for (const canvas of canvases) { canvas.getContext('2d').drawImage(image, 0, 0); canvas.dataset.refined = '1'; canvas.dataset.refineMs = image.dataset.ms; }
    }
  } catch (error) {
    console.warn('Modelo Blender indisponível:', error);
  }
}

// The material role is explicit on procedural models. The Blender assets use
// their original named materials; stone trim, glass and joinery remain intact.
function analysisRole(material){
  if(material.userData.surfaceRole)return material.userData.surfaceRole;
  return {reboco:'wall',telha:'roof',lioz:'stone'}[material.name]||'detail';
}
// Assign the façade strips, storeys and roof planes to the physical surfaces.
// Architectural details keep their original material and geometry.
function surfaceModelParts(model, planes, dimensions={L:15.6,W:12.7,Z:18,levels:[0,4,7.7,11.3,14.7,18]}) {
  const parts = [],{L,W,Z,levels,edges}=dimensions,n=levels.length-1,hu=L/2,hv=W/2,roofStart=(edges?edges.length:4)*5*n;
  const roof = planes.map((plane,index) => {
    const points=plane.points.map(p=>new THREE.Vector3(...p));
    const normal=new THREE.Vector3(...plane.normal);
    const box=new THREE.Box3().setFromPoints(points);
    return {index,points,normal,box,name:plane.name};
  });
  model.updateMatrixWorld(true);
  model.traverse(object => {
    if(!object.isMesh)return;
    const role=analysisRole(object.material);
    if(!['wall','roof','stone'].includes(role))return;
    object.geometry = object.geometry.clone();
    object.material = object.material.clone();
    const material=object.material, position=object.geometry.getAttribute('position');
    const ids=new Uint16Array(position.count), colors=new Float32Array(position.count*3);
    const point=new THREE.Vector3(),normal=new THREE.Vector3(),normalMatrix=new THREE.Matrix3().getNormalMatrix(object.matrixWorld);
    const normals=object.geometry.getAttribute('normal');
    for (let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld);
      normal.fromBufferAttribute(normals,i).applyMatrix3(normalMatrix).normalize();
      let face,fraction;
      if(edges){
        let best=Infinity,along=0,chosen=0;const u=point.z,v=-point.x;
        for(let k=0;k<edges.length;k++){const e=edges[k],t=Math.max(0,Math.min(1,((u-e.A[0])*e.du+(v-e.A[1])*e.dv)/(e.length*e.length))),dx=u-e.A[0]-t*e.du,dy=v-e.A[1]-t*e.dv,distance=dx*dx+dy*dy;if(distance<best){best=distance;chosen=k;along=t;}}
        face=chosen;fraction=along;
      }else{
        const distances=[Math.abs(point.x-hv),Math.abs(point.z-hu),Math.abs(point.x+hv),Math.abs(point.z+hu)];
        face=distances.indexOf(Math.min(...distances));fraction=[(point.z+hu)/L,(hv-point.x)/W,(hu-point.z)/L,(point.x+hv)/W][face];
      }
      const strip=Math.max(0,Math.min(4,Math.floor(fraction*5)));
      const nextLevel=levels.findIndex(z=>z>point.y);
      const floor=nextLevel<0?n-1:Math.max(0,nextLevel-1);
      ids[i]=face*5*n+strip*n+floor;
      if (point.y<Z||!roof.length) continue;
      let best=Infinity,chosen=-1;
      for(const plane of roof){
        const vertical=Math.abs(plane.normal.y)<.2,isRoof=role==='roof';
        if(isRoof&&vertical||!isRoof&&!vertical)continue;
        const box=plane.box;
        const outside=Math.hypot(Math.max(box.min.x-point.x,0,point.x-box.max.x),Math.max(box.min.y-point.y,0,point.y-box.max.y),Math.max(box.min.z-point.z,0,point.z-box.max.z));
        const distance=Math.abs(plane.normal.dot(point)-plane.normal.dot(plane.points[0]));
        const score=distance+outside*2+(1-Math.abs(plane.normal.dot(normal)))*.12;
        if(score<best){best=score;chosen=plane.index;}
      }
      if(chosen>=0&&(role==='roof'||best<.36))ids[i]=roofStart+chosen;
    }
    const attribute=new THREE.BufferAttribute(colors,3).setUsage(THREE.DynamicDrawUsage);
    object.geometry.setAttribute('color',attribute);
    const analytical=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
    parts.push({object,material,analytical,base:material.color.clone(),ids,attribute,
      blend:role==='roof'?.25:role==='stone'?.20:.33});
  });
  return parts;
}
function releaseSurfaceState(state){
 if(!state)return;
 disposePaving(state.scene);
 for(const part of state.parts||[]){part.object.geometry.dispose();part.material.dispose();part.analytical.dispose();}
 if(state.glassGroup)state.glassGroup.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
}
function applySurfaceColors(state, surface) {
  if (!state?.parts) return;
  // Results may arrive while the user is changing the number of storeys or
  // the plan. Never apply a palette calculated for a different geometry.
  const layout=state.modelKey||state.key;
  if(surface&&modelKey(surface)!==layout)return;
  const appearance=surface?.appearance||'combined';
  const key=surface?appearance+'|'+surface.mode+'|'+surface.colors.join('|'):'';
  if(state.surfaceKey===key)return;
  state.surfaceKey=key;
  const palette=surface&&appearance!=='materials'?surface.colors.map(value=>new THREE.Color(value)):null;
  for(const part of state.parts){
    const {object,material,analytical,base,ids,attribute,blend}=part;
    if(!palette){object.material=material;material.color.copy(base);if(material.vertexColors){material.vertexColors=false;material.needsUpdate=true;}continue;}
    // In the combined mode retain the finish colour, lighting, roof texture
    // and relief. The scale mode uses the exact palette on the main surfaces.
    const scale=appearance==='scale';
    const colors=palette.map(color=>scale?color:base.clone().lerp(color,blend));
    const array=attribute.array;
    for(let i=0;i<ids.length;i++){const color=colors[ids[i]]||base;array[i*3]=color.r;array[i*3+1]=color.g;array[i*3+2]=color.b;}
    attribute.needsUpdate=true;
    if(scale)object.material=analytical;
    else{object.material=material;material.color.set(0xffffff);if(!material.vertexColors){material.vertexColors=true;material.needsUpdate=true;}}
  }
  if(state.mapCanvas)state.mapCanvas.dataset.buildingAppearance=surface?appearance:'materials';
}
export function updateMapSurface(map,surface){
  const state=mapModels.get(map);
  if(!state||!state.configuration||surface&&modelKey(surface)!==modelKey(state.configuration))return;
  state.surface=surface;
  if(state.modelKey!==modelKey(state.configuration))return;
  applySurfaceColors(state,surface);
  map.triggerRepaint();
}

// Glass polygons come directly from the extracted Blender clear glazing.
// A small outward offset and depth test preserve the original joinery.
function glassGeometry(windows,kind){
  const vertices=[],colors=[];
  for(const window of windows){
    const offset=kind==='shade' ? .009 : kind==='lit' ? .018 : .015,world=([along,z])=>window.face%2===0?[-window.plane+(window.face===0?offset:-offset),z,along]:[-along,z,window.plane+(window.face===1?offset:-offset)];
    const regions=kind==='trees'?window.filtered||[]:(kind==='lit'?window.lit:window.panes).map(points=>({points,transmission:1}));
    for(const {points:ring,transmission} of regions){
      const color=new THREE.Color(0x23563e).lerp(new THREE.Color(0x9bdc7a),transmission);
      for(let i=1;i<ring.length-1;i++){vertices.push(...world(ring[0]),...world(ring[i]),...world(ring[i+1]));if(kind==='trees')for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);}
    }
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));if(kind==='trees')geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));return geometry;
}
function applyGlass(state,glass){
  if(!state?.scene)return;
  if(state.glass===glass)return;
  state.glass=glass;
  if(state.mapCanvas){state.mapCanvas.dataset.glass=String(glass?.total??0);state.mapCanvas.dataset.sunlit=String(glass?.sunlit??0);state.mapCanvas.dataset.treeShade=String(glass?.treeArea??0)}
  if(!glass){if(state.glassGroup)state.glassGroup.visible=false;return;}
  if(!state.glassGroup){
    const group=new THREE.Group(),material=(color,vertexColors=false)=>new THREE.MeshBasicMaterial({color,vertexColors,toneMapped:false,side:THREE.DoubleSide,depthTest:true,depthWrite:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    state.shadedGlass=new THREE.Mesh(new THREE.BufferGeometry(),material(0x28517a));state.sunlitGlass=new THREE.Mesh(new THREE.BufferGeometry(),material(0xffcf55));state.treeGlass=new THREE.Mesh(new THREE.BufferGeometry(),material(0xffffff,true));
    state.shadedGlass.frustumCulled=state.sunlitGlass.frustumCulled=state.treeGlass.frustumCulled=false;
    group.add(state.shadedGlass,state.treeGlass,state.sunlitGlass);state.scene.add(group);state.glassGroup=group;
  }
  const key=glass.windows.map(w=>w.id).join('|');
  if(state.glassKey!==key){state.shadedGlass.geometry.dispose();state.shadedGlass.geometry=glassGeometry(glass.windows,'shade');state.glassKey=key;}
  state.sunlitGlass.geometry.dispose();state.sunlitGlass.geometry=glassGeometry(glass.windows,'lit');
  state.treeGlass.geometry.dispose();state.treeGlass.geometry=glassGeometry(glass.windows,'trees');state.glassGroup.visible=true;
}
export function updateMapGlass(map,glass){
  const state=mapModels.get(map);if(!state||!state.configuration)return;
  state.pendingGlass=glass;
  if(state.modelKey===modelKey(state.configuration)){applyGlass(state,glass);map.triggerRepaint();}
}

// Draw the same GLB with the analysis palette and numerical labels, in the
// isolated maquette as well as in the map. The original form preview is independent.
let analysisState,analysisRequest=0;
function canvasLabels(context,canvas,camera,direction,surface,northAngle){
  const w=canvas.width,h=canvas.height,ratio=w/Math.max(1,canvas.clientWidth),font=Math.max(11,12*ratio),placed=[];
  const project=p=>{const v=new THREE.Vector3(...p).project(camera);return [(v.x+1)*w/2,(1-v.y)*h/2];};
  context.save();context.font='650 '+font+'px Arial,sans-serif';context.textAlign='center';context.textBaseline='middle';context.lineJoin='round';
  for(const label of surface.labels.slice().sort((a,b)=>b.priority-a.priority)){
    const normal=new THREE.Vector3(...label.normal);
    if(normal.dot(direction)<.12)continue;
    const [x,y]=project(label.position),swatch=label.color&&surface.appearance!=='scale',extra=swatch?11*ratio:0,tw=context.measureText(label.text).width+8*ratio+extra,th=font+5*ratio;
    const box=[x-tw/2,y-th/2,x+tw/2,y+th/2];
    if(box[0]<0||box[1]<0||box[2]>w||box[3]>h||placed.some(p=>box[0]<p[2]&&box[2]>p[0]&&box[1]<p[3]&&box[3]>p[1]))continue;
    if(swatch){context.beginPath();context.arc(box[0]+6*ratio,y,3.8*ratio,0,Math.PI*2);context.fillStyle=label.color;context.fill();context.strokeStyle='#fff';context.lineWidth=1.2*ratio;context.stroke();}
    context.strokeStyle='rgba(255,255,255,.96)';context.lineWidth=3*ratio;context.strokeText(label.text,x+extra/2,y);
    context.fillStyle='#182a23';context.fillText(label.text,x+extra/2,y);placed.push(box);
  }
  const a=THREE.MathUtils.degToRad(northAngle),p=project([0,0,0]),q=project([Math.cos(a),0,-Math.sin(a)]),len=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(len>0){const dx=(q[0]-p[0])/len,dy=(q[1]-p[1])/len,x=28*ratio,y=62*ratio;context.strokeStyle='#183f3b';context.fillStyle='#183f3b';context.lineWidth=2*ratio;context.beginPath();context.moveTo(x-dx*8*ratio,y-dy*8*ratio);context.lineTo(x+dx*14*ratio,y+dy*14*ratio);context.stroke();context.beginPath();context.moveTo(x+dx*17*ratio,y+dy*17*ratio);context.lineTo(x+dx*6*ratio-dy*4*ratio,y+dy*6*ratio+dx*4*ratio);context.lineTo(x+dx*6*ratio+dy*4*ratio,y+dy*6*ratio-dx*4*ratio);context.closePath();context.fill();context.fillText('N',x,y+24*ratio);}
  context.restore();
  canvas.dataset.labels=String(placed.length);
}
export async function redrawAnalysis(surface,yaw,pitch,northAngle){
 const id=++analysisRequest;
 if(!surface||!document.querySelector('.gavetoAnalysisCanvas'))return;
 try{
  await preview();
  if(id!==analysisRequest)return;
  const key=modelKey(surface);
  if(analysisState?.key!==key){const model=await modelFor(key,true);if(id!==analysisRequest)return;releaseSurfaceState(analysisState);analysisState={key,scene:litScene(model),parts:surfaceModelParts(model,surface.planes,surface.dimensions),bounds:new THREE.Box3().setFromObject(model),camera:new THREE.OrthographicCamera()};}
  if(id!==analysisRequest)return;
  applySurfaceColors(analysisState,surface);
  applyGlass(analysisState,surface.glass||null);
  const bounds=analysisState.bounds,camera=analysisState.camera,centre=bounds.getCenter(new THREE.Vector3()),theta=THREE.MathUtils.degToRad(yaw),elevation=THREE.MathUtils.degToRad(pitch);
  const direction=new THREE.Vector3(-Math.cos(theta)*Math.cos(elevation),Math.sin(elevation),Math.sin(theta)*Math.cos(elevation));
  camera.position.copy(centre).addScaledVector(direction,65);camera.lookAt(centre);camera.updateMatrixWorld();
  const corners=[];for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])corners.push(new THREE.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse));
  const ex=Math.max(...corners.map(p=>Math.abs(p.x)))*1.12,ey=Math.max(...corners.map(p=>Math.abs(p.y)))*1.12;
  for(const canvas of document.querySelectorAll('.gavetoAnalysisCanvas')){
   const width=Math.min(1400,Math.max(320,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)))),height=Math.round(width*canvas.clientHeight/Math.max(canvas.clientWidth,1));
   if(!(height>0))continue;
   const aspect=width/height,half=Math.max(ey,ex/aspect);
   Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half,near:.1,far:150});camera.updateProjectionMatrix();
   renderer.setSize(width,height,false);renderer.render(analysisState.scene,camera);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
   const context=canvas.getContext('2d');context.clearRect(0,0,width,height);context.drawImage(renderer.domElement,0,0);canvasLabels(context,canvas,camera,direction,surface,northAngle);
   canvas.dataset.streetBase=String(!!analysisState.scene.getObjectByName('Passeio em calçada portuguesa · meia rua'));canvas.dataset.layoutKey=key;canvas.dataset.appearance=surface.appearance||'combined';canvas.dataset.metric=surface.metric;canvas.dataset.sunlit=String(surface.glass?.sunlit??0);canvas.dataset.glass=String(surface.glass?.total??0);canvas.dataset.treeShade=String(surface.glass?.treeArea??0);canvas.parentElement.classList.add('gavetoReady');
  }
 }catch(error){console.warn('Análise Blender:',error);}
}

// Use the very same GLB in the geographical scene. MapLibre keeps its
// parametric shadow/analysis layers and its picking geometry independently.
const mapModels = new WeakMap();
export async function syncMapModel(map, configuration) {
  let state = mapModels.get(map);
  if (!state) {
    state = {configuration:null, installed:false, show:false, pending:null, surface:null, surfaceKey:null, pendingGlass:null,mapCanvas:map.getCanvas()};
    mapModels.set(map, state);
  }
  state.configuration = configuration;
  const setVisibility = show => {
    state.show=show;
    if (map.getLayer('buildingStudy')) map.setPaintProperty('buildingStudy', 'fill-extrusion-opacity', show ? 0 : 1);
    map.triggerRepaint();
  };
  if (!configuration) { state.surface=null;state.pendingGlass=null;applySurfaceColors(state,null);applyGlass(state,null);if (state.installed) setVisibility(false);delete state.mapCanvas.dataset.modelLayout;return; }
  state.surface=configuration.surface&&modelKey(configuration.surface)===modelKey(configuration)?configuration.surface:null;state.pendingGlass=configuration.glass||null;
  if (state.installed&&state.modelKey===modelKey(configuration)) { applySurfaceColors(state,state.surface);applyGlass(state,state.pendingGlass);state.mapCanvas.dataset.modelLayout=state.modelKey;setVisibility(true); return; }
  // Keep the last detailed model visible until the new modules are ready.
  setVisibility(!!(state.installed&&state.scene));
  if (state.pending) return;
  state.pending = (async () => {
    try {
      const key=modelKey(configuration),model=await modelFor(key);
      if(!state.configuration||modelKey(state.configuration)!==key)return;
      model.traverse(object => { if (object.isMesh) object.frustumCulled = false; });
      const mapScene = litScene(model);releaseSurfaceState(state);state.scene=mapScene;state.modelKey=key;state.surfaceKey=null;state.glass=null;state.glassGroup=null;state.glassKey=null;
      state.parts = surfaceModelParts(model,configuration.planes,configuration.dimensions);
      state.mapCanvas.dataset.modelLayout=key;
      applySurfaceColors(state,state.surface);applyGlass(state,state.pendingGlass);
      const mapCamera = new THREE.Camera();
      let mapRenderer;
      if(!state.installed)map.addLayer({
        id:'gavetoBlender', type:'custom', renderingMode:'3d',
        onAdd(_map, gl) {
          mapRenderer = new THREE.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});
          mapRenderer.autoClear = false;
          mapRenderer.outputColorSpace = THREE.SRGBColorSpace;
          mapRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        },
        render(_gl, args) {
          const config = state.configuration;
          if (!config || !mapRenderer || !state.show) return;
          const origin = window.maplibregl.MercatorCoordinate.fromLngLat(config.lngLat,0);
          const scale = origin.meterInMercatorCoordinateUnits(), c = Math.cos(config.angle), s = Math.sin(config.angle);
          const local = new THREE.Matrix4().set(s*scale,0,c*scale,origin.x,-c*scale,0,s*scale,origin.y,0,scale,0,origin.z,0,0,0,1);
          mapCamera.projectionMatrix.fromArray(args.defaultProjectionData.mainMatrix).multiply(local);
          mapRenderer.resetState();
          mapRenderer.render(state.scene,mapCamera);
        },
        onRemove() { mapRenderer?.dispose(); state.installed=false; }
      });
      state.installed = true;
      setVisibility(!!state.configuration);
      state.configuration?.onReady?.();
    } catch (error) {
      console.warn('Modelo Blender no mapa:',error);
      setVisibility(false);
    } finally { state.pending = null;if(state.configuration&&modelKey(state.configuration)!==modelKey(configuration))syncMapModel(map,state.configuration); }
  })();
}
