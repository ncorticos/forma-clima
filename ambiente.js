// Forma e Clima · abas Ruído e Poluição.
// Ruído rodoviário: emissão CNOSSOS-EU (Diretiva (UE) 2015/996, coeficientes alterados em 2020/2021, transcritos do NoiseModelling,
// Univ. Gustave Eiffel); indicadores Lden/Ln e recetor a 4 m (Diretiva 2002/49/CE); tráfego por defeito do guia WG-AEN v2 (2006),
// ferramentas 2.5 e 4.5; propagação simplificada segundo ISO 9613-2 (divergência, ar, solo duro, difração no topo dos edifícios).
// Limites: DL 9/2007, art. 3.º e 11.º; OMS, Environmental Noise Guidelines 2018.
// Ar: CAMS via Open-Meteo; OMS Air Quality Guidelines 2021; Diretiva (UE) 2024/2881 (valores-limite a cumprir em 2030).
// Em Lisboa mostra também o Mapa de Ruído oficial de 2020 (ruido/, gerado por ruido_cml.py).
// A estimativa própria não é um mapa de ruído nem uma medição oficial.
const Ambiente=(()=>{
const F=[63,125,250,500,1000,2000,4000,8000]
const AW=[-26.2,-16.1,-8.6,-3.2,0,1.2,1,-1.1] // ponderação A (IEC 61672)
const ATM=[.1,.4,1,1.9,3.7,9.7,32.8,117] // dB/km, ISO 9613-2 quadro 2, 10 °C e 70 %
const VEH={light:{ar:[83.1,89.2,87.7,93.1,100.1,96.7,86.8,76.2],br:[30,41.5,38.9,25.7,32.5,37.2,39,40],ap:[97.9,92.5,90.7,87.2,84.7,88,84.4,77.1],bp:[-1.3,7.2,7.7,8,8,8,8,8]},
 heavy:{ar:[91.7,96.2,98.2,104.9,105.1,98.5,91.1,85.6],br:[30,33.5,31.3,25.4,31.8,37.1,38.6,40.6],ap:[108.8,104.2,103.5,102.9,102.6,98.5,93.8,87.5],bp:[0,3,4.6,5,5,5,5,5]}}
const HOURS=[13,3,8] // diurno 07–20, entardecer 20–23, noturno 23–07
// veículos por período e % de pesados (WG-AEN). "guia:false" = o guia manda contar; valor é hipótese nossa.
const CLASSES={dead:{n:'Sem saída / acesso',q:[175,50,25],p:[2,1,0],guia:true},
 service:{n:'Acesso local (residencial)',q:[350,100,50],p:[5,2,1],guia:true},
 collect:{n:'Distribuidora',q:[700,200,100],p:[10,6,3],guia:true},
 small:{n:'Secundária',q:[1400,400,200],p:[15,10,5],guia:true},
 main:{n:'Principal',q:[7000,2000,1000],p:[20,15,10],guia:false},
 motor:{n:'Autoestrada / via rápida',q:[20000,6000,4000],p:[25,35,45],guia:false}}
const OSMCLASS={motorway:'motor',motorway_link:'motor',trunk:'motor',trunk_link:'motor',primary:'main',primary_link:'main',secondary:'small',secondary_link:'small',tertiary:'collect',tertiary_link:'collect',unclassified:'collect',residential:'service',living_street:'dead',service:'dead'}
const BANDS=[[45,'#b8d6a0','≤45'],[50,'#e6e88c','45–50'],[55,'#f5d76e','50–55'],[60,'#f5b041','55–60'],[65,'#e67e22','60–65'],[70,'#d64541','65–70'],[75,'#8e44ad','70–75'],[999,'#4a235a','>75']]
const LIMITS={none:['Zona não classificada',63,53],mixed:['Zona mista',65,55],sensitive:['Zona sensível',55,45],who:['OMS 2018 (saúde)',53,45]}
const traffic=JSON.parse(JSON.stringify(CLASSES))
const log10=Math.log10,sum10=a=>10*log10(a)
const lden=(d,e,n)=>10*log10((13*10**(d/10)+3*10**((e+5)/10)+8*10**((n+10)/10))/24)

// potência sonora por metro de via e por banda (CNOSSOS 2.2): LW' = LW + 10 lg(Q / 1000 v)
function linePower(cls,speed,period,oneway){
 const c=traffic[cls],v=Math.max(20,Math.min(130,speed)),total=c.q[period]*(oneway&&(cls==='main'||cls==='motor')?.5:1)/HOURS[period],heavy=c.p[period]/100
 return F.map((f,i)=>{let e=0
  for(const [kind,q] of [['light',total*(1-heavy)],['heavy',total*heavy]]){
   if(!(q>0))continue
   const k=VEH[kind],vv=kind==='heavy'?Math.min(v,90):v,roll=k.ar[i]+k.br[i]*log10(vv/70),prop=k.ap[i]+k.bp[i]*(vv-70)/70
   e+=10**((sum10(10**(roll/10)+10**(prop/10))+10*log10(q/(1000*vv)))/10)
  }
  return e?sum10(e):-99})
}

let cache={},state={zone:'none',metric:'lden',source:'cml'}
const key=()=>pinPoint.map(v=>v.toFixed(4)).join(',')
const local=(lon,lat)=>[(lon-pinPoint[0])*111320*Math.cos(pinPoint[1]*Math.PI/180),(pinPoint[1]-lat)*111320] // u este, v sul
async function getJSON(url,options){const r=await fetch(url,{...options,signal:AbortSignal.timeout(40000)});if(!r.ok)throw Error(r.status);return r.json()}

async function osm(){
 const k=key();if(cache['osm'+k])return cache['osm'+k]
 const lat=pinPoint[1],lon=pinPoint[0],dy=330/111320,dx=dy/Math.cos(lat*Math.PI/180),box=[lon-dx,lat-dy,lon+dx,lat+dy]
 let ways=[]
 try{
  const d=await getJSON('https://api.openstreetmap.org/api/0.6/map.json?bbox='+box.map(v=>v.toFixed(5)))
  const nodes=new Map(d.elements.filter(e=>e.type==='node').map(e=>[e.id,[e.lon,e.lat]]))
  ways=d.elements.filter(e=>e.type==='way'&&e.tags).map(w=>({tags:w.tags,pts:w.nodes.map(n=>nodes.get(n)).filter(Boolean)}))
 }catch{
  const b=[box[1],box[0],box[3],box[2]].map(v=>v.toFixed(5))
  const d=await getJSON('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent('[out:json][timeout:30];(way[highway]('+b+');way[building]('+b+'););out tags geom;'),headers:{'Content-Type':'application/x-www-form-urlencoded'}})
  ways=d.elements.filter(e=>e.geometry).map(w=>({tags:w.tags||{},pts:w.geometry.map(p=>[p.lon,p.lat])}))
 }
 const roads=[],buildings=[]
 for(const w of ways){
  const t=w.tags,pts=w.pts.map(p=>local(...p))
  if(t.highway&&OSMCLASS[t.highway]&&t.tunnel!=='yes'){
   const cls=OSMCLASS[t.highway]
   roads.push({pts,cls,name:t.name||'',oneway:t.oneway==='yes',speed:parseFloat(t.maxspeed)||(cls==='motor'?100:50),mapped:!!parseFloat(t.maxspeed)})
  }else if(t.building&&pts.length>3){
   const h=parseFloat(t.height)||parseFloat(t['building:levels'])*3||6
   buildings.push({pts,h})
  }
 }
 return cache['osm'+k]={roads,buildings}
}

function inside(p,ring){let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function project(){
 try{const x=currentForm();return {rings:footprint(x).map(r=>r.map(p=>[p[0]+bldOff27[0],p[1]+bldOff27[1]])),h:x.Z}}catch{return {rings:[],h:0}}
}

const HALF=150,STEP=4,CELL=2,EXT=332
function scene(data,proj){
 const n=Math.ceil(2*EXT/CELL),height=new Float32Array(n*n)
 const fill=(ring,h)=>{const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),lo=v=>Math.max(0,Math.floor((v+EXT)/CELL)),hi=v=>Math.min(n-1,Math.ceil((v+EXT)/CELL))
  for(let j=lo(Math.min(...ys));j<=hi(Math.max(...ys));j++)for(let i=lo(Math.min(...xs));i<=hi(Math.max(...xs));i++)if(inside([(i+.5)*CELL-EXT,(j+.5)*CELL-EXT],ring))height[j*n+i]=Math.max(height[j*n+i],h)}
 const projectCells=proj.rings
 for(const b of data.buildings){const c=b.pts.reduce((s,p)=>[s[0]+p[0]/b.pts.length,s[1]+p[1]/b.pts.length],[0,0]);if(!projectCells.some(r=>inside(c,r)))fill(b.pts,b.h)}
 for(const r of projectCells)fill(r,proj.h)
 return {n,height,at:(u,v)=>{const i=Math.floor((u+EXT)/CELL),j=Math.floor((v+EXT)/CELL);return i>=0&&j>=0&&i<n&&j<n?height[j*n+i]:0}}
}
function sources(data){
 const out=[]
 for(const r of data.roads){
  const power=[0,1,2].map(p=>linePower(r.cls,r.speed,p,r.oneway))
  for(let s=1;s<r.pts.length;s++){
   const a=r.pts[s-1],b=r.pts[s],len=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(len/8)
   for(let k=0;k<m;k++){const u=a[0]+(b[0]-a[0])*(k+.5)/m,v=a[1]+(b[1]-a[1])*(k+.5)/m
    if(Math.abs(u)>EXT||Math.abs(v)>EXT)continue
    out.push({u,v,p:power.map(bands=>bands.map((l,i)=>10**((l+10*log10(len/m)+AW[i])/10)))})}
  }
 }
 return out
}
// nível no recetor (u,v) a 4 m: devolve [Ld,Le,Ln]
function receive(u,v,src,sc,hr=4){
 const e=[0,0,0],hs=.05,t=new Float64Array(8)
 for(const s of src){
  const du=u-s.u,dv=v-s.v,flat=Math.max(2,Math.hypot(du,dv)),d=Math.hypot(flat,hr-hs)
  let z=0
  for(let q=CELL;q<flat-1;q+=CELL){
   const f=q/flat,h=sc.at(s.u+du*f,s.v+dv*f)
   if(h>hs+(hr-hs)*f){const path=Math.hypot(q,h-hs)+Math.hypot(flat-q,h-hr)-d;if(path>z)z=path}
  }
  for(let i=0;i<8;i++){
   const bar=z>0?Math.min(20,10*log10(3+20*F[i]*z/340)):0
   // ISO 9613-2: Adiv = 20 lg d + 11; solo duro = −3 dB, substituído pela difração quando há obstáculo
   t[i]=10**((-20*log10(d)-11-ATM[i]*d/1000+(bar?-bar:3))/10)
  }
  for(let p=0;p<3;p++)for(let i=0;i<8;i++)e[p]+=s.p[p][i]*t[i]
 }
 return e.map(x=>x>0?sum10(x):0)
}
async function computeNoise(progress){
 const data=await osm(),proj=project(),sc=scene(data,proj),src=sources(data)
 const n=Math.floor(2*HALF/STEP),grid=new Array(n*n).fill(null)
 let t=performance.now()
 for(let j=0;j<n;j++){
  for(let i=0;i<n;i++){const u=-HALF+(i+.5)*STEP,v=-HALF+(j+.5)*STEP;if(!sc.at(u,v))grid[j*n+i]=receive(u,v,src,sc)}
  if(performance.now()-t>60){progress(j/n);await new Promise(r=>setTimeout(r));t=performance.now()}
 }
 // fachadas do projeto: pontos a 2 m para fora, com a orientação de cada uma
 const facade=[]
 for(const ring of proj.rings)for(let s=0;s<ring.length;s++){
  const a=ring[s],b=ring[(s+1)%ring.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<2)continue
  let nu=(b[1]-a[1])/len,nv=-(b[0]-a[0])/len
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inside([mid[0]+nu*.5,mid[1]+nv*.5],ring)){nu=-nu;nv=-nv}
  const u=mid[0]+nu*2.5,v=mid[1]+nv*2.5;if(sc.at(u,v))continue
  facade.push({u,v,len,dir:(Math.atan2(nu,-nv)*180/Math.PI+360)%360,l:receive(u,v,src,sc,Math.min(4,proj.h))})
 }
 return {data,proj,n,grid,facade,sources:src.length}
}

// ---------- mapa oficial de Lisboa (CML, 2020) ----------
// Projeção ETRS89 / PT-TM06 (transversa de Mercator, GRS80); WGS84 ≈ ETRS89 a menos de 1 m.
function tm06(lon,lat){
 const a=6378137,f=1/298.257222101,e2=f*(2-f),ep=e2/(1-e2),r=Math.PI/180,p=lat*r,p0=39.66825833333333*r
 const M=q=>a*((1-e2/4-3*e2**2/64-5*e2**3/256)*q-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*q)+(15*e2**2/256+45*e2**3/1024)*Math.sin(4*q)-(35*e2**3/3072)*Math.sin(6*q))
 const N=a/Math.sqrt(1-e2*Math.sin(p)**2),T=Math.tan(p)**2,C=ep*Math.cos(p)**2,A=(lon+8.133108333333334)*r*Math.cos(p)
 return [N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*ep)*A**5/120),M(p)-M(p0)+N*Math.tan(p)*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*ep)*A**6/720)]
}
let rasters={}
function raster(metric){
 return rasters[metric]??=(async()=>{
  const meta=await getJSON('ruido/lisboa-2020.json'),blob=await (await fetch('ruido/lisboa-'+metric+'-2020.png')).blob()
  const image=await createImageBitmap(blob,{colorSpaceConversion:'none'}),canvas=document.createElement('canvas')
  canvas.width=meta.width;canvas.height=meta.height
  const g=canvas.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0)
  return {meta,g}
 })().catch(e=>{delete rasters[metric];throw e})
}
// devolve uma função (u,v) → limite inferior da classe oficial (0 = sem dados), ou null fora de Lisboa
async function officialSampler(metric,point=pinPoint){
 const [x,y]=tm06(...point)
 if(Math.abs(x+89300)>6200||Math.abs(y+102100)>5800)return null
 const {meta,g}=await raster(metric),half=250
 const c0=Math.floor((x-half-meta.x0)/meta.res),r0=Math.floor((meta.y1-y-half)/meta.res),n=Math.ceil(2*half/meta.res)
 const data=g.getImageData(c0,r0,n,n).data
 const at=(u,v)=>{const i=Math.floor((x+u-meta.x0)/meta.res)-c0,j=Math.floor((meta.y1-y+v)/meta.res)-r0;return i>=0&&j>=0&&i<n&&j<n?data[(j*n+i)*4]:0}
 let any=false;for(let v=-HALF;v<HALF&&!any;v+=10)for(let u=-HALF;u<HALF;u+=10)if(at(u,v)){any=true;break}
 return any?at:null
}
// classe no ponto ou, se cair num edifício (sem dados), na célula válida mais próxima até 15 m
function near(at,u,v){
 for(let d=0;d<=15;d+=3)for(let k=0;k<(d?12:1);k++){const t=k*Math.PI/6,value=at(u+d*Math.cos(t),v+d*Math.sin(t));if(value)return value}
 return 0
}

const CARD=['N','NE','E','SE','S','SO','O','NO']
const card=d=>CARD[Math.round(d/45)%8]
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const num=(v,d=0)=>v.toFixed(d).replace('.',',')

function plan(canvas,half,draw){
 const size=900;canvas.width=canvas.height=size
 const g=canvas.getContext('2d'),P=(u,v)=>[(u+half)/(2*half)*size,(v+half)/(2*half)*size]
 const path=ring=>{g.beginPath();ring.forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.closePath()}
 g.fillStyle='#eef0ea';g.fillRect(0,0,size,size)
 draw(g,P,path,size/(2*half))
 g.fillStyle='#131611';g.font='bold 22px Inter,Arial';g.fillText('N ↑',16,30)
 const bar=half>1000?1000:50;g.fillRect(16,size-22,bar*size/(2*half),5);g.fillText(bar>=1000?'1 km':'50 m',16,size-30)
}
function paintNoise(){
 const r=cache.noise;if(!r)return
 const metric=state.metric,value=l=>metric==='lden'?lden(...l):l[2]
 const official=state.source==='cml'?cache.official?.[metric]:null
 plan(panel.querySelector('canvas'),HALF,(g,P,path,px)=>{
  r.grid.forEach((l,k)=>{const i=k%r.n,j=(k/r.n)|0,low=official?official(-HALF+(i+.5)*STEP,-HALF+(j+.5)*STEP):0;if(official?!low:!l)return;g.fillStyle=BANDS.find(b=>(official?low+2.5:value(l))<=b[0])[1];const [x,y]=P(-HALF+i*STEP,-HALF+j*STEP);g.fillRect(x,y,STEP*px+1,STEP*px+1)})
  g.fillStyle='#5d665d';for(const b of r.data.buildings){path(b.pts);g.fill()}
  g.strokeStyle='#1316117a';g.lineWidth=2;for(const road of r.data.roads){g.beginPath();road.pts.forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.stroke()}
  g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;for(const ring of r.proj.rings){path(ring);g.fill();g.stroke()}
 })
 const [name,max,maxN]=LIMITS[state.zone],limit=metric==='lden'?max:maxN
 const out=panel.querySelector('[data-result]')
 const aviso=panel.querySelector('[data-aviso]');if(aviso)aviso.hidden=!!official
 panel.querySelector('[data-status]').textContent=official?'Mapa de Ruído de Lisboa 2020 · Câmara Municipal de Lisboa (classes de 5 dB; não inclui o edifício do projeto)':(state.source==='cml'&&!cache.official?'Fora do mapa oficial de Lisboa: ':'')+'Estimativa da app · '+r.data.roads.length+' troços de via do OpenStreetMap · receção a 4 m'
 if(official){
  const points=r.facade.map(f=>({...f,low:near(official,f.u,f.v)})).filter(f=>f.low)
  if(!points.length){out.innerHTML='<p>Sem dados oficiais junto às fachadas.</p>';return}
  points.sort((a,b)=>a.low-b.low||value(a.l)-value(b.l))
  const card5=(title,f,extra)=>{
   const high=f.low+5,kind=high<=limit?'ok':f.low>=limit?'bad':'mid'
   const verdict=kind==='ok'?'cumpre':kind==='bad'?'excede':'o limite está dentro da classe'
   return '<div class="amb-card '+kind+'"><small>'+title+' · '+card(f.dir)+'</small><b>'+f.low+'–'+high+' dB(A)</b><span>'+(extra||verdict+' · limite '+limit+' ('+name+')')+'</span><span>estimativa da app: '+num(value(f.l))+' dB(A)</span></div>'
  }
  out.innerHTML='<div class="amb-cards">'+card5('Fachada mais exposta',points.at(-1))+card5('Fachada mais silenciosa',points[0])+'</div>'
  return
 }
 if(!r.facade.length){out.innerHTML='<p>Sem fachadas livres para avaliar.</p>';return}
 const sorted=[...r.facade].sort((a,b)=>value(a.l)-value(b.l)),quiet=sorted[0],loud=sorted.at(-1),ok=value(loud.l)<=limit
 out.innerHTML='<div class="amb-cards">'+
  '<div class="amb-card '+(ok?'ok':'bad')+'"><small>Fachada mais exposta · '+card(loud.dir)+'</small><b>'+num(value(loud.l))+' dB(A)</b><span>'+(ok?'cumpre':'excede em '+num(value(loud.l)-limit)+' dB')+' · limite '+limit+' ('+name+')</span></div>'+
  '<div class="amb-card '+(value(quiet.l)<=limit?'ok':'bad')+'"><small>Fachada mais silenciosa · '+card(quiet.dir)+'</small><b>'+num(value(quiet.l))+' dB(A)</b><span>para quartos e ventilação natural</span></div></div>'
}
async function showNoise(force){
 panel.innerHTML='<div class="amb-t" role="heading" aria-level="2">Ruído do tráfego rodoviário</div><div class="amb-row">'+
  '<label>Indicador <select data-metric><option value="lden">Lden (dia-entardecer-noite)</option><option value="ln">Ln (noite, 23–07 h)</option></select></label>'+
  '<label>Mapa <select data-source><option value="cml">Oficial CML 2020 (só Lisboa)</option><option value="app">Estimativa da app</option></select></label>'+
  '<label>Referência <select data-zone>'+Object.entries(LIMITS).map(([k,v])=>'<option value="'+k+'">'+v[0]+' · '+v[1]+'/'+v[2]+'</option>').join('')+'</select></label></div>'+
  '<div data-aviso hidden style="border:2px solid #c9531f;border-radius:8px;padding:10px 12px;margin:8px 0"><strong>Estimativa da app: não são dados oficiais.</strong><br>Calculada só com o trânsito rodoviário (volumes típicos por tipo de via, não são contagens) e a velocidade. Comboios e aviões não entram no cálculo.<div data-fontes style="white-space:pre-line;margin-top:6px"></div></div>'+
  '<p data-status>A carregar ruas e edifícios…</p><canvas role="img" aria-label="Planta de níveis de ruído a 4 m de altura"></canvas>'+
  '<div class="amb-legend">'+BANDS.map(b=>'<span><i style="background:'+b[1]+'"></i>'+b[2]+'</span>').join('')+' dB(A)</div><div data-result></div>'+
  '<details><summary>Tráfego usado (veículos por período) — substituir por contagens</summary><table><tr><th>Via</th><th>07–20</th><th>20–23</th><th>23–07</th><th>Fonte</th></tr>'+
  Object.entries(traffic).map(([k,c])=>'<tr><td>'+c.n+'</td>'+c.q.map((q,i)=>'<td><input type="number" min="0" step="25" data-q="'+k+','+i+'" value="'+q+'"></td>').join('')+'<td>'+(c.guia?'WG-AEN':'<em>hipótese</em>')+'</td></tr>').join('')+
  '</table><button data-recalc>Recalcular</button></details>'+
  '<details><summary>Método, normas e limites</summary><p>Emissão CNOSSOS-EU (<a href="https://eur-lex.europa.eu/eli/dir/2015/996/oj" target="_blank" rel="noopener">Diretiva (UE) 2015/996</a>), ligeiros e pesados, pavimento de referência. Indicadores Lden e Ln a 4 m (<a href="https://eur-lex.europa.eu/eli/dir/2002/49/oj" target="_blank" rel="noopener">Diretiva 2002/49/CE</a>). Tráfego e % de pesados por defeito: <a href="https://www.bruit.fr/images/stories/pdf/bonnes_pratiques_cartographie.pdf" target="_blank" rel="noopener">guia WG-AEN v2</a>, ferramentas 2.5 e 4.5; a correspondência com as classes de via do OpenStreetMap é nossa. Limites: <a href="https://diariodarepublica.pt/dr/detalhe/decreto-lei/9-2007-518528" target="_blank" rel="noopener">DL 9/2007</a> e <a href="https://www.who.int/europe/publications/i/item/9789289053563" target="_blank" rel="noopener">OMS 2018</a>.</p>'+
  '<p>Simplificações: propagação ISO 9613-2 só com divergência, ar, solo duro e difração no topo dos edifícios; sem reflexões, contorno lateral, cruzamentos, declives, comboios, aviões ou indústria. A estimativa da app é de estudo prévio e não substitui o mapa municipal nem medições.</p><p>Mapa oficial: <a href="https://dados.cm-lisboa.pt/dataset/mapa-do-ruido" target="_blank" rel="noopener">Mapa de Ruído de Lisboa 2020</a>, © Câmara Municipal de Lisboa (Lisboa Aberta, CC BY), Lden e Ln, convertido para uma grelha de 5 m.</p></details>'
 const status=panel.querySelector('[data-status]')
 panel.querySelector('[data-metric]').value=state.metric;panel.querySelector('[data-zone]').value=state.zone
 panel.querySelector('[data-metric]').onchange=e=>{state.metric=e.target.value;paintNoise()}
 panel.querySelector('[data-zone]').onchange=e=>{state.zone=e.target.value;paintNoise()}
 panel.querySelector('[data-source]').value=state.source;panel.querySelector('[data-source]').onchange=e=>{state.source=e.target.value;paintNoise()}
 panel.querySelector('[data-recalc]').onclick=()=>{panel.querySelectorAll('[data-q]').forEach(i=>{const [k,p]=i.dataset.q.split(',');traffic[k].q[+p]=Math.max(0,+i.value||0)});showNoise(true)}
 const sig=key()+JSON.stringify(project())+JSON.stringify(traffic),mine=token
 try{
  let official=null
  try{const [a,b]=await Promise.all([officialSampler('lden'),officialSampler('ln')]);if(a&&b)official={lden:a,ln:b}}catch(e){console.warn('Mapa oficial:',e)}
  if(mine!==token)return
  cache.official=official
  if(!official){const f=panel.querySelector('[data-fontes]');f.textContent='A procurar comboios e pistas próximas…';fontesProximas(...pinPoint).then(x=>{if(mine===token)f.textContent='Fontes próximas (OpenStreetMap), fora do cálculo:\n'+textoFontes(x)})}
  else fontesProximas(...pinPoint).then(x=>{const f=panel.querySelector('[data-fontes]');if(mine===token&&f)f.textContent='Fontes próximas (OpenStreetMap), fora do cálculo:\n'+textoFontes(x)})
  if(!official)ruidoAPA(...pinPoint).then(l=>{
   if(mine!==token||!l.length)return
   const d=document.createElement('p');d.innerHTML='<strong>Mapas oficiais (APA) neste ponto:</strong> '+l.map(x=>esc(x.nome)+': Lden '+esc(x.lden||'sem dado')+' · Ln '+esc(x.ln||'sem dado')+' dB(A)').join('; ')+'. O mapa desenhado abaixo é uma estimativa da app, não é oficial.'
   status.before(d)
  }).catch(e=>console.warn('APA:',e))
  if(!official)panel.querySelector('[data-source] option[value="cml"]').disabled=true,panel.querySelector('[data-source]').value='app'
  if(force||cache.noiseSig!==sig){
   cache.noise=null
   const result=await computeNoise(f=>{if(mine===token)status.textContent='A calcular… '+Math.round(f*100)+' %'})
   if(mine!==token)return
   cache.noise=result;cache.noiseSig=sig
  }
   paintNoise()
 }catch(e){if(mine===token)status.textContent='Não foi possível obter as ruas (OpenStreetMap). Tente novamente.';console.warn('Ruído:',e)}
}

// ---------- poluição do ar ----------
// [chave, nome, OMS anual, OMS curto prazo, UE 2030 anual, período curto]
const POLL=[['pm2_5','PM2,5',5,15,10,'24 h'],['pm10','PM10',15,45,20,'24 h'],['nitrogen_dioxide','NO₂',10,25,20,'24 h'],['ozone','O₃',null,100,null,'máx. 8 h'],['sulphur_dioxide','SO₂',null,40,20,'24 h'],['carbon_monoxide','CO',null,4000,null,'24 h']]
function statistics(hourly){
 const out={}
 for(const [k] of POLL){
  const values=hourly[k]||[],valid=values.filter(v=>v!=null);if(valid.length<24*200)continue
  const days=[]
  for(let d=0;d+24<=values.length;d+=24){
   if(k==='ozone'){let best=null;for(let h=0;h<24;h++){const w=values.slice(Math.max(0,d+h-7),d+h+1).filter(v=>v!=null);if(w.length>=6){const m=w.reduce((a,b)=>a+b,0)/w.length;best=best==null?m:Math.max(best,m)}}if(best!=null)days.push(best)}
   else{const w=values.slice(d,d+24).filter(v=>v!=null);if(w.length>=18)days.push(w.reduce((a,b)=>a+b,0)/w.length)}
  }
  days.sort((a,b)=>a-b)
  out[k]={annual:valid.reduce((a,b)=>a+b,0)/valid.length,p99:days[Math.min(days.length-1,Math.ceil(days.length*.99)-1)],days:days.length}
 }
 return out
}
async function airData(){
 const k='air'+key();if(cache[k])return cache[k]
 const day=o=>new Date(Date.now()-o*864e5).toISOString().slice(0,10)
 const base='https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+pinPoint[1].toFixed(4)+'&longitude='+pinPoint[0].toFixed(4)
 const [year,now]=await Promise.all([getJSON(base+'&start_date='+day(366)+'&end_date='+day(2)+'&hourly='+POLL.map(p=>p[0])),getJSON(base+'&current=european_aqi').catch(()=>null)])
 return cache[k]={stats:statistics(year.hourly),aqi:now?.current?.european_aqi,from:day(366),to:day(2)}
}
async function overpass(query){
 const options={method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(query)}
 try{return await getJSON('https://overpass-api.de/api/interpreter',options)}catch{return getJSON('https://overpass.kumi.systems/api/interpreter',options)}
}
async function industry(){
 const k='ind'+key();if(cache[k])return cache[k]
 const lat=pinPoint[1],lon=pinPoint[0],dy=5000/111320,dx=dy/Math.cos(lat*Math.PI/180),out={areas:[],plants:[],failed:[]}
 await Promise.all([
  overpass('[out:json][timeout:30];(way["landuse"="industrial"](around:5000,'+lat+','+lon+'););out tags geom;')
   .then(d=>{out.areas=d.elements.filter(e=>e.geometry).map(e=>({name:e.tags?.name||'',pts:e.geometry.map(p=>local(p.lon,p.lat))}))}).catch(()=>out.failed.push('zonas industriais (OpenStreetMap)')),
  getJSON('https://air.discomap.eea.europa.eu/arcgis/rest/services/Air/EprtrFacilities_Dyna_WGS84/MapServer/0/query?where=ReportingYear%3D2017&geometry='+[lon-dx,lat-dy,lon+dx,lat+dy].map(v=>v.toFixed(4))+'&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&spatialRel=esriSpatialRelIntersects&outFields=FacilityName,IASectorCode&f=geojson')
   .then(d=>{const seen=new Set();out.plants=d.features.filter(f=>!seen.has(f.properties.FacilityName)&&seen.add(f.properties.FacilityName)).map(f=>({name:f.properties.FacilityName,p:local(...f.geometry.coordinates)}))}).catch(()=>out.failed.push('instalações E-PRTR (EEA)'))
 ])
 if(!out.failed.length)cache[k]=out
 return out
}
// percentagem de horas do ano em que o vento vem de cada um dos 8 rumos (ficheiro climático)
function windShare(){
 const n=Array(8).fill(0);let total=0
 for(const row of series){const d=row[20],s=row[21];if(s>.5&&d>=0&&d<=360){n[Math.round(d/45)%8]++}if(s>=0&&s<99)total++}
 return total?n.map(v=>100*v/total):null
}
async function showAir(){
 panel.innerHTML='<div class="amb-t" role="heading" aria-level="2">Poluição do ar</div><p data-status>A obter um ano de dados…</p><div data-air></div><div class="amb-s" role="heading" aria-level="3">Fontes próximas</div><div data-src><p>A procurar tráfego e indústria…</p></div>'+
  '<details><summary>Método, normas e limites</summary><p>Concentrações do <a href="https://atmosphere.copernicus.eu/" target="_blank" rel="noopener">Copernicus Atmosphere Monitoring Service</a> via <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0): modelo com malha de cerca de 11 km na Europa e 40 km no resto do mundo. É a poluição de fundo da zona; <b>não distingue a rua</b>. Junto a vias intensas os valores reais de NO₂ e partículas são em regra mais altos.</p>'+
  '<p>Referências: <a href="https://www.who.int/publications/i/item/9789240034228" target="_blank" rel="noopener">OMS 2021</a> (curto prazo avaliado no percentil 99) e <a href="https://eur-lex.europa.eu/eli/dir/2024/2881/oj" target="_blank" rel="noopener">Diretiva (UE) 2024/2881</a> (valores-limite anuais para 2030). Medições oficiais: <a href="https://qualar.apambiente.pt/" target="_blank" rel="noopener">QualAr (APA)</a>. O CO₂ é um gás com efeito de estufa e não tem limite de qualidade do ar exterior nestas normas; por isso não é avaliado.</p></details>'
 const mine=token,status=panel.querySelector('[data-status]')
 airData().then(d=>{
  if(mine!==token)return
  status.textContent='Média de '+d.from+' a '+d.to+' · µg/m³'+(d.aqi!=null?' · Índice Europeu de Qualidade do Ar agora: '+d.aqi+' ('+['bom','razoável','moderado','fraco','muito fraco','extremamente fraco'][Math.min(5,Math.floor(d.aqi/20))]+')':'')
  const mark=(v,l)=>l==null?'<td>—</td>':'<td class="'+(v<=l?'ok':'bad')+'">'+l+'</td>'
  panel.querySelector('[data-air]').innerHTML='<table><tr><th>Poluente</th><th>Média anual</th><th>OMS</th><th>UE 2030</th><th>Curto prazo (p99)</th><th>OMS</th></tr>'+POLL.map(([k,n,wa,ws,eu,per])=>{const s=d.stats[k];return s?'<tr><td>'+n+'</td><td><b>'+num(s.annual,1)+'</b></td>'+mark(s.annual,wa)+mark(s.annual,eu)+'<td><b>'+num(s.p99,1)+'</b> <small>'+per+'</small></td>'+mark(s.p99,ws)+'</tr>':'<tr><td>'+n+'</td><td colspan="5">sem dados</td></tr>'}).join('')+'</table><p class="amb-note">Verde: cumpre o valor de referência. Vermelho: excede.</p>'
 }).catch(e=>{if(mine===token)status.textContent='Dados de qualidade do ar indisponíveis neste momento.';console.warn('Ar:',e)})
 const [near,ind]=await Promise.all([osm().catch(()=>null),industry()])
 if(mine!==token)return
 const wind=windShare(),box=panel.querySelector('[data-src]')
 const bearing=p=>(Math.atan2(p[0],-p[1])*180/Math.PI+360)%360,dist=p=>Math.hypot(...p)
 const centre=r=>r.reduce((s,p)=>[s[0]+p[0]/r.length,s[1]+p[1]/r.length],[0,0])
 const list=[...ind.plants.map(p=>({name:p.name,kind:'instalação E-PRTR (2017)',p:p.p})),...ind.areas.map(a=>({name:a.name||'Zona industrial',kind:'zona industrial',p:centre(a.pts)}))].filter(s=>dist(s.p)<=5000).sort((a,b)=>dist(a.p)-dist(b.p))
 const busy=new Map()
 for(const r of near?.roads||[])if(['main','motor','small'].includes(r.cls)){let d=1e9;for(let i=1;i<r.pts.length;i++){const [ax,ay]=r.pts[i-1],[bx,by]=r.pts[i],dx=bx-ax,dy=by-ay,f=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(ax+f*dx,ay+f*dy))}if(d>330)continue;const name=r.name||traffic[r.cls].n;if(!busy.has(name)||busy.get(name).d>d)busy.set(name,{d,cls:r.cls})}
 const roads=[...busy].sort((a,b)=>a[1].d-b[1].d).slice(0,5)
 box.innerHTML='<p><b>Tráfego intenso a menos de 330 m:</b> '+(!near?'indisponível':roads.length?roads.map(([n,r])=>esc(n)+' ('+traffic[r.cls].n.toLowerCase()+', '+Math.round(r.d)+' m)').join(' · '):'não há vias secundárias ou principais cartografadas')+'</p>'+
  '<canvas role="img" aria-label="Indústria num raio de 5 km"></canvas><p class="amb-note"><span style="color:#8e44ad">■</span> zona industrial · <span style="color:#d64541">●</span> instalação E-PRTR · círculos a 1, 3 e 5 km</p>'+
  (list.length?'<table><tr><th>Fonte</th><th>Tipo</th><th>Distância</th><th>Rumo</th>'+(wind?'<th>Vento desse rumo</th>':'')+'</tr>'+list.slice(0,8).map(s=>'<tr><td>'+esc(s.name)+'</td><td>'+s.kind+'</td><td>'+num(dist(s.p)/1000,1)+' km</td><td>'+card(bearing(s.p))+'</td>'+(wind?'<td>'+Math.round(wind[Math.round(bearing(s.p)/45)%8])+' % das horas</td>':'')+'</tr>').join('')+'</table>':'<p>'+(ind.failed.length?'':'Sem indústria cartografada num raio de 5 km.')+'</p>')+
  (ind.failed.length?'<p class="amb-note">Sem resposta: '+ind.failed.join(', ')+'.</p>':'')
 plan(box.querySelector('canvas'),5200,(g,P,path,px)=>{
  g.strokeStyle='#1316114d';g.lineWidth=2;for(const km of [1,3,5]){g.beginPath();g.arc(...P(0,0),km*1000*px,0,7);g.stroke()}
  g.fillStyle='#8e44ad';for(const a of ind.areas){path(a.pts);g.fill()}
  g.fillStyle='#d64541';for(const p of ind.plants){g.beginPath();g.arc(...P(...p.p),8,0,7);g.fill()}
  g.fillStyle='#131611';g.beginPath();g.arc(...P(0,0),10,0,7);g.fill()
 })
}

// ---------- abas ----------
const style=document.createElement('style')
style.textContent='#ambiente{grid-column:2;min-width:0;width:100%;box-sizing:border-box;overflow-x:auto;background:#f3f6ed;color:#131611;border-radius:10px;padding:22px;align-self:start;font:14px/1.5 Inter,Arial,sans-serif}body.envMode main>.desk,body.envMode main>#tools11{display:none!important}body:not(.envMode) #ambiente{display:none}'+
 '#ambiente .amb-t{color:#131611;margin:0 0 12px;font:700 22px/1.3 Inter,Arial,sans-serif}#ambiente .amb-s{color:#131611;margin:22px 0 8px;font:700 17px/1.3 Inter,Arial,sans-serif}#ambiente canvas{display:block;width:100%;max-width:720px;height:auto;border-radius:8px;margin:8px 0}#ambiente table{width:100%;border-collapse:collapse;margin:8px 0}#ambiente th,#ambiente td{text-align:left;padding:6px 8px;border-bottom:1px solid #d5dbcb}#ambiente td.ok{color:#2e6b1f;background:#dff0c8}#ambiente td.bad{color:#8f1d14;background:#f7d7d3}#ambiente input{width:80px}#ambiente select,#ambiente button,#ambiente input{font:inherit;padding:4px 8px;border:1px solid #b9c2ab;border-radius:6px;background:#fff;color:#131611}#ambiente a{color:#3d5c12}#ambiente details{margin-top:14px}#ambiente summary{cursor:pointer;font-weight:600}'+
 '.amb-row{display:flex;gap:14px;flex-wrap:wrap}.amb-legend{display:flex;gap:10px;flex-wrap:wrap;font-size:12px}.amb-legend i{display:inline-block;width:12px;height:12px;margin-right:4px;vertical-align:-1px}.amb-cards{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}.amb-card{flex:1 1 220px;border-radius:8px;padding:12px;display:flex;flex-direction:column;border-left:6px solid}.amb-card b{font-size:28px}.amb-card.ok{background:#dff0c8;border-color:#4b8f2f}.amb-card.bad{background:#f7d7d3;border-color:#b83227}.amb-card.mid{background:#fbeec2;border-color:#c99a12}.amb-note{font-size:12px;color:#515a4b}@media(max-width:820px){#ambiente{grid-column:1/-1;padding:14px}#ambiente table{display:block;overflow-x:auto}}'
document.head.append(style)
const panel=document.createElement('section');panel.id='ambiente';document.querySelector('main').append(panel)
const nav=document.querySelector('nav a[data-desk]').parentElement
let token=0,current=''
function open(tab){
 token++;current=tab;document.body.classList.add('envMode','analysisMode')
 nav.querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',false));nav.querySelector('[data-env="'+tab+'"]').setAttribute('aria-current','page')
 if(!pinPoint){panel.innerHTML='<p>Escolha primeiro o local do projeto.</p>';return}
 tab==='noise'?showNoise():showAir()
}
for(const [tab,label,hash] of [['noise','Ruído','#noise'],['air','Poluição','#air']]){
 const a=document.createElement('a');a.href=hash;a.dataset.env=tab;a.textContent=label
 a.onclick=e=>{e.preventDefault();history.replaceState(null,'',hash);if(typeof stopSun==='function')stopSun();open(tab);window.scrollTo(0,0)}
 nav.insertBefore(a,nav.querySelector('[data-desk="5"]'))
}
nav.addEventListener('click',e=>{const a=e.target.closest('a[data-desk]');if(a){token++;current='';document.body.classList.remove('envMode');nav.querySelectorAll('[data-env]').forEach(x=>x.removeAttribute('aria-current'))}},true)
// mudar de local com a aba aberta volta a calcular
let seen=''
setInterval(()=>{if(!current||!pinPoint){seen='';return}const k=key();if(seen&&k!==seen)open(current);seen=k},1500)
const start=location.hash==='#noise'?'noise':location.hash==='#air'?'air':''
if(start)setTimeout(()=>open(start),1200)
/* Mapas de ruído oficiais fora do mapa da CML: serviço da APA (SNIAmb), consultado no ponto. Nada é estimado aqui. */
const APA='https://sniambgeoogc.apambiente.pt/getogc/rest/services/Visualizador/'
const APA_MAPAS=[['Aglomeração, todas as fontes (4.º ciclo)','END_visualizador_mer',201,202],['Grande rodovia','END_visualizador_mer',20,21],
 ['Grande ferrovia','END_visualizador_mer',51,52],['Aeroporto','END_visualizador_mer',30,31],['Mapa municipal de ruído','MapasMunicipaisRuido',0,1]]
const classeAPA=c=>{const s=String(c);let m
 if(m=s.match(/GreaterThan(\d\d)/))return {min:+m[1],texto:'≥ '+m[1]}
 if(m=s.match(/LowerThan(\d\d)/))return {min:0,texto:'< '+m[1]}
 if(m=s.match(/(\d\d)(\d\d)$/))return {min:+m[1],texto:m[1]+'–'+m[2]}
 return null}
async function camadaAPA(servico,n,lon,lat){
 // no ponto; se cair num edifício (sem dados), até 15 m à volta, ficando a classe mais alta
 for(const d of [0,15]){
  const j=await getJSON(APA+servico+'/MapServer/'+n+'/query?f=json&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=false&outFields=category&geometry='+lon.toFixed(5)+','+lat.toFixed(5)+(d?'&distance='+d+'&units=esriSRUnit_Meter':''))
  if(j.error)throw Error(j.error.message)
  const c=j.features.map(f=>classeAPA(f.attributes.category)).filter(Boolean).sort((a,b)=>b.min-a.min)
  if(c.length)return c[0].texto
 }
 return null
}
async function ruidoAPA(lon,lat){
 const l=await Promise.all(APA_MAPAS.map(async([nome,s,a,b])=>{const [lden,ln]=await Promise.all([camadaAPA(s,a,lon,lat),camadaAPA(s,b,lon,lat)]);return {nome,lden,ln}}))
 return l.filter(x=>x.lden||x.ln)
}
/* Sem mapa: só o que está registado no OpenStreetMap à volta do ponto (vias, velocidade, linhas e obras), sem decibéis. */
const VIAS={motorway:'autoestrada',trunk:'via rápida',primary:'via principal',secondary:'via secundária',tertiary:'via terciária',unclassified:'via local',residential:'rua residencial',living_street:'zona de coexistência'}
async function envolvente(lon,lat,raio=150){
 const dy=raio/111320,dx=dy/Math.cos(lat*Math.PI/180)
 const d=await getJSON('https://api.openstreetmap.org/api/0.6/map.json?bbox='+[lon-dx,lat-dy,lon+dx,lat+dy].map(v=>v.toFixed(5)))
 const nos=new Map(d.elements.filter(e=>e.type==='node').map(e=>[e.id,[(e.lon-lon)*111320*Math.cos(lat*Math.PI/180),(e.lat-lat)*111320]]))
 const dist=p=>Math.min(...p.map((b,i)=>{const a=p[i-1]||b,u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*u+a[1]*v)/(u*u+v*v||1)));return Math.hypot(a[0]+t*u,a[1]+t*v)}))
 const vias={},linhas=[],obras=[]
 for(const w of d.elements){
  if(w.type!=='way'||!w.tags)continue
  const t=w.tags,p=w.nodes.map(n=>nos.get(n)).filter(Boolean);if(!p.length)continue
  const m=Math.round(dist(p));if(m>raio)continue
  const tipo=VIAS[String(t.highway).replace('_link','')]
  if(tipo&&t.tunnel!=='yes'){const nome=t.name||tipo,v=parseFloat(t.maxspeed)||null
   if(!vias[nome]||m<vias[nome].m)vias[nome]={nome,tipo,m,v:v||vias[nome]?.v||null,faixas:t.lanes||null}}
  else if(/^(rail|tram|light_rail)$/.test(t.railway)&&t.tunnel!=='yes')linhas.push({tipo:t.railway==='rail'?'caminho de ferro':'elétrico ou metro de superfície',m})
  if(t.highway==='construction'||t.landuse==='construction'||t.building==='construction')obras.push(m)
 }
 return {raio,vias:Object.values(vias).sort((a,b)=>a.m-b.m),linha:linhas.sort((a,b)=>a.m-b.m)[0]||null,obras:obras.sort((a,b)=>a-b)}
}
/* Fontes de ruído próximas, do OpenStreetMap: linha de comboio até 1 km e pista de aviação até 15 km.
   Da pista diz-se se o ponto está no prolongamento do eixo, onde se faz a aproximação e a descolagem. */
async function fontesProximas(lon,lat){
 const c=lat.toFixed(5)+','+lon.toFixed(5)
 const q='[out:json][timeout:25];(way["railway"~"^(rail|light_rail)$"](around:1000,'+c+');way["aeroway"="runway"](around:15000,'+c+'););out tags geom;'
 let d=null
 for(const url of ['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter']){
  try{d=await getJSON(url,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});break}catch(e){console.warn('Fontes próximas:',e)}
 }
 if(!d)return null
 const loc=g=>[(g.lon-lon)*111320*Math.cos(lat*Math.PI/180),(g.lat-lat)*111320]
 const seg=(a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*u+a[1]*v)/(u*u+v*v||1)));return Math.hypot(a[0]+t*u,a[1]+t*v)}
 let comboio=null,pista=null
 const pistas={} // uma pista pode vir partida em vários troços: juntam-se pela designação
 for(const w of d.elements){
  const p=(w.geometry||[]).map(loc);if(p.length<2)continue
  const m=Math.min(...p.slice(1).map((b,i)=>seg(p[i],b)))
  if(w.tags.railway){if(w.tags.tunnel!=='yes'&&!w.tags.service&&(!comboio||m<comboio.m))comboio={m:Math.round(m),tipo:w.tags.railway==='rail'?'linha de comboio':'metro ligeiro'}}
  else{const g=pistas[w.tags.ref||w.id]||={m:Infinity,pontos:[]};g.m=Math.min(g.m,m);g.pontos.push(...p)}
 }
 for(const g of Object.values(pistas)){
  let a=g.pontos[0],b=a,n=0
  for(const x of g.pontos)for(const y of g.pontos){const l=Math.hypot(x[0]-y[0],x[1]-y[1]);if(l>n){n=l;a=x;b=y}}
  if(n<400||(pista&&g.m>=pista.m))continue // abaixo de 400 m são pistas de aeromodelismo ou de ultraleves
  const ux=(b[0]-a[0])/n,uy=(b[1]-a[1])/n,ao=-(a[0]*ux+a[1]*uy),lado=Math.abs(a[0]*uy-a[1]*ux),fora=ao<0?-ao:ao>n?ao-n:0
  pista={m:g.m,comprimento:Math.round(n),eixo:fora>0&&lado<300+.15*fora}
 }
 return {comboio,pista}
}
const textoFontes=f=>!f?'Comboios e aviões: não consegui consultar.':
 'Comboio: '+(f.comboio?f.comboio.tipo+' a '+f.comboio.m+' m':'nenhuma linha a menos de 1 km')+
 '\nAviões: '+(f.pista?'pista de '+f.pista.comprimento+' m a '+(f.pista.m/1000).toFixed(1).replace('.',',')+' km'+(f.pista.eixo?', com o sítio no prolongamento do eixo (zona de aproximação e descolagem)':', com o sítio fora do prolongamento do eixo'):'nenhuma pista de 400 m ou mais a menos de 15 km')
// classe oficial (limite inferior, dB) num ponto de Lisboa; null fora do mapa
async function ruidoOficial(lon,lat){
 const out={}
 for(const m of ['lden','ln']){const at=await officialSampler(m,[lon,lat]);if(!at)return null;out[m]=near(at,0,0)}
 return out
}
return {linePower,lden,receive,statistics,traffic,tm06,ruidoOficial,ruidoAPA,envolvente,fontesProximas,textoFontes,get cache(){return cache}}
})()
