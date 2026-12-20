import * as THREE from './vendor/three/three.module.min.js';
import { mergeGeometries } from './vendor/three/BufferGeometryUtils.js';

const cache=new Map();
const world=([u,v,z])=>new THREE.Vector3(-v,z,u);
function build(layout){
 const {style,Z,floors,edges,rects,roof}=layout,groups=new Map(),materials=new Map(),h=Z/floors;
 // The same finish can occur on a primary surface and on its trim. Keep the
 // physical role independent of its colour so the analysis can preserve details.
 function mat(color,metal=0,role='detail'){
  const key=role+'|'+color+'|'+metal;
  if(!materials.has(key)){
   const material=new THREE.MeshStandardMaterial({name:'typology '+key,color,metalness:metal,roughness:metal?.5:.84,side:THREE.DoubleSide});
   material.userData.surfaceRole=role;materials.set(key,material);
  }
  return materials.get(key);
 }
 function add(geometry,material){
  for(const name of Object.keys(geometry.attributes))if(name!=='position'&&name!=='normal')geometry.deleteAttribute(name);
  if(!geometry.index)geometry.setIndex(Array.from({length:geometry.getAttribute('position').count},(_,i)=>i));
  if(!groups.has(material))groups.set(material,[]);groups.get(material).push(geometry);
 }
 function polygon(points,color,metal=0,role='detail'){
  if(points.length<3)return;const vertices=[];for(let i=1;i<points.length-1;i++)vertices.push(...world(points[0]).toArray(),...world(points[i]).toArray(),...world(points[i+1]).toArray());
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,mat(color,metal,role));
 }
 function solid(points,color,metal=0,role='detail'){const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];for(const f of faces)polygon(f.map(i=>points[i]),color,metal,role);}
 function box(u0,u1,v0,v1,z0,z1,color,role='detail'){
  if(Math.min(u1-u0,v1-v0,z1-z0)<=.0005)return;
  const g=new THREE.BoxGeometry(v1-v0,z1-z0,u1-u0);g.translate(-(v0+v1)/2,(z0+z1)/2,(u0+u1)/2);add(g,mat(color,0,role));
 }
 function line(a,b,r,color,metal=0,role='detail'){const p=world(a),q=world(b),d=q.clone().sub(p);if(d.length()<.012)return;const g=new THREE.CylinderGeometry(r,r,d.length(),5,1);g.applyMatrix4(new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)));add(g,mat(color,metal,role));}
 const thickness=Math.min(.26,Math.min(layout.L,layout.W)*.08),metal='#35434a',doorColor=style.detail==='plain'?'#426889':'#6d5f4f';
 for(const q of rects)for(let m=0;m<floors;m++)box(q.u0,q.u1,q.v0,q.v1,m*h-.05,m*h+.045,m===0?style.base:'#b6b9b2');
 for(const e of edges){
  const p=(t,z,d=0)=>[e.A[0]+e.du*t+e.normal[0]*d,e.A[1]+e.dv*t+e.normal[1]*d,z],L=e.length;
  function panel(t,r,z0,z1,d0,d1,color,metal=0,role='detail'){if(Math.min((r-t)*L,z1-z0,d1-d0)<.0005)return;solid([p(t,z0,d0),p(r,z0,d0),p(r,z0,d1),p(t,z0,d1),p(t,z1,d0),p(r,z1,d0),p(r,z1,d1),p(t,z1,d1)],color,metal,role);}
  const wall=e.k%2?style.side:style.wall,trim=style.trim;
  function wallPiece(t,r,z0,z1){
   if(z1-z0<.001||r-t<.00001)return;panel(t,r,z0,z1,-thickness,0,wall,0,'wall');
   if(style.detail==='stone')for(let course=Math.floor(z0/.45);course*.45<z1;course++){const z=course*.45,z2=Math.min(z1,z+.45);if(z>=z0)panel(t,r,z,z+.013,0,.012,style.base,0,'cladding');const start=course%2?.43:0;for(let x=Math.ceil((t*L-start)/.86)*.86+start;x<r*L;x+=.86)if(x>t*L+.015)panel(x/L,Math.min(r,(x+.012)/L),Math.max(z,z0),z2,0,.013,style.base,0,'cladding');}
   if(style.detail==='wood'||style.detail==='striped'){const pitch=(style.detail==='striped'?.46:.28)/L;for(let j=Math.ceil(t/pitch);j*pitch<r;j++){const a=j*pitch,b=Math.min(r,a+(style.detail==='striped'?pitch*.47:.012/L));if(b>a)panel(a,b,z0,z1,0,.008,style.detail==='striped'?style.trim:style.base,0,'cladding');}}
  }
  for(let m=0;m<floors;m++){
   const bottom=m*h,top=(m+1)*h,open=e.windows.filter(w=>w.floor===m+1),ticks=[0,1,...open.flatMap(w=>[w.t,w.r])].sort((a,b)=>a-b);
   for(let i=0;i<ticks.length-1;i++){
    const t=ticks[i],r=ticks[i+1],mid=(t+r)/2,window=open.find(w=>mid>w.t+1e-8&&mid<w.r-1e-8);
    if(window){wallPiece(t,r,bottom,window.bottom);wallPiece(t,r,window.top,top);}else wallPiece(t,r,bottom,top);
   }
   if(style.detail==='urban'||style.detail==='blue'){
    const width=Math.min(.28/L,.08);panel(0,width,bottom,top,0,.022,trim);panel(1-width,1,bottom,top,0,.022,trim);
   }
   if(m===0)panel(0,1,0,Math.min(h*.10,.28),0,.025,style.base);
   else if(style.detail==='urban')panel(0,1,bottom-.04,bottom+.04,0,.035,style.base);
   for(const w of open){
    const width=(w.r-w.t)*L,wh=w.top-w.bottom,frame=Math.min(.085/L,(w.r-w.t)*.13),fz=Math.min(.075,wh*.12),d=.022;
    if(w.door){panel(w.t,w.r,w.bottom,w.top,-.017,.02,doorColor,0,'door');panel(w.t,w.t+frame,0,w.top,0,.055,trim);panel(w.r-frame,w.r,0,w.top,0,.055,trim);panel(w.t,w.r,w.top-fz,w.top,0,.055,trim);continue;}
    panel(w.t,w.r,w.bottom,w.top,-.03,.024,style.glass,0,'glass');
    panel(w.t,w.t+frame,w.bottom,w.top,d,.060,metal);panel(w.r-frame,w.r,w.bottom,w.top,d,.06,metal);
    panel(w.t,w.r,w.bottom,w.bottom+fz,d,.06,metal);panel(w.t,w.r,w.top-fz,w.top,d,.06,metal);
    const center=(w.t+w.r)/2;panel(center-frame*.23,center+frame*.23,w.bottom,w.top,.028,.065,trim);
    if(wh>1.3)panel(w.t,w.r,w.bottom+wh*.62-.015,w.bottom+wh*.62+.015,.028,.065,trim);
    const border=Math.min(.14/L,(w.r-w.t)*.18),borderZ=Math.min(.14,wh*.15);
    if(style.detail!=='plain'){panel(Math.max(0,w.t-border),w.t,w.bottom-borderZ,w.top+borderZ,0,.075,trim);panel(w.r,Math.min(1,w.r+border),w.bottom-borderZ,w.top+borderZ,0,.075,trim);panel(w.t,w.r,w.top,w.top+borderZ,0,.075,trim);}
    panel(Math.max(0,w.t-border),Math.min(1,w.r+border),w.bottom-.05,w.bottom,0,.12,trim);
    if(w.balcony&&m>0){const l=Math.max(0,w.t-.3/L),r=Math.min(1,w.r+.3/L),depth=.43,z=w.bottom;
     panel(l,r,z-.11,z,0,depth,trim);line(p(l,z+.90,depth),p(r,z+.90,depth),.025,metal,.65);
     const count=Math.max(1,Math.round((r-l)*L/.14));for(let j=0;j<=count;j++){const t=l+(r-l)*j/count;line(p(t,z,depth),p(t,z+.9,depth),.009,metal,.65);}
     line(p(l,z+.90,0),p(l,z+.90,depth),.02,metal,.65);line(p(r,z+.90,0),p(r,z+.90,depth),.02,metal,.65);
    }
   }
   if(e.shadeDepth>0&&open.some(w=>!w.door)){const z=Math.min(top-.04,Math.max(...open.filter(w=>!w.door).map(w=>w.top))+.12);panel(0,1,z,z+.09,0,e.shadeDepth,'#acb8bd');}
  }
  for(let i=0;i<e.profile.length-1;i++){const [t,z]=e.profile[i],[r,z1]=e.profile[i+1];if(Math.max(z,z1)>Z+.001)polygon([p(t,Z),p(r,Z),p(r,z1),p(t,z)],wall,0,'wall');}
  if(style.detail==='urban')panel(0,1,Z-.23,Z,.0,.14,trim);
  if(style.detail==='parapet'&&!layout.roofType)panel(0,1,Z,Z+.30,-.10,.035,style.wall);
 }
 // Distinct roof materials and actual geometry, including all wings and courtyards.
 for(const face of roof){if(face.name.endsWith('frente'))continue;const p=face.points,wall=face.normal[2]<.1;polygon(p,wall?style.wall:style.roof,0,wall?'wall':'roof');
  if(!wall&&face.main&&layout.roofType&&p.length>=3){const a=p[0],b=p[1],c=p.at(-1),d=p.length===4?p[2]:p.at(-1),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const pitch=style.texture==='thatch'?.34:['tile','slate'].includes(style.texture)?.52:1.16,number=Math.max(1,Math.floor(length/pitch)),shade=new THREE.Color(style.roof).multiplyScalar(.78).getStyle();
   for(let m=1;m<number;m++){const t=m/number,q=a.map((v,k)=>v+(b[k]-v)*t),r=c.map((v,k)=>v+(d[k]-v)*t);q[2]+=.018;r[2]+=.018;line(q,r,style.texture==='thatch'?.024:.013,shade,0,'roof-detail');}
  }
 }
 for(const d of layout.dormers){
  const p=(s,t,z)=>d.ux?[d.u+d.sign*t,d.v+s,z]:[d.u+s,d.v+d.sign*t,z],z=d.z,top=z+d.ht,gw=d.glassHalf,lo=d.glassBottom,hi=d.glassTop;
  polygon([p(-d.w,0,z),p(-gw,0,z),p(-gw,0,top),p(-d.w,0,top)],style.wall,0,'wall');polygon([p(gw,0,z),p(d.w,0,z),p(d.w,0,top),p(gw,0,top)],style.wall,0,'wall');
  polygon([p(-gw,0,z),p(gw,0,z),p(gw,0,lo),p(-gw,0,lo)],style.wall,0,'wall');polygon([p(-gw,0,hi),p(gw,0,hi),p(gw,0,top),p(-gw,0,top)],style.wall,0,'wall');
  polygon([p(-gw,.012,lo),p(gw,.012,lo),p(gw,.012,hi),p(-gw,.012,hi)],style.glass,0,'glass');line(p(0,.026,lo),p(0,.026,hi),.025,style.trim);line(p(-gw,.026,lo),p(gw,.026,lo),.025,style.trim);
  for(const s of [-d.w,d.w])polygon([p(s,0,z),p(s,-d.p,z),p(s,-d.p,top),p(s,0,top)],style.side,0,'wall');
 }
 if(style.chimney&&layout.roofType){const q=rects[0],u=(q.u0+q.u1)*.5,v=(q.v0+q.v1)*.5,top=Math.max(Z,...roof.filter(p=>p.main).flatMap(p=>p.points.map(q=>q[2])));box(u-.27,u+.27,v-.27,v+.27,top-.65,top+.80,style.wall);box(u-.36,u+.36,v-.36,v+.36,top+.70,top+.82,style.trim);}
 const group=new THREE.Group();group.name='Modular '+layout.key;
 for(const [material,items] of groups){const g=mergeGeometries(items,false);items.forEach(item=>item.dispose());if(!g)throw Error('Modular geometry merge failed');const m=new THREE.Mesh(g,material);m.name=material.name;group.add(m);}
 return group;
}
export function typologyModel(layout){
 if(!cache.has(layout.key)){cache.set(layout.key,build(layout));if(cache.size>7){const [key,model]=cache.entries().next().value;if(key!==layout.key){cache.delete(key);model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}}}
 return cache.get(layout.key).clone(true);
}
