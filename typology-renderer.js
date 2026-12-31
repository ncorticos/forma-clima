import * as THREE from './vendor/three/three.module.min.js';
import { mergeGeometries } from './vendor/three/BufferGeometryUtils.js';
import './encosto-letras.js?v=2.64.0';

const cache=new Map();
const world=([u,v,z])=>new THREE.Vector3(-v,z,u);
function extendRoof(faces,length,extension){
 if(!extension)return faces;
 const scale=1+extension/length;
 return faces.map(face=>{
  const [u,v,z]=face.normal,normal=new THREE.Vector3(u/scale,v,z).normalize().toArray();
  const points=face.points.map(([x,y,height])=>[length/2+(x-length/2)*scale,y,height]);
  return {...face,points,normal};
 });
}
function build(layout){
 const extra=globalThis.TypologyFeatures?.features(layout),{Z,floors,edges:allEdges,rects:allRects,roof:allRoof}=layout,style=extra?.style||layout.style,edges=extra?.replace?[]:allEdges,rects=extra?.replace?[]:allRects,roof=extra?.replace||extra?.flat?[]:extendRoof(allRoof,layout.L,extra?.roofExtension),groups=new Map(),materials=new Map(),h=Z/floors;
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
 for(const q of rects)for(let m=0;m<floors;m++){const margin=Math.min(.06,(q.u1-q.u0)/12,(q.v1-q.v0)/12);box(q.u0+margin,q.u1-margin,q.v0+margin,q.v1-margin,m*h-.05,m*h+.045,m===0?style.base:'#b6b9b2');}
 if(!extra?.replace)for(const c of layout.lightwells||(layout.lightwell?[layout.lightwell]:[]))box(c.u0,c.u1,c.v0,c.v1,-.08,.005,'#a59f8b','detail');
 for(const e of edges){
  const p=(t,z,d=0)=>[e.A[0]+e.du*t+e.normal[0]*d,e.A[1]+e.dv*t+e.normal[1]*d,z],L=e.length;
  function panel(t,r,z0,z1,d0,d1,color,metal=0,role='detail'){if(Math.min((r-t)*L,z1-z0,d1-d0)<.0005)return;solid([p(t,z0,d0),p(r,z0,d0),p(r,z0,d1),p(t,z0,d1),p(t,z1,d0),p(r,z1,d0),p(r,z1,d1),p(t,z1,d1)],color,metal,role);}
  const porto=style.detail==='porto',wall=e.court?style.side:porto?(e.party?style.party:e.street?style.wall:style.side):e.party?style.wall:e.k%2?style.side:style.wall,trim=style.trim,urban=!e.court&&(style.detail==='urban'||style.detail==='gaioleiro'||porto),gaio=!e.court&&style.detail==='gaioleiro';
  function markContact(poly,start,end,height,offset=.015){
   // nomenclatura de encosto: trama a 45° e contorno, incluindo o desvão da cobertura
   const at=([s,z])=>p(s/L,z,offset),ink='#4a4236',sides=poly.map((q,i)=>[q,poly[(i+1)%poly.length]]),high=Math.max(...poly.map(q=>q[1]));
   for(let c=start+1-Math.ceil(high);c<end;c++){const x=[];for(const [[a0,z0],[a1,z1]] of sides){const f=a0-z0-c,g=a1-z1-c;if(f>0!==g>0){const t=f/(f-g);x.push([a0+(a1-a0)*t,z0+(z1-z0)*t]);}}
    x.sort((q,r)=>q[0]-r[0]);for(let i=0;i+1<x.length;i+=2)if(x[i+1][0]-x[i][0]>.07)line(at(x[i]),at(x[i+1]),.022,ink,0,'encosto');}
   for(const [q,r] of sides)if(Math.hypot(r[0]-q[0],r[1]-q[1])>.02)line(at(q),at(r),.035,ink,0,'encosto');
   const palavra=globalThis.Encosto27(end-start,height);
   if(palavra){
    // à direita de quem olha; a exportação para o Blender é um espelho e pede layout.espelho
    const sinal=(layout.espelho?1:-1),[cx,cy]=palavra.cartela,pt=([x,y],d)=>p(((start+end)/2+sinal*x)/L,height*.55+y,d+offset-.015);
    polygon([pt([-cx,-cy],.05),pt([cx,-cy],.05),pt([cx,cy],.05),pt([-cx,cy],.05)],'#efe9d6',0,'encosto');
    for(const [a,b] of palavra.tracos)line(pt(a,.07),pt(b,.07),palavra.esp,ink,0,'encosto');
   }
  }
  if(e.party){
   panel(0,1,0,Z,-thickness,0,wall,0,'party');
   for(let i=0;i<e.profile.length-1;i++){const [t,z]=e.profile[i],[r,z1]=e.profile[i+1];if(Math.max(z,z1)>Z+.001)polygon([p(t,Z),p(r,Z),p(r,z1),p(t,z)],wall,0,'party');}
   markContact([[0,0],[L,0],...e.profile.map(([t,z])=>[t*L,Math.max(z,Z)]).reverse()],0,L,Z);
   continue;
  }
  if(e.contact){
   const {start,end,height}=e.contact;
   const a=start*L,b=end*L;
   panel(start,end,0,height,.034,.042,'#e9d9ad',0,'encosto');
   markContact([[a,0],[b,0],[b,height],[a,height]],a,b,height,.052);
  }
  function wallPiece(t,r,z0,z1){
   if(z1-z0<.001||r-t<.00001)return;panel(t,r,z0,z1,-thickness,0,wall,0,'wall');
   if(porto&&e.street&&z1>h){
    const pitch=.15,start=Math.max(z0,h),ink='#668f88';
    for(let j=Math.ceil(start/pitch);j*pitch<z1;j++){const z=j*pitch;panel(t,r,z,Math.min(z+.004,z1),.003,.008,'#d7dcd0',0,'cladding');}
    for(let j=Math.ceil(t*L/pitch);j*pitch<r*L;j++){const x=j*pitch/L;panel(x,Math.min(r,x+.004/L),start,z1,.003,.008,'#d7dcd0',0,'cladding');}
    for(let i=Math.ceil(t*L/(pitch*2));i*(pitch*2)+pitch<r*L;i++)for(let j=Math.ceil(start/(pitch*2));j*(pitch*2)+pitch<z1;j++){const x=(i*pitch*2+pitch*.5)/L,z=j*pitch*2+pitch*.5,half=pitch*.33;polygon([p(x-half/L,z,.010),p(x,z+half,.010),p(x+half/L,z,.010),p(x,z-half,.010)],ink,0,'cladding');}
   }
   if(style.detail==='medieval'&&z0<h){panel(t,r,z0,z1,0,.014,style.base,0,'cladding');}
   if(style.detail==='medieval'&&z0>=h&&e.street){for(let j=Math.ceil(t*L/.9);j*.9<r*L;j++){const x=j*.9/L;panel(x,Math.min(r,x+.045/L),z0,z1,0,.025,style.trim,0,'cladding');}}
   if(style.masonry==='guarda'||style.masonry==='castelo-mendo'){
    const pitch=.35,tones=style.masonry==='castelo-mendo'?['#aa9072','#b79a78','#a68764','#a58b6f','#9a7e61']:['#a69b83','#b6aa90','#a3977f','#aaa089','#9e927b'];
    for(let row=Math.floor(z0/pitch);row*pitch<z1;row++){
     const lo=Math.max(z0,row*pitch+.006),hi=Math.min(z1,(row+1)*pitch-.005);
     const shift=(row*13%18)*.035;
     for(let i=Math.floor((t*L-shift)/.63);i*.63+shift<r*L;i++){
      const left=Math.max(t,(i*.63+shift+.007)/L),right=Math.min(r,((i+1)*.63+shift-.005)/L);
      panel(left,right,lo,hi,0,.011+((i+60)%3)*.003,tones[((row+i+60)%5+5)%5],0,'cladding');
     }
    }
   }else
   if(style.detail==='stone')for(let course=Math.floor(z0/.45);course*.45<z1;course++){const z=course*.45,z2=Math.min(z1,z+.45);if(z>=z0)panel(t,r,z,z+.013,0,.012,style.base,0,'cladding');const start=course%2?.43:0;for(let x=Math.ceil((t*L-start)/.86)*.86+start;x<r*L;x+=.86)if(x>t*L+.015)panel(x/L,Math.min(r,(x+.012)/L),Math.max(z,z0),z2,0,.013,style.base,0,'cladding');}
   if(style.detail==='wood'||style.detail==='striped'){const pitch=(style.detail==='striped'?.46:.28)/L;for(let j=Math.ceil(t/pitch);j*pitch<r;j++){const a=j*pitch,b=Math.min(r,a+(style.detail==='striped'?pitch*.47:.012/L));if(b>a)panel(a,b,z0,z1,0,.008,style.detail==='striped'?style.trim:style.base,0,'cladding');}}
  }
  for(let m=0;m<floors;m++){
   const bottom=m*h,top=(m+1)*h,open=e.windows.filter(w=>w.floor===m+1),ticks=[0,1,...open.flatMap(w=>[w.t,w.r])].sort((a,b)=>a-b);
   for(let i=0;i<ticks.length-1;i++){
    const t=ticks[i],r=ticks[i+1],mid=(t+r)/2,window=open.find(w=>mid>w.t+1e-8&&mid<w.r-1e-8);
    if(window){wallPiece(t,r,bottom,window.bottom);wallPiece(t,r,window.top,top);}else wallPiece(t,r,bottom,top);
   }
   if(urban||style.detail==='blue'){
    const width=Math.min(.28/L,.08);panel(0,width,bottom,top,0,.022,trim);panel(1-width,1,bottom,top,0,.022,trim);
   }
   if(m===0)panel(0,1,0,Math.min(h*.10,.28),0,.025,style.base);
   else if(urban)panel(0,1,bottom-.04,bottom+.04,0,.035,style.base);
   if((gaio||porto&&e.street)&&m===0)for(let z=.42;z<top-.25;z+=.42)panel(0,1,z,z+.012,0,.023,style.base);
   for(const w of open){
    const width=(w.r-w.t)*L,wh=w.top-w.bottom,frame=Math.min(.085/L,(w.r-w.t)*.13),fz=Math.min(.075,wh*.12),d=.022;
    if(w.door){panel(w.t,w.r,w.bottom,w.top,-.017,.02,style.door||(porto?'#52655b':doorColor),0,'door');panel(w.t,w.t+frame,0,w.top,0,.055,trim);panel(w.r-frame,w.r,0,w.top,0,.055,trim);panel(w.t,w.r,w.top-fz,w.top,0,.055,trim);continue;}
    panel(w.t,w.r,w.bottom,w.top,-.03,.024,style.glass,0,'glass');
    const frameColor=style.frame||metal;panel(w.t,w.t+frame,w.bottom,w.top,d,.060,frameColor);panel(w.r-frame,w.r,w.bottom,w.top,d,.06,frameColor);
    panel(w.t,w.r,w.bottom,w.bottom+fz,d,.06,frameColor);panel(w.t,w.r,w.top-fz,w.top,d,.06,frameColor);
    const center=(w.t+w.r)/2;panel(center-frame*.23,center+frame*.23,w.bottom,w.top,.028,.065,trim);
    if(wh>1.3)panel(w.t,w.r,w.bottom+wh*.62-.015,w.bottom+wh*.62+.015,.028,.065,style.frame||trim);
    if(style.masonry==='castelo-mendo'&&e.k===2){
     panel(center-frame*.23,center+frame*.23,w.bottom,w.top,.065,.072,style.frame);
     for(const row of [1/3,2/3])panel(w.t,w.r,w.bottom+row*wh-.017,w.bottom+row*wh+.017,.035,.068,style.frame);
    }
    if(porto&&wh>1.3){panel(w.t,w.r,w.bottom+wh*.32-.012,w.bottom+wh*.32+.012,.028,.065,frameColor);}
    const border=Math.min(.14/L,(w.r-w.t)*.18),borderZ=Math.min(.14,wh*.15);
    if(style.detail!=='plain'&&!e.court){panel(Math.max(0,w.t-border),w.t,w.bottom-borderZ,w.top+borderZ,0,.075,trim);panel(w.r,Math.min(1,w.r+border),w.bottom-borderZ,w.top+borderZ,0,.075,trim);panel(w.t,w.r,w.top,w.top+borderZ,0,.075,trim);if(gaio){panel(Math.max(0,w.t-border*1.35),Math.min(1,w.r+border*1.35),w.top+borderZ,w.top+borderZ+.065,0,.105,trim);}}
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
  if(urban)panel(0,1,Z-.23,Z,.0,porto?.18:.14,trim);
  if(porto&&e.street){panel(0,1,Z-.14,Z-.055,0,.24,trim);panel(0,1,Z-.04,Z+.045,0,.27,style.roof);}
  if(gaio&&e.street){
   panel(0,1,Z-.06,Z+.35,-.10,.10,trim);panel(0,1,Z+.28,Z+.37,-.10,.16,style.base);
   // A narrow ceramic frieze and alternating glazed geometric motifs, a common Lisbon treatment.
   const bottom=Z-.44,top=Z-.25;panel(0,1,bottom,top,0,.065,'#e1e3cc');
   const n=Math.max(1,Math.round(L/.22));for(let i=0;i<n;i++){
    const t=i/n,r=(i+1)/n,c=(t+r)/2;
    polygon([p(c,bottom+.025,.068),p(r-.12/n,(bottom+top)/2,.068),p(c,top-.025,.068),p(t+.12/n,(bottom+top)/2,.068)],i%2?'#6c8c79':'#98b09a',0,'detail');
   }
  }
  if(style.detail==='parapet'&&!layout.roofType)panel(0,1,Z,Z+.30,-.10,.035,style.wall);
 }
 const serviceColors={'service-stone':'#d9c9a5','service-tile':'#a98c69','service-iron':'#343b3c'};
 for(const part of layout.serviceParts||[])for(const face of part.faces)polygon(face.map(i=>part.vertices[i]),serviceColors[part.material],part.material==='service-iron'?.55:0,'service');
 // Distinct roof materials and actual geometry, including all wings and courtyards.
 for(const face of roof){if(face.name.endsWith('frente'))continue;const p=face.points,wall=face.normal[2]<.1,zinc=style.mansardColor&&(!face.main||face.name.includes('inferior')),roofColor=zinc?style.mansardColor:style.roof;polygon(p,wall?style.wall:roofColor,zinc?.25:0,wall?'wall':'roof');
  if(!wall&&face.main&&layout.roofType&&p.length>=3){const a=p[0],b=p[1],c=p.at(-1),d=p.length===4?p[2]:p.at(-1),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const pitch=zinc?.55:style.detail==='porto'?.30:style.texture==='thatch'?.34:style.texture==='tile'?.34:style.texture==='slate'?.52:1.16,number=Math.max(1,Math.floor(length/pitch)),shade=new THREE.Color(roofColor).multiplyScalar(.78).getStyle();
   if(style.masonry==='guarda'||style.masonry==='castelo-mendo'){
    // Fileiras paralelas à pendente, recortadas pelos rincões.
    const vx=(b[0]-a[0])/length,vy=(b[1]-a[1])/length;
    const axis=q=>(q[0]-a[0])*vx+(q[1]-a[1])*vy;
    const n=Math.max(1,Math.floor(length/.22));
    for(let j=0;j<n;j++){
     const x=(j+.5)*length/n,hit=[];
     for(let i=0;i<p.length;i++){
      const q=p[i],r=p[(i+1)%p.length],u=axis(q),v=axis(r);
      if((x<u)===(x<v))continue;
      hit.push(q.map((val,k)=>val+(r[k]-val)*(x-u)/(v-u)+(k===2?.013:0)));
     }
     if(hit.length===2)line(hit[0],hit[1],.028,j%3===0?shade:roofColor,0,'roof-detail');
    }
   }else
   if(style.texture==='slate'&&!zinc){ // lajetas em fiadas desencontradas, de tons variados (não são juntas corridas, que parecem chapa)
    const top=p.length>2?c:a,rows=Math.max(3,Math.round(Math.hypot(top[0]-a[0],top[1]-a[1],top[2]-a[2])/.3)),tones=[.84,1,.93,1.12,.9].map(k=>new THREE.Color(roofColor).multiplyScalar(k).getStyle());
    const mix=(u,v,t)=>u.map((x,k)=>x+(v[k]-x)*t),at=(s,t,dz)=>{const q=mix(mix(a,top,t),mix(b,d,t),s);q[2]+=dz;return q};
    for(let j=0;j<rows;j++){const t0=j/rows,t1=(j+.93)/rows,w=Math.hypot(...mix(a,top,t0).map((x,k)=>x-mix(b,d,t0)[k])),n=Math.max(1,Math.round(w/.4));
     for(let i=0;i<=n;i++){const s0=Math.max(0,(i-(j%2)/2)/n),s1=Math.min(1,(i+1-(j%2)/2)/n-.012);if(s1<=s0)continue;
      polygon([at(s0,t0,.024),at(s1,t0,.024),at(s1,t1,.012),at(s0,t1,.012)],tones[(i*7+j*3+i*j)%tones.length],0,'roof-detail');}}
   }else for(let m=1;m<number;m++){const t=m/number,q=a.map((v,k)=>v+(b[k]-v)*t),r=c.map((v,k)=>v+(d[k]-v)*t);q[2]+=.018;r[2]+=.018;line(q,r,style.texture==='thatch'?.024:style.texture==='tile'?.028:.013,style.texture==='tile'?new THREE.Color(roofColor).multiplyScalar(.9).getStyle():shade,0,'roof-detail');}
   if((style.detail==='gaioleiro'||style.detail==='porto')&&!zinc){const rows=Math.max(1,Math.floor(Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/.43)),tone=new THREE.Color(roofColor).multiplyScalar(.91).getStyle();for(let j=1;j<rows;j++){const t=j/rows,q=a.map((v,k)=>v+(c[k]-v)*t),r=b.map((v,k)=>v+(d[k]-v)*t);q[2]+=.020;r[2]+=.020;line(q,r,.007,tone,0,'roof-detail');}}

  }
 }
 // Beirado: o telhado avança além da parede no prolongamento da água, com sub-beira caiada e
 // bocas de telha (capa e bica). Só desenho; as áreas de cobertura continuam a ser as do cálculo.
 // Platibandas (gaioleiro, açoteia), mansardas e o Porto (cornija própria) não o levam.
 if(layout.roofType&&layout.overhang>0&&!['porto','gaioleiro','parapet'].includes(style.detail)&&layout.roofName!=='Mansarda'){
  const tile=style.texture==='tile',thatch=style.texture==='thatch',o=Math.min(.6,Math.max(tile?.25:.15,layout.overhang)),party=edges.filter(e=>e.party);
  const onParty=(x,y)=>party.some(e=>{const t=((x-e.A[0])*e.du+(y-e.A[1])*e.dv)/(e.du*e.du+e.dv*e.dv);return t>-.01&&t<1.01&&Math.hypot(e.A[0]+e.du*t-x,e.A[1]+e.dv*t-y)<.2;});
  for(const face of roof){
   const P=face.points,n=face.normal;if(!face.main||face.name.endsWith('frente')||n[2]<.1)continue;
   const tan=Math.hypot(n[0],n[1])/n[2],top=Math.max(...P.map(p=>p[2]));
   for(let i=0;i<P.length;i++){
    const a=P[i],b=P[(i+1)%P.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(len<.2||Math.abs(a[2]-b[2])>.01||a[2]>Z+.13||top<a[2]+.05||onParty((a[0]+b[0])/2,(a[1]+b[1])/2))continue;
    let dx=(b[1]-a[1])/len,dy=(a[0]-b[0])/len;const c=P.reduce((q,p)=>[q[0]+p[0]/P.length,q[1]+p[1]/P.length],[0,0]);
    if(dx*((a[0]+b[0])/2-c[0])+dy*((a[1]+b[1])/2-c[1])<0){dx=-dx;dy=-dy;}
    const at=(p,d,dz=0)=>[p[0]+dx*d,p[1]+dy*d,p[2]-d*tan+dz];
    // meia esquadria: prolonga o lado vizinho (rincão) até à linha do beirado
    const out=(p,q)=>{const h=(p[0]-q[0])*dx+(p[1]-q[1])*dy;if(h<.05)return at(p,o);const k=o/h;return [p[0]+(p[0]-q[0])*k,p[1]+(p[1]-q[1])*k,p[2]-o*tan];};
    const A=out(a,P[(i+P.length-1)%P.length]),B=out(b,P[(i+2)%P.length]),low=p=>[p[0],p[1],p[2]-(thatch?.14:.05)];
    polygon([a,b,B,A],style.roof,0,'roof');polygon([low(a),low(b),low(B),low(A)],thatch?style.roof:style.trim,0,'roof');polygon([A,B,low(B),low(A)],style.roof,0,'roof');
    if(!tile)continue;
    const sub=o*.55,under=p=>at(p,sub,-.05),base=p=>[p[0],p[1],p[2]-sub*tan-.13],foot=p=>[p[0]+dx*sub,p[1]+dy*sub,p[2]-sub*tan-.13];
    for(const q of [[base(a),base(b),foot(b),foot(a)],[foot(a),foot(b),under(b),under(a)]])polygon(q,'#f4f0e6',0,'roof-detail');
    const total=Math.hypot(B[0]-A[0],B[1]-A[1]),count=Math.max(1,Math.round(total/.24));
    for(let j=0;j<count;j++){const t=(j+.5)/count,q=A.map((v,k)=>v+(B[k]-v)*t),r=at(q,-o*.9);q[2]+=.012;r[2]+=.012;line(at(q,.035),r,.045,style.roof,0,'roof-detail');}
   }
  }
 }
 for(const d of extra?.replace?[]:layout.dormers){
  const p=(s,t,z)=>d.ux?[d.u+d.sign*t,d.v+s,z]:[d.u+s,d.v+d.sign*t,z],z=d.z,top=z+d.ht,gw=d.glassHalf,lo=d.glassBottom,hi=d.glassTop,dormWall=d.gaioleiro?style.mansardColor:style.wall,dormSide=d.gaioleiro?style.mansardColor:style.side;
  polygon([p(-d.w,0,z),p(-gw,0,z),p(-gw,0,top),p(-d.w,0,top)],dormWall,0,'wall');polygon([p(gw,0,z),p(d.w,0,z),p(d.w,0,top),p(gw,0,top)],dormWall,0,'wall');
  polygon([p(-gw,0,z),p(gw,0,z),p(gw,0,lo),p(-gw,0,lo)],dormWall,0,'wall');polygon([p(-gw,0,hi),p(gw,0,hi),p(gw,0,top),p(-gw,0,top)],dormWall,0,'wall');
  polygon([p(-gw,.012,lo),p(gw,.012,lo),p(gw,.012,hi),p(-gw,.012,hi)],style.glass,0,'glass');line(p(0,.026,lo),p(0,.026,hi),.025,style.trim);line(p(-gw,.026,lo),p(gw,.026,lo),.025,style.trim);
  if(d.gaioleiro){polygon([p(-d.w,0,top),p(d.w,0,top),p(0,0,top+d.rr)],style.trim,0,'detail');
   for(const side of [-1,1])line(p(side*(gw+.05),.04,lo-.05),p(side*(gw+.05),.04,hi+.09),.055,style.trim);
   line(p(-gw-.05,.04,hi+.07),p(gw+.05,.04,hi+.07),.05,style.trim);line(p(-gw-.05,.04,lo-.05),p(gw+.05,.04,lo-.05),.05,style.trim);}
  for(const s of [-d.w,d.w])polygon([p(s,0,z),p(s,-(d.pw||d.p),z),p(s,-(d.pw||d.p),top),p(s,0,top)],dormSide,0,'wall');
 }
 // Roof elements of urban vernacular houses are preserved in the 3D presentation.
 if(style.roofFeature==='olhao'&&!layout.roofType){
  const l=Math.min(layout.L*.38,2.1),w=Math.min(layout.W*.32,2.3),u=layout.L/2-l/2-.16,v=layout.W/2-w/2-.16,z=Z+.2,top=z+1.65;
  box(u-l/2,u+l/2,v-w/2,v+w/2,Z,top,style.wall,'roof-detail');
  box(u-l/2-.08,u+l/2+.08,v-w/2-.08,v+w/2+.08,top,top+.08,style.base,'roof-detail');
  box(u-l*.30,u+l*.30,v-w/2-.01,v-w/2+.01,z+.45,z+1.25,style.glass,'roof-detail');
  for(const [a,b,c,d] of [[u-l/2,u+l/2,v-w/2,v-w/2+.09],[u-l/2,u+l/2,v+w/2-.09,v+w/2],[u-l/2,u-l/2+.09,v-w/2,v+w/2],[u+l/2-.09,u+l/2,v-w/2,v+w/2]])box(a,b,c,d,top,top+.35,style.wall,'roof-detail');
 }
 if(style.roofFeature==='avista'&&layout.roofType){
  const l=Math.min(layout.L*.35,2.5),w=Math.min(layout.W*.35,2.5),u=0,v=-layout.W*.10,base=Z,top=Z+layout.rise+1.6;
  box(u-l/2,u+l/2,v-w/2,v+w/2,base,top,style.wall,'roof-detail');
  for(const sign of [-1,1]){
   box(u-l/2+ .22,u+l/2-.22,v+sign*w/2-.014,v+sign*w/2+.014,top-.99,top-.23,style.glass,'roof-detail');
   box(u+sign*l/2-.014,u+sign*l/2+.014,v-w/2+.22,v+w/2-.22,top-.99,top-.23,style.glass,'roof-detail');
  }
  const a=u-l/2-.14,b=u+l/2+.14,c=v-w/2-.14,d=v+w/2+.14,peak=[u,v,top+Math.min(l,w)*.38];
  for(const edge of [[[a,c,top],[b,c,top]],[[b,c,top],[b,d,top]],[[b,d,top],[a,d,top]],[[a,d,top],[a,c,top]]])polygon([...edge,peak],style.roof,0,'roof-detail');
 }
 if(layout.lantern){
  const {u,v,radius:r,base,eave,top}=layout.lantern,N=8,point=(i,z,f=1)=>[u+r*f*Math.cos(2*Math.PI*i/N),v+r*f*Math.sin(2*Math.PI*i/N),z];
  for(let i=0;i<N;i++){
   const j=i+1,curb=base+(eave-base)*.46;
   polygon([point(i,base),point(j,base),point(j,curb),point(i,curb)],'#a59175',0,'roof-detail');
   polygon([point(i,curb),point(j,curb),point(j,eave),point(i,eave)],'#9cb9b7',0,'roof-detail');
   polygon([point(i,eave),point(j,eave),[u,v,top]],'#a7c7c6',0,'roof-detail');
   line(point(i,curb),point(i,eave),.022,'#596359',.45,'roof-detail');
   line(point(i,eave),[u,v,top],.022,'#596359',.45,'roof-detail');
   line(point(i,eave),point(j,eave),.035,'#596359',.45,'roof-detail');
  }
 }
 for(const c of extra&&(extra.replace||extra.flat||extra.noChimney)?[]:layout.chimneys||[]){
  const {u,v,width:w,depth:d,z0,z1,type}=c,finish=type==='porto'?'#ded2ba':type==='brick'?'#ad765a':type==='algarvia'||type==='large'?'#eee8d8':style.wall;
  if(type==='algarvia'){
   const radius=Math.min(w,d)*.45,stem=z1-.36;
   const shaft=new THREE.CylinderGeometry(radius,radius,z1-z0-.36,12,1);shaft.translate(-v,(stem+z0)/2,u);add(shaft,mat(finish));
   for(let i=0;i<8;i++){const a=i*Math.PI/4;line([u+radius*Math.cos(a),v+radius*Math.sin(a),stem],[u+radius*Math.cos(a),v+radius*Math.sin(a),z1],.035,finish);}
   const cap=new THREE.CylinderGeometry(.04,radius*1.25,.25,12,1);cap.translate(-v,z1+.12,u);add(cap,mat(finish));
  }else{
   box(u-w/2,u+w/2,v-d/2,v+d/2,z0,z1,finish);
   box(u-w/2-.07,u+w/2+.07,v-d/2-.07,v+d/2+.07,z1,z1+.1,type==='brick'||type==='porto'?'#995139':style.trim);
   box(u-w*.31,u+w*.31,v-d*.31,v+d*.31,z1+.101,z1+.116,'#34302b');
  }
 }
 if(extra){
  // O corpo sobe para assentar em palafitas ou embasamento; os traços já vêm cotados.
  if(extra.lift)for(const items of groups.values())for(const g of items)g.translate(0,extra.lift,0);
  for(const p of extra.prims){
   if(p.t==='poly')polygon(p.pts,p.c,0,p.role);
   else if(p.t==='line')line(p.a,p.b,p.r,p.c);
   else{const g=new THREE.CylinderGeometry(p.r1,p.r0,p.z1-p.z0,p.seg,1,p.open);g.translate(-p.v,(p.z0+p.z1)/2,p.u);add(g,mat(p.c));}
  }
 }
 const group=new THREE.Group();group.name='Modular '+layout.key;
 for(const [material,items] of groups){const g=mergeGeometries(items,false);items.forEach(item=>item.dispose());if(!g)throw Error('Modular geometry merge failed');const m=new THREE.Mesh(g,material);m.name=material.name;group.add(m);}
 return group;
}
export function typologyModel(layout){
 if(!cache.has(layout.key)){cache.set(layout.key,build(layout));if(cache.size>7){const [key,model]=cache.entries().next().value;if(key!==layout.key){cache.delete(key);model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}}}
 return cache.get(layout.key).clone(true);
}
