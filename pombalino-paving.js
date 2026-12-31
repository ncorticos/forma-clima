/* Metric street base for all presentation models. The widths mirror
 * pombalino_paving.py; the real map continues to use its geographic context. */
import * as THREE from './vendor/three/three.module.min.js';
import { mergeGeometries } from './vendor/three/BufferGeometryUtils.js';

const sidewalk=1.90,curb=.16,halfRoad=3.20,stone=.11;
export function streetBands(bounds,sides){
 let [x0,y0,x1,y1]=bounds;const result={};
 for(const [kind,width] of [['sidewalk',sidewalk],['curb',curb],['asphalt',halfRoad]]){
  const left=x0-(sides.includes('west')?width:0),right=x1+(sides.includes('east')?width:0),bottom=y0-(sides.includes('south')?width:0),top=y1+(sides.includes('north')?width:0),rects=[];
  if(left<x0)rects.push([left,y0,x0,y1]);if(right>x1)rects.push([x1,y0,right,y1]);
  if(bottom<y0)rects.push([left,bottom,right,y0]);if(top>y1)rects.push([left,y1,right,top]);
  result[kind]=rects;[x0,y0,x1,y1]=[left,bottom,right,top];
 }
 return result;
}
export function pombalinoPaving(layout,street=true){
 if(layout.pavement==='granite-setts')return new THREE.Group(); // A calçada local faz parte da própria maqueta.
 const {L,W,pombalino}=layout,hu=L/2,hv=W/2,bounds=[-hu,-hv,hu,hv],sides=layout.streetSides||(pombalino==='gaveto'?['east','south']:['south']),bands=street?streetBands(bounds,sides):{sidewalk:[],curb:[],asphalt:[]},group=new THREE.Group();
 const court=layout.court?[layout.court.start,hv,layout.court.end,hv+layout.court.width]:null;
 const portuguese=layout.pavement!=='concrete';
 group.name=street?'Passeio em calçada portuguesa · meia rua':'Calçada portuguesa · saguão';group.userData.streetBase=street;
 function material(name,color,vertexColors=false){const m=new THREE.MeshStandardMaterial({name,color,roughness:.88,vertexColors});m.userData.surfaceRole='street';return m;}
 function boxes(name,rects,z0,z1,color){
  const items=rects.map(([x0,y0,x1,y1])=>{const g=new THREE.BoxGeometry(y1-y0,z1-z0,x1-x0);g.translate(-(y0+y1)/2,(z0+z1)/2,(x0+x1)/2);return g;});
  if(!items.length)return;
  const geometry=mergeGeometries(items,false);items.forEach(g=>g.dispose());const mesh=new THREE.Mesh(geometry,material(name,color));mesh.name=name;group.add(mesh);
 }
 boxes('Apoio da calçada',bands.sidewalk,-.28,-.015,'#9b988e');
 boxes('Asfalto · corte ao eixo',bands.asphalt,-.28,-.15,'#5b5e60');
 if(court)boxes('Apoio da calçada do saguão',[court],-.10,-.015,'#9b988e');
 if(street&&layout.yard){const depth=layout.yard.depth,walk=Math.min(1.15,L*.24);boxes('Logradouro · jardim',[[-hu,hv,hu,hv+depth]],-.25,-.012,'#8e9b71');boxes('Logradouro · lajetas de granito',[[-walk/2,hv,walk/2,hv+depth],[-hu,hv,hu,hv+.65]],-.012,.001,'#acaa99');}
 const curbSegments=[];
 for(const [x0,y0,x1,y1] of bands.curb){const alongX=x1-x0>y1-y0,length=alongX?x1-x0:y1-y0,n=Math.max(1,Math.ceil(length/.9));for(let i=0;i<n;i++){
  const a=i*length/n+.003,b=(i+1)*length/n-.003;
  curbSegments.push(alongX?[x0+a,y0,x0+b,y1]:[x0,y0+a,x1,y0+b]);
 }}
 boxes('Lancil segmentado · granito',curbSegments,-.28,.012,'#b3b0a5');
 function border(x,y,courtyard){if(courtyard){const d=Math.min(x-court[0],court[2]-x,y-court[1],court[3]-y);return d>.06&&d<.18;}if(!portuguese)return false;const distances=[];if(sides.includes('south'))distances.push([Math.abs(y-(-hv-sidewalk)),x]);if(sides.includes('north'))distances.push([Math.abs(y-(hv+sidewalk)),x]);if(sides.includes('east'))distances.push([Math.abs(x-(hu+sidewalk)),y]);if(sides.includes('west'))distances.push([Math.abs(x-(-hu-sidewalk)),y]);const [d,along]=distances.sort((a,b)=>a[0]-b[0])[0];return d>.06&&d<.19||Math.abs(d-(.82+.17*Math.sin(along*2*Math.PI/2.7)))<.075;}
 const white=['#c9c6b8','#d4d0c3','#ddd9ca','#e5e0d0','#d9d4c6','#eee9d9'].map(c=>new THREE.Color(c)),black=['#464742','#55564f','#65665f'].map(c=>new THREE.Color(c));
 let seed=27;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const positions=[],indices=[],colors=[];
 for(const [rect,courtyard] of [...bands.sidewalk.map(r=>[r,false]),...(court?[[court,true]]:[])]){const [x0,y0,x1,y1]=rect;const tileSize=portuguese||courtyard?stone:.48,nx=Math.max(1,Math.ceil((x1-x0)/tileSize)),ny=Math.max(1,Math.ceil((y1-y0)/tileSize)),dx=(x1-x0)/nx,dy=(y1-y0)/ny;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const x=x0+(i+.5)*dx,y=y0+(j+.5)*dy,hx=dx/2-.003,hy=dy/2-.003,z=-.002+random()*.006,palette=border(x,y,courtyard)?black:white,color=palette[Math.floor(random()*palette.length)],k=positions.length/3;
   for(const [a,b] of [[x-hx,y-hy],[x+hx,y-hy],[x+hx,y+hy],[x-hx,y+hy]]){positions.push(-b+(random()-.5)*.003,z,a+(random()-.5)*.003);colors.push(color.r,color.g,color.b);}
   indices.push(k,k+2,k+1,k,k+3,k+2);
  }
 }
 if(positions.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();const mesh=new THREE.Mesh(g,material(portuguese?'Calçada à portuguesa · mosaico de calcário e basalto':'Passeio · lajetas','#ffffff',true));mesh.name=portuguese?'Calçada à portuguesa':'Passeio em lajetas';group.add(mesh);}
 return group;
}
export function disposePaving(scene){
 scene?.traverse(object=>{if(object.isMesh&&object.material.userData.surfaceRole==='street'){object.geometry.dispose();object.material.dispose();}});
}
