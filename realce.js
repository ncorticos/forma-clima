// Realce das casas do catálogo: texturas leves nos materiais e, com o modelo parado,
// céu amostrado por 48 direções (sombra suave nos cantos e encontros).
import * as THREE from './vendor/three/three.module.min.js';

const PASSES=48,lin=(r,g,b)=>new THREE.Color().setRGB(r,g,b,THREE.LinearSRGBColorSpace),FULL=Math.PI*.55;
let env=null,envOwner=null;

function reflections(renderer){
  if(envOwner===renderer)return env;
  const sky=new THREE.Scene(),g=new THREE.SphereGeometry(10,48,24),p=g.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){const y=p.getY(i)/10,c=new THREE.Color(y>0?'#e9eef2':'#6d675c');if(y>0)c.lerp(new THREE.Color('#5d8fd0'),Math.min(1,y*1.6));colors.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});sky.add(new THREE.Mesh(g,m));
  const pmrem=new THREE.PMREMGenerator(renderer);env=pmrem.fromScene(sky).texture;envOwner=renderer;pmrem.dispose();g.dispose();m.dispose();
  return env;
}

// Variação de cor e relevo fino por ruído em coordenadas do mundo (sem UV nem imagens).
function grain(material,amp,freq,bump){
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGrain;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvGrain=(modelMatrix*vec4(position,1.0)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vGrain;
float gh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gf(vec3 p){return .5*gn(p)+.3*gn(p*2.7)+.2*gn(p*7.1);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb*=1.0+${amp.toFixed(3)}*(gf(vGrain*${freq.toFixed(2)})-.5);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float gb=gf(vGrain*${(freq*3).toFixed(2)})*${bump.toFixed(4)};vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 normal=normalize(abs(det)*normal-sign(det)*(dFdx(gb)*r1+dFdy(gb)*r2));}`);
  };
  material.customProgramCacheKey=()=>'grain'+amp+'|'+freq+'|'+bump;
}

// Os materiais do modelo são partilhados com o mapa e o quarteirão: clona antes de alterar.
export function dress(renderer,model,ground){
  model.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material=o.material.clone();m.userData.realce=true;
    if(m.userData.surfaceRole==='glass'){m.roughness=.06;m.metalness=.35;m.envMap=reflections(renderer);m.envMapIntensity=1.4;return;}
    const white=m.color.r>.5&&m.color.g>.5;grain(m,white?.07:.2,1.6,white?.0035:.006);
  });
  grain(ground.material,.1,.7,.004);
}

export function skyLight(scene,centre,radius){
  const light=new THREE.DirectionalLight(lin(.78,.81,.86),2*FULL*.8);
  light.target.position.copy(centre);light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.shadow.radius=4;light.shadow.bias=-.0016;
  Object.assign(light.shadow.camera,{left:-radius*1.6,right:radius*1.6,top:radius*1.6,bottom:-radius*1.6,near:.5,far:radius*6});
  light.visible=false;scene.add(light,light.target);return light;
}

// Acumula PASSES renders. Devolve null se entretanto houve outro pedido (stale).
export async function refine(renderer,scene,camera,width,height,stale){
  const {sun,sky,hemisphere,centre,radius}=scene.userData.studio,base=sun.position.clone();
  const out=document.createElement('canvas');out.width=width;out.height=height;
  const context=out.getContext('2d',{willReadFrequently:true}),sum=new Uint32Array(width*height*4),jitter=new THREE.Vector3();
  let work=0;
  for(let i=0;i<PASSES;){
    await new Promise(requestAnimationFrame);
    if(stale())return null;
    renderer.setSize(width,height,false);renderer.toneMapping=THREE.NoToneMapping;
    sky.visible=true;hemisphere.intensity=FULL*.22;
    const start=performance.now();
    for(const end=Math.min(i+4,PASSES);i<end;i++){
      const y=(i+.5)/PASSES,q=Math.sqrt(1-y*y),phi=i*2.399963;
      sky.position.copy(centre).addScaledVector(jitter.set(q*Math.cos(phi),y,q*Math.sin(phi)),radius*3);
      sun.position.copy(base).addScaledVector(jitter.set(Math.sin(i*7.3),Math.cos(i*3.1),Math.sin(i*5.7)),radius*.03);
      renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);
      context.drawImage(renderer.domElement,0,0);
      const data=context.getImageData(0,0,width,height).data;for(let k=0;k<data.length;k++)sum[k]+=data[k];
    }
    sun.position.copy(base);sky.visible=false;hemisphere.intensity=FULL;
    work+=performance.now()-start;
  }
  const image=context.createImageData(width,height);for(let k=0;k<sum.length;k++)image.data[k]=sum[k]/PASSES;
  context.putImageData(image,0,0);out.dataset.ms=Math.round(work);return out;
}
