/* Traços tipológicos de cada casa do catálogo (escadas, alpendres, palafitas,
 * pátios, anexos, volumes redondos). Tudo é função de L, W, Z e pisos, para
 * acompanhar os rácios escolhidos. São desenho: não entram nos cálculos. */
(function(root){
 'use strict';
 const C={stone:'#aaa395',stoneD:'#7d776b',granite:'#b9b3a6',schist:'#6b5c4c',basalt:'#45423e',white:'#f4f2ea',
  wood:'#8a5f3f',woodD:'#6a4a33',tile:'#a9593d',thatch:'#b39660',thatchD:'#8a7044',slate:'#55595e',blue:'#4a6da5',
  green:'#3f6b4b',red:'#a8433a',ochre:'#d9c39a',leaf:'#7f9a58',water:'#7ea6c2',iron:'#3b4247',ground:'#cfc8b6'};
 const granite={wall:C.granite,side:'#a39d90',trim:'#d9d4c6',base:C.stoneD},
  schist={wall:'#7a6854',side:'#675847',trim:'#c9c1b0',base:'#584b3d'},
  basalt={wall:'#4c4844',side:'#3f3c39',trim:'#e6e3da',base:'#383532'},
  white={wall:C.white,side:'#e4e2da',trim:'#fbfbf8',base:'#b9b7ae'},
  blue={...white,trim:C.blue,base:C.blue},
  timber={wall:'#8a7055',side:'#75604a',trim:'#d8cdb8',base:'#5f4d3b'},
  ochre={wall:C.ochre,side:'#c4ae86',trim:'#f4efe2',base:'#a99a7e'};
 const slate={roof:C.slate,texture:'slate'},thatch={roof:C.thatch,texture:'thatch'};
 // Cada entrada: [cores, traços…]. Traço = [nome, opções].
 const T={
  'md-santana':[{},['santana']],
  'md-redonda':[thatch,['round',{roof:'cone'}]],
  'md-camacha':[{...white,...thatch}],
  'md-elementar':[white,['pergola'],['yard',{side:'front'}]],
  'md-doispisos':[white,['stair',{end:1}],['yard',{side:'front'}]],
  'md-curral':[{...basalt,...thatch},['stair',{end:1}]],
  'md-salao':[{...granite,wall:'#b3a288',side:'#9d8d74',roof:'#a8997c',texture:'thatch'}],
  'az-abarracada':[{...basalt,...thatch}],
  'az-empenafachada':[white,['cistern']],
  'az-integrada':[{...white,trim:'#4a4744',base:'#4a4744'},['annex',{side:'back',len:.55,dep:.6}],['cistern']],
  'az-mariense':[blue,['cistern'],['mariense']],
  'az-terceira':[{...white,trim:'#a8433a',base:'#a8433a'},['mariense']],'az-linear':[{...white,trim:'#3f3c3a',base:'#3f3c3a'}],'az-flores':[{...basalt,trim:'#2f6b4f'},['yard',{side:'front'}]],
  'az-pico':[basalt,['stair',{end:-1}],['annex',{side:'end',len:.5,dep:.8}],['cistern']],
  'az-corvo':[white,['stair',{end:1}]],
  'az-moinho':[basalt,['plinth',{h:1.1}],['stream']],
  'az-angra':[{wall:'#e8c15a',side:'#d4ae4a',trim:'#f7f4ec',base:'#6b6660'},['balcony',{floor:1}]],
  'az-imperio':[white,['chapel']],
  'az-cisterna':[basalt,['flat',{color:C.basalt}]],
  'az-atafona':[basalt],
  'pt-minho':[granite,['stair',{end:0}],['veranda',{s0:.2,s1:.7,roof:true,color:'#8a3b30'}],['yard',{side:'front'}],['portal'],['pergola']],
  'pt-castro':[{...granite,...thatch},['stair',{end:-1,porch:true}]],
  'pt-tmontes':[{...granite,roof:C.tile,texture:'tile'},['stair',{end:1}],['veranda',{s0:0,s1:1,roof:true}]],
  'pt-beira':[granite,['stair',{end:-1}],['veranda',{s0:0,s1:.45,roof:true}]],
  'pt-gandara':[{...white,wall:'#dcb565',side:'#c49f55'},['wings',{n:2,len:1.1}],['yard',{side:'back',deep:1.1}]],
  'pt-murtosa':[ochre,['recess']],
  'pt-tocha':[white,['annex',{side:'back',len:.5,dep:.8}],['yard',{side:'back'}]],
  'pt-sico':[white,['stair',{end:-1}]],
  'pt-lousa':[{...schist,...slate},['stair',{end:-1}]],
  'pt-xisto-zezere':[{wall:'#96714b',side:'#80603f',trim:'#d6cbb6',base:'#66503a'},['stair',{end:-1,porch:true}]],
  'pt-monsanto':[granite,['stair',{end:-1,porch:true}],['boulders']],
  'pt-saloia-elementar':[blue,['poial']],
  'pt-saloia-corrida':[blue,['stair',{end:-1}],['cistern']],
  'pt-saloia':[blue,['pergola'],['yard',{side:'front'}],['cistern']],
  'pt-torreada':[blue,['annex',{side:'end',len:.55,dep:.7}],['yard',{side:'front'}]],
  'pt-casal-saloio':[{wall:'#e7d3b0',side:'#d4c09c',trim:'#f4efe2',base:'#a99a7e'},['stair',{end:0}],['yard',{side:'front',deep:1.3}],['annex',{side:'end',len:.55,dep:.8}],['wings',{n:1,len:.8}],['eira',{aside:true}]],
  'pt-beira-alta':[granite,['stair',{end:-1}],['veranda',{s0:.15,s1:.8,roof:true,posts:true,glazed:true}]],
  'pt-raia-c':[granite],
  'pt-lajes':[granite,['stair',{end:1}],['veranda',{s0:.1,s1:.65,roof:true,posts:true,color:C.granite}]],
  'pt-estrela-xisto':[{...schist,...slate},['stair',{end:-1}]],
  'pt-monte-gordo':[{...thatch,wall:'#a98d5c',side:'#8f754b',trim:'#6a4a33',base:'#8a7044'}],
  'pt-carrasqueira':[{...timber,...thatch},['stripes']],
  'pt-povoa':[white,['povoaStreet'],['yard',{side:'back'}],['azulejo']],
  'pt-meia-casa':[white,['neighbours',{single:true}]],
  'pt-tavira':[blue],
  'pt-casa-judeus':[granite],
  'pt-moinho-vento':[white,['windmill']],
  'pt-moinho-rodizio':[schist,['plinth',{h:1}],['stream']],
  'pt-moinho-guadiana':[schist,['vaultmill'],['stream']],
  'pt-alentejo':[blue,['fchimney'],['yard',{side:'front',deep:1.5}]],
  'pt-alg-taipa':[blue,['cistern']],
  'pt-alg-acoteia':[blue,['pergola'],['flatwing']],
  'pt-alg-serra':[{...schist,wall:C.white,trim:'#d9d4c6'},['yard',{side:'front'}],['pergola']],
  'pt-ribatejo':[{...white,trim:'#d9a62e',base:'#d9a62e'},['wings',{n:1,len:.8}],['cistern']],
  'pt-setubal':[{...white,trim:'#d6a437',base:'#d6a437'},['porch',{low:true}],['yard',{side:'back'}]],
  'pt-avieiro':[{...timber,wall:'#587a9b',side:'#4d6b88'},['stilts'],['veranda',{s0:0,s1:1,roof:true,posts:true,floor:0}],['ladder']],
  'pt-avieiro-alv':[blue,['stilts'],['veranda',{s0:0,s1:.75,roof:true,posts:true,floor:0}],['ladder']],
  'pt-palheiro':[timber,['stilts'],['veranda',{s0:0,s1:1,roof:true,posts:true,floor:0}],['ladder']],
  'pt-costa-nova':[{wall:'#f4f1e8',side:'#e6e2d6',trim:'#a63d35',base:'#8c8a82'},['stilts',{h:.7}],['ladder']],
  'pt-alpendrada':[white,['porch',{low:true}],['yard',{side:'back'}]],
  'pt-povoado':[{...blue,trim:'#8e2f2a',base:'#8e2f2a'},['yard',{side:'back'}],['contactNeighbours']],
  'pt-alg-pescadores':[blue,['neighbours',{flat:true}],['lookout']],
  'pt-rib-vila':[blue,['yard',{side:'back',deep:1.4}]],
  'pt-ale-a1a':[blue,['fchimney',{at:.915}]],'pt-ale-c1':[blue],'pt-ale-b2':[{...blue,trim:'#c99a2e',base:'#c99a2e'}],'pt-ale-d':[{...blue,trim:'#c99a2e',base:'#c99a2e'},['balcony',{floor:1}]],
  'pt-monte-patio':[blue,['fchimney'],['wings',{n:2,len:.9}],['yard',{side:'back',deep:.9}]],
  'pt-pinhal':[granite,['stair',{end:1}],['veranda',{s0:.15,s1:.7,roof:true}]],
  'pt-candeeiros':[blue,['porch',{low:true}]],
  'pt-alcobaca':[white],
  'pt-freita':[{...schist,...slate},['stair',{end:-1}]],
  'pt-montemuro':[{...granite,...thatch},['stair',{end:-1,porch:true}]],
  'pt-beira-campo':[schist],
  'pt-paul':[granite,['stair',{end:1}],['veranda',{s0:.1,s1:.75,roof:true}]],
  'pt-alg-trave':[{...schist,...thatch,wall:C.white},['yard',{side:'front'}]],
  'pt-alg-central':[blue,['flatwing']],
  'pt-alg-monchique':[{...white,trim:'#9a958c',base:'#9a958c'},['stair',{end:-1}],['cistern']],
  'pt-nora':[white,['nora']],
  'pt-chafurdao':[granite,['round',{roof:'corbel'}]],
  'pt-malhada':[granite,['furdas']],
  'pt-choca':[{...schist,...thatch},['round',{roof:'cone',low:true}]],
  'pt-espigueiro':[granite,['espigueiro']],
  'pt-barroso-redonda':[{...granite,...thatch},['roundannex']],
  'pt-mondego-alpendre':[white,['stair',{end:-1}],['recess',{floor:1}]],
  'pt-porto-arredores':[white,['stair',{end:-1,porch:true}],['annex',{side:'end',len:.4,dep:.55}]],
  'pt-castelo-mendo-largo':[{},['casteloMendo']],
  'pt-montesinho-alpendre':[{},['montesinhoAlpendre']],
  'pt-guarda-alpendre':[{},['guardaAlpendre']],
  'pt-tm-alpendrada':[{...schist,wall:'#776b58',side:'#756956',roof:'#9b694f',texture:'tile'},['juncal']],
  'pt-sado-taipa':[blue,['buttress',{n:4}]],
  'pt-forno-comum':[{...granite,...slate}],'pt-cardenha':[{...granite,roof:'#77764a',texture:'thatch'}],
  'pt-eira':[granite,['eira']],
  'pt-pombal':[white,['dovecote']],
  'pt-lagar':[granite,['millyard']],
  'pt-alfarroba':[blue,['flat',{color:C.white,parapet:true}]],
  'pt-cortelho':[granite],
  'pt-salina':[{wall:'#9a4a3c',side:'#843f33',trim:'#e6ded0',base:'#5f3a30'},['boards']],
  'pt-cercal':[blue],
  'pt-forno-cal':[granite,['limekiln']],
  'pt-forno-sul':[white,['oven']],
  'pt-esposende':[granite,['porch',{upper:true}],['stair',{end:1}],['bigchimney']],
  'pt-maia-b':[white,['stair',{end:-1,porch:true}],['annex',{side:'back',len:.5,dep:.7}]],
  'pt-sousa-patio':[{...granite,...thatch},['wings',{n:1,len:1}],['yard',{side:'front'}],['portal']],
  'pt-porto-ilha':[ochre,['neighbours',{many:3}],['alley']],
  'pt-vila-operaria':[{wall:'#e3bd6a',side:'#cfa958',trim:'#f4efe2',base:'#9b8f7b'},['gallery'],['street']],
  'pt-casa-corrente':[granite,['neighbours'],['balcony',{floor:1}],['yard',{side:'back'}],['medieval']],
  'pt-anos40-rendimento':[{},['plinthStone'],['shops'],['neighbours']],
  'pt-anos50-rendimento':[{},['shops'],['balconies',{from:1,depth:.8}],['flat',{color:'#cfccc2',parapet:true}],['neighbours',{flat:true}]],
  'pt-bloco-pilotis':[{},['pilotis'],['balconies',{from:0,depth:1,grilles:4}],['fins'],['flat',{color:'#b9bcbd'}]],
  'pt-bloco-alto':[{},['pilotis',{h:3.2}],['balconies',{from:0,depth:1.2,bays:2}],['lattice'],['flat',{color:'#c9c6bc',parapet:true}],['liftroom']],
  'pt-torre-anos60':[{},['balconies',{from:1,depth:.9,bays:2,both:true}],['flat',{color:'#c9c6bc',parapet:true}],['liftroom']],
  'pt-banda-anos70':[{},['balconies',{from:1,depth:.9,bays:3,both:true,closed:true}]],
  'pt-torre-porto60':[{},['bands',{crown:true}],['balconies',{from:1,depth:.9,bays:3,both:true,skip:1}],['flat',{color:'#c9c6bc'}],['liftroom']],
  'pt-bloco-porto60':[{},['bands',{}],['balconies',{from:1,depth:.6,bays:4,skip:-1}]],
  'pt-bloco-porto50':[{},['pilotis',{h:2.6}],['bands',{}],['balconies',{from:0,depth:.9,bays:4}],['flat',{color:'#c9c6bc',parapet:true}]],
  'pt-bloco-coimbra50':[{},['balconies',{from:1,depth:.7,bays:3}]],
  'pt-alvalade-renda':[{},['plinthStone'],['balconies',{from:1,depth:.6,bays:5,skip:-1}],['neighbours']],
  'pt-soajo':[granite,['veranda',{s0:.05,s1:.95,roof:true,posts:true,color:'#b9b4a8'}],['stair',{end:1}]],
  'pt-emigrante':[{},['stair',{end:1}],['veranda',{s0:.03,s1:.82,roof:true,posts:true,color:'#8d4a3a'}],['garage'],['yard',{side:'front'}]],
  'pt-casa-economica':[ochre,['neighbours',{single:true}],['porch',{small:true}],['yard',{side:'front',deep:.5}],['yard',{side:'back'}],['garden']],
  'md-funchal':[ochre,['tower']],
  'pt-lavoura-varanda':[granite,['veranda',{s0:.1,s1:.8,roof:true,posts:true,color:'#8a3b30'}],['pergola'],['yard',{side:'front'}],['portal']],
  'pt-lavoura-patio':[timber,['wings',{n:2,len:1.1}],['yard',{side:'back'}],['eira',{aside:true}]],
  'pt-lavoura-sequeiro':[granite,['wings',{n:1,len:.8}],['porch',{upper:true}]],
  'pt-lavoura-escada':[granite,['porch',{upper:true,glazed:true}],['annex',{side:'end',len:.3,dep:.8,tall:true}]]
 };

 function features(layout){
  if(layout.archKey==='pt-coimbra-sargento-mor'&&root.CoimbraSargentoMor){
   // Edifício levantado em metros: a planta não se estica com os parâmetros de estudo.
   const {Z}=layout;
   const prims=root.CoimbraSargentoMor.groups.flatMap(([role,c,vertices,faces])=>{
    const points=vertices.map(([u,v,z])=>[u,v,z*Z/9.24]);
    return faces.map(face=>({t:'poly',pts:face.map(i=>points[i]),c,role}));
   });
   return {style:layout.style,prims,replace:true,noChimney:true,lift:0};
  }
  if(layout.archKey===ARCO&&root.ArcoDoCego26){
   // Moradia levantada em metros (beirado a 6 m): só a altura acompanha o estudo.
   const prims=root.ArcoDoCego26.groups.flatMap(([role,c,vertices,faces])=>{
    const points=vertices.map(([u,v,z])=>[u,v,z*layout.Z/6]);
    return faces.map(face=>({t:'poly',pts:face.map(i=>points[i]),c,role}));
   });
   return {style:layout.style,prims,replace:true,noChimney:true,lift:0};
  }
  if(layout.archKey===ENCARNACAO&&root.Encarnacao){
   // Par de geminadas levantado em metros (beirado a 5,9 m): só a altura acompanha o estudo.
   const prims=root.Encarnacao.groups.flatMap(([role,c,vertices,faces])=>{
    const points=vertices.map(([u,v,z])=>[u,v,z*layout.Z/5.9]);
    return faces.map(face=>({t:'poly',pts:face.map(i=>points[i]),c,role}));
   });
   return {style:layout.style,prims,replace:true,noChimney:true,lift:0};
  }
  const def=T[layout.archKey];if(!def)return null;
  const [colors,...list]=def,L=layout.L,W=layout.W,Z=layout.Z,n=Math.max(1,layout.floors),h=Z/n,prims=[];
  const style={...layout.style,...colors};
  const out={style,prims,lift:0,replace:false,flat:false,noChimney:!!colors.texture&&colors.texture==='thatch'};
  // Fachada principal: a que tem porta.
  // Na casa de Vale de Juncal há porta nas duas fachadas: a da escada é a que a tem também em cima.
  const stairFront=layout.archKey==='pt-tm-alpendrada'&&layout.edges.find(e=>e.windows.some(w=>w.door&&w.bottom>0));
  const front=stairFront||layout.edges.find(e=>e.windows.some(w=>w.door)&&Math.abs(e.du)>=Math.abs(e.dv))||layout.edges.find(e=>e.windows.some(w=>w.door))||layout.edges[0];
  const along=Math.abs(front.du)>=Math.abs(front.dv),len=along?L:W,dep=along?W:L,N=front.normal;
  const T0=along?[1,0]:[0,1];
  // s: fração ao longo da fachada; d: metros para fora dela (negativo = para dentro).
  const P=(s,d,z)=>[T0[0]*(s-.5)*len+N[0]*(dep/2+d),T0[1]*(s-.5)*len+N[1]*(dep/2+d),z];
  const poly=(pts,c,role='detail')=>prims.push({t:'poly',pts,c,role});
  const hexa=(q,c,role)=>{for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])poly(f.map(i=>q[i]),c,role);};
  const box=(s0,s1,d0,d1,z0,z1,c,role)=>{if(Math.min(Math.abs((s1-s0)*len),Math.abs(d1-d0),z1-z0)<.003)return;hexa([P(s0,d0,z0),P(s1,d0,z0),P(s1,d1,z0),P(s0,d1,z0),P(s0,d0,z1),P(s1,d0,z1),P(s1,d1,z1),P(s0,d1,z1)],c,role);};
  const line=(a,b,r,c)=>prims.push({t:'line',a,b,r,c});
  const cyl=(p,z0,z1,r0,r1,c,seg=28,open=false)=>prims.push({t:'cyl',u:p[0],v:p[1],z0,z1,r0,r1,c,seg,open});
  const gable=(s0,s1,d0,d1,z,rise,wall,roof)=>{ // telhado de duas águas com cumeeira ao longo de s
   const m=(d0+d1)/2,o=.18,e=o/len;
   const low=z-o*rise/(Math.abs(d1-d0)/2||1);
   poly([P(s0-e,d0-o,low),P(s1+e,d0-o,low),P(s1+e,m,z+rise),P(s0-e,m,z+rise)],roof,'roof');
   poly([P(s0-e,d1+o,low),P(s0-e,m,z+rise),P(s1+e,m,z+rise),P(s1+e,d1+o,low)],roof,'roof');
   for(const [a,b] of [[d0-.09,d0],[d1,d1+.09]])box(s0,s1,a,b,low-.09,low+.01,'#f4f0e6');
   for(const s of [s0,s1])poly([P(s,d0,z),P(s,m,z+rise),P(s,d1,z)],wall,'wall');
  };
  const house=(s0,s1,d0,d1,z1,opts={})=>{ // corpo anexo com porta e janela
   box(s0,s1,d0,d1,0,z1,opts.wall||style.wall,'wall');
   const face=opts.face??d1,sign=opts.face!==undefined?(opts.face===d0?-1:1):1,w=(s1-s0);
   box(s0+w*.18,s0+w*.18+Math.min(.9,w*len*.3)/len,face,face+sign*.04,0,Math.min(2,z1*.8),C.woodD,'door');
   box(s0+w*.62,s0+w*.62+Math.min(.7,w*len*.2)/len,face,face+sign*.04,z1*.4,z1*.72,'#5a7482','glass');
   if(opts.flat){box(s0-.1/len,s1+.1/len,d0-.1,d1+.1,z1,z1+.12,opts.deck||style.trim);return;}
   gable(s0,s1,d0,d1,z1,Math.abs(d1-d0)*.22,opts.wall||style.wall,opts.roof||style.roof);
  };
  const paving=(s0,s1,d0,d1)=>{ // lajedo do pátio: material corrente da região, ilustrativo
    const key=String(layout.archKey||''),[joint,tones,size]=/^az-/.test(key)?['#55524e',['#6e6a65','#7a766f','#66635e'],.62]:/^md-/.test(key)?['#8a857b',['#a8a296','#989288','#b4aea2'],.6]:
      /^pt-(alentejo|alg|sado|ale|setubal|ribatejo|rib-|monte|saloia|torreada|casal)/.test(key)?['#b59a80',['#c08a68','#b97f5f','#c99676'],.65]:['#8d887c',['#b4aea1','#a8a295','#bfb9ab'],.95];
    box(s0,s1,d0,d1,-.05,-.008,joint);
    const nx=Math.min(22,Math.max(1,Math.round((s1-s0)*len/size))),ny=Math.min(8,Math.max(1,Math.round((d1-d0)/size))),ds=(s1-s0)/nx,dd=(d1-d0)/ny,g=.018;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const s=s0+i*ds,d=d0+j*dd;box(s+g/len,s+ds-g/len,d+g,d+dd-g,-.02,0,tones[(i*7+j*5+i*j)%3]);}
  };
  function graniteSetts(s0,s1,d0,d1,cube=streetPavement(layout.archKey).stone){
   const tones=['#a39b8d','#b4aca0','#8c877f','#9a9387','#bfb6a5','#a5a099','#7f7c75'];
   const joint=.007,module=cube+joint,dx=module/len;
   const rows=Math.ceil((d1-d0)/module),cols=Math.ceil((s1-s0)/dx);
   box(s0,s1,d0,d1,-.068,-.011,'#7d776d','street');
   for(let j=0;j<rows;j++){
    const d=d0+j*module+joint/2,endD=Math.min(d+cube,d1-joint/2),offset=j%2*.5;
    if(endD-d<.025)continue;
    for(let i=0;i<=cols;i++){
     const x=s0+(i-offset)*dx+joint/2/len;
     const a=Math.max(s0+joint/2/len,x),b=Math.min(s1-joint/2/len,x+cube/len);
     if(b-a<.025/len)continue;
     const seed=(i*17+j*31+i*j*3)%29,z=-.002+(seed%4)*.001;
     poly([P(a,d,z),P(b,d,z),P(b,endD,z),P(a,endD,z)],tones[seed%tones.length],'street');
    }
   }
  }

  function masonryChimney(s,d,width,projection,height,finish,{cap=true}={}){
   const roof=layout.roof?.filter(face=>face.main)||[];
   if(!roof.length)return;
   const top=Math.max(...[-1,1].flatMap(side=>[-1,1].map(end=>{
    const point=P(s+side*width/(2*len),d+end*projection/2,0);
    return root.TypologyModules.roofHeight(roof,point[0],point[1],Z);
   })));
   const a=s-width/(2*len),b=s+width/(2*len),rear=d-projection/2,front=d+projection/2;
   const rim=top+height,t=.065;
   box(a,b,rear,front,Math.min(Z,top)-.08,rim-.16,finish,'roof-detail');
   box(a+t/len,b-t/len,rear+t,front-t,rim-.168,rim-.151,'#352f29','roof-detail');
   for(const [x,y,j,k] of [[a,b,rear,rear+t],[a,b,front-t,front],[a,a+t/len,rear+t,front-t],[b-t/len,b,rear+t,front-t]]){
    box(x,y,j,k,rim-.17,rim,finish,'roof-detail');
   }
   if(cap)box(a-.04/len,b+.04/len,rear-.04,front+.04,rim,rim+.075,'#776b59','roof-detail');
  }
  const rail=(s0,s1,d,z,c=C.woodD)=>{line(P(s0,d,z+.95),P(s1,d,z+.95),.04,c);const k=Math.max(2,Math.round((s1-s0)*len/.22));for(let i=0;i<=k;i++){const s=s0+(s1-s0)*i/k;line(P(s,d,z),P(s,d,z+.95),.018,c);}};
  const upper=n>1?h:Math.min(1.6,Z*.55),vdepth=Math.min(1.35,dep*.3);
  // Escada e varanda ao mesmo nível: a varanda nunca fica por cima dos degraus; começa onde a escada chega.
  const flight=(end,rise)=>{const steps=Math.max(5,Math.round(rise/.2)),sw=Math.min(len*.5,steps*.28)/len,dir=end>0?-1:1,s0=end>0?.98:end<0?.02:.62;return {steps,sw,dir,s0,top:s0+dir*sw,land:1.1/len};};
  const hasVeranda=list.some(f=>f[0]==='veranda'&&f[1]?.floor!==0);
  const feature={
   povoaStreet(){
    graniteSetts(-.22,1.22,0,1.10,.10);
    box(-.22,1.22,1.10,1.25,-.065,.003,'#b3aa99','street');
    graniteSetts(-.22,1.22,1.25,4.4,.12);
   },
   casteloMendo(){ // Casa do Largo, Castelo Mendo. Varanda sobre embasamento de cantaria.
    if(n<2){graniteSetts(-.28,1.12,0,3.8);return;}
    const floor=h, depth=Math.min(1.65,dep*.24),left=-.01,right=.52;
    const back=-Math.min(1.85,dep*.26),stone='#ac9171',trim='#c0aa8c',wood='#563d32';
    const sill=.83, baseDepth=depth-.13;
    function ashlar(a,b,d,z0,z1){
     box(a,b,d-.18,d,z0,z1,'#89735b','wall');
     const rows=Math.max(1,Math.ceil((z1-z0)/.46));
     for(let j=0;j<rows;j++){
      const lo=z0+(z1-z0)*j/rows+.005,hi=z0+(z1-z0)*(j+1)/rows-.005;
      const tones=[stone,'#b39a79','#aa8d6c','#b69d7f'];
      let x=a,i=0;
      while(x<b-.008){
       const end=Math.min(b,x+(.52+((i*3+j*5)%7)*.055)/len);
       box(x+.004/len,end-.004/len,d,d+.018,lo,hi,tones[(i+j*3)%tones.length],'wall');
       x=end;i++;
      }
     }
    }
    const small=.31,span=Math.min(.53,len*.08)/len,winL=small-span/2,winR=small+span/2;
    ashlar(left,winL,baseDepth,0,floor);ashlar(winR,right,baseDepth,0,floor);
    ashlar(winL,winR,baseDepth,0,.81);ashlar(winL,winR,baseDepth,1.43,floor);
    box(winL,winR,baseDepth-.10,baseDepth-.08,.81,1.43,wood,'glass');
    for(let i=0;i<5;i++){
     const x=winL+(winR-winL)*i/4;
     line(P(x,baseDepth-.05,.81),P(x,baseDepth-.05,1.43),.012,C.iron);
    }
    const endDoorWidth=Math.min(.91,depth*.62),p=-.005;
    box(p-.015/len,p,depth-endDoorWidth-.17,depth-.17,0,Math.min(1.95,h*.8),wood,'door');
    box(left-.014/len,left+.035/len,back,depth,0,floor,stone,'wall');
    // Porta térrea no retorno, com verga e painel recuado.
    const d0=.17,d1=Math.min(depth-.16,d0+endDoorWidth),doorH=Math.min(1.95,h*.83);
    box(left-.026/len,left, d0,d1,0,doorH,wood,'door');
    box(left-.065/len,left-.025/len,d0-.08,d0,0,doorH+.11,trim);
    box(left-.065/len,left-.025/len,d1,d1+.08,0,doorH+.11,trim);
    box(left-.065/len,left-.025/len,d0,d1,doorH,doorH+.11,trim);
    box(left,right,back,depth,floor-.13,floor,trim);
    const cap=floor+sill;
    box(left,right,depth-.19,depth,floor,cap,stone,'wall');
    box(left,left+.17/len,back,depth-.19,floor,cap,stone,'wall');
    for(const z of [floor+.06,cap-.045]){
     box(left-.055/len,right+.025/len,depth-.21,depth+.065,z-.045,z+.035,trim);
     box(left-.055/len,left+.18/len,back-.045,depth-.21,z-.045,z+.035,trim);
    }
    const roofTop=2*h-.06,colD=depth-.07;
    const columns=[[left+.11/len,colD],[(2*left+right)/3,colD],[(left+2*right)/3,colD],[right-.12/len,colD],
     [left+.11/len,(back+colD)/2],[left+.11/len,back+.12]];
    for(const [x,d] of columns){
     box(x-.126/len,x+.126/len,d-.123,d+.123,cap,cap+.07,trim);
     cyl(P(x,d,0),cap+.07,roofTop-.13,.079,.063,trim,16);
     cyl(P(x,d,0),roofTop-.13,roofTop-.06,.063,.111,trim,16);
     box(x-.112/len,x+.112/len,d-.108,d+.108,roofTop-.06,roofTop,trim);
     const onFront=d===colD,sign=onFront?1:-1;
     const q=(u,w,z)=>P(x+(onFront?u:sign*w)/len,d+(onFront?sign*w:u),z);
     const section=[[.02,cap-.10],[.21,cap-.10],[.19,cap-.31],[.15,cap-.51],[.08,floor+.12],[.02,floor+.12]];
     const flank=k=>section.map(([w,z])=>q(k,w,z));
     poly(flank(-.11),trim);poly(flank(.11).reverse(),trim);
     for(let j=0;j<section.length;j++){
      const [w,z]=section[j],[v,y]=section[(j+1)%section.length];
      poly([q(-.11,w,z),q(.11,w,z),q(.11,v,y),q(-.11,v,y)],trim);
     }
    }
    // Parede da galeria em reboco; o embasamento, o parapeito e as colunas ficam em cantaria.
    const rise=(layout.roof||[]).filter(f=>f.main).reduce((m,f)=>Math.max(m,...f.points.map(q=>q[2]-Z)),0),roofAt=d=>Z+(depth-d)*rise/(depth+dep/2);
    box(left,right,-.022,.028,floor,roofAt(0)-.02,'#c0ab83','wall');
    // Banco de cantaria e lanterna junto à porta, nas fotografias do largo.
    const bench=.60,benchHalf=Math.min(.71,len*.07)/len;
    box(bench-benchHalf,bench+benchHalf,baseDepth+.11,baseDepth+.46,.43,.52,trim);
    for(const s of [bench-benchHalf+.025,bench+benchHalf-.025])
     box(s-.045/len,s+.045/len,baseDepth+.15,baseDepth+.41,0,.43,stone);
    const lamp=.90,iron='#384d45',lampZ=h+Math.min(1.15,h*.48);
    line(P(lamp,baseDepth+.025,lampZ-.55),P(lamp,baseDepth+.31,lampZ-.27),.019,iron);
    line(P(lamp,baseDepth+.31,lampZ-.27),P(lamp,baseDepth+.31,lampZ),.022,iron);
    box(lamp-.085/len,lamp+.085/len,baseDepth+.23,baseDepth+.39,lampZ,lampZ+.24,'#748b80');
    for(const x of [lamp-.085/len,lamp+.085/len])for(const d of [baseDepth+.23,baseDepth+.39])
     line(P(x,d,lampZ-.025),P(x,d,lampZ+.26),.013,iron);
    box(lamp-.105/len,lamp+.105/len,baseDepth+.20,baseDepth+.42,lampZ+.24,lampZ+.29,iron);
    cyl(P(lamp,baseDepth+.31,0),lampZ+.29,lampZ+.43,.123,.03,iron,4);

    // Três portas da galeria. A central recebe moldura de arco conopial.
    for(const [s,ogee] of [[.11,false],[.28,true],[.45,false]]){
     const w=Math.min(.40,len*.045)/len,shoulder=floor+Math.min(1.62,h*.68);
     box(s-w,s+w,.029,.045,floor,shoulder,wood,'door');
     for(const x of [s-w,s+w])line(P(x,.052,floor),P(x,.052,shoulder),.045,trim);
     if(ogee){
      const shape=[];
      for(let j=0;j<=16;j++){
       const t=j/16,centre=1-Math.abs(2*t-1);
       shape.push(P(s+(2*t-1)*w,.051,shoulder+.31*(centre*.52+centre**4*.48)));
      }
      poly([P(s-w,.042,shoulder),P(s+w,.042,shoulder),...shape.slice().reverse()],wood,'door');
      for(let j=1;j<shape.length;j++)line(shape[j-1],shape[j],.041,trim);
     }else line(P(s-w,.052,shoulder),P(s+w,.052,shoulder),.045,trim);
    }
    // Corpo rebocado no alinhamento da frente e do tardoz.
    const w=Math.min(.24,3.0/len),x=-w,d=0,render='#c0ab83';
    const high=Z;
    box(x,0,-dep,d,0,high,render,'wall');
    // O corpo rebocado partilha a cobertura principal, prolongada mais abaixo.
    const doorX=x+w*.33,doorW=w*.13,winX=x+w*.67,winW=w*.14;
    box(doorX-doorW,doorX+doorW,0,.026,0,Math.min(1.98,h*.84),wood,'door');
    box(winX-winW,winX+winW,0,.028,h+.45,Math.min(h+1.47,high-.12),'#596367','glass');
    for(const s of [x+.015,-.015])box(s-.07/len,s+.07/len,d,d+.053,0,high,trim);
    box(x,0,d-.04,d+.10,high-.16,high,trim);
    // Pano de cantaria à direita, no plano da base da varanda (fotos do largo).
    const courses=(a,b,place)=>{ // fiadas irregulares, como no resto da cantaria; a e b em metros
     const pitch=.35,tones=['#aa9072','#b79a78','#a68764','#a58b6f','#9a7e61'];
     for(let row=0;row*pitch<Z;row++){
      const lo=row*pitch+.006,hi=Math.min(Z,(row+1)*pitch-.005),shift=(row*13%18)*.035;
      for(let i=Math.floor((a-shift)/.63);i*.63+shift<b;i++){
       const x=Math.max(a,i*.63+shift+.007),y=Math.min(b,(i+1)*.63+shift-.005);
       if(y>x)place(x,y,lo,hi,.011+((i+60)%3)*.003,tones[((row+i+60)%5+5)%5]);
      }
     }
    };
    box(right,1,0,baseDepth,0,Z,'#a48c6e','wall');
    courses(right*len,len,(a,b,z0,z1,t,c)=>box(a/len,b/len,baseDepth,baseDepth+t,z0,z1,c,'wall'));
    courses(0,baseDepth,(a,b,z0,z1,t,c)=>box(1,1+t/len,a,b,z0,z1,c,'wall'));
    const sAt=t=>((front.A[0]+front.du*t)*T0[0]+(front.A[1]+front.dv*t)*T0[1])/len+.5,F=baseDepth;
    for(const o of front.A?front.windows:[]){
     const [a,b]=[sAt(o.t),sAt(o.r)].sort((q,r)=>q-r),z0=o.bottom,z1=o.top;
     if((a+b)/2<right)continue;
     const m=(a+b)/2,jamb=.11/len;
     box(a-jamb,a,F,F+.06,o.door?0:z0-.12,z1+.12,trim);box(b,b+jamb,F,F+.06,o.door?0:z0-.12,z1+.12,trim);box(a,b,F,F+.06,z1,z1+.12,trim);
     if(o.door){box(a,b,F,F+.035,0,z1,'#614348','door');continue;}
     box(a-jamb,b+jamb,F,F+.11,z0-.12,z0,trim);
     box(a,b,F,F+.03,z0,z1,'#526369','glass');
     for(const x of [a,m-.02/len,b-.05/len])box(x,x+.05/len,F+.03,F+.045,z0,z1,'#ece8df');
     for(const z of [z0,z0+(z1-z0)/3,z0+(z1-z0)*2/3,z1-.05])box(a,b,F+.03,F+.045,z,z+.045,'#ece8df');
    }
    // Porta lateral direita junto ao cunhal da frente (porta n.º 3).
    const s1=1+.022/len,door3=F-1.45,door4=F-.50,head=Math.min(2.15,h*.9);
    box(1,s1+.012/len,door3,door4,0,head,'#614348','door');
    for(let j=1;j<6;j++){const d=door3+(door4-door3)*j/6;line(P(s1+.016/len,d,.02),P(s1+.016/len,d,head-.02),.006,'#3f2b30');}
    box(1,s1+.035/len,door3-.14,door3,0,head+.16,trim);box(1,s1+.035/len,door4,door4+.14,0,head+.16,trim);box(1,s1+.035/len,door3,door4,head,head+.16,trim);
    // Ala posterior ao longo da rua lateral (vista de satélite): volume estimado, só desenho.
    // Sem fotografia do tardoz nem do quintal, essas faces ficam cegas.
    const wingE=12,wingW=7.5,wingR=x+wingW/len,total=dep+wingE;
    box(x,wingR,-total,-dep+.02,0,Z,render,'wall');
    // Lateral esquerda, em todo o comprimento: cunhais, cornija, quatro janelas, porta e lampião.
    const lft=q=>x-q/len;
    box(lft(.06),x+.30/len,-.30,.06,0,Z,trim);
    box(lft(.10),x+.34/len,-.34,.10,0,.30,trim);
    box(lft(.09),x,-total,0,Z-.16,Z,trim);
    box(lft(.06),x+.30/len,-total-.06,-total+.30,0,Z,trim);
    box(lft(.025),x,-total,-.30,0,.34,'#84715b');
    const opening=(d,z0,z1,half,isDoor)=>{
     box(lft(.06),x,d-half-.12,d-half,isDoor?0:z0-.12,z1+.13,trim);box(lft(.06),x,d+half,d+half+.12,isDoor?0:z0-.12,z1+.13,trim);
     box(lft(.06),x,d-half,d+half,z1,z1+.13,trim);
     if(isDoor){box(lft(.03),x,d-half,d+half,0,z1,wood,'door');return;}
     box(lft(.10),x,d-half-.12,d+half+.12,z0-.12,z0,trim);
     box(lft(.025),x,d-half,d+half,z0,z1,'#596367','glass');
     for(const v of [d-half,d-.02,d+half-.045])box(lft(.04),lft(.025),v,v+.045,z0,z1,'#ece8df');
     for(const z of [z0,z0+(z1-z0)/3,z0+(z1-z0)*2/3,z1-.045])box(lft(.04),lft(.025),d-half,d+half,z,z+.045,'#ece8df');
    };
    for(const k of [.12,.37,.62,.87])opening(-total*k,h+.45,Math.min(h+1.55,Z-.28),.36,false);
    opening(-total*.495,0,Math.min(1.95,h*.83),.42,true);
    const lz=h+1.15,lm='#2f3d38';
    line(P(lft(0),-.12,lz-.30),P(lft(.42),-.12,lz),.019,lm);
    box(lft(.52),lft(.32),-.22,-.02,lz,lz+.28,'#748b80');
    box(lft(.55),lft(.29),-.25,.01,lz+.28,lz+.34,lm);
    // Cobertura: a água da frente desce, sem degrau, até cobrir a varanda e o pano de pedra.
    // O beirado fica à cota do resto da casa; sobre o corpo rebocado mantém-se a água original.
    const grow=w*len,k=(depth+dep/2)/(dep/2),cut=left;
    const along2=q=>(q[0]*T0[0]+q[1]*T0[1])/len+.5,deep=q=>q[0]*N[0]+q[1]*N[1]-dep/2;
    const wide=q=>{const t=1+grow/len,sv=1+(along2(q)-1)*t;return P(sv,deep(q),q[2]);};
    const push=q=>deep(q)>-dep/2?P(along2(q),-dep/2+(deep(q)+dep/2)*k,q[2]):q;
    const clip=(pts,sign)=>{const r=[],side=q=>(along2(q)-cut)*sign;
     pts.forEach((q,i)=>{const p=pts[(i+1)%pts.length],a=side(q),b=side(p);if(a>=0)r.push(q);if(a*b<0)r.push(q.map((v,j)=>v+(p[j]-v)*a/(a-b)));});return r;};
    const normal=p=>{for(let i=2;i<p.length;i++){const a=p[1].map((v,j)=>v-p[0][j]),b=p[i].map((v,j)=>v-p[0][j]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...c);if(l>1e-6)return c.map(v=>v*(c[2]<0?-1:1)/l);}return [0,0,1];};
    let cheek,apex;
    const out_roof=[];
    for(const face of layout.roof||[]){
     if(!face.main){out_roof.push(face);continue;}
     const pts=face.points.map(wide),low=pts.filter(q=>Math.abs(q[2]-Z)<.02);
     const add=p=>{if(p.length>2)out_roof.push({...face,points:p,normal:normal(p)});};
     if(low.length>1&&low.every(q=>Math.abs(deep(q))<.02)){ // água da frente
      const keep=clip(pts,-1),move=clip(pts,1);add(keep);add(move.map(push));
      apex=move.filter(q=>Math.abs(deep(q)+dep/2)<.02).sort((q,r)=>along2(q)-along2(r))[0];
      cheek=keep.filter(q=>Math.abs(along2(q)-cut)<1e-6).sort((q,r)=>r[2]-q[2])[0];
     }else add(pts.every(q=>along2(q)>cut)?pts.map(push):pts);
    }
    if(cheek&&apex){
     // A água lateral prolonga-se até ao pano novo; por baixo fica o remate de madeira.
     const left=out_roof.find(f=>f.main&&f.points.every(q=>along2(q)<cut+(dep/2)/len)&&f.points.filter(q=>Math.abs(q[2]-Z)<.02).length>1&&f.points.some(q=>deep(q)<-dep+.02)&&f.points.some(q=>Math.abs(deep(q))<.02));
     const points=[cheek,push(cheek),apex];if(left)out_roof.push({...left,points,normal:normal(points)});
    }
    // Águas da ala: a esquerda prolonga a da casa; a direita forma o larós com o tardoz.
    {const model=(layout.roof||[]).find(face=>face.main),half=wingW/2,hr=rise/(dep/2),top=Z+half*hr,mid=x+half/len;
     const far=-total,join=-dep+half,add=points=>out_roof.push({...model,points,normal:normal(points)});
     if(model){
      // O beiral entra até ao fim do larós para as fiadas de telha cobrirem a junção (a sobra fica sob a água da casa).
      add([P(x,far,Z),P(x,join,Z),P(mid,join,top),P(mid,far+half,top)].map(([u,v,z])=>[u,v,z-.004]));
      add([P(wingR,join,Z),P(wingR,far,Z),P(mid,far+half,top),P(mid,join,top)]);
      add([P(wingR,far,Z),P(x,far,Z),P(mid,far+half,top)]);
     }}
    if(cheek){const low=P(cut,0,Z),tip=P(cut,depth,Z);poly([low,tip,push(cheek),cheek],wood,'wall');}
    for(let j=0,nr=Math.round((right-left)*len/.42);j<=nr;j++){const q=left+.06/len+(right-left-.12/len)*j/nr;line(P(q,.03,roofAt(.03)-.07),P(q,depth+.12,roofAt(depth+.12)-.07),.032,wood);}
    out.roof=out_roof;
    // Calçada também na rua lateral esquerda.
    graniteSetts(x-1.9/len,x,-total,0);

    // Chaminé clara junto ao extremo direito na vista oblíqua do largo (foto 02).
    masonryChimney(.84,-dep*.68,.48,.42,.88,'#ddd7c8',{cap:false});
    graniteSetts(x-.10,1.12,0,depth+2.65);
   },
   montesinhoAlpendre(){ // Casa do Alpendre, Rua do Cimo, 19, Montesinho.
    // Lido de fotografias da Rota da Terra Fria e do Viaje Comigo: frente, interior da varanda e tardoz.
    // Medidas, profundidade dos volumes e partes não fotografadas são hipótese.
    if(n<2){graniteSetts(-.12,1.12,0,3.8);return;}
    const floor=h,depth=Math.min(1.86,dep*.33),postDepth=depth-.07,roofFront=2*h-.23;
    const oak='#ae8455',beams='#866040',stone='#a3998a',dark='#8d8476',schist='#55565a',slate='#484b4f',mortar='#b4aa98';
    const m=v=>v/len,a=.012,mid=.245,b=.725;
    const mainRoof=layout.roof?.filter(face=>face.main)||[];
    const heightAt=(s,d)=>{const [u,v]=P(s,d,0);return root.TypologyModules?.roofHeight(mainRoof,u,v,Z)??Z;};
    // Pedra irregular sobre os panos salientes (frente e topo visíveis).
    const rubble=(s0,s1,d,z0,z1,out=1)=>{for(let row=0,z=z0;z<z1-.05;row++){const hh=Math.min(z1-z,.19+(row*7%3)*.05);let x=s0*len;for(let k=0;x<s1*len-.02;k++){const w=Math.min(s1*len-x,.24+((row*5+k*3)%4)*.09);box(m(x+.012),m(x+w-.012),d,d+out*.014,z+.012,z+hh-.012,['#b0a593','#9d9485','#a99a82','#968f84'][(row+k*3)%4],'cladding');x+=w;}z+=hh;}};
    // Varanda: soalho, viga mestra e vigamento à vista.
    box(0,b+m(.08),0,depth+.10,-.04,.12,'#b9b6ae');
    box(0,b,0,depth,floor-.11,floor,oak);
    box(0,b+m(.06),depth-.17,depth,floor-.34,floor-.17,beams);
    const joists=Math.max(6,Math.round(b*len/.36));
    for(let i=0;i<=joists;i++){const x=m(.05)+(b-m(.10))*i/joists;box(x-m(.038),x+m(.038),.01,depth+.03,floor-.22,floor-.105,beams);}
    for(let d=.16;d<depth;d+=.16)line(P(0,d,floor+.004),P(b,d,floor+.004),.004,'#64452e');
    // Três prumos; guarda de prumos finos e remate lateral junto à escada.
    for(const x of [a,mid,b-m(.07)])box(x-m(.07),x+m(.07),postDepth-.07,postDepth+.07,floor,roofFront,oak);
    box(0,b,postDepth-.08,postDepth+.08,roofFront-.14,roofFront-.018,beams);
    rail(a,mid,postDepth,floor,oak);rail(mid,b-m(.07),postDepth,floor,oak);
    for(const z of [floor+.95,floor+.09])line(P(b-m(.07),.62,z),P(b-m(.07),postDepth,z),.032,oak);
    for(let i=0;i<=8;i++){const d=.62+(postDepth-.62)*i/8;line(P(b-m(.07),d,floor),P(b-m(.07),d,floor+.95),i?.018:.045,oak);}
    // Apoio intermédio: pedra de xisto a pino com prumo de madeira.
    box(mid-m(.15),mid+m(.15),postDepth-.09,postDepth+.09,.12,1.35,schist);
    box(mid-m(.08),mid+m(.08),postDepth-.07,postDepth+.07,1.35,floor-.30,oak);
    // Pilar de alvenaria no canto da escada.
    const pierEnd=.80;
    box(b-m(.08),pierEnd,depth-.48,depth+.04,0,floor-.10,stone,'wall');
    rubble(b-m(.08),pierEnd,depth+.04,0,floor-.10);
    // Escada a direito, da rua para a porta do piso superior.
    const s0=pierEnd,s1=.992,top=.55,foot=depth+.95,steps=12;
    box(b,s1,0,top,floor-.18,floor,stone);
    for(let i=0;i<steps;i++){
     const d0=top+(foot-top)*(steps-1-i)/steps,d1=top+(foot-top)*(steps-i)/steps;
     box(s0,s1,d0,d1,0,floor*(i+1)/(steps+1),stone);
     box(s0,s1,d0,d1+.025,floor*(i+1)/(steps+1)-.07,floor*(i+1)/(steps+1),mortar);
    }
    // Cancela de duas folhas.
    const gateZ=floor*3/(steps+1),gateD=top+(foot-top)*(steps-3)/steps,half=(s1-s0)/2;
    for(const [x,y] of [[s0+m(.03),s0+half-m(.04)],[s0+half+m(.04),s1-m(.03)]]){
     for(const z of [gateZ+.14,gateZ+1.02])box(x,y,gateD,gateD+.05,z,z+.07,oak);
     for(let i=0;i<=5;i++){const q=x+(y-x)*i/5;line(P(q,gateD+.025,gateZ+.04),P(q,gateD+.025,gateZ+1.12),i%5?.017:.035,oak);}
    }
    // Água do alpendre: prolongamento da água principal, em ardósia, com barrotes.
    const left=-m(.42),right=1,tip=depth+.24,join=-Math.min(.70,dep*.13);
    const slope=(s,t)=>P(s,join+(tip-join)*t,(heightAt(Math.max(0,s),join)+.03)*(1-t)+roofFront*t);
    const skin=[slope(left,0),slope(right,0),slope(right,1),slope(left,1)];
    hexa([...skin.map(([u,v,z])=>[u,v,z-.08]),...skin],slate,'roof');
    for(let row=1;row<14;row++){const t=row/14,lift=q=>[q[0],q[1],q[2]+.012];line(lift(slope(left,t)),lift(slope(right,t)),.009,'#383a3f');}
    const rafters=Math.round(right*len/.55);
    for(let i=0;i<=rafters;i++){const x=m(.04)+(right-m(.08))*i/rafters,under=t=>{const [u,v,z]=slope(x,t);return [u,v,z-.13];};line(under(-join/(tip-join)),under(.985),.042,beams);}
    // Topo esquerdo da varanda: parede de pedra até à cobertura, com vão envidraçado.
    const wl=-m(.30),under=d=>(heightAt(0,join)+.03)*(1-(d-join)/(tip-join))+roofFront*(d-join)/(tip-join)-.09;
    const slab=(d0,d1,z0,f0,f1,c,role)=>hexa([P(wl,d0,z0),P(0,d0,z0),P(0,d1,z0),P(wl,d1,z0),P(wl,d0,f0),P(0,d0,f0),P(0,d1,f1),P(wl,d1,f1)],c,role);
    slab(0,depth,0,floor+1.05,floor+1.05,stone,'wall');
    slab(0,.28,floor+1.05,under(0),under(.28),stone,'wall');
    slab(depth-.22,depth,floor+1.05,under(depth-.22),under(depth),stone,'wall');
    box(wl*.55,wl*.45,.28,depth-.22,floor+1.05,under(depth-.22)-.04,'#7d95a0','glass');
    rubble(wl,0,depth,0,floor+1.05);
    // Vizinho à esquerda, em contacto: volume neutro de um piso e meio (forma e fundo: hipótese).
    const neighbour=(x,y,d0,d1,eave,rise,c)=>{
     box(x,y,d0,d1,0,eave,c,'wall');
     const dm=(d0+d1)/2;
     for(const [p0,p1] of [[d0-.14,dm],[d1+.14,dm]]){const q=[P(x-m(.14),p0,eave-.05),P(y,p0,eave-.05),P(y,p1,eave+rise),P(x-m(.14),p1,eave+rise)];hexa([...q,...q.map(([u,v,z])=>[u,v,z+.08])],slate,'roof');}
     poly([P(x,d0,eave),P(x,dm,eave+rise),P(x,d1,eave)],c,'wall');
    };
    neighbour(-m(3.2),wl,-dep,depth-.25,3.25,.75,'#9b968d');
    box(wl,0,-dep,0,0,3.25,'#9b968d','wall');
    // Corpo mais alto à direita: maciço saliente na frente, empena e chaminé.
    const e0=1,e1=1+m(4.1),mass=1+m(1.05),low=5.55,peak=6.55,apex=1+m(.85);
    const tall=(x,y,d0,d1,z0,z1,c,role)=>hexa([P(x,d0,0),P(y,d0,0),P(y,d1,0),P(x,d1,0),P(x,d0,z0),P(y,d0,z1),P(y,d1,z1),P(x,d1,z0)],c,role);
    tall(e0,apex,-dep,0,5.75,peak,stone,'wall');tall(apex,e1,-dep,0,peak,low,stone,'wall');
    tall(e0,apex,0,depth,5.75,peak,stone,'wall');tall(apex,mass,0,depth,peak,peak-(peak-low)*(mass-apex)/(e1-apex),stone,'wall');
    const deck=(x,y,d0,d1,z0,z1)=>{const q=[P(x,d0,z0),P(y,d0,z1),P(y,d1,z1),P(x,d1,z0)];hexa([...q,...q.map(([u,v,z])=>[u,v,z+.09])],slate,'roof');};
    deck(e0-m(.06),apex,-dep-.16,depth+.12,5.75,peak);
    deck(apex,mass,-dep-.16,depth+.12,peak,peak-(peak-low)*(mass-apex)/(e1-apex));
    deck(mass,e1+m(.14),-dep-.16,.12,peak-(peak-low)*(mass-apex)/(e1-apex),low-.03);
    rubble(e0,mass,depth,0,5.5);
    box(mass-m(.02),e1,-dep,0,0,.01,dark);
    const stack=(x,d,base,high)=>{box(x-m(.22),x+m(.22),d-.2,d+.2,base-.1,high,stone,'roof-detail');box(x-m(.29),x+m(.29),d-.27,d+.27,high+.07,high+.14,'#776b59','roof-detail');box(x-m(.17),x+m(.17),d-.15,d+.15,high,high+.07,'#4a453d','roof-detail');};
    stack(1+m(1.35),-dep*.5,6.35,7.25);
    // Anexo à direita, na frente, com telheiro de ardósia.
    box(mass,mass+m(1.5),0,depth*.72,0,2.25,stone,'wall');
    {const q=[P(mass,0,2.85),P(mass+m(1.65),0,2.85),P(mass+m(1.65),depth*.72+.18,2.25),P(mass,depth*.72+.18,2.25)];hexa([...q,...q.map(([u,v,z])=>[u,v,z+.08])],slate,'roof');}
    box(mass+m(.75),mass+m(1.35),depth*.72,depth*.72+.04,.7,1.6,'#4b3929','door');
    // Tardoz do corpo alto: telheiro baixo com porta e tubo de fumo em inox.
    box(1+m(.15),1+m(2.65),-dep-1.0,-dep,0,2.2,stone,'wall');
    {const q=[P(1,-dep,2.85),P(1+m(2.8),-dep,2.85),P(1+m(2.8),-dep-1.18,2.25),P(1,-dep-1.18,2.25)];hexa([...q,...q.map(([u,v,z])=>[u,v,z+.08])],slate,'roof');}
    box(1+m(.3),1+m(.95),-dep-1.04,-dep-1.0,0,2.0,'#5e4430','door');
    cyl(P(1+m(1.85),-dep-.35,0),2.5,7.6,.11,.11,'#c3c8ca',14);
    cyl(P(1+m(1.85),-dep-.35,0),7.6,7.75,.15,.15,'#a8adaf',14);
    // Pano inferior do tardoz, ligeiramente saliente e com remate inclinado.
    {const q=[P(0,-dep,0),P(1,-dep,0),P(1,-dep-.22,0),P(0,-dep-.22,0)],cap=[P(0,-dep,2.95),P(1,-dep,2.45),P(1,-dep-.22,2.4),P(0,-dep-.22,2.9)];hexa([...q,...cap],stone,'wall');}
    rubble(0,1,-dep-.22,0,2.38,-1);
    // Chaminés da água baixa: par junto à cumeeira, como na fotografia de tardoz.
    out.noChimney=true;
    masonryChimney(.47,-dep*.5+.42,.40,.38,.55,'#b1a594');
    masonryChimney(.49,-dep*.5-.48,.40,.38,.55,'#a99d88');
    graniteSetts(-.35,1.35,depth+.10,depth+2.1);
   },
   guardaAlpendre(){ // Casa do Alpendre, Largo do Espírito Santo, Guarda, IPA 155667.
    const z=n>1?h:Math.min(1.7,Z*.48), depth=Math.min(1.95,dep*.24);
    const mid=.39,half=Math.min(2.15,len*.19)/len,left=mid-half,right=mid+half;
    const stone='#a79a80',cap='#b7aa8e',joint='#92836b',wood='#4b3929',iron='#784532';
    const archMid=mid+.04,rad=Math.min(1.04,half*len*.60,z*.57),spring=Math.min(.57,z*.33);
    const arc=s=>spring+Math.sqrt(Math.max(0,rad**2-((s-archMid)*len)**2));
    const a=archMid-rad/len,b=archMid+rad/len;
    box(left,a,depth-.39,depth,0,z,stone,'wall');
    box(b,right,depth-.39,depth,0,z,stone,'wall');
    for(let i=0;i<24;i++){
     const x=a+(b-a)*i/24,y=a+(b-a)*(i+1)/24;
     poly([P(x,depth,arc(x)),P(y,depth,arc(y)),P(y,depth,z),P(x,depth,z)],stone,'wall');
    }
    const archAt=(angle,r,d)=>P(archMid+Math.cos(angle)*r/len,d,spring+Math.sin(angle)*r);
    const voussoir=Math.min(.22,z*.09);
    for(let i=0;i<11;i++){
     const t=(i+.04)*Math.PI/11,q=(i+.96)*Math.PI/11;
     poly([archAt(t,rad,depth+.025),archAt(q,rad,depth+.025),archAt(q,rad+voussoir,depth+.025),archAt(t,rad+voussoir,depth+.025)],i%3===0?cap:stone);
    }
    for(const s of [a,b])box(s-.09/len,s+.09/len,depth-.06,depth+.023,0,spring,cap);
    poly([P(a,depth-.35,0),P(b,depth-.35,0),...Array.from({length:25},(_,i)=>archAt(i*Math.PI/24,rad,depth-.35))],'#29241b');
    for(let i=0;i<=10;i++){const s=a+(b-a)*i/10;line(P(s,depth-.14,0),P(s,depth-.14,arc(s)),.016,iron);}
    for(let y=.22;y<spring+rad;y+=.22){
     const x=Math.sqrt(Math.max(0,rad**2-Math.max(0,y-spring)**2))/len;
     line(P(archMid-x,depth-.14,y),P(archMid+x,depth-.14,y),.016,iron);
    }
    box(left,right,0,depth+.035,z-.15,z,cap);
    const parapet=Math.min(.76,Z*.19);
    box(left,right,depth-.24,depth,z,z+parapet,stone);
    for(let z0=.32;z0<z+parapet;z0+=.32){
     if(z0>spring+rad+.04)line(P(left,depth+.005,z0),P(right,depth+.005,z0),.009,joint);
     for(const s of [left+.11,left+.23,right-.08]){
      if(s<a||s>b||z0>arc(s)+.35)
       line(P(s,depth+.007,z0-.30),P(s,depth+.007,z0-.013),.009,joint);
     }
    }
    for(const [edge,dir] of [[left,-1],[right,1]]){
     const count=Math.max(3,Math.round(z/.22)), run=Math.min(count*.27,dir<0?edge*len+.25:(1-edge)*len+.25);
     for(let i=0;i<count;i++){
      const end=edge+dir*run*(count-i-1)/count/len,start=edge+dir*run*(count-i)/count/len;
      const lo=Math.min(start,end),hi=Math.max(start,end),rise=z*(i+1)/count;
      box(lo,hi,0,depth-.24,0,rise-.045,stone);
      box(lo,hi,0,depth-.21,rise-.045,rise,i%2?stone:cap);
     }
     const foot=edge+dir*run/len;
     const guard=[P(foot,depth,0),P(edge,depth,0),P(edge,depth,z+parapet),P(foot,depth,.36)];
     poly(guard,stone,'wall');
     poly(guard.map(p=>[p[0]-N[0]*.24,p[1]-N[1]*.24,p[2]]),stone,'wall');
     poly([P(foot,depth-.24,.36),P(foot,depth,.36),P(edge,depth,z+parapet),P(edge,depth-.24,z+parapet)],cap);
     box(foot-.015/len,foot+.015/len,depth-.24,depth,0,.36,stone);
    }
    const eave=Z-.04, rear=Z+.29, columnBase=z+parapet;
    for(const s of [left+.12/len,mid,right-.12/len]){
     const point=P(s,depth-.09,0),r=.085;
     box(s-.125/len,s+.125/len,depth-.22,depth+.03,columnBase,columnBase+.075,cap);
     cyl(point,columnBase+.075,eave-.15,r,r*.75,cap,18);
     cyl(point,eave-.15,eave-.08,r*.78,r*1.25,cap,18);
     box(s-.11/len,s+.11/len,depth-.19,depth+.01,eave-.08,eave-.02,cap);
    }
    const over=.18,topD=depth+over;
    box(left-over/len,right+over/len,depth-.07,depth+.07,eave-.13,eave-.03,wood);
    const rafters=Math.max(5,Math.round((right-left)*len/.36));
    for(let i=0;i<=rafters;i++){
     const s=left+(right-left)*i/rafters;
     line(P(s,-.08,rear-.08),P(s,topD,eave-.08),.035,wood);
    }
    poly([P(left-over/len,-.08,rear),P(right+over/len,-.08,rear),
     P(right+over/len,topD,eave),P(left-over/len,topD,eave)],style.roof,'roof');
    const tiles=Math.max(8,Math.round((right-left)*len/.18));
    for(let i=0;i<=tiles;i++){
     const s=left+(right-left)*i/tiles;
     line(P(s,-.08,rear+.014),P(s,topD+.045,eave+.014),.027,style.roof);
    }
    const doorHalf=Math.min(.48,len*.06)/len,doorZ=Math.min(1.85,Z-z-.13);
    box(mid-doorHalf,mid+doorHalf,0,.045,z,z+doorZ,wood,'door');
    for(const s of [mid-doorHalf,mid+doorHalf])box(s-.071/len,s+.071/len,.022,.09,z,z+doorZ,cap);
    box(mid-doorHalf-.07/len,mid+doorHalf+.07/len,.022,.09,z+doorZ,z+doorZ+.11,cap);
    // Entrada independente na fachada lateral, junto ao cunhal (fotografia 7).
    const sideD=-Math.min(1.50,dep*.22),sideDoor=Math.min(.91,dep*.16),sideRise=Math.min(.82,z*.42);
    const sideTop=Math.min(Z-.25,sideRise+1.8);
    box(-.006,0,sideD-sideDoor/2,sideD+sideDoor/2,sideRise,sideTop,wood,'door');
    for(const d of [sideD-sideDoor/2,sideD+sideDoor/2])
     box(-.009,0,d-.07,d+.07,sideRise,sideTop+.09,cap);
    box(-.009,0,sideD-sideDoor/2-.07,sideD+sideDoor/2+.07,sideTop,sideTop+.13,cap);
    for(let i=0;i<4;i++){
     const a=-(4-i)*.28/len,b=-(3-i)*.28/len;
     box(a,b,sideD-sideDoor*.8,sideD+sideDoor*.8,0,sideRise*(i+1)/4,i%2?stone:cap);
    }
    // O fuste branco visível por trás da cumeeira na fotografia 08.
    masonryChimney(.28,-dep*.64,.35,.34,.64,'#ddd7ca',{cap:false});
    graniteSetts(-.12,1.12,0,depth+2.45);
   },
   juncal(){ // Casas 42 e 43 de Vale de Juncal (Pinto 2016, p. 117): proporções lidas em fotografias, sem levantamento.
    // A implantação dos indicadores é o retângulo com a área real (dois corpos e vão recuado);
    // o envelope da maqueta é 0,65 m mais fundo.
    const dep=layout.W+.65;
    out.replace=true;
    out.noChimney=true;
    const left=.33,right=.64,set=.34,wall=.36,depth=Math.min(1.75,dep*.3),e=wall/len;
    const wood='#514031',woodL='#6b5238',green='#418574',tile='#9b694f',tileD='#7f523d',granite='#a69d8c',mortar=style.wall;
    const stones=['#817562','#746954','#8b7c65','#6e6453','#938570','#7c705d'];
    // Alvenaria de pedra miúda em fiadas irregulares, numa face paralela à fachada (d fixo, virada para out).
    function face(a,b,d,z0,z1,dir,top){
     const rows=Math.ceil((z1-z0)/.115),hr=(z1-z0)/rows;
     for(let r=0;r<rows;r++){const z=z0+r*hr;
      for(let x=a*len,i=0;x<b*len-.03;i++){const k=(r*31+i*19)%17,next=Math.min(b*len,x+.15+k*.018);
       if(!top||z+hr<=top((x+next)/2/len))box((x+.004)/len,(next-.004)/len,d,d+dir*(.012+k*.001),z+.007,z+hr-.005,stones[(r+i*7)%stones.length],'wall');
       x=next;}
     }
    }
    // O mesmo numa face perpendicular à fachada (s fixo).
    function flank(x,dir,d0,d1,z0,z1,top){
     const rows=Math.ceil((z1-z0)/.125),hr=(z1-z0)/rows;
     for(let r=0;r<rows;r++){const z=z0+r*hr;
      for(let d=d0,i=0;d<d1-.03;i++){const k=(r*17+i*29)%19,next=Math.min(d1,d+.16+k*.018),o=x+dir*(.012+k*.001)/len;
       if(!top||z+hr<=top((d+next)/2))box(Math.min(x,o),Math.max(x,o),d+.004,next-.004,z+.007,z+hr-.005,stones[(r+i*5)%stones.length],'wall');
       d=next;}
     }
    }
    function quoins(x,dir,d,z1){ // cunhais: blocos grandes alternados
     for(let i=0,z=0;z<z1-.05;i++,z+=.27){const w=(i%2?.3:.52)/len,t=Math.min(z1,z+.25);
      box(dir>0?x-.018/len:x-w,dir>0?x+w:x+.018/len,d-.04,d+.035,z+.008,t,i%3?'#978b76':'#857a67','wall');}
    }
    // Cada corpo tem as suas paredes e o seu telhado de duas águas.
    function body(a,b,front,eave){
     const back=-dep,mid=(front+back)/2,rise=(front-back)/2*Math.tan(22*Math.PI/180),ridge=eave+rise;
     const roofZ=d=>eave+rise*(1-Math.abs(d-mid)/((front-back)/2));
     box(a,b,front-wall,front,0,eave,mortar,'wall');box(a,b,back,back+wall,0,eave,mortar,'wall');
     box(a,a+e,back+wall,front-wall,0,eave,style.side,'wall');box(b-e,b,back+wall,front-wall,0,eave,style.side,'wall');
     face(a,b,front,0,eave,1);face(a,b,back,0,eave,-1);
     for(const [x,dir] of [[a,-1],[b,1]]){
      const inner=x-dir*e;
      const tri=[[x,back,eave],[x,front,eave],[x,mid,ridge]],tri2=tri.map(([,d,z])=>[inner,d,z]);
      poly(tri.map(v=>P(...v)),style.side,'wall');poly(tri2.map(v=>P(...v)),style.side,'wall');
      flank(x,dir,back,front,0,eave);flank(x,dir,back,front,eave,ridge,roofZ);
     }
     const oa=a-(a<.01?.14/len:0),ob=b+(b>.99?.14/len:0),o=.24;
     for(const [d0,z0] of [[front+o,eave-o*rise/((front-back)/2)],[back-o,eave-o*rise/((front-back)/2)]]){
      poly([P(oa,d0,z0+.06),P(ob,d0,z0+.06),P(ob,mid,ridge+.06),P(oa,mid,ridge+.06)],tile,'roof');
      for(let x=oa*len+.1;x<ob*len;x+=.22)line(P(x/len,d0,z0+.09),P(x/len,mid,ridge+.09),.05,tileD);
     }
     line(P(oa,mid,ridge+.11),P(ob,mid,ridge+.11),.11,tileD);
    }
    const stone=(a,b,d,z0,z1,color=granite,dir=1)=>box(a,b,d,d+dir*.06,z0,z1,color,'wall');
    const back=-dep;
    function window43(c,w,z0,z1,d,dir){ // janela com peitoril, ombreiras e verga de granito
     const u=w/len/2,g=.12/len;
     stone(c-u-g,c+u+g,d,z0-.14,z0,granite,dir);stone(c-u-g,c+u+g,d,z1,z1+.17,granite,dir);
     for(const x of [c-u-g,c+u])stone(x,x+g,d,z0,z1,granite,dir);
     box(c-u,c+u,d,d+dir*.045,z0,z1,'#c9cdca','glass');box(c-.012/len,c+.012/len,d,d+dir*.065,z0,z1,'#eeeae0');
    }
    function door43(c,d,dir){
     const u=.44/len,g=.17/len;
     box(c-u,c+u,d,d+dir*.045,0,1.95,'#8d928f','door');
     for(const x of [c-u-g,c+u])stone(x,x+g,d,0,1.95,granite,dir);
     stone(c-u-g*2,c+u+g*2,d,1.95,2.35,granite,dir);
     for(let i=1;i<4;i++)box(c-u,c+u,d,d+dir*.055,i*.48,i*.48+.03,'#6f7572','door');
    }
    if(n<2){body(0,1,0,Z);door43(.5,0,1);return;}
    body(0,left,-set,Z-.08);
    body(right,1,0,Z+.22);
    // Corpo central recuado: rés do chão, sobrado e cobertura de trás.
    body(left,right,-depth,Z-.3);
    quoins(left,-1,-set,Z-.08);quoins(right,1,0,Z+.22);quoins(1,-1,0,Z+.22);quoins(0,1,-set,Z-.08);
    const inL=left,inR=right;
    // Janela entaipada e buracos de andaime no corpo da direita; porta e janela da casa 43 no tardoz.
    stone(.79,.87,0,h+1.25,h+1.92,'#b4ad9c');
    for(const [x,z] of [[.69,2.1],[.76,h+.75],[.93,h+.4],[.72,h+1.8]])box(x,x+.13/len,0,.032,z,z+.14,'#2c2822','detail');
    door43(.82,back,-1);window43(.82,.74,h+.85,h+1.85,back,-1);
    // Portas no vão, ao nível do terreno e da varanda.
    const doorL=inL+(inR-inL)*.5,doorR=doorL+.8/len;
    for(const z of [0,h]){box(doorL,doorR,-depth,-depth+.05,z,z+1.88,wood,'door');stone(doorL-.1/len,doorR+.1/len,-depth,z+1.88,z+2.08);}
    // Escada de pedra encostada ao corpo da esquerda, da rua para dentro do vão.
    const sw=Math.min(1.05/len,(inR-inL)*.46),landing=-depth+.75,start=.75;
    const steps=Math.ceil(h/.19),tread=(start-landing)/(steps-1);
    for(let i=0;i<steps-1;i++){
     const near=start-(i+1)*tread,wide=i<3?(3-i)*.13/len:0;
     box(inL,inL+sw+wide,near,near+tread,0,(i+1)*h/steps,i%2?'#a8a495':'#9c988a');
    }
    box(inL,inL+sw,-depth,landing,h-h/steps,h,'#a8a495');
    // Varanda de madeira, ao lado do patamar, com resguardo pintado de verde.
    const edge=-.12,va=inL+sw;
    box(va,inR,-depth,edge,h-.12,h,woodL);
    box(inL,va,-depth,landing,h-.14,h-.02,woodL);
    for(let i=0;i<=4;i++){const x=va+(inR-va)*i/4;box(x-.04/len,x+.04/len,-depth,edge+.06,h-.24,h-.12,wood);}
    box(va,inR,edge-.05,edge,h+.18,h+.94,green);
    for(let i=1;i<8;i++){const x=va+(inR-va)*i/8;line(P(x,edge+.012,h+.18),P(x,edge+.012,h+.94),.012,'#2f6256');}
    box(va,inR,edge-.08,edge+.025,h+.96,h+1.03,wood);
    for(const x of [va+.02/len,inR-.04/len])line(P(x,edge-.03,h),P(x,edge-.03,h+1),.07,wood);
    // Guarda lateral entre a varanda e a escada: deixa a passagem livre no patamar.
    for(const d of [edge-.03,(edge+landing)/2,landing])line(P(va,d,h),P(va,d,h+.98),.05,wood);
    line(P(va,edge-.03,h+.98),P(va,landing,h+.98),.06,wood);
    // Telheiro próprio, mais baixo que os beirados, sobre prumos de madeira.
    const front=.16,low=Z-.62,high=Z-.22,roofAt=d=>high+(low-high)*(d+depth)/(front+depth);
    line(P(va,edge+.05,0),P(va,edge+.05,roofAt(edge+.05)-.1),.12,woodL);
    line(P(inL,edge+.05,roofAt(edge)-.12),P(inR,edge+.05,roofAt(edge)-.12),.11,wood);
    for(let x=inL*len+.12;x<inR*len;x+=.42)line(P(x/len,-depth,high-.05),P(x/len,front+.06,low-.07),.07,wood);
    poly([P(inL,-depth,high),P(inR,-depth,high),P(inR,front,low),P(inL,front,low)],tile,'roof');
    for(let x=inL*len+.1;x<inR*len;x+=.22)line(P(x/len,-depth,high+.035),P(x/len,front+.05,low+.015),.05,tileD);
    graniteSetts(-.08,1.08,0,2.2,.11);
   },
   stair({end=-1,porch}){ // escada exterior de pedra encostada à fachada, com patamar
    if(hasVeranda)end=end||1; // com varanda, a escada vem de um topo
    const rise=upper,{steps,sw,dir,s0,land}=flight(end,rise),wd=Math.min(1.05,dep*.25),color=style.wall===C.white?C.stone:style.base;
    for(let i=0;i<steps;i++){const a=s0+dir*sw*i/steps,b=s0+dir*sw*(i+1)/steps;box(Math.min(a,b),Math.max(a,b),0,wd,0,rise*(i+1)/steps,color);}
    const a=s0+dir*sw,b=a+dir*land;box(Math.min(a,b),Math.max(a,b),0,wd,0,rise,color);
    box(Math.min(a,b)+.05/len,Math.max(a,b)-.05/len,0,.05,rise,rise+Math.min(2,h*.8),C.woodD,'door');
    if(porch){for(const s of [a,b])line(P(s,wd,rise),P(s,wd,rise+2.1),.07,C.woodD);
     const r0=Math.min(a,b)-.2/len,r1=Math.max(a,b)+.2/len;poly([P(r0,0,rise+2.5),P(r1,0,rise+2.5),P(r1,wd+.25,rise+2.05),P(r0,wd+.25,rise+2.05)],style.roof,'roof');}
   },
   veranda({s0=0,s1=1,roof,posts,glazed,color,floor}){
    const z=floor===0?out.lift:upper+out.lift,c=color||C.wood;
    const st=floor!==0&&list.find(f=>f[0]==='stair');
    if(st){const {dir,top,land}=flight((st[1]?.end??-1)||1,upper);
     if(dir<0){s1=Math.min(s1,top);s0=Math.max(0,Math.min(s0,top-land));}else{s0=Math.max(s0,top);s1=Math.min(1,Math.max(s1,top+land));}}
    box(s0,s1,0,vdepth,z-.12,z,c);rail(s0,s1,vdepth-.04,z,color?C.stoneD:C.woodD);
    const k=Math.max(2,Math.round((s1-s0)*len/2.2));
    for(let i=0;i<=k;i++){const s=s0+(s1-s0)*i/k;
     if(posts||floor===0)line(P(s,vdepth-.08,floor===0?0:0),P(s,vdepth-.08,z),.1,color||C.woodD);
     if(roof)line(P(s,vdepth-.08,z),P(s,vdepth-.08,z+2.05),.06,C.woodD);}
    if(glazed)box(s0,s1,vdepth-.09,vdepth-.06,z+.95,z+1.95,'#b7ccd8','glass');
    if(roof)poly([P(s0-.15/len,0,z+2.5),P(s1+.15/len,0,z+2.5),P(s1+.15/len,vdepth+.3,z+2.05),P(s0-.15/len,vdepth+.3,z+2.05)],style.roof,'roof');
   },
   fchimney({at=.86}){ // grande chaminé de fachada, do chão até acima do beirado (Sul)
    const w=Math.min(1.3,len*.16)/2/len,top=Z+1.9;out.noChimney=true;
    box(at-w,at+w,-.1,.3,0,Z+.5,style.wall,'wall');box(at-w*.72,at+w*.72,-.1,.26,Z+.5,top,style.wall,'wall');
    box(at-w*.88,at+w*.88,-.14,.32,top,top+.12,style.trim);box(at-w*.5,at+w*.5,-.03,.19,top+.12,top+.3,'#3a3530');
   },
   porch({low,upper:high,glazed,small}){
    const z=high?upper:Math.min(2.35,Z*.8),d=Math.min(small?.9:1.7,dep*.35),s0=small?.36:.03,s1=small?.64:.97,k=small?1:Math.max(2,Math.round((s1-s0)*len/2.4));
    for(let i=0;i<=k;i++){const s=s0+(s1-s0)*i/k;line(P(s,d,0),P(s,d,high?z+2.05:z),.09,high?C.granite:C.woodD);}
    if(high){box(s0,s1,0,d,z-.14,z,style.base);rail(s0,s1,d,z);if(glazed)box(s0,s1,d-.05,d-.02,z+.95,z+1.95,'#b7ccd8','glass');}
    const top=high?z+2.5:z+.35;poly([P(s0-.2/len,0,top),P(s1+.2/len,0,top),P(s1+.2/len,d+.3,top-.4),P(s0-.2/len,d+.3,top-.4)],style.roof,'roof');
    if(low)for(const [a,b] of [[s0,.4],[.6,s1]])box(a,b,d-.12,d+.02,0,.8,style.wall);
   },
   pergola(){const d=Math.min(2.4,dep*.5),z=Math.min(2.4,Z*.85);for(const s of [.12,.42,.72])line(P(s,d,0),P(s,d,z),.07,C.woodD);
    for(let i=0;i<=8;i++){const s=.1+.64*i/8;line(P(s,0,z),P(s,d+.2,z),.035,C.wood);}for(let j=1;j<5;j++)line(P(.1,d*j/4,z+.05),P(.74,d*j/4,z+.05),.05,C.leaf);},
   yard({side='front',deep=1}){ // murete do pátio ou quintal, com portão
    const d=Math.max(2,dep*.8*deep),t=.22,z=1.25,sg=side==='front'?1:-1,a=sg>0?0:-dep,b=a+sg*d;
    const lo=Math.min(a,b),hi=Math.max(a,b);box(-.04,-.04+t/len,lo,hi,0,z,style.wall);box(1.04-t/len,1.04,lo,hi,0,z,style.wall);
    const gate=1.3/len;box(-.04,.62-gate/2,b-t/2,b+t/2,0,z,style.wall);box(.62+gate/2,1.04,b-t/2,b+t/2,0,z,style.wall);
    for(const s of [.62-gate/2,.62+gate/2])box(s-.12/len,s+.12/len,b-.16,b+.16,0,z+.4,style.trim);
    paving(-.04,1.04,lo,hi);
   },
   annex({side,len:fl=.5,dep:fd=.7,tall}){
    const z=tall?Z+1:Math.min(Z,2.7);
    if(side==='back'){const d=dep*fd;house(.02,.02+fl,-dep-d,-dep,z,{face:-dep-d});}
    else{const w=Math.min(len*fl,6)/len,d=dep*fd;house(1,1+w,-d,0,z);}
   },
   wings({n:count=1,len:fl=1}){const w=Math.min(4,Math.max(2.2,len*.28))/len,d=dep*fl+1,z=Math.min(Z,2.7);
    const wing=(s0,s1,face)=>{box(s0,s1,-dep-d,-dep,0,z,style.wall,'wall');const o=face>0?.04:-.04,x=face>0?s1:s0,m=(s0+s1)/2;
     for(let i=0;i<3;i++){const c=-dep-d*(i+.5)/3;box(x,x+o/len,c-.4,c+.4,0,i===1?2:1.9,i===1?C.green:C.woodD,'door');}
     const ov=.15,a=s0-ov/len,b=s1+ov/len,top=z+(s1-s0)*len*.22;
     poly([P(a,-dep-d-ov,z),P(m,-dep-d-ov,top),P(m,-dep,top),P(a,-dep,z)],style.roof,'roof');poly([P(b,-dep-d-ov,z),P(b,-dep,z),P(m,-dep,top),P(m,-dep-d-ov,top)],style.roof,'roof');
     poly([P(s0,-dep-d,z),P(s1,-dep-d,z),P(m,-dep-d,top)],style.wall,'wall');};
    wing(0,w,1);if(count>1)wing(1-w,1,-1);},
   flatwing(){const w=Math.min(len*.45,5)/len,z=Math.min(Z,3);house(1,1+w,-dep,0,z,{flat:true,deck:'#bd8a6c'});for(const [a,b,c,d] of [[1,1+w,-.12,0],[1,1+w,-dep,-dep+.12],[1+w-.12/len,1+w,-dep,0]])box(a,b,c,d,z+.12,z+.6,style.wall);},
   cistern(){const r=Math.min(.85,dep*.2),p=P(1+(r+.35)/len,-dep*.25,0);cyl(p,0,.9,r,r,C.white);dome(p,.9,r,r*.75,C.white);},
   plinth({h:ph=1}){out.lift=ph;box(-.001,1.001,-dep,0,0,ph,style.base);const steps=5;for(let i=0;i<steps;i++)box(.62,.62+1/len,(steps-i-1)*.28,(steps-i)*.28,0,ph*(i+1)/steps,C.stone);},
   stilts({h:sh=1.2}={}){out.lift=sh;const k=Math.max(2,Math.round(len/2));for(let i=0;i<=k;i++)for(const d of [-.15,-dep/2,-dep+.15])line(P(.02+.96*i/k,d,0),P(.02+.96*i/k,d,sh),.11,C.woodD);box(0,1,-dep,0,sh-.14,sh,C.wood);},
   ladder(){const sh=out.lift,d=out.prims.some(p=>p.c===C.wood)&&list.some(f=>f[0]==='veranda')?vdepth:0,steps=Math.max(3,Math.round(sh/.2));for(let i=0;i<steps;i++)box(.46,.46+.95/len,d+(steps-i-1)*.25,d+(steps-i)*.25,sh*(i+1)/steps-.05,sh*(i+1)/steps,C.wood);},
   recess({floor=0}){const z=floor?upper:0,d=.05;box(.3,.68,0,d,z,z+Math.min(2.3,h*.85),'#4a3c30','detail');for(const s of [.3,.49,.68])line(P(s,.18,z),P(s,.18,z+Math.min(2.3,h*.85)),.09,style.trim);if(floor)rail(.3,.68,.2,z);},
   balcony({floor=1}){if(n<=floor)return;const z=floor*h+.1;box(.08,.92,0,.45,z-.1,z,style.trim);rail(.08,.92,.42,z,C.iron);},
   boulders(){for(const [s,d,r] of [[-.08,-dep*.3,1.3],[1.1,-dep*.8,1.7],[.9,-dep-1,1]]){const p=P(s,d,0);cyl(p,0,r*.6,r,r*.85,C.stone,9);dome(p,r*.6,r*.85,r*.5,C.stone,9);}},
   neighbours({single,flat,many=1}={}){ // casas da banda: volumes claros encostados às empenas
    const sides=single?[1]:[-1,1];for(const sg of sides)for(let i=0;i<many;i++){const a=sg<0?-(i+1):1+i,b=a+1;box(a+.004,b-.004,-dep,0,0,Z,'#d9d8d2','wall');
     if(flat)box(a,b,-dep,0,Z,Z+.15,'#c9c8c2');else gable(a+.004,b-.004,-dep,0,Z,dep*.18,'#d9d8d2','#c4bdb4');
     box(a+.3,a+.3+.8/len,0,.03,0,Math.min(2,h*.85),'#8f8a80','door');}},
   contactNeighbours(){ // vizinhos esquemáticos junto à rua, na profundidade do contacto (wallContacts)
    if(layout.inBlock)return; // no quarteirão os vizinhos são as próprias parcelas
    const w=2.4/len,gap=.045/len; // a folga recebe o painel de encosto
    for(const [a,b] of [[-w,-gap],[1+gap,1+w]]){box(a,b,-dep/3,0,0,Z,'#d9d8d2','neighbour');box(a,b,-dep/3,0,Z,Z+.15,'#c9c8c2','neighbour');}},
   lookout(){const z=Z,w=Math.min(1.8,len*.4)/len;box(.55,.55+w,-dep*.6,-dep*.6+1.8,z,z+1.9,style.wall,'wall');box(.55-.08/len,.55+w+.08/len,-dep*.6-.08,-dep*.6+1.88,z+1.9,z+2.02,style.trim);box(.55+w*.3,.55+w*.65,-dep*.6+1.8,-dep*.6+1.84,z,z+1.5,C.blue,'door');},
   flat({color,parapet}){out.flat=true;const Zt=out.lift+Z;box(-.1/len,1+.1/len,-dep-.1,.1,Zt,Zt+.14,color);if(parapet)for(const [a,b,c,d] of [[0,1,-.14,0],[0,1,-dep,-dep+.14],[0,.14/len,-dep,0],[1-.14/len,1,-dep,0]])box(a,b,c,d,Zt+.14,Zt+.6,style.wall);},
   buttress({n:count=4}){for(let i=0;i<count;i++){const s=.04+.92*i/(count-1),w=.22/len,z=Z*.78;hexa([P(s-w,0,0),P(s+w,0,0),P(s+w,.75,0),P(s-w,.75,0),P(s-w,0,z),P(s+w,0,z),P(s+w,.12,z),P(s-w,.12,z)],C.white);}},
   doors({n:count}){for(let i=0;i<count;i++){const s=(i+.5)/count;box(s-.4/len,s+.4/len,0,.03,0,Math.min(1.5,Z*.75),C.woodD,'door');}},
   boards(){const k=Math.round(len/.45);for(let i=0;i<=k;i++){const s=i/k;for(const d of [0,-dep])line(P(s,d,0),P(s,d,Z),.035,C.woodD);}},
   bigchimney(){const s=.92,w=.75/len,top=Z+dep*.35+1;box(s-w,s,0,.55,0,Z*.7,style.base);box(s-w*.8,s-w*.2,0,.45,Z*.7,top,style.base);box(s-w,s,-.1,.55,top,top+.15,style.trim);},
   chapel(){ // império: frontão ornamentado, três vãos altos com cor viva e escadaria
    const z=Z,top=z+len*.4;poly([P(0,.06,z),P(.16,.06,z+len*.1),P(.32,.06,z+len*.24),P(.5,.06,top),P(.68,.06,z+len*.24),P(.84,.06,z+len*.1),P(1,.06,z)],style.wall,'wall');
    const edge=[[0,z],[.16,z+len*.1],[.32,z+len*.24],[.5,top],[.68,z+len*.24],[.84,z+len*.1],[1,z]];for(let i=0;i<edge.length-1;i++)line(P(edge[i][0],.1,edge[i][1]),P(edge[i+1][0],.1,edge[i+1][1]),.09,C.blue);
    box(0,1,0,.14,z-.12,z+.08,C.red);for(const s of [0,.985])box(s,s+.015,0,.12,0,z,C.blue);
    for(const s of [.2,.5,.8]){const w=.45/len,t=Math.min(z*.82,2.5);box(s-w,s+w,.04,.09,.5,t,'#f4f1e8','glass');line(P(s-w,.12,.5),P(s-w,.12,t),.05,C.green);line(P(s+w,.12,.5),P(s+w,.12,t),.05,C.green);line(P(s-w,.12,t),P(s,.12,t+.45),.05,C.green);line(P(s,.12,t+.45),P(s+w,.12,t),.05,C.green);}
    cyl(P(.5,.08,0),z+len*.14,z+len*.14+.06,.3,.3,C.ochre,16);for(const [s,y] of [[0,z],[.32,z+len*.24],[.68,z+len*.24],[1,z]])cyl(P(s,.06,0),y,y+.45,.11,.02,C.ochre,10);
    line(P(.5,.1,top),P(.5,.1,top+.8),.05,C.iron);line(P(.5-.28/len,.1,top+.55),P(.5+.28/len,.1,top+.55),.05,C.iron);
    for(let i=0;i<3;i++)box(.28,.72,.1+(2-i)*.3,.1+(3-i)*.3,0,.16*(i+1),C.stone);},
   tower(){const s0=1-Math.min(3.4,len*.34)/len,d=Math.min(3.4,dep*.4),z=Z+2.6;box(s0,1.02,-d,.08,0,z,style.wall,'wall');
    for(const [a,b,c,e] of [[s0+.25*(1-s0),1.02-.25*(1-s0),.08,.11],[1.02,1.02+.03/len,-d*.75,-d*.25]])box(a,b,c,e,z-1.4,z-.4,'#5a7482','glass');
    const o=.2,apex=P((s0+1.02)/2,(-d+.08)/2,z+d*.35),q=[P(s0-o/len,-d-o,z),P(1.02+o/len,-d-o,z),P(1.02+o/len,.08+o,z),P(s0-o/len,.08+o,z)];
    for(let i=0;i<4;i++)poly([q[i],q[(i+1)%4],apex],style.roof,'roof');},
   pilotis({h:sh=2.8}={}){out.lift=sh;const k=Math.max(2,Math.round(len/5));for(let i=0;i<=k;i++)for(const d of [-.7,-dep+.7])cyl(P(.03+.94*i/k,d,0),0,sh,.17,.17,'#a8a49a',10);box(0,1,-dep,0,sh-.25,sh,'#c4c0b6');box(.46,.54,-dep*.7,-dep*.3,0,sh,'#8d8a80','wall');},
   balconies({from=1,depth=1,bays=1,both,grilles,closed,skip}){ // varandas corridas ou por vão
    for(let m=from;m<n;m++){const z=out.lift+m*h+.06;for(const back of both?[0,1]:[0])for(let j=0;j<bays;j++){if(skip===j||(skip===-1&&j%2===0))continue;
     const a=bays===1?0:(j+.18)/bays,b=bays===1?1:(j+.82)/bays,d0=back?-dep-depth:0,d1=back?-dep:depth,e=back?d0+.05:d1-.05;
     box(a,b,d0,d1,z-.14,z,'#f2f0ea');
     if(closed&&(m*3+j+back)%4===0){box(a,b,d0,d1,z,z+h*.78,'#7f929c','glass');continue;}
     box(a,b,e-.025,e+.025,z,z+.55,'#e3e0d6');line(P(a,e,z+.98),P(b,e,z+.98),.03,C.iron);
     if(grilles)for(let g=1;g<grilles;g++){const s=g/grilles;box(s-.55/len,s+.55/len,depth-.08,depth,z,z+h-.2,'#b7b3a8');}
    }}},
   bands({crown}){ // lajes de betão à vista nas quatro fachadas
    const ring=(z0,z1,o)=>{box(-o/len,1+o/len,0,o,z0,z1,'#d6d2c8');box(-o/len,1+o/len,-dep-o,-dep,z0,z1,'#d6d2c8');box(-o/len,0,-dep,0,z0,z1,'#d6d2c8');box(1,1+o/len,-dep,0,z0,z1,'#d6d2c8');};
    for(let m=1;m<n;m++)ring(out.lift+m*h-.1,out.lift+m*h+.08,.06);if(crown)ring(out.lift+Z-.9,out.lift+Z+.1,.3);},
   fins(){const k=Math.max(4,Math.round(len/3));for(let i=0;i<=k;i++){const s=i/k;box(s-.06/len,s+.06/len,0,1,out.lift,out.lift+n*h,'#d5d1c5');}},
   lattice(){box(.5-1.3/len,.5+1.3/len,0,.18,out.lift,out.lift+Z,'#3f6fa8');for(let z=out.lift+.5;z<out.lift+Z;z+=.45)line(P(.5-1.3/len,.2,z),P(.5+1.3/len,.2,z),.03,'#cfdbe8');},
   liftroom(){const w=Math.min(4,len*.3)/len;box(.5-w/2,.5+w/2,-dep*.65,-dep*.35,out.lift+Z+.14,out.lift+Z+2.4,style.side,'wall');},
   shops(){const k=Math.max(2,Math.round(len/4));for(let i=0;i<k;i++){const s0=(i+.08)/k,s1=(i+.92)/k;box(s0,s1,.02,.09,.12,Math.min(2.6,h*.82),'#41555f','glass');}box(0,1,0,.9,h*.9,h*.9+.12,'#cfccc2');},
   plinthStone(){const t=Math.min(3.2,h);box(-.005,1.005,0,.06,0,.9,'#a59d8c');line(P(0,.08,t),P(1,.08,t),.1,'#d8d2c2');line(P(0,.1,Z-.12),P(1,.1,Z-.12),.16,'#f1ebdc');},
   garage(){const w=Math.min(3,len*.3)/len;box(.1,.1+w,.01,.07,0,Math.min(2.2,h*.85),'#7a5138','door');for(let z=.35;z<Math.min(2.2,h*.85);z+=.35)line(P(.1,.09,z),P(.1+w,.09,z),.015,'#5d3b28');},
   gallery(){if(n<2)return;const z=h,d=1;box(0,1,0,d,z-.14,z,style.base);rail(0,1,d,z,C.iron);
    const k=Math.max(2,Math.round(len/7));for(let i=0;i<k;i++){const s=(i+.2)/k,steps=12,run=3/len;for(let j=0;j<steps;j++)box(s+run*j/steps,s+run*(j+1)/steps,d,d+.9,z*(j+1)/steps-.06,z*(j+1)/steps,C.iron);line(P(s,d+.9,.95),P(s+run,d+.9,z+.95),.035,C.iron);}
    const m=Math.max(3,Math.round(len/3));for(let i=0;i<=m;i++)line(P(i/m,d-.05,0),P(i/m,d-.05,z),.045,C.iron);},
   stream({arches}={}){box(-.25,1.25,.5,2.6,-.04,.04,C.water);const k=arches||1;for(let i=0;i<k;i++){const s=(i+.5)/k;box(s-.45/len,s+.45/len,0,.06,0,.9,'#1f1d1b');if(arches)box(s-.5/len,s+.5/len,0,1.6,0,.3,style.base);}},
   // Volumes que substituem o corpo de paredes e telhado.
   round({roof,low}){out.replace=true;const r=Math.sqrt(L*W/Math.PI),z=low?Math.min(1.7,Z*.7):Z*.72,p=[0,0];
    cyl(p,0,z,r,r,style.wall,roof==='cone'?18:30);box(.5-.45/len,.5+.45/len,-dep/2+r-.12,-dep/2+r+.05,0,Math.min(1.8,z*.95),C.woodD);
    if(roof==='cone'){cyl(p,z-.1,z+.12,r+.42,r+.36,C.thatchD);cyl(p,z+.1,z+r*1.05,r+.36,.04,style.roof,18);}
    else cyl(p,z,z+.14,r*1.08,r*1.08,C.stoneD,30);for(let i=0;i<6;i++){const a=1-i/6.4,b=1-(i+1)/6.4;cyl(p,z+.14+i*r*.09,z+.14+(i+1)*r*.09,r*a,r*b,i%2?'#8b8064':'#776d55',24);}},
   roundannex(){const r=Math.min(dep*.42,len*.22),p=P(1+(r+.3)/len,-dep*.45,0),z=Math.min(Z,2.3);cyl(p,0,z,r,r,style.wall,18);cyl(p,z,z+r*.85,r+.3,.04,style.roof,18);},
   santana(){out.replace=true;const top=Math.max(Z*1.7,len*.75),o=.25,m=.5,e=.04;
    for(const [a,b] of [[0-e,m],[1+e,m]]){poly([P(a,o,.15),P(a,-dep-o,.15),P(b,-dep-o,top),P(b,o,top)],C.thatch,'roof');
     const k=14;for(let i=1;i<k;i++){const t=i/k,s=a+(b-a)*t,z=.15+(top-.15)*t;line(P(s,o,z+.02),P(s,-dep-o,z+.02),.025,C.thatchD);}
     line(P(a,o,.15),P(b,o,top),.11,C.thatchD);}
    for(const d of [0,-dep]){poly([P(.03,d,0),P(.97,d,0),P(.5,d,top-.25)],C.white,'wall');}
    box(.5-.45/len,.5+.45/len,0,.05,0,1.9,C.red,'door');for(const s of [.24,.68])box(s,s+.6/len,0,.04,.7,1.35,C.red,'glass');
    box(.36,.64,0,.04,2.3,Math.min(top*.62,3),C.blue,'glass');},
   windmill(){out.replace=true;const r=Math.min(L,W)/2,z=Math.max(Z,r*1.7),p=[0,0];
    cyl(p,0,.55,r*1.04,r*1.03,C.blue);cyl(p,.55,z,r*1.03,r*.93,C.white);cyl(p,z,z+.18,r*1.08,r*1.08,C.woodD);cyl(p,z+.18,z+r*.95,r*1.02,.05,'#5b4636');
    box(.5-.45/len,.5+.45/len,-dep/2+r*.9,-dep/2+r*1.06,0,2,C.blue,'door');
    const d=-dep/2+r*1.12,c=z-.15,hub=P(.5,d+.35,c);line(P(.5,d-.4,c),hub,.12,C.woodD);
    const R=Math.min(c-.3,r*1.6);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a)*R,y=Math.sin(a)*R,tip=P(.5+x/len,d+.35,c+y);line(hub,tip,.055,C.woodD);
     poly([P(.5+x*.25/len,d+.36,c+y*.25),tip,P(.5+(x*.55-y*.34)/len,d+.36,c+y*.55+x*.34)],C.white);}},
   espigueiro(){out.replace=true;const sh=Math.max(.9,Z*.45),top=sh+Z*.75;const k=Math.max(2,Math.round(len/1.3));
    for(let i=0;i<=k;i++){const s=.04+.92*i/k;for(const d of [-.1,-dep+.1]){box(s-.11/len,s+.11/len,d-.11,d+.11,0,sh-.12,style.wall);box(s-.26/len,s+.26/len,d-.26,d+.26,sh-.12,sh,style.trim);}}
    box(0,1,-dep,0,sh,sh+.16,style.wall);box(0,1,-dep,0,top,top+.14,style.wall);
    const m=Math.max(6,Math.round(len/.2));for(let i=0;i<m;i++){const s=(i+.15)/m;for(const d of [-.06,-dep])box(s,s+.6/m,d,d+.06,sh+.16,top,C.wood,'wall');}
    for(const s of [0,1-.1/len])box(s,s+.1/len,-dep,0,sh+.16,top,style.wall,'wall');
    gable(0,1,-dep-.1,.1,top+.14,dep*.45,style.wall,C.tile);for(const s of [0,1]){line(P(s,-dep/2,top+dep*.5),P(s,-dep/2,top+dep*.5+.55),.05,C.stone);line(P(s-.2/len,-dep/2,top+dep*.5+.38),P(s+.2/len,-dep/2,top+dep*.5+.38),.05,C.stone);}},
   eira({aside}={}){const r=aside?Math.min(3.5,len*.25):Math.sqrt(L*W/Math.PI),p=aside?P(-(r+.6)/len,1,0):[0,0];if(!aside)out.replace=true;
    cyl(p,0,.14,r,r,'#c9c3b2',36);for(let i=0;i<32;i++){const a=i*Math.PI/16,b=a+Math.PI/19;if(i===8)continue;line([p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),.26],[p[0]+r*Math.cos(b),p[1]+r*Math.sin(b),.26],.14,C.stoneD);}
    cyl([p[0]+r*.3,p[1]-r*.2],.14,1.1,.45,.02,'#cfa94d',12);cyl([p[0]-r*.25,p[1]+r*.1],.14,.8,.35,.02,'#cfa94d',12);},
   nora(){out.replace=true;const r=Math.min(L,W)*.22,R=Math.min(Z*.7,2.2);
    cyl([-L*.2,0],0,.7,r,r,C.white);cyl([-L*.2,0],.6,.72,r*.8,r*.8,'#26343b');box(.08,.38,-dep*.9,-dep*.55,0,.75,style.wall);box(.1,.36,-dep*.88,-dep*.57,.72,.76,C.water);
    const c=[-L*.2,0,R+.35],pt=a=>[c[0],c[1]+R*Math.cos(a),c[2]+R*Math.sin(a)*.9];for(let i=0;i<20;i++){const a=i*Math.PI/10;line(pt(a),pt(a+Math.PI/10),.06,C.iron);if(i%2===0){line(c,pt(a),.035,C.iron);cyl([pt(a)[0],pt(a)[1]],pt(a)[2]-.18,pt(a)[2]+.12,.12,.15,C.woodD,8);}}
    const q=[L*.2,0],ring=Math.min(L,W)*.32;for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/14;line([q[0]+ring*Math.cos(a),q[1]+ring*Math.sin(a),.04],[q[0]+ring*Math.cos(b),q[1]+ring*Math.sin(b),.04],.16,C.ochre);}
    line([q[0],q[1],0],[q[0],q[1],1.5],.12,C.woodD);line([q[0],q[1],1.3],[q[0]+ring*Math.cos(.8),q[1]+ring*Math.sin(.8),1],.07,C.woodD);line([q[0],q[1],1.4],[c[0],c[1],c[2]],.05,C.iron);},
   stripes(){ // cabanas da Carrasqueira: faixas caiadas horizontais, interrompidas nos vãos
    for(const e of layout.edges){if(!e.A)continue;const q=(t,z,d)=>[e.A[0]+e.du*t+e.normal[0]*d,e.A[1]+e.dv*t+e.normal[1]*d,z];
     for(let z=.3;z+.16<=Z;z+=.45){let at=0;const holes=e.windows.filter(w=>w.bottom<z+.16&&w.top>z).sort((a,b)=>a.t-b.t);
      for(const [a,b] of [...holes.map(w=>[w.t-.015,w.r+.015]),[1,1]]){if(a-at>.01)hexa([q(at,z,0),q(a,z,0),q(a,z,.025),q(at,z,.025),q(at,z+.16,0),q(a,z+.16,0),q(a,z+.16,.025),q(at,z+.16,.025)],C.white,'detail');at=Math.max(at,b);}}}},
   vaultmill(){ // moinho submersível do Guadiana: corpo abobadado com talha-mar a montante
    out.replace=true;const k=12,z=Z*.62,rise=Math.min(1.6,dep*.3),sec=i=>{const a=i*Math.PI/k;return [-dep/2+Math.cos(a)*dep/2,z+Math.sin(a)*rise];};
    for(const d of [0,-dep])box(.002,.998,d?d:-.3,d?d+.3:0,0,z,style.wall,'wall');
    for(let i=0;i<k;i++){const [d0,z0]=sec(i),[d1,z1]=sec(i+1);poly([P(0,d0,z0),P(1,d0,z0),P(1,d1,z1),P(0,d1,z1)],'#8d8070','roof');}
    for(const s of [0,1])poly([P(s,0,0),...Array.from({length:k+1},(_,i)=>P(s,...sec(i))),P(s,-dep,0)],style.side,'wall');
    const tip=-Math.min(2.6,dep*.55)/len,low=[P(0,0,0),P(tip,-dep/2,0),P(0,-dep,0)],high=[P(0,0,z),P(tip,-dep/2,z*.8),P(0,-dep,z)];
    poly([low[0],low[1],high[1],high[0]],style.wall,'wall');poly([low[1],low[2],high[2],high[1]],style.side,'wall');poly(high,'#8d8070','roof');
    box(.5-.45/len,.5+.45/len,-.02,.05,0,Math.min(1.7,z),C.woodD,'door');
    for(const s of [.25,.75])box(s-.2/len,s+.2/len,-.02,.04,z*.45,z*.45+.4,'#2c2723');},
   dovecote(){ // pombal transmontano: ferradura caiada com telhado de uma água (fotos de Uva, Vimioso)
    out.replace=true;const r=Math.min(L,W)/2,z=Math.max(2.4,Z*.75),k=32,
     at=(i,rr,dz)=>{const a=i*Math.PI*2/k,u=rr*Math.cos(a),v=rr*Math.sin(a);return [u,v,z+(v+r)/(2*r)*r*.7+dz];};
    for(let i=0;i<k;i++){const a=at(i,r,0),b=at(i+1,r,0),c=at(i,r,.45),d=at(i+1,r,.45),floor=p=>[p[0],p[1],0];
     poly([floor(a),floor(b),b,a],style.wall,'wall');poly([a,b,d,c],style.wall,'wall');
     poly([at(i,r*.94,.02),at(i+1,r*.94,.02),[0,0,z+r*.35+.02]],C.tile,'roof');}
    box(.5-.4/len,.5+.4/len,-dep/2+r-.08,-dep/2+r+.04,0,1.5,C.woodD,'door');
    for(const k of [-1,0,1]){const x=k*r*.4,d=-dep/2+Math.sqrt(r*r-x*x),s=.5+x/len;box(s-.09/len,s+.09/len,d-.06,d+.03,z*.78,z*.78+.2,'#2c2723');}},
   limekiln(){ // forno de cal: maciço de pedra, boca em arco e rampa de carga por trás
    out.replace=true;const z=Math.max(2.6,Z),r=Math.min(len,dep)*.3;
    box(0,1,-dep,0,0,z,style.wall,'wall');box(-.02,1.02,-dep-.08,.08,z,z+.18,style.base);
    cyl(P(.5,-dep/2,0),z+.18,z+.55,r,r*.92,style.base,24,true);cyl(P(.5,-dep/2,0),z+.18,z+.22,r*.9,r*.9,'#2e2925',24);
    const w=Math.min(1,len*.22)/len,h0=Math.min(1.3,z*.45),arch=(k,d,c)=>poly([P(.5-w*k,d,0),...Array.from({length:13},(_,i)=>{const a=Math.PI-i*Math.PI/12;return P(.5+Math.cos(a)*w*k,d,h0+Math.sin(a)*w*len*k);}),P(.5+w*k,d,0)],c,'detail');
    arch(1.3,.02,'#8f6a52');arch(1,.04,'#1f1c19');
    const R=z*1.5;for(const s of [.15,.85])poly([P(s,-dep,0),P(s,-dep-R,0),P(s,-dep,z)],C.stone,'wall');
    poly([P(.15,-dep,z),P(.85,-dep,z),P(.85,-dep-R,0),P(.15,-dep-R,0)],'#a08c6c','detail');},
   portal(){ // portão de carro com padieira de granito e beirado de telha, no murete da frente
    const d=Math.max(2,dep*.8*(list.find(f=>f[0]==='yard')?.[1]?.deep??1)),m=.62,w=Math.min(1.5,len*.2)/len;
    for(const x of [m-w,m+w])box(x-.18/len,x+.18/len,d-.22,d+.22,0,2.6,C.granite);
    box(m-w-.25/len,m+w+.25/len,d-.25,d+.25,2.6,2.9,C.granite);
    poly([P(m-w-.4/len,d-.45,2.9),P(m+w+.4/len,d-.45,2.9),P(m+w+.4/len,d,3.3),P(m-w-.4/len,d,3.3)],C.tile,'roof');
    poly([P(m-w-.4/len,d,3.3),P(m+w+.4/len,d,3.3),P(m+w+.4/len,d+.45,2.9),P(m-w-.4/len,d+.45,2.9)],C.tile,'roof');},
   medieval(){ // ameias, porta ogival e cunhais (casa da Reboleira)
    const k=Math.max(3,Math.round(len/.9));for(let i=0;i<k;i+=1){const s0=(i+.2)/k,s1=(i+.7)/k;box(s0,s1,-.22,.04,Z,Z+.45,style.wall,'wall');}
    const w=.65/len,arc=(k2,d,c)=>poly([P(.5-w*k2,d,0),P(.5-w*k2,d,1.7),P(.5-w*k2*.6,d,2.2),P(.5,d,2.5+(k2-1)),P(.5+w*k2*.6,d,2.2),P(.5+w*k2,d,1.7),P(.5+w*k2,d,0)],c,'detail');
    arc(1.3,.07,C.stoneD);arc(1,.09,'#3a2a20');},
   azulejo(){ // lambril de azulejo azul e painel, interrompidos nos vãos
    for(const e of layout.edges){if(!e.A)continue;const q=(t,z,d)=>[e.A[0]+e.du*t+e.normal[0]*d,e.A[1]+e.dv*t+e.normal[1]*d,z];
     const holes=e.windows.filter(w=>w.bottom<.9).sort((a,b)=>a.t-b.t);let at=0;
     for(const [a,b] of [...holes.map(w=>[w.t-.02,w.r+.02]),[1,1]]){if(a-at>.01){for(let z=.05;z<.9;z+=.22)hexa([q(at,z,0),q(a,z,0),q(a,z,.02),q(at,z,.02),q(at,z+.2,0),q(a,z+.2,0),q(a,z+.2,.02),q(at,z+.2,.02)],Math.round(z/.22)%2?'#7d9cc4':'#3f639b','detail');}at=Math.max(at,b);}}
    box(.04,.2,0,.05,1.15,1.75,'#e9eef5','detail');box(.06,.18,.05,.06,1.25,1.65,'#3f639b','detail');},
   alley(){ // ilha: corredor estreito, muro fronteiro, estendal e vasos
    const d=Math.min(2.2,Math.max(1.5,dep*.5));box(-3,4,0,d,-.05,0,'#a9a59b');box(-3,4,d*.45,d*.55,0,.012,'#77736a');
    box(-3,4,d,d+.2,0,1.1,style.side);
    line(P(.05,.15,2.05),P(.95,d-.1,2.05),.012,C.iron);for(let i=1;i<6;i++){const s=.05+.9*i/6,y=.15+(d-.25)*i/6;box(s-.18/len,s+.18/len,y,y+.02,1.5,2.04,i%2?'#e8e4da':'#8fa7c4');}
    for(const s of [.04,.92]){box(s,s+.3/len,.1,.4,0,.3,'#a9593d');dome(P(s+.15/len,.25,0),.3,.2,.3,C.leaf,10);}},
   millyard(){ // lagar: portal largo em arco e mós encostadas
    const w=Math.min(1.2,len*.1)/len,h0=Math.min(1.6,Z*.5),arch=(k,d,c)=>poly([P(.5-w*k,d,0),...Array.from({length:13},(_,i)=>{const a=Math.PI-i*Math.PI/12;return P(.5+Math.cos(a)*w*k,d,h0+Math.sin(a)*w*len*k);}),P(.5+w*k,d,0)],c,'detail');
    arch(1.25,.07,C.stoneD);arch(1,.09,'#4a3426');
    for(const [s,y,r] of [[.1,1.1,.75],[.2,2,.65]]){const q=P(s,y,0);cyl(q,0,.28,r,r,C.granite,24);cyl(q,.28,.34,.14,.14,'#2e2925',10);}
    box(.78,.95,.5,1.6,0,.5,C.stone);box(.8,.93,.6,1.5,.48,.52,'#5b4f2a');},
   mariense(){ // forno saliente no topo e chaminé cilíndrica alta (Santa Maria, Terceira)
    const r=Math.min(.95,dep*.2),p=P(1,-dep*.5,0),q=[p[0]+T0[0]*r*.35,p[1]+T0[1]*r*.35],top=Z+dep*.3+.9;
    cyl(q,0,Z*.8,r,r,style.wall,20);dome(q,Z*.8,r,r*.55,style.wall,20);cyl(q,0,.45,r*1.03,r*1.03,style.base,20);
    cyl(q,Z*.8,top,.3,.24,style.wall,14);cyl(q,top,top+.12,.34,.34,style.trim,14);cyl(q,top+.12,top+.42,.24,.02,style.wall,14);},
   furdas(){ // malhada: fiada de pocilgas redondas de pedra seca em falsa cúpula, com curral à frente
    out.replace=true;const k=Math.max(3,Math.round(len/3.6)),r=Math.min(len/k*.44,dep*.3);
    for(let i=0;i<k;i++){const s=(i+.5)/k,p=P(s,-dep+r,0);cyl(p,0,r*.75,r,r*.97,i%2?C.stone:C.granite,14);
     for(let j=0;j<4;j++){const a=1-j*.22;cyl(p,r*.75+j*r*.17,r*.75+(j+1)*r*.17,r*a,r*(a-.16),j%2?C.stoneD:C.stone,14);}
     box(s-.28/len,s+.28/len,-dep+2*r-.06,-dep+2*r+.05,0,Math.min(.8,r*.75),'#2e2925');
     box(i/k,i/k+.22/len,-dep+2*r,0,0,.7,C.stoneD);box((i+.12)/k,(i+.42)/k,-.2,0,0,.7,C.stone);box((i+.66)/k,(i+1)/k,-.2,0,0,.7,C.stone);}
    box(1-.22/len,1,-dep+2*r,0,0,.7,C.stoneD);box(0,1,-dep+2*r,0,-.05,0,C.ground);},
   street(){ // vila operária: rua privada calcetada, passeio e portão no topo
    const d=Math.min(6,Math.max(4,dep*.8));box(-.02,1.02,0,d,-.06,0,'#a9a59b');box(-.02,1.02,0,1.1,0,.07,C.ground);
    for(let i=1;i<12;i++)line(P(-.02,1.1+(d-1.1)*i/12,.015),P(1.02,1.1+(d-1.1)*i/12,.015),.012,'#8f8b82');
    for(const e of [.02,d-.02])box(-.03,-.03+.35/len,e-.2,e+.2,0,3,style.trim);
    line(P(-.02,.02,3),P(-.02,d,3),.07,C.iron);for(let y=.35;y<d;y+=.3)line(P(-.02,y,0),P(-.02,y,2.4),.018,C.iron);
    for(let s=.12;s<1;s+=.19){box(s,s+.55/len,.15,.55,.07,.45,'#a9593d');cyl(P(s+.27/len,.35,0),.45,.85,.26,.1,C.leaf,10);}},
   garden(){const d=Math.max(2,dep*.4);for(const [s,y,r] of [[.08,d*.55,.45],[.9,d*.6,.6],[.22,d*.3,.3]]){const q=P(s,y,0);cyl(q,0,.35,.07,.07,C.woodD,8);dome(q,.35,r,r,C.leaf,14);}},
   poial(){box(.04,.34,0,.42,0,.45,style.wall);box(.04,.34,0,.46,.45,.52,C.stone);box(.7,.96,.02,.5,0,.32,'#a9593d');for(const s of [.75,.83,.91])dome(P(s,.26,0),.32,.16,.22,C.leaf,10);},
   oven(){out.replace=true;const r=Math.min(L,W)*.42;cyl([0,0],0,.9,r*1.02,r*1.02,style.side);dome([0,0],.9,r,r*.95,style.wall);const m=Math.min(.4,r*.3);box(.5-m/len,.5+m/len,-dep/2+r*.9,-dep/2+r*1.06,.9,.9+Math.min(.6,r*.4),'#26211d');box(.5-m*1.4/len,.5+m*1.4/len,-dep/2+r,-dep/2+r*1.28,.8,.9,style.base);cyl([0,-r*.45],r*1.5,r*1.5+.55,.14,.12,style.wall,10);}
  };
  function dome(p,z,r,hh,c,seg=24){const k=6;for(let i=0;i<k;i++){const a=i*Math.PI/2/k,b=(i+1)*Math.PI/2/k;cyl(p,z+hh*Math.sin(a),z+hh*Math.sin(b),r*Math.cos(a),r*Math.max(.02,Math.cos(b)),c,seg);}}
  // plinth e stilts primeiro: definem a cota a que assenta o corpo.
  for(const [name,opt] of list.slice().sort((a,b)=>(b[0]==='stilts'||b[0]==='plinth')-(a[0]==='stilts'||a[0]==='plinth')))feature[name](opt||{});
  return out;
 }
 // Empena direita vista da frente. Intervalos medidos em frações desde o tardoz.
 // Profundidades e cotas estimadas pelas fotos Mendo 02/07.
 function wallContact(key,W,Z){
  if(key!=='pt-castelo-mendo-largo')return null;
  const [start,end]=[.10,.79];
  const height=Math.min(Z*.62,2.95);
  return {face:1,start,end,height,area:(end-start)*W*height};
 }
 // Perfis documentados para as ruas e largos destes modelos.
 const graniteStreet={kind:'granite-setts',stone:.12};
 const localStreets={
  'pt-coimbra-sargento-mor':graniteStreet,
  'pt-povoa':graniteStreet, // Rua dos Ferreiros.
  'pt-castelo-mendo-largo':graniteStreet,
  'pt-guarda-alpendre':graniteStreet,
  'pt-montesinho-alpendre':graniteStreet,
 };
 const streetPavement=key=>localStreets[key]||null;
 // Garcia Peres 79: contacto visível nos dois lados à face da rua.
 // O primeiro terço de cada empena é uma estimativa preliminar para revisão.
 // Vãos por face e piso: [centro na face exposta (0–1), largura, altura, peitoril, porta].
 const SARGENTO='pt-coimbra-sargento-mor';
 const SURVEY={
  1:{wide:3.64,from:'start',rows:[[[.5,.72,2.05,0,true]],[[.5,.7,1.15,.6]],[[.5,.8,1.45,.3]],[[.5,.55,.7,.6]]]},
  2:{rows:[[[.7,1,2.05,0,true]],[[.35,1,1.2,.55],[.65,1,1.2,.55]],[[.35,1,1.2,.55],[.65,1,1.2,.55]],[[.55,.6,.75,.6]]]},
  3:{wide:3.54,from:'end',rows:[[[.3,.9,2,0,true],[.72,.9,2,0,true]],[[.65,.9,1.1,.62]],[[.65,.9,1.05,.62]],[[.25,.6,.75,.62]]]}
 };
 // Casas 42 e 43 de Vale de Juncal, como na maqueta. Face 2 é a da escada (sul), face 0 o tardoz.
 const JUNCAL={
  0:{rows:[[[.82,.88,1.95,0,true]],[[.82,.74,1,.85]]]},
  2:{rows:[[[.475,.8,1.88,0,true]],[[.475,.8,1.88,0,true]]]}
 };
 // R. Xavier Cordeiro 26: frente a sul (face 3), vãos lidos em fotografias. Tardoz (face 1): vãos HIPOTÉTICOS.
 const ARCO='pt-lisboa-arco-cego';
 const XC26={
  0:{rows:[[],[]]},
  1:{rows:[[[.164,.9,2.15,0,true],[.453,1.2,1.25,.95],[.828,.8,2.1,0,true]],[[.18,1,1.3,.85],[.461,1,1.3,.85],[.828,.8,1.2,.75]]]},
  2:{rows:[[],[]]},
  3:{rows:[[[.76,1.2,2,0,true],[.528,1.2,1.35,.75],[.125,.9,1.95,0,true]],[[.914,.32,.78,1.1],[.692,.86,1.28,1.1],[.18,1,1.9,.15]]]}
 };
 // Casa do Alpendre de Montesinho. Face 2 frente (t=0 à direita), face 0 tardoz (t=0 à esquerda).
 // Empenas em contacto: sem vãos. Tardoz: três janelas só no piso superior, como na fotografia.
 const MONTESINHO={
  0:{rows:[[],[[.24,1.35,1.05,.7],[.66,1.15,.75,.9],[.89,1.1,.95,.75]]]},
  1:{rows:[[],[]]},
  2:{rows:[[[.63,.95,1.95,0,true],[.39,1.15,1.95,0,true]],[[.72,.55,.85,.9],[.63,.85,1.95,0,true],[.34,1.05,1.05,.85],[.12,.85,1.95,0,true]]]},
  3:{rows:[[],[]]}
 };
 // Casa do Poço (Encarnação): frente (face 3) lida no alçado publicado; tardoz (face 1) em parte HIPOTÉTICO.
 const ENCARNACAO='pt-lisboa-encarnacao';
 const v=(s,door)=>door?[s/10.55,.8,1.83,0,true]:[s/10.55,1.1,1.05,.9];
 const POCO={
  0:{rows:[[],[]]},2:{rows:[[],[]]},
  1:{rows:[[v(1.98),v(5.55,true),v(8.58)],[v(1.98),v(5.53),v(8.58)]]},
  3:{rows:[[v(1.92),v(4.69),v(5.94,true),v(7.23,true),v(8.54)],[v(1.92),v(4.69),v(8.54)]]}
 };
 function surveyedRows(key,face,len,floors,Z){
  const def=key===SARGENTO?SURVEY[face]:key===ARCO?XC26[face]:key===ENCARNACAO?POCO[face]:key==='pt-montesinho-alpendre'?MONTESINHO[face]:key==='pt-tm-alpendrada'&&JUNCAL[face],h=Z/floors;
  const rows=Array.from({length:floors},(_,m)=>(def&&def.rows[m]||[]).map(([c,width,height,sill,door])=>{
   const wide=Math.min(def.wide||len,len),x=(def.from==='end'?len-wide:0)+c*wide;
   return {cx:x,width:Math.min(width,wide*.9),height:Math.min(height,h*.9),bottom:m*h+(door?0:Math.min(sill,h*(key===SARGENTO?.3:.35))),door:!!door,story:m};
  }));
  return {rows,units:def?Math.max(...def.rows.slice(1).map(r=>r.length)):0,entry:!!def};
 }
 function wallContacts(key,L,W,Z){
  // Casa Medieval de Coimbra: meação a poente e no resto das faces norte e sul.
  // Faces: 0 poente, 1 norte, 2 nascente (curva), 3 sul (frente da loja).
  if(key===SARGENTO){
   const span=(face,start,end,len)=>({face,start,end,height:Z,area:(end-start)*len*Z});
   return [span(0,0,1,L),span(1,Math.min(1,3.64/W),1,W),span(3,0,Math.max(0,1-3.54/W),W)];
  }
  // Moradia do Arco do Cego: encostada a poente e a nascente (ao longo do anexo); tardoz para o logradouro.
  if(key===ARCO){
   const span=(face,start,end,len)=>({face,start,end,height:Z,area:(end-start)*len*Z});
   return [span(0,0,1,L),span(2,1-6.4/8.8,1,L)];
  }
  if(key==='pt-povoado')return [[0,0,1/3],[2,2/3,1]].map(([face,start,end])=>({face,start,end,height:Z,area:(end-start)*L*Z}));
  // Casas urbanas alentejanas: em banda, empenas em meação (Rosado, A casa urbana no Alentejo; hipótese tipo a tipo).
  if(/^pt-ale-(a1a|b2|c1|d)$/.test(key))return [1,3].map(face=>({face,start:0,end:1,height:Z,area:W*Z,party:true}));
  // Montesinho: corpo alto em contacto à direita (toda a altura) e vizinho mais baixo à esquerda.
  if(key==='pt-montesinho-alpendre')return [[1,Z],[3,Math.min(Z,3.4)]].map(([face,height])=>({face,start:0,end:1,height,area:W*height}));
  const single=wallContact(key,W,Z);
  return single?[single]:[];
 }
 const api={features,wallContacts,surveyedRows,streetPavement,keys:Object.keys(T)};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TypologyFeatures=api;
})(typeof window==='undefined'?globalThis:window);
