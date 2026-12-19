import * as THREE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';

const assetURL = new URL('./modelos/pombalino-gaveto.glb', import.meta.url);
let modelPromise;

function loadModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      let bytes;
      if (typeof DecompressionStream !== 'undefined') {
        try {
          const response = await fetch(assetURL.href + '.gz');
          if (!response.ok) throw new Error('compressed model unavailable');
          bytes = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        } catch { /* Compatibility fallback uses the standard GLB. */ }
      }
      if (!bytes) {
        const response = await fetch(assetURL);
        if (!response.ok) throw new Error('model unavailable');
        bytes = await response.arrayBuffer();
      }
      const { scene } = await new GLTFLoader().parseAsync(bytes, new URL('.', assetURL).href);
      scene.traverse(object => {
        if (object.isMesh) object.material.side = THREE.DoubleSide;
      });
      return scene;
    })();
  }
  return modelPromise;
}

function litScene(model, detailed = false) {
  const scene = new THREE.Scene();
  scene.add(model, new THREE.HemisphereLight(0xfff9ea, 0x7d7a71, 1.75));
  const sun = new THREE.DirectionalLight(0xfff3db, 2.2);
  sun.position.set(8, 32, 20);
  if (detailed) {
    model.traverse(object => { if (object.isMesh) object.castShadow = object.receiveShadow = true; });
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {left:-19, right:19, top:24, bottom:-15, near:1, far:70});
    sun.shadow.normalBias = .025;
    sun.shadow.bias = -.00007;
  }
  scene.add(sun);
  return scene;
}

let renderer, scene, camera, bounds;
async function preview() {
  if (renderer) return;
  const model = (await loadModel()).clone(true);
  if (renderer) return;
  bounds = new THREE.Box3().setFromObject(model);
  scene = litScene(model, true);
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
    const centre = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const theta = THREE.MathUtils.degToRad(yaw), elevation = THREE.MathUtils.degToRad(pitch);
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
    const canvases = [...document.querySelectorAll('.gavetoCanvas')];
    const width = Math.min(1400, Math.max(320, ...canvases.map(canvas => Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)))));
    const height = Math.round(width * 226 / 320);
    const aspect = width / height;
    const halfHeight = Math.max(extentY, extentX / aspect, size.y * .44);
    Object.assign(camera, { left: -halfHeight * aspect, right: halfHeight * aspect, top: halfHeight, bottom: -halfHeight, near: .1, far: 150 });
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
    for (const canvas of canvases) {
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, width, height);
      context.drawImage(renderer.domElement, 0, 0);
      canvas.parentElement.classList.add('gavetoReady');
    }
  } catch (error) {
    console.warn('Modelo Blender indisponível:', error);
  }
}

// The analytical colours follow the actual façade, floor and roof mesh.
// Balconies, doors, window glass and joinery retain their material colours.
function thermalModelParts(model) {
  const parts = [];
  model.updateMatrixWorld(true);
  model.traverse(object => {
    if (!object.isMesh || !['reboco','lioz','lioz claro','telha'].includes(object.material.name)) return;
    object.geometry = object.geometry.clone();
    object.material = object.material.clone();
    const position = object.geometry.getAttribute('position');
    const ids = new Uint8Array(position.count), colors = new Float32Array(position.count * 3);
    const point = new THREE.Vector3();
    for (let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld);
      // GLB X east, Z south, Y elevation. Four walls and five storeys.
      if (point.y < 18 && object.material.name !== 'telha') {
        const distances=[Math.abs(point.x-6.35),Math.abs(point.z-7.8),Math.abs(point.x+6.35),Math.abs(point.z+7.8)];
        const face=distances.indexOf(Math.min(...distances));
        const floor=point.y<4?0:point.y<7.7?1:point.y<11.3?2:point.y<14.7?3:4;
        ids[i]=face*5+floor;
      } else {
        const south=7.8-point.z,east=6.35-point.x;
        ids[i]=south>=6.35&&east>=6.35?22:south<=east?20:21;
      }
    }
    const attribute = new THREE.BufferAttribute(colors,3).setUsage(THREE.DynamicDrawUsage);
    object.geometry.setAttribute('color',attribute);
    parts.push({material:object.material,base:object.material.color.clone(),ids,attribute,
      blend: ['lioz','lioz claro'].includes(object.material.name) ? .58 : .88});
  });
  return parts;
}
function applyThermalColors(state, values) {
  if (!state?.parts) return;
  const key=values?.join('|')||'';
  if (state.thermalKey===key) return;
  state.thermalKey=key;
  const palette=values?.map(value=>new THREE.Color(value));
  for(const part of state.parts){
    const {material,base,ids,attribute,blend}=part;
    if (!palette) {
      if(material.vertexColors){material.vertexColors=false;material.color.copy(base);material.needsUpdate=true;}
      continue;
    }
    const colors=palette.map(color=>base.clone().lerp(color,blend));
    const array=attribute.array;
    for(let i=0;i<ids.length;i++){const color=colors[ids[i]]||base;array[i*3]=color.r;array[i*3+1]=color.g;array[i*3+2]=color.b;}
    attribute.needsUpdate=true;
    if(!material.vertexColors){material.vertexColors=true;material.color.set(0xffffff);material.needsUpdate=true;}
  }
}
export function updateMapThermal(map, values) {
  const state=mapModels.get(map);
  if (!state) return;
  state.thermal=values;
  applyThermalColors(state,values);
  map.triggerRepaint();
}

// Use the very same GLB in the geographical scene. MapLibre keeps its
// parametric shadow/analysis layers and its picking geometry independently.
const mapModels = new WeakMap();
export async function syncMapModel(map, configuration) {
  let state = mapModels.get(map);
  if (!state) {
    state = {configuration:null, installed:false, pending:null, thermal:null, thermalKey:null};
    mapModels.set(map, state);
  }
  state.configuration = configuration;
  const setVisibility = show => {
    if (map.getLayer('buildingStudy')) map.setPaintProperty('buildingStudy', 'fill-extrusion-opacity', show ? 0 : 1);
    map.triggerRepaint();
  };
  if (!configuration) { state.thermal=null;applyThermalColors(state,null);if (state.installed) setVisibility(false); return; }
  if (state.installed) { setVisibility(true); return; }
  if (state.pending) return;
  state.pending = (async () => {
    try {
      const model = (await loadModel()).clone(true);
      model.traverse(object => { if (object.isMesh) object.frustumCulled = false; });
      const mapScene = litScene(model);
      state.parts = thermalModelParts(model);
      applyThermalColors(state,state.thermal);
      const mapCamera = new THREE.Camera();
      let mapRenderer;
      map.addLayer({
        id:'gavetoBlender', type:'custom', renderingMode:'3d',
        onAdd(_map, gl) {
          mapRenderer = new THREE.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});
          mapRenderer.autoClear = false;
          mapRenderer.outputColorSpace = THREE.SRGBColorSpace;
          mapRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        },
        render(_gl, args) {
          const config = state.configuration;
          if (!config || !mapRenderer) return;
          const origin = window.maplibregl.MercatorCoordinate.fromLngLat(config.lngLat,0);
          const scale = origin.meterInMercatorCoordinateUnits(), c = Math.cos(config.angle), s = Math.sin(config.angle);
          const local = new THREE.Matrix4().set(s*scale,0,c*scale,origin.x,-c*scale,0,s*scale,origin.y,0,scale,0,origin.z,0,0,0,1);
          mapCamera.projectionMatrix.fromArray(args.defaultProjectionData.mainMatrix).multiply(local);
          mapRenderer.resetState();
          mapRenderer.render(mapScene,mapCamera);
        },
        onRemove() { mapRenderer?.dispose(); state.installed=false; }
      });
      state.installed = true;
      setVisibility(!!state.configuration);
      state.configuration?.onReady?.();
    } catch (error) {
      console.warn('Modelo Blender no mapa:',error);
      setVisibility(false);
    } finally { state.pending = null; }
  })();
}
