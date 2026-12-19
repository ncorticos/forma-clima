// Vegetação do lugar. Espécies portuguesas (árvores e arbustos) do Architecture Advisor 2:
// [nome, nome científico, arbusto, forma, altura m, densidade ótica, tronco m, raio/copa, cor, fração da densidade no inverno]
// Fontes das posições: árvores e alinhamentos do OpenStreetMap (Overpass) e manchas de bosque/mato do mapa.
// Hipóteses (sem fonte): espécie por latitude quando não indicada; caducas sem folha de dezembro a março;
// compasso de 8 m em bosque e 4 m em mato; no máximo 900 plantas num raio de 180 m.
const SPECIES27={"pine":["pinheiro-manso","Pinus pinea",0,"umbrella",15,0.7,8,0.64,"#3F6B3B",1],"bravo":["pinheiro-bravo","Pinus pinaster",0,"tiered",20,0.55,10,0.36,"#2F5A35",1],"silvestre":["pinheiro-silvestre","Pinus sylvestris",0,"tiered",18,0.55,9,0.42,"#4B6F5C",1],"alepo":["pinheiro-de-alepo","Pinus halepensis",0,"tiered",14,0.45,6,0.5,"#6E9658",1],"bucaco":["cedro-do-buçaco","Cupressus lusitanica",0,"cone",20,0.7,2,0.26,"#46705E",1],"oak":["carvalho-alvarinho","Quercus robur",0,"pyramid",11,0.6,3,0.45,"#3E8E41",0.45],"negral":["carvalho-negral","Quercus pyrenaica",0,"oval",14,0.55,4,0.42,"#6D8A55",0.7],"cerquinho":["carvalho-cerquinho","Quercus faginea",0,"ball",12,0.6,3,0.5,"#6A8A5C",0.7],"azinheira":["azinheira","Quercus rotundifolia",0,"dome",10,0.75,2.5,0.72,"#4A664A",1],"cork":["sobreiro","Quercus suber",0,"dome",12,0.6,5,0.55,"#2C5A36",1],"castanheiro":["castanheiro","Castanea sativa",0,"dome",18,0.65,4,0.55,"#4E8A3A",0.45],"vidoeiro":["vidoeiro","Betula celtiberica",0,"oval",14,0.35,4,0.3,"#8BB257",0.45],"amieiro":["amieiro","Alnus glutinosa",0,"oval",16,0.6,3,0.3,"#2F5E3A",0.45],"freixo":["freixo","Fraxinus angustifolia",0,"oval",16,0.45,5,0.42,"#7FA650",0.45],"poplar":["choupo-negro","Populus nigra",0,"column",18,0.5,9,0.29,"#6E9E3A",0.45],"azevinho":["azevinho","Ilex aquifolium",0,"cone",8,0.8,1,0.36,"#1F4A2B",1],"loureiro":["loureiro","Laurus nobilis",0,"oval",9,0.75,1.5,0.36,"#355E36",1],"azereiro":["azereiro","Prunus lusitanica",0,"ball",8,0.75,1.5,0.55,"#1E4A2A",1],"medronheiro":["medronheiro","Arbutus unedo",0,"ball",5,0.6,1.5,0.6,"#2E7D46",1],"murta":["murta","Myrtus communis",0,"ball",3.5,0.7,1.2,0.7,"#2E8B46",1],"olive":["zambujeiro","Olea europaea var. sylvestris",0,"vase",8,0.55,2,0.55,"#8FA08A",1],"carob":["alfarrobeira","Ceratonia siliqua",0,"dome",10,0.65,3,0.62,"#1F5530",1],"lodao":["lódão-bastardo","Celtis australis",0,"ball",15,0.55,3.5,0.5,"#6E9B4E",0.45],"teixo":["teixo","Taxus baccata",0,"cone",10,0.8,1.5,0.42,"#24452E",1],"zimbro":["zimbro","Juniperus oxycedrus",0,"cone",5,0.6,0.6,0.4,"#6B8062",1],"aderno":["aderno","Phillyrea latifolia",0,"ball",7,0.75,1.2,0.55,"#2E4E34",1],"faia":["faia-da-terra","Morella faya",0,"ball",7,0.7,1.2,0.55,"#3F5F3A",1],"til":["til","Ocotea foetens",0,"dome",20,0.8,4,0.5,"#274F30",1],"vinhatico":["vinhático","Persea indica",0,"ball",18,0.7,5,0.45,"#3F7A3A",1],"louroM":["loureiro","Laurus novocanariensis",0,"oval",12,0.75,2,0.36,"#355E36",1],"barbusano":["barbusano","Apollonias barbujana",0,"ball",14,0.8,2.5,0.5,"#2B5634",1],"paubrancoM":["pau-branco","Picconia excelsa",0,"ball",12,0.75,2.5,0.45,"#355F3A",1],"folhadoM":["folhado","Clethra arborea",0,"oval",8,0.65,1.5,0.4,"#3E7040",1],"dragoeiro":["dragoeiro","Dracaena draco",0,"dragon",10,0.75,3.5,0.75,"#5E7F5A",1],"cedromato":["cedro-do-mato","Juniperus brevifolia",0,"cone",6,0.8,0.8,0.38,"#3F6650",1],"louroA":["louro","Laurus azorica",0,"oval",10,0.75,1.5,0.36,"#355E36",1],"paubrancoA":["pau-branco","Picconia azorica",0,"ball",8,0.75,1.5,0.45,"#355F3A",1],"azevinhoA":["azevinho","Ilex perado subsp. azorica",0,"ball",6,0.8,1,0.45,"#1F4A2B",1],"sanguinhoA":["sanguinho","Frangula azorica",0,"oval",6,0.5,1.2,0.45,"#5E8A45",1],"mastic":["aroeira","Pistacia lentiscus",1,"globe",3,0.7,0,0.6,"#0F5C30",1],"kermes":["carrasco","Quercus coccifera",1,"mound",1.2,0.7,0,0.67,"#1E6B38",1],"esteva":["esteva","Cistus ladanifer",1,"mound",1.5,0.7,0,0.8,"#2A7A3D",1],"giesta":["giesta","Cytisus spp.",1,"fountain",2,0.6,0,0.6,"#3E7A2C",1],"alecrim":["alecrim","Salvia rosmarinus",1,"mound",1,0.75,0,0.7,"#3E7A4C",1],"alfazema":["alfazema","Lavandula spp.",1,"mound",0.6,0.75,0,0.83,"#7A8B6F",1],"rosmaninho":["rosmaninho","Lavandula pedunculata",1,"mound",0.6,0.75,0,0.8,"#6F8466",1],"tojo":["tojo","Ulex spp.",1,"mound",1.5,0.8,0,0.7,"#2E4F2A",1],"urze":["urze","Erica arborea, E. australis",1,"mound",1.8,0.75,0,0.5,"#4E6B3E",1],"carqueja":["carqueja","Pterospartum tridentatum",1,"mound",0.5,0.75,0,1,"#5E7F3A",1],"camarinha":["camarinha","Corema album",1,"mound",0.8,0.8,0,0.9,"#4F6E3E",1],"sabina":["sabina-das-praias","Juniperus turbinata",1,"mound",2.5,0.85,0,0.6,"#3E5E42",1],"folhado":["folhado","Viburnum tinus",1,"mound",3,0.8,0,0.5,"#2A5234",1],"palmito":["palmeira-anã","Chamaerops humilis",1,"fan",1.5,0.8,0,0.6,"#5B7F52",1],"pilriteiro":["pilriteiro","Crataegus monogyna",1,"mound",4,0.6,0,0.5,"#4C7A3A",0.45],"zimbrorast":["zimbro-rasteiro","Juniperus communis subsp. alpina",1,"mound",0.5,0.85,0,1.3,"#4E6A55",1],"piorno":["piorno-serrano","Cytisus oromediterraneus",1,"fountain",1.5,0.7,0,0.6,"#4E7A36",1],"caldoneira":["caldoneira","Echinospartum ibericum",1,"mound",0.5,0.85,0,1.1,"#6E8A4A",1],"adelfeira":["adelfeira","Rhododendron ponticum subsp. baeticum",1,"mound",3.5,0.8,0,0.55,"#2A5234",1],"retama":["piorno-amarelo","Retama sphaerocarpa",1,"fountain",2.5,0.5,0,0.6,"#8C9C78",1],"cornalheira":["cornalheira","Pistacia terebinthus",1,"mound",4,0.6,0,0.55,"#4E7A3E",0.45],"buxo":["buxo","Buxus sempervirens",1,"mound",2,0.9,0,0.5,"#2E5A32",1],"loendro":["loendro","Nerium oleander",1,"mound",3,0.75,0,0.55,"#4E7550",1],"urzeM":["urze","Erica platycodon subsp. maderincola",1,"mound",3,0.75,0,0.5,"#4E6B3E",1],"uveira":["uveira-da-serra","Vaccinium padifolium",1,"mound",2,0.75,0,0.55,"#4E7A3E",1],"piornoM":["piorno","Genista tenera",1,"fountain",1.8,0.7,0,0.6,"#4E7A36",1],"massaroco":["massaroco","Echium candicans",1,"mound",1.5,0.7,0,0.7,"#8A9C84",1],"urzeA":["urze","Erica azorica",1,"mound",2.5,0.75,0,0.5,"#4E6B3E",1],"uvaserra":["uva-da-serra","Vaccinium cylindraceum",1,"mound",2,0.75,0,0.55,"#4E7A3E",1],"folhadoA":["folhado","Viburnum treleasei",1,"mound",3,0.8,0,0.5,"#2A5234",1]}
const Veg27=(()=>{
const R=180,MAX=900,D2R=Math.PI/180
let items=[],key='',version=0,osm=[],osmKey='',osmState='',shownKey='',activeCache=null,near=new Map()
const spec=k=>k==='generic'?['Árvore (espécie não indicada)','',0,'ball',7,.6,2.5,.45,'#4f7a42',1]:SPECIES27[k]
function mix(lat,lon,scrub){
 if(lon<-20)return scrub?['urzeA','folhadoA','uvaserra']:['louroA','cedromato','faia']
 if(lat<34)return scrub?['urzeM','uveira','massaroco']:['barbusano','louroM','til']
 if(scrub)return lat>40?['tojo','urze','carqueja','giesta']:['mastic','kermes','esteva','alecrim']
 return lat>40.3?['bravo','oak','castanheiro']:lat>38.9?['bravo','cerquinho','pine']:['cork','azinheira','pine']
}
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
function bySpecies(tags){
 const sci=String(tags.species||tags['species:pt']||tags.genus||tags.taxon||'').toLowerCase()
 if(sci){
  const all=Object.entries(SPECIES27)
  const hit=all.find(([,s])=>s[1].toLowerCase()===sci||s[0].toLowerCase()===sci)||all.find(([,s])=>s[1].toLowerCase().split(' ')[0]===sci.split(' ')[0])
  if(hit)return hit[0]
 }
 return 'generic'
}
function plant(k,x,y,source,tags={}){
 const s=spec(k),j=hash(Math.round(x*3),Math.round(y*3))
 let h=parseFloat(tags.height),crown=parseFloat(tags.diameter_crown)
 if(!(h>0&&h<60))h=s[4]*(source==='osm'?.65:.55+.3*j) // copa adulta raramente atingida em meio urbano (hipótese)
 const tr=Math.min(s[6]*h/s[4],h*.75),depth=h-tr
 let r=crown>0&&crown<40?crown/2:Math.max(.4,s[7]*depth*(s[2]?1:.85));r=Math.min(r,9)
 const w=tags.leaf_cycle==='deciduous'?.45:s[9]
 return {k,x,y,h,tr,r,d:s[5],w,source}
}
function footprintFilter(list){
 let rings=[]
 try{const x=currentForm();rings=footprint(x).map(r=>r.map(([u,v])=>[u+bldOff27[0],v+bldOff27[1]]))}catch{}
 return list.filter(t=>!rings.some(r=>inside11([t.x,t.y],[r])))
}
function active(){
 let extra='';try{const x=currentForm();extra=[x.id,x.L,x.W,x.angle,bldOff27.join(',')].join('|')}catch{}
 const k=version+'|'+extra
 if(activeCache?.k!==k){activeCache={k,list:footprintFilter(items)};near.clear()}
 return activeCache.list
}
function build(){
 const lon=pinPoint[0],lat=pinPoint[1],sc=111320*Math.cos(lat*D2R),local=([a,b])=>[(a-lon)*sc,(lat-b)*111320]
 const list=[],seen=new Set()
 const built=(x,y)=>Math.abs(x)<gridHalf&&Math.abs(y)<gridHalf&&wallField[Math.floor(y+gridHalf)*sizeGrid+Math.floor(x+gridHalf)]>0
 const add=(k,x,y,src,tags)=>{const q=Math.round(x/2)+','+Math.round(y/2);if(Math.hypot(x,y)>R||seen.has(q)||built(x,y))return;seen.add(q);list.push(plant(k,x,y,src,tags))}
 for(const e of osmKey===pinPoint.join(',')?osm:[]){
  if(e.type==='node'){const [x,y]=local([e.lon,e.lat]);add(bySpecies(e.tags||{}),x,y,'osm',e.tags)}
  else if(e.geometry){const k=bySpecies(e.tags||{}),P=e.geometry.map(p=>local([p.lon,p.lat]));let rest=0
   for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],len=Math.hypot(c-a,d-b);for(;rest<len;rest+=8)add(k,a+(c-a)*rest/len,b+(d-b)*rest/len,'osm',e.tags);rest-=len}
  }
 }
 const mapped=list.length
 const woods=contextTiles287().wg.green.filter(w=>!w.line).map(w=>({ring:w.pts.map(([u,v])=>[u,-v]),scrub:w.height<5}))
 for(const {ring,scrub} of woods){
  const b=ringBounds284(ring),step=scrub?4:8,species=mix(lat,lon,scrub)
  for(let Y=Math.ceil(Math.max(-R,b[1])/step)*step;Y<Math.min(R,b[3]);Y+=step)for(let X=Math.ceil(Math.max(-R,b[0])/step)*step;X<Math.min(R,b[2]);X+=step){
   const x=X+(hash(X,Y)-.5)*step*.7,y=Y+(hash(Y,X)-.5)*step*.7
   if(inside11([x,y],[ring]))add(species[Math.floor(hash(X+7,Y+3)*species.length)],x,y,scrub?'mato':'bosque')
  }
 }
 list.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))
 return {list:list.slice(0,MAX),mapped}
}
async function fetchOSM(){
 const k=pinPoint.join(',');if(osmKey===k)return
 osmKey=k;osm=[];osmState='a ler'
 const around='(around:'+R+','+pinPoint[1].toFixed(5)+','+pinPoint[0].toFixed(5)+')'
 const q='[out:json][timeout:25];(node["natural"="tree"]'+around+';way["natural"="tree_row"]'+around+';);out tags geom;'
 const store='veg27:'+around
 try{const saved=JSON.parse(localStorage.getItem(store));if(saved&&Date.now()-saved.at<30*864e5){osm=saved.elements;osmState='ok';return}}catch{}
 const keep=elements=>{osm=elements;osmState='ok';try{localStorage.setItem(store,JSON.stringify({at:Date.now(),elements}))}catch{}}
 try{
  const r=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q),{signal:AbortSignal.timeout(20000)})
  if(!r.ok)throw Error(r.status)
  const data=await r.json();if(osmKey===k)keep(data.elements||[])
  return
 }catch{}
 // Alternativa quando o Overpass está sobrecarregado: a API do OpenStreetMap para o mesmo retângulo.
 try{
  const [lon,lat]=pinPoint,dy=R/111320,dx=R/(111320*Math.cos(lat*D2R))
  const r=await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox='+[lon-dx,lat-dy,lon+dx,lat+dy].map(v=>v.toFixed(5)).join(','),{signal:AbortSignal.timeout(30000)})
  if(!r.ok)throw Error(r.status)
  const all=(await r.json()).elements||[];if(osmKey!==k)return
  const nodes=new Map(all.filter(e=>e.type==='node').map(e=>[e.id,e]))
  keep(all.flatMap(e=>e.tags?.natural==='tree'&&e.type==='node'?[{type:'node',lat:e.lat,lon:e.lon,tags:e.tags}]:e.tags?.natural==='tree_row'&&e.type==='way'?[{type:'way',tags:e.tags,geometry:e.nodes.map(id=>nodes.get(id)).filter(Boolean)}]:[]))
 }catch{if(osmKey===k){osmState='indisponível';setTimeout(()=>{if(osmKey===k&&osmState==='indisponível')osmKey=''},30000)}}
}
// Transmissão da radiação direta através das copas, do ponto [leste, sul, z] na direção [leste, sul, cima].
function crownHit(t,p,dir){
 const cz=(t.tr+t.h)/2,rz=(t.h-t.tr)/2
 const ox=(p[0]-t.x)/t.r,oy=(p[1]-t.y)/t.r,oz=(p[2]-cz)/rz,dx=dir[0]/t.r,dy=dir[1]/t.r,dz=dir[2]/rz
 const A=dx*dx+dy*dy+dz*dz,B=ox*dx+oy*dy+oz*dz,C=ox*ox+oy*oy+oz*oz-1,disc=B*B-A*C
 return disc>0&&(-B+Math.sqrt(disc))/A>0
}
const leafShare=month=>month===0?8/12:[12,1,2,3].includes(month)?0:1
function transmission(point,dir,leaf){
 const list=active();if(!list.length)return 1
 const id=Math.round(point[0]*4)+','+Math.round(point[1]*4)
 let c=near.get(id)
 if(!c){c=list.filter(t=>Math.hypot(t.x-point[0],t.y-point[1])<70);if(near.size>4000)near.clear();near.set(id,c)}
 if(!c.length)return 1
 let summer=1,winter=1
 for(const t of c)if(crownHit(t,point,dir)){summer*=1-t.d;winter*=1-t.d*t.w}
 return leaf*summer+(1-leaf)*winter
}
const thermalList=()=>active().map(({x,y,h,tr,r,d,w})=>({x,y,h,tr,r,d,w}))
const geo=(x,y)=>geo11(x,y)
const octagon=(t,r)=>Array.from({length:8},(_,i)=>[t.x+r*Math.cos(i*Math.PI/4),t.y+r*Math.sin(i*Math.PI/4)])
function features(month){
 const out=[],leafless=leafShare(month)===0
 const push=(t,ring,base,height,color)=>{const P=ring.map(p=>geo(...p));out.push({type:'Feature',properties:{base,height,color},geometry:{type:'Polygon',coordinates:[[...P,P[0]]]}})}
 for(const t of active()){
  const s=spec(t.k),color=leafless&&t.w<1?'#8d7a5c':s[8],depth=t.h-t.tr
  if(t.tr>.3)push(t,octagon(t,Math.max(.15,t.r*.09)),0,t.tr+depth*.15,'#6b4a35')
  const form=s[3],profile=/cone|tiered|pyramid/.test(form)?[1,.78,.52,.26]:/umbrella/.test(form)?[.55,1,.75]:/column/.test(form)?[.8,1,.85,.5]:[.65,.95,1,.7]
  const n=t.r<1.2?2:profile.length
  for(let i=0;i<n;i++)push(t,octagon(t,t.r*profile[Math.floor(i*profile.length/n)]),t.tr+depth*i/n,t.tr+depth*(i+1)/n,color)
 }
 return {type:'FeatureCollection',features:out}
}
function shadowVolumes(){return active().map(t=>({ring:octagon(t,t.r*.85),base:t.tr,height:t.h}))}
let note=null
function caption(){
 const host=map3.getContainer()
 if(!note){note=document.createElement('div');note.style.cssText='position:absolute;right:52px;top:10px;max-width:55%;background:rgba(20,22,24,.82);color:#e8eef0;border-radius:6px;padding:4px 8px;font:11px system-ui;z-index:2;pointer-events:none';host.appendChild(note)}
 const list=active(),n=list.filter(t=>t.source==='osm').length,names={}
 for(const t of list)names[spec(t.k)[0]]=(names[spec(t.k)[0]]||0)+1
 const top=Object.entries(names).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>e[0]).join(', ')
 note.textContent=list.length?'Vegetação: '+n+' cartografadas · '+(list.length-n)+' em bosque/mato (presumidas) · '+top:osmState==='a ler'?'A ler a vegetação…':osmState==='indisponível'?'Vegetação: OpenStreetMap indisponível de momento':'Vegetação: nenhuma cartografada a '+R+' m'
}
function tick(){
 if(typeof map3==='undefined'||!map3||!mapOK||!pinPoint)return
 fetchOSM()
 const k=[pinPoint.join(','),osmState,osm.length,contextTiles287().wg.green.length,hood.length].join('|')
 if(k!==key){
  key=k
  const next=build(),sig=JSON.stringify(next.list.map(t=>[t.k,Math.round(t.x),Math.round(t.y)]))
  if(sig!==Veg27.sig){Veg27.sig=sig;items=next.list;version++}
 }
 const month=climate28.annual?0:climate28.month,list=active(),view=activeCache.k+'|'+(leafShare(month)===0)+'|'+osmState
 if(!map3.getSource('veg27')){
  map3.addSource('veg27',{type:'geojson',data:{type:'FeatureCollection',features:[]}})
  map3.addLayer({id:'veg27',type:'fill-extrusion',source:'veg27',paint:{'fill-extrusion-color':['get','color'],'fill-extrusion-base':['get','base'],'fill-extrusion-height':['get','height'],'fill-extrusion-opacity':.93}})
  shownKey=''
 }
 if(view!==shownKey){
  const changed=shownKey!==''||list.length
  shownKey=view;map3.getSource('veg27').setData(features(month));caption()
  if(changed){urbanShadow284.mesh=null;scheduleUrbanShadow284();refreshDesk()}
 }
}
setInterval(tick,1500)
return {transmission,thermalList,shadowVolumes,leafShare,get version(){return version},get items(){return active()},sig:''}
})()
