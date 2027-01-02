/* Shared facade modules and roof volumes for the architectural catalogue and
 * global building-shape families. Coordinates use local u,v,z metres. */
(function(root){
 'use strict';
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const bayCount=(length,pitch)=>Math.max(1,Math.round(length/Math.max(.35,pitch)));
 function generic(length,entry,wwr,floors,height){
  const h=height/floors,ratio=clamp(Number(wwr)||0,0,.7),glassHeight=Math.min(.82,Math.max(.50,ratio/.85))*h,required=Math.ceil(ratio*length*h/(glassHeight*1.95)-1e-8),base=Math.max(bayCount(length,3.2),required),n=entry?Math.max(2,2*Math.ceil(base/2)):base,windows=[];
  const half=ratio*h/(glassHeight*n*2),inset=Math.min(.06/length,.05/n);
  const doorWidth=Math.min(.95,length*.3),door=entry?{t:.5-doorWidth/length*.44,r:.5+doorWidth/length*.52,top:Math.min(2.2,h*.87)}:null;
  for(let m=0;m<floors;m++)for(let j=0;j<n;j++){
   const center=(j+.5)/n;let t=Math.max(j/n+inset,center-half),r=Math.min((j+1)/n-inset,center+half);
   const bottom=m*h+(h-glassHeight)/2,top=bottom+glassHeight;
   if(m===0&&door&&bottom<door.top){if(center<.5)r=Math.min(r,door.t-inset);else t=Math.max(t,door.r+inset);}
   if(r-t>1e-8)windows.push({t,r,bottom,top,j,m});
  }
  return {windows,n,h,door};
 }
 function vernacularCount(length,facade,cls){
  const target=clamp(Number(facade.targetWwr??facade.wwr)||0,0,.65);if(!(length>0)||target<=.004)return 0;
  const ph=facade.porto?.72:facade.gaioleiro?.68:cls==='urb'?.62:cls==='sal'?.45:.55,glassFraction=Math.min(.82,Math.max(ph,target/.80)),pitch=facade.pitch||facade.length/Math.max(1,facade.units||1),widthLimit=facade.widthLimit||1.25;
  return Math.min(Math.max(1,Math.floor(length/.42)),Math.max(bayCount(length,pitch),Math.ceil(target*length/(glassFraction*widthLimit)-1e-8)));
 }
 function vernacular(length,n,h,facade,cls){
  const rows=Array.from({length:n},()=>[]),target=clamp(Number(facade.targetWwr??facade.wwr)||0,0,.65),entry=facade.entry??facade.j===2;
  if(facade.party||!(length>0)||!(facade.length>0))return rows;
  const units=vernacularCount(length,facade,cls);
  const doorUnits=units||1;
  for(let m=0;m<n;m++){
   const nobre=cls==='urb'&&n>=3&&m===1||!!facade.balcony&&n>=2&&m===1||!!(facade.gaioleiro||facade.porto)&&!!facade.street&&m===2;
   const ph=nobre?.80:facade.porto?.72:facade.gaioleiro?.68:cls==='urb'?.62:cls==='sal'?.45:.55;
   const wh=Math.min(.82,Math.max(ph,target/.80))*h;
   const margin=Math.min(.10,length/(Math.max(1,units)*8)),spacing=length/doorUnits,ww=Math.max(0,Math.min(spacing-2*margin,facade.widthLimit||1.25,target*length*h/(Math.max(1,units)*wh)));
   const doors=[];
   if(m===0&&entry)for(let j=0;j<doorUnits;j++)if(facade.porto?j===0:cls==='urb'?j%2===0:j===Math.floor((doorUnits-1)/2))doors.push(j);
   const bottom=m*h+(nobre?.05*h:Math.max(.04*h,Math.min(.30*h,h-wh-.06*h))),top=Math.min((m+1)*h-.04*h,bottom+wh);
   for(let j=0;j<doorUnits;j++){
    const cx=(j+.5)*spacing,door=doors.includes(j),width=door?Math.min(1.13,spacing*.72,Math.max(.70,ww*1.1)):ww;
    if(!door&&(!units||width<=.035))continue;
    const z=door?0:bottom,height=door?Math.min(.84*h,2.4):top-bottom;
    rows[m].push({cx,width,height,bottom:z,door,nobre,arched:false,arc:0,story:m});
   }
  }
  return rows;
 }
 function facadePitch(length,units,fallback=3.2){return units>0?length/units:fallback;}
 function style(cls,key='',name=''){
  const desc=(key+' '+name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const s=cls==='urb'?{wall:'#efdfb9',side:'#d3c196',trim:'#f8f3e4',base:'#c3b79f',roof:'#bd7955',glass:'#8da7b7',detail:'urban',texture:'tile'}:cls==='sal'?{wall:'#fbfaf6',side:'#e1e3e0',trim:'#86aac4',base:'#d4d9db',roof:'#bc805f',glass:'#92adbd',detail:'blue',texture:'tile'}:{wall:'#f6f6f3',side:'#e1e6e6',trim:'#fbfbf8',base:'#b9c1c2',roof:'#c68f72',glass:'#90aabb',detail:'plain',texture:'tile'};
  if(!key){s.roof='#dbe0de';s.side='#e3e7e5';s.texture='seam';}
  if(/colmo|colmad/.test(desc)){s.roof='#b19a65';s.texture='thatch';}
  if(/xisto|lousa|granito|calcario|foiaite|pedra seca/.test(desc)){s.wall=/xisto|lousa/.test(desc)?'#9a8876':'#bcb6a6';s.side='#8e887b';s.trim='#d9d4c6';s.base='#9b9180';s.detail='stone';if(/lousa/.test(desc)&&s.texture!=='thatch'){s.roof='#7c7670';s.texture='slate';}}
  if(/taipa/.test(desc)){s.wall='#eee0c7';s.side='#d4c5ac';s.trim='#f8efd9';}
  if(/palheiro|madeira do litoral|costa nova/.test(desc)){s.wall='#e6d9c1';s.side='#c2b59b';s.trim='#f3eee1';s.detail=/costa nova/.test(desc)?'striped':'wood';if(s.detail==='striped'){s.wall='#6e91a5';s.side='#648193';s.base='#537485';}s.roof='#bc7857';}
  if(/acoteia|platibanda/.test(desc))s.detail='parapet';
  s.balcony=/balcao|varanda/.test(desc);
  if(/^pt-anos40/.test(key)){Object.assign(s,{wall:'#e6c58f',side:'#d6b47f',trim:'#f4eee0',base:'#b4ac9c',roof:'#b06a4a',detail:'urban',chimney:'rectangular'});return s;}
  if(/^pt-(torre|bloco)-porto/.test(key)){Object.assign(s,{wall:'#9c5443',side:'#87473a',trim:'#d6d2c8',base:'#a8a49a',roof:'#a9614a',glass:'#5f7886',detail:'plain',balcony:false,chimney:null});return s;}
  if(key==='pt-castelo-mendo-largo')return {...s,wall:'#a48c6e',side:'#9b8366',base:'#84715b',trim:'#bfaa8b',
   masonry:'castelo-mendo',door:'#614348',frame:'#ece8df',roof:'#a85537',glass:'#526369',detail:'stone',texture:'tile',balcony:false,chimney:null};
  if(key==='pt-montesinho-alpendre')return {...s,wall:'#a3998a',side:'#978e80',base:'#7d7366',trim:'#bcb19e',
   masonry:'montesinho',frame:'#6a4a30',roof:'#484b4f',glass:'#52666a',detail:'stone',texture:'slate',balcony:false,chimney:'rectangular'};
  if(key==='pt-guarda-alpendre')return {...s,wall:'#a69b83',side:'#9a8f79',base:'#807665',trim:'#c5b99d',
   masonry:'guarda',frame:'#554638',roof:'#a25a3c',glass:'#55483d',detail:'stone',texture:'tile',balcony:false,chimney:null};
  if(key==='pt-soajo'){Object.assign(s,{wall:'#b3ac9d',side:'#a19a8c',trim:'#d9d3c4',base:'#8b8578',roof:'#a8553c',balcony:false});return s;}
  if(key==='pt-alvalade-renda'){Object.assign(s,{wall:'#e8cf93',side:'#d8bd80',trim:'#f7f3e8',base:'#b4ac9c',roof:'#b25c42',detail:'urban',balcony:false,chimney:'rectangular'});return s;}
  if(key==='pt-bloco-coimbra50'){Object.assign(s,{wall:'#e8dcc0',side:'#d6c9ab',trim:'#fbfaf6',base:'#a8a49a',roof:'#b06347',detail:'plain',balcony:false,chimney:null});return s;}
  if(/^pt-(anos50|bloco-|torre-|banda-)/.test(key)){Object.assign(s,{wall:/torre/.test(key)?'#d9d3c4':/banda/.test(key)?'#e2c9a6':'#eeeae0',side:/torre/.test(key)?'#cbc4b4':/banda/.test(key)?'#cfb692':'#dcd7ca',trim:'#fbfaf6',base:'#a8a49a',glass:'#5f7886',detail:'plain',balcony:false,chimney:null});if(/banda/.test(key))s.roof='#a9614a';return s;}
  if(key==='pt-emigrante'){Object.assign(s,{wall:'#f3eedd',side:'#e4ddc8',trim:'#8d4a3a',base:'#8fa9b8',roof:'#b65a3c',glass:'#607684',detail:'plain',texture:'tile',chimney:'rectangular'});return s;}
  if(/^pt-porto-esguia/.test(key)){Object.assign(s,{wall:'#9ebbb4',side:'#d8cfbb',party:'#d8d1c4',trim:'#abab9e',base:'#92958c',roof:'#a75f3e',glass:'#52696b',frame:'#e6e9df',detail:'porto',texture:'tile',balcony:true,chimney:'porto'});return s;}
  if(/gaioleiro/.test(desc)){Object.assign(s,{wall:'#e4c990',side:'#ddc69a',trim:'#f0e2c7',base:'#b6a48b',roof:'#b76c4c',mansardColor:'#5c6268',glass:'#526874',detail:'gaioleiro',texture:'tile',balcony:true,chimney:'brick'});return s;}
  // Documented urban finishes, independent of the dimensions of each module.
  if(/^pt-(ale-|povoado)/.test(key))Object.assign(s,{wall:'#f7f5e9',side:'#eae7d8',trim:'#758f9e',base:'#758f9e',roof:'#b76f50',detail:'blue'});
  if(key==='pt-alg-pescadores')Object.assign(s,{wall:'#faf8ee',side:'#efede2',trim:'#bfc0b6',base:'#a4a59e',roof:'#cbb49b',detail:'parapet',roofFeature:'olhao'});
  if(key==='az-angra')Object.assign(s,{wall:'#f6f1e7',side:'#e8e4d7',trim:'#777e83',base:'#83857e',roof:'#b56842',detail:'urban',balcony:true});
  if(key==='md-funchal')Object.assign(s,{wall:'#f2eee2',side:'#e0d9c8',trim:'#888b7b',base:'#858477',roof:'#b56842',detail:'urban',roofFeature:'avista'});
  if(key==='pt-casa-corrente')Object.assign(s,{wall:'#eee8d7',side:'#c6bda8',base:'#989080',trim:'#897c68',roof:'#b97954',detail:'medieval'});
  if(key==='pt-tavira')Object.assign(s,{wall:'#f4f0e2',side:'#e9e3d1',trim:'#b0a088',base:'#b8b2a1',roof:'#b96d46',detail:'urban'});
  // Only documented traditions, or an explicit chimney in the catalogue name.
  if(/pt-alg-(taipa|acoteia|central|pescadores)|pt-tavira/.test(key))s.chimney='algarvia';
  else if(/pt-alentejo|pt-ale-|pt-povoado|pt-monte-patio|pt-cercal|pt-sado-taipa/.test(key))s.chimney='large';
  else if(/az-(abarracada|empenafachada|integrada|mariense|terceira|pico|linear|angra|corvo)/.test(key))s.chimney='azorean';
  else if(cls==='sal'||/chamine|pt-ribatejo|pt-rib-vila|pt-setubal|pt-porto-esguia|pt-casa-economica|pt-pombalino|pt-vila-operaria|pt-lisboa-patio/.test(desc))s.chimney='rectangular';
  else s.chimney=null;
  return s;
 }
 // Greedy non-overlapping rectangles preserve the occupied cells, open court
 // and wings when the plan becomes longer or shorter.
 function rectangles(pattern,L,W){
  const dx=L/pattern.nx,dy=W/pattern.ny,remaining=new Set(pattern.cells.map(c=>c.i+','+c.j)),result=[];
  while(remaining.size){
   const [i,j]=remaining.values().next().value.split(',').map(Number);let best={w:1,h:1};
   for(let w=1;i+w<=pattern.nx;w++)for(let h=1;j+h<=pattern.ny;h++){
    if(w*h<=best.w*best.h)continue;let ok=true;
    for(let y=j;y<j+h&&ok;y++)for(let x=i;x<i+w;x++)if(!remaining.has(x+','+y)){ok=false;break;}
    if(ok)best={w,h};
   }
   for(let y=j;y<j+best.h;y++)for(let x=i;x<i+best.w;x++)remaining.delete(x+','+y);
   result.push({u0:i*dx-L/2,v0:j*dy-W/2,u1:(i+best.w)*dx-L/2,v1:(j+best.h)*dy-W/2});
  }
  return result;
 }
 function wingPlanes(pattern,L,W,H,n,slope){
  const planes=[];
  for(const [index,r] of rectangles(pattern,L,W).entries()){
   const longU=r.u1-r.u0>=r.v1-r.v0,length=longU?r.u1-r.u0:r.v1-r.v0,width=longU?r.v1-r.v0:r.u1-r.u0,center=[(r.u0+r.u1)/2,(r.v0+r.v1)/2],a=length/2,b=width/2;
   const P=(u,v,z)=>longU?[center[0]+u,center[1]+v,z]:[center[0]+v,center[1]+u,z];
   const add=(name,pts)=>planes.push({name:'Ala '+(index+1)+' · '+name,points:pts.map(p=>P(...p))});
   if(!n){add('plana',[[-a,-b,H],[a,-b,H],[a,b,H],[-a,b,H]]);continue;}
   const z=H+Math.tan(slope*Math.PI/180)*width/(n===1?1:2);
   if(n===1){add('uma água',[[-a,-b,H],[a,-b,H],[a,b,z],[-a,b,z]]);continue;}
   const left=n===4?-a+b:-a,right=n>=3?a-b:a;
   add('água 1',[[-a,-b,H],[a,-b,H],[right,0,z],[left,0,z]]);
   add('água 2',[[a,b,H],[-a,b,H],[left,0,z],[right,0,z]]);
   if(n>=3)add('água 3',[[a,-b,H],[a,b,H],[right,0,z]]);
   if(n===4)add('água 4',[[-a,b,H],[-a,-b,H],[left,0,z]]);
  }
  return planes;
 }
 // The traditional Tavira roof is made of independent hipped roofs over rooms.
 function tesouroPlanes(L,W,H,slope){
  const nx=Math.max(1,Math.round(L/4.5)),ny=Math.max(1,Math.round(W/5)),planes=[];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const l=L/nx,w=W/ny,u=-L/2+(i+.5)*l,v=-W/2+(j+.5)*w;
   const room={nx:1,ny:1,cells:[{i:0,j:0}]};
   for(const p of wingPlanes(room,l,w,H,4,slope))planes.push({name:'Tesouro '+(i*ny+j+1)+' · '+p.name.split('· ').at(-1),points:p.points.map(q=>[q[0]+u,q[1]+v,q[2]])});
  }
  return planes;
 }
 // Broken-slope mansard, with a hipped street corner only when present.
 function mansardPlanes(L,W,H,corner=false,upperSlope=25){
  const hu=L/2,hv=W/2,inset=Math.min(1.05,hv*.42,L*.27),breakZ=H+inset*Math.tan(65*Math.PI/180),innerV=hv-inset,innerU=corner?hu-inset:hu;
  const hip=corner?Math.min(innerV,Math.max(0,innerU+hu-.1)):0,ridgeU=innerU-hip,peak=breakZ+innerV*Math.tan(upperSlope*Math.PI/180),P=(u,v,z)=>[u,v,z];
  const planes=[
   {name:'Mansarda · água inferior da rua',points:[P(-hu,-hv,H),P(hu,-hv,H),P(innerU,-innerV,breakZ),P(-hu,-innerV,breakZ)]},
   {name:'Mansarda · água inferior do tardoz',points:[P(hu,hv,H),P(-hu,hv,H),P(-hu,innerV,breakZ),P(innerU,innerV,breakZ)]},
   {name:'Mansarda · água superior da rua',points:[P(-hu,-innerV,breakZ),P(innerU,-innerV,breakZ),P(ridgeU,0,peak),P(-hu,0,peak)]},
   {name:'Mansarda · água superior do tardoz',points:[P(innerU,innerV,breakZ),P(-hu,innerV,breakZ),P(-hu,0,peak),P(ridgeU,0,peak)]}
  ];
  if(corner){planes.push({name:'Mansarda · água inferior lateral',points:[P(hu,-hv,H),P(hu,hv,H),P(innerU,innerV,breakZ),P(innerU,-innerV,breakZ)]},{name:'Mansarda · água superior lateral',points:[P(innerU,-innerV,breakZ),P(innerU,innerV,breakZ),P(ridgeU,0,peak)]});}
  return planes;
 }
 function chimneyLayout(style,rects,L,W,Z,planes,streetVariant){
  if(!style.chimney||!rects.length)return [];
  const gaioleiro=style.detail==='gaioleiro',porto=style.detail==='porto',type=style.chimney,large=type==='large'||type==='azorean',count=gaioleiro?Math.max(1,Math.ceil(L/7)):1;
  const rect=rects.slice().sort((a,b)=>(b.u1-b.u0)*(b.v1-b.v0)-(a.u1-a.u0)*(a.v1-a.v0))[0],span=rect.u1-rect.u0,depth=rect.v1-rect.v0;
  return Array.from({length:count},(_,i)=>{
   const u=rect.u0+span*(gaioleiro?(i+.5)/count:porto?.81:.72),v=rect.v0+depth*(gaioleiro?.64:porto?.83:.70),width=Math.min(span*.26,large?1.05:gaioleiro?.70:porto?.63:.47),d=Math.min(depth*.28,large?.78:.52),base=roofHeight(planes,u,v,Z)-.18;
   const high=Math.max(base+(large?1.70:gaioleiro?1.32:porto?1.4:1.05),Z+.70);return {u,v,width,depth:d,z0:base,z1:high,type};
  });
 }
 // Octagonal glazed lantern above the central stair, scaled to the narrower span.
 // It is an architectural roof detail; the interior solver has no stairwell model.
 function portoLantern(L,W,H,planes){
  const radius=Math.min(.76,L*.16,W*.16),z=roofHeight(planes,0,0,H),base=z-Math.min(.50,radius*.7);
  return {u:0,v:0,radius,base,eave:z+Math.min(.50,radius*.65),top:z+Math.min(1.03,radius*1.35)};
 }
 // Central light well: 3 x 3 m is a reference for the 9 m² kitchen court
 // prescribed in the 1903 RSEU. Small experimental plans retain an open void.
 function gaioleiroCourt(L,W,settings=null){
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),number=(v,fallback)=>Number.isFinite(v)?v:fallback;
  const limit=(span)=>Math.min(.6,span*.26),mu=limit(L),mv=limit(W);
  const maxWidth=L-2*mu,maxDepth=W-2*mv;
  const width=settings?clamp(number(settings.width,3),Math.min(1,maxWidth),maxWidth):Math.min(3,L*.48);
  const depth=settings?clamp(number(settings.depth,3),Math.min(1,maxDepth),maxDepth):Math.min(3,W*.48);
  const u=clamp(number(settings?.u,0),-L/2+mu+width/2,L/2-mu-width/2),v=clamp(number(settings?.v,0),-W/2+mv+depth/2,W/2-mv-depth/2);
  return {u0:u-width/2,v0:v-depth/2,u1:u+width/2,v1:v+depth/2,width,depth,area:width*depth,u,v,maxWidth,maxDepth,marginU:mu,marginV:mv};
 }
 // The paired voids have the same default total area as the central reference.
 function gaioleiroCourts(L,W,settings=null){
  if(settings?.mode!=='lateral')return [gaioleiroCourt(L,W,settings)];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),number=(v,fallback)=>Number.isFinite(v)?v:fallback;
  const minInset=Math.min(.35,L*.10),centralGap=Math.min(.6,L*.20),marginV=Math.min(.6,W*.26),maxWidth=(L-2*minInset-centralGap)/2,maxDepth=W-2*marginV;
  const width=clamp(number(settings.width,1.5),Math.min(.6,maxWidth),maxWidth),depth=clamp(number(settings.depth,3),Math.min(1,maxDepth),maxDepth),maxInset=(L-2*width-centralGap)/2,inset=clamp(number(settings.inset,minInset),minInset,maxInset);
  return [-1,1].map((side,i)=>{const u=side*(L/2-inset-width/2),v=clamp(number(i?settings.vRight:settings.vLeft,0),-W/2+marginV+depth/2,W/2-marginV-depth/2);
   return {u0:u-width/2,v0:v-depth/2,u1:u+width/2,v1:v+depth/2,width,depth,area:width*depth,u,v,side,inset,minInset,maxInset,maxWidth,maxDepth,marginV};});
 }
 function courtRects(L,W,c){
  const wells=Array.isArray(c)?c:[c];let solid=[{u0:-L/2,v0:-W/2,u1:L/2,v1:W/2}];
  for(const well of wells)solid=solid.flatMap(r=>{const u0=Math.max(r.u0,well.u0),v0=Math.max(r.v0,well.v0),u1=Math.min(r.u1,well.u1),v1=Math.min(r.v1,well.v1);if(u1<=u0||v1<=v0)return [r];return [{u0:r.u0,v0:r.v0,u1:r.u1,v1:v0},{u0:r.u0,v0:v1,u1:r.u1,v1:r.v1},{u0:r.u0,v0,u1:u0,v1},{u0:u1,v0,u1:r.u1,v1}].filter(p=>p.u1-p.u0>1e-8&&p.v1-p.v0>1e-8);});
  return solid;
 }
 function clipRoof(points,rect){
  let out=points;
  for(const [axis,bound,sign] of [[0,rect.u0,1],[0,rect.u1,-1],[1,rect.v0,1],[1,rect.v1,-1]]){
   const result=[];for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length],da=sign*(a[axis]-bound),db=sign*(b[axis]-bound);if(da>=-1e-8)result.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);result.push(a.map((x,j)=>x+(b[j]-x)*t));}}out=result;
  }
  return out.length>=3&&Math.abs(out.reduce((sum,p,i)=>{const q=out[(i+1)%out.length];return sum+p[0]*q[1]-p[1]*q[0];},0))>1e-7?out:[];
 }
 function roofHeight(planes,u,v,H){
  let height=H;
  for(const {points:p} of planes)for(let i=1;i<p.length-1;i++){
   const [a,b,c]=[p[0],p[i],p[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],den=dx*ey-dy*ex;
   if(Math.abs(den)<1e-10)continue;
   const x=u-a[0],y=v-a[1],s=(x*ey-y*ex)/den,t=(dx*y-dy*x)/den;
   if(s>=-1e-7&&t>=-1e-7&&s+t<=1+1e-7)height=Math.max(height,a[2]+s*(b[2]-a[2])+t*(c[2]-a[2]));
  }
  return height;
 }
 function roofBands(planes,H,steps=12){
  const peak=Math.max(H,...planes.flatMap(p=>p.points.map(q=>q[2]))),out=[];
  if(peak-H<1e-8)return out;
  for(let i=0;i<steps;i++){
   const base=H+(peak-H)*i/steps,top=H+(peak-H)*(i+1)/steps;
   for(const p of planes){
    const ring=[];
    for(let k=0;k<p.points.length;k++){
     const a=p.points[k],b=p.points[(k+1)%p.points.length],da=a[2]-base,db=b[2]-base;
     if(da>=-1e-8)ring.push(a.slice(0,2));
     if((da>=0)!==(db>=0)){const t=da/(da-db);ring.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}
    }
    if(ring.length>=3&&Math.abs(ring.reduce((s,p,k)=>{const q=ring[(k+1)%ring.length];return s+p[0]*q[1]-q[0]*p[1];},0))>1e-8)out.push({ring,base,top,plane:p});
   }
  }
  return out;
 }
 const api={generic,vernacular,vernacularCount,bayCount,facadePitch,style,rectangles,wingPlanes,tesouroPlanes,mansardPlanes,chimneyLayout,portoLantern,gaioleiroCourt,gaioleiroCourts,courtRects,clipRoof,roofHeight,roofBands};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TypologyModules=api;
})(typeof window==='undefined'?globalThis:window);
