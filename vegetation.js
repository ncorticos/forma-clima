// Vegetação do lugar. Espécies portuguesas (árvores e arbustos) do Architecture Advisor 2:
// [nome, nome científico, arbusto, forma, altura m, densidade ótica, tronco m, raio/copa, cor, fração da densidade no inverno]
// Posições, por ordem de preferência: inventário municipal do arvoredo (Câmara Municipal de Lisboa, Lisboa Aberta, CC0);
// noutros locais, árvores e alinhamentos do OpenStreetMap. Manchas florestais, matos e olivais: COS 2023 da DGT
// (continente); nas ilhas, bosque e mato do mapa. Espécies sem indicação na fonte: distribuição por NUTS III do
// Architecture Advisor 2 (PLANTING, fontes ICNF), escolhendo a NUTS III pelo ponto de referência mais próximo.
// Hipóteses (sem fonte): alturas e copas; posições dentro das manchas (compasso 8 m em floresta, 4 m em mato,
// 16 m em montado); caducas sem folha de dezembro a março; no máximo 900 plantas num raio de 180 m.
const SPECIES27={"pine":["pinheiro-manso","Pinus pinea",0,"umbrella",15,0.7,8,0.64,"#3F6B3B",1],"bravo":["pinheiro-bravo","Pinus pinaster",0,"tiered",20,0.55,10,0.36,"#2F5A35",1],"silvestre":["pinheiro-silvestre","Pinus sylvestris",0,"tiered",18,0.55,9,0.42,"#4B6F5C",1],"alepo":["pinheiro-de-alepo","Pinus halepensis",0,"tiered",14,0.45,6,0.5,"#6E9658",1],"bucaco":["cedro-do-buçaco","Cupressus lusitanica",0,"cone",20,0.7,2,0.26,"#46705E",1],"oak":["carvalho-alvarinho","Quercus robur",0,"pyramid",11,0.6,3,0.45,"#3E8E41",0.45],"negral":["carvalho-negral","Quercus pyrenaica",0,"oval",14,0.55,4,0.42,"#6D8A55",0.7],"cerquinho":["carvalho-cerquinho","Quercus faginea",0,"ball",12,0.6,3,0.5,"#6A8A5C",0.7],"azinheira":["azinheira","Quercus rotundifolia",0,"dome",10,0.75,2.5,0.72,"#4A664A",1],"cork":["sobreiro","Quercus suber",0,"dome",12,0.6,5,0.55,"#2C5A36",1],"castanheiro":["castanheiro","Castanea sativa",0,"dome",18,0.65,4,0.55,"#4E8A3A",0.45],"vidoeiro":["vidoeiro","Betula celtiberica",0,"oval",14,0.35,4,0.3,"#8BB257",0.45],"amieiro":["amieiro","Alnus glutinosa",0,"oval",16,0.6,3,0.3,"#2F5E3A",0.45],"freixo":["freixo","Fraxinus angustifolia",0,"oval",16,0.45,5,0.42,"#7FA650",0.45],"poplar":["choupo-negro","Populus nigra",0,"column",18,0.5,9,0.29,"#6E9E3A",0.45],"azevinho":["azevinho","Ilex aquifolium",0,"cone",8,0.8,1,0.36,"#1F4A2B",1],"loureiro":["loureiro","Laurus nobilis",0,"oval",9,0.75,1.5,0.36,"#355E36",1],"azereiro":["azereiro","Prunus lusitanica",0,"ball",8,0.75,1.5,0.55,"#1E4A2A",1],"medronheiro":["medronheiro","Arbutus unedo",0,"ball",5,0.6,1.5,0.6,"#2E7D46",1],"murta":["murta","Myrtus communis",0,"ball",3.5,0.7,1.2,0.7,"#2E8B46",1],"olive":["zambujeiro","Olea europaea var. sylvestris",0,"vase",8,0.55,2,0.55,"#8FA08A",1],"carob":["alfarrobeira","Ceratonia siliqua",0,"dome",10,0.65,3,0.62,"#1F5530",1],"lodao":["lódão-bastardo","Celtis australis",0,"ball",15,0.55,3.5,0.5,"#6E9B4E",0.45],"teixo":["teixo","Taxus baccata",0,"cone",10,0.8,1.5,0.42,"#24452E",1],"zimbro":["zimbro","Juniperus oxycedrus",0,"cone",5,0.6,0.6,0.4,"#6B8062",1],"aderno":["aderno","Phillyrea latifolia",0,"ball",7,0.75,1.2,0.55,"#2E4E34",1],"faia":["faia-da-terra","Morella faya",0,"ball",7,0.7,1.2,0.55,"#3F5F3A",1],"til":["til","Ocotea foetens",0,"dome",20,0.8,4,0.5,"#274F30",1],"vinhatico":["vinhático","Persea indica",0,"ball",18,0.7,5,0.45,"#3F7A3A",1],"louroM":["loureiro","Laurus novocanariensis",0,"oval",12,0.75,2,0.36,"#355E36",1],"barbusano":["barbusano","Apollonias barbujana",0,"ball",14,0.8,2.5,0.5,"#2B5634",1],"paubrancoM":["pau-branco","Picconia excelsa",0,"ball",12,0.75,2.5,0.45,"#355F3A",1],"folhadoM":["folhado","Clethra arborea",0,"oval",8,0.65,1.5,0.4,"#3E7040",1],"dragoeiro":["dragoeiro","Dracaena draco",0,"dragon",10,0.75,3.5,0.75,"#5E7F5A",1],"cedromato":["cedro-do-mato","Juniperus brevifolia",0,"cone",6,0.8,0.8,0.38,"#3F6650",1],"louroA":["louro","Laurus azorica",0,"oval",10,0.75,1.5,0.36,"#355E36",1],"paubrancoA":["pau-branco","Picconia azorica",0,"ball",8,0.75,1.5,0.45,"#355F3A",1],"azevinhoA":["azevinho","Ilex perado subsp. azorica",0,"ball",6,0.8,1,0.45,"#1F4A2B",1],"sanguinhoA":["sanguinho","Frangula azorica",0,"oval",6,0.5,1.2,0.45,"#5E8A45",1],"mastic":["aroeira","Pistacia lentiscus",1,"globe",3,0.7,0,0.6,"#0F5C30",1],"kermes":["carrasco","Quercus coccifera",1,"mound",1.2,0.7,0,0.67,"#1E6B38",1],"esteva":["esteva","Cistus ladanifer",1,"mound",1.5,0.7,0,0.8,"#2A7A3D",1],"giesta":["giesta","Cytisus spp.",1,"fountain",2,0.6,0,0.6,"#3E7A2C",1],"alecrim":["alecrim","Salvia rosmarinus",1,"mound",1,0.75,0,0.7,"#3E7A4C",1],"alfazema":["alfazema","Lavandula spp.",1,"mound",0.6,0.75,0,0.83,"#7A8B6F",1],"rosmaninho":["rosmaninho","Lavandula pedunculata",1,"mound",0.6,0.75,0,0.8,"#6F8466",1],"tojo":["tojo","Ulex spp.",1,"mound",1.5,0.8,0,0.7,"#2E4F2A",1],"urze":["urze","Erica arborea, E. australis",1,"mound",1.8,0.75,0,0.5,"#4E6B3E",1],"carqueja":["carqueja","Pterospartum tridentatum",1,"mound",0.5,0.75,0,1,"#5E7F3A",1],"camarinha":["camarinha","Corema album",1,"mound",0.8,0.8,0,0.9,"#4F6E3E",1],"sabina":["sabina-das-praias","Juniperus turbinata",1,"mound",2.5,0.85,0,0.6,"#3E5E42",1],"folhado":["folhado","Viburnum tinus",1,"mound",3,0.8,0,0.5,"#2A5234",1],"palmito":["palmeira-anã","Chamaerops humilis",1,"fan",1.5,0.8,0,0.6,"#5B7F52",1],"pilriteiro":["pilriteiro","Crataegus monogyna",1,"mound",4,0.6,0,0.5,"#4C7A3A",0.45],"zimbrorast":["zimbro-rasteiro","Juniperus communis subsp. alpina",1,"mound",0.5,0.85,0,1.3,"#4E6A55",1],"piorno":["piorno-serrano","Cytisus oromediterraneus",1,"fountain",1.5,0.7,0,0.6,"#4E7A36",1],"caldoneira":["caldoneira","Echinospartum ibericum",1,"mound",0.5,0.85,0,1.1,"#6E8A4A",1],"adelfeira":["adelfeira","Rhododendron ponticum subsp. baeticum",1,"mound",3.5,0.8,0,0.55,"#2A5234",1],"retama":["piorno-amarelo","Retama sphaerocarpa",1,"fountain",2.5,0.5,0,0.6,"#8C9C78",1],"cornalheira":["cornalheira","Pistacia terebinthus",1,"mound",4,0.6,0,0.55,"#4E7A3E",0.45],"buxo":["buxo","Buxus sempervirens",1,"mound",2,0.9,0,0.5,"#2E5A32",1],"loendro":["loendro","Nerium oleander",1,"mound",3,0.75,0,0.55,"#4E7550",1],"urzeM":["urze","Erica platycodon subsp. maderincola",1,"mound",3,0.75,0,0.5,"#4E6B3E",1],"uveira":["uveira-da-serra","Vaccinium padifolium",1,"mound",2,0.75,0,0.55,"#4E7A3E",1],"piornoM":["piorno","Genista tenera",1,"fountain",1.8,0.7,0,0.6,"#4E7A36",1],"massaroco":["massaroco","Echium candicans",1,"mound",1.5,0.7,0,0.7,"#8A9C84",1],"urzeA":["urze","Erica azorica",1,"mound",2.5,0.75,0,0.5,"#4E6B3E",1],"uvaserra":["uva-da-serra","Vaccinium cylindraceum",1,"mound",2,0.75,0,0.55,"#4E7A3E",1],"folhadoA":["folhado","Viburnum treleasei",1,"mound",3,0.8,0,0.5,"#2A5234",1]}
const PLANTING27={"Minho-Lima":[41.69,-8.83,["oak","negral","vidoeiro","castanheiro","azevinho","teixo","bravo"],["tojo","urze","carqueja","esteva"],"Parque Nacional da Peneda-Gerês — Arcos de Valdevez, Melgaço, Ponte da Barca (ICNF)"],"Cávado":[41.55,-8.42,["bravo","pine","oak","cork","loureiro","amieiro","azevinho","teixo"],["pilriteiro","tojo","urze","carqueja"],"Parque Natural do Litoral Norte — Esposende (ICNF) · Parque Nacional da Peneda-Gerês — Terras de Bouro (ICNF)"],"Ave":[41.44,-8.29,["oak","negral","castanheiro","vidoeiro","cork","azevinho"],["urze","giesta","tojo","carqueja"],"Parque Natural do Alvão and Sítio Alvão/Marão PTCON0003 — Mondim de Basto (ICNF)"],"Grande Porto":[41.15,-8.61,["oak","cork","amieiro","freixo","medronheiro"],["tojo","urze","giesta","murta","pilriteiro"],"Parque das Serras do Porto, Paisagem Protegida Regional — Valongo, Gondomar, Paredes"],"Tâmega":[41.21,-8.28,["bravo","oak","castanheiro","negral","vidoeiro","cork"],["tojo","urze","giesta"],"Sítio Alvão/Marão PTCON0003 — Amarante, Baião (ICNF) · Serra da Aboboreira"],"Entre Douro e Vouga":[40.93,-8.54,["bravo","oak","negral","medronheiro","azevinho"],["urze","giesta"],"Sítio Serras da Freita e Arada PTCON0047 — Arouca, Vale de Cambra (ICNF)"],"Douro":[41.3,-7.74,["negral","oak","vidoeiro","cork","azinheira","zimbro","lodao"],["urze","giesta","tojo","carqueja","cornalheira"],"Parque Natural do Alvão — Vila Real (ICNF) · Parque Natural do Douro Internacional — Freixo de Espada à Cinta (ICNF)"],"Alto Trás-os-Montes":[41.81,-6.76,["negral","azinheira","castanheiro","cork","zimbro","lodao","freixo"],["giesta","urze","esteva","cornalheira"],"Parque Natural de Montesinho — Bragança, Vinhais (ICNF) · Parque Natural do Douro Internacional — Miranda do Douro, Mogadouro (ICNF)"],"Baixo Vouga":[40.64,-8.65,["bravo","poplar","amieiro","faia","medronheiro","loureiro"],["camarinha","tojo","urze","esteva","pilriteiro"],"Reserva Natural das Dunas de São Jacinto — Aveiro (ICNF) · Sítio Dunas de Mira, Gândara e Gafanhas PTCON0055 — Ílhavo, Vagos (ICNF)"],"Baixo Mondego":[40.21,-8.43,["bucaco","oak","cerquinho","cork","loureiro","medronheiro","aderno","azereiro","bravo"],["camarinha","tojo","urze","esteva"],"Mata Nacional do Buçaco — Mealhada · Reserva Natural do Paul de Arzila — Coimbra, Condeixa-a-Nova, Montemor-o-Velho (ICNF) · Sítio Dunas de Mira PTCON0055 — Mira (ICNF)"],"Pinhal Litoral":[39.74,-8.81,["bravo","pine","poplar","cork","cerquinho","azinheira","olive"],["kermes","alecrim","buxo"],"Mata Nacional de Leiria — Marinha Grande (ICNF) · Parque Natural das Serras de Aire e Candeeiros — Porto de Mós (ICNF)"],"Pinhal Interior Norte":[40.11,-8.25,["azereiro","azevinho","oak","negral","castanheiro","medronheiro","loureiro"],["urze","tojo"],"Sítio Serra da Lousã PTCON0060 — Lousã, Góis, Castanheira de Pera (ICNF) · Paisagem Protegida da Serra do Açor, Mata da Margaraça — Arganil (ICNF)"],"Pinhal Interior Sul":[39.8,-8.1,["bravo","azereiro","cork","cerquinho","medronheiro","azinheira"],["esteva","urze","folhado","pilriteiro"],"Serra do Muradal — Município de Oleiros · Património natural — Sertã"],"Dão-Lafões":[40.66,-7.91,["bravo","oak","castanheiro","amieiro","freixo","medronheiro","azevinho"],["tojo","urze","giesta"],"Sítio Serra de Montemuro PTCON0025 — Castro Daire (ICNF) · Sítio Serras da Freita e Arada PTCON0047 — São Pedro do Sul (ICNF)"],"Serra da Estrela":[40.42,-7.7,["negral","vidoeiro","teixo","azevinho","silvestre"],["zimbrorast","piorno","caldoneira"],"Parque Natural da Serra da Estrela — Seia, Gouveia (ICNF) · Sítio Serra da Estrela PTCON0014 (ICNF)"],"Beira Interior Norte":[40.54,-7.27,["negral","azinheira","medronheiro","cork","freixo","amieiro","vidoeiro"],["giesta","esteva","urze"],"Reserva Natural da Serra da Malcata — Sabugal (ICNF) · Parque Natural da Serra da Estrela — Guarda, Manteigas (ICNF)"],"Beira Interior Sul":[39.82,-7.49,["azinheira","cork","medronheiro","olive","freixo","amieiro"],["esteva","kermes","retama","urze"],"Parque Natural do Tejo Internacional — Castelo Branco, Idanha-a-Nova, Vila Velha de Ródão (ICNF)"],"Cova da Beira":[40.28,-7.5,["castanheiro","oak","negral","medronheiro","vidoeiro","teixo"],["urze","esteva","piorno"],"Sítio Serra da Gardunha — Fundão (ICNF) · Parque Natural da Serra da Estrela — Covilhã (ICNF)"],"Oeste":[39.4,-9.14,["cerquinho","cork","castanheiro","loureiro","medronheiro","azinheira","pine","bravo"],["kermes","alecrim","buxo"],"Paisagem Protegida da Serra de Montejunto — Cadaval, Alenquer (ICNF) · Parque Natural das Serras de Aire e Candeeiros — Alcobaça (ICNF)"],"Grande Lisboa":[38.72,-9.14,["pine","bravo","cork","cerquinho","medronheiro","olive","negral","zimbro"],["mastic","folhado","kermes","murta","urze","pilriteiro","sabina"],"Parque Natural de Sintra-Cascais (ICNF) · Tapada Nacional de Mafra · Reserva Natural do Estuário do Tejo — Vila Franca de Xira (ICNF)"],"Península de Setúbal":[38.52,-8.89,["pine","bravo","cork","cerquinho","medronheiro","olive","aderno","azinheira"],["kermes","mastic","murta","folhado"],"Parque Natural da Arrábida — Setúbal, Palmela, Sesimbra (ICNF) · Reserva Natural do Estuário do Tejo — Alcochete (ICNF) · Zonas protegidas de Palmela"],"Médio Tejo":[39.6,-8.41,["cerquinho","azinheira","olive","freixo","poplar"],["kermes","alecrim","buxo"],"Parque Natural das Serras de Aire e Candeeiros — Alcanena, Ourém, Torres Novas (ICNF) · Reserva Natural do Paul do Boquilobo — Torres Novas (ICNF)"],"Lezíria do Tejo":[39.24,-8.69,["cork","bravo","freixo","poplar","cerquinho","azinheira"],["kermes","alecrim"],"Reserva Natural do Estuário do Tejo — Benavente (ICNF) · Reserva Natural do Paul do Boquilobo — Golegã (ICNF) · Parque Natural das Serras de Aire e Candeeiros — Santarém, Rio Maior (ICNF)"],"Alentejo Litoral":[38.02,-8.69,["cork","cerquinho","medronheiro"],["urze","folhado","sabina","camarinha"],"Parque Natural do Sudoeste Alentejano e Costa Vicentina — Sines, Odemira (ICNF) · Reserva Natural das Lagoas de Santo André e da Sancha — Sines, Santiago do Cacém (ICNF)"],"Alto Alentejo":[39.29,-7.43,["negral","castanheiro","cork","azinheira","freixo","amieiro","olive","medronheiro"],["giesta","esteva","carqueja","urze","rosmaninho"],"Parque Natural da Serra de São Mamede — Portalegre, Marvão, Castelo de Vide, Arronches (ICNF)"],"Alentejo Central":[38.57,-7.91,["cork","azinheira","cerquinho","negral","freixo","medronheiro"],["esteva","rosmaninho","alfazema","giesta","pilriteiro"],"Sítio Monfurado PTCON0031 — Montemor-o-Novo, Évora (ICNF) · Sítio Cabrela PTCON0033 — Montemor-o-Novo (ICNF) · Viveiro Municipal de Espécies Autóctones — Montemor-o-Novo"],"Baixo Alentejo":[38.02,-7.86,["azinheira","freixo","poplar","medronheiro"],["esteva","rosmaninho","murta","loendro"],"Parque Natural do Vale do Guadiana — Mértola, Serpa (ICNF) · Sítio Moura/Barrancos PTCON0053 (ICNF)"],"Algarve":[37.02,-7.93,["carob","azinheira","cork","olive","cerquinho","medronheiro","castanheiro","alepo","pine"],["alecrim","kermes","murta","palmito","adelfeira","sabina"],"Flora e Vegetação do Barrocal Algarvio (CCDR Algarve) · Sítio Monchique PTCON0037 (ICNF) · Serra do Caldeirão, PRGP (DGT) · Parque Natural do Sudoeste Alentejano e Costa Vicentina — Aljezur (ICNF)"],"RA da Madeira":[32.65,-16.91,["til","vinhatico","louroM","barbusano","paubrancoM","faia","folhadoM","dragoeiro"],["urzeM","uveira","piornoM","massaroco"],"Laurissilva da Madeira and Parque Natural da Madeira (IFCN) · Núcleo dos Dragoeiros das Neves (IFCN)"],"RA dos Açores":[37.74,-25.67,["cedromato","louroA","faia","paubrancoA","azevinhoA","sanguinhoA"],["urzeA","uvaserra","folhadoA"],"Espécies endémicas — Governo dos Açores (azores.gov.pt)"]}
const Veg27=(()=>{
const R=180,MAX=900,D2R=Math.PI/180
let items=[],key='',version=0,osm=[],cos=[],osmKey='',osmState='',cosState='',got=0,shownKey='',activeCache=null,near=new Map()
const EXTRA={generic:['Árvore (espécie não indicada)','',0,'ball',7,.6,2.5,.45,'#4f7a42',1],
 eucalipto:['eucalipto','Eucalyptus globulus',0,'oval',20,.5,8,.25,'#6f8f80',1]}
const spec=k=>EXTRA[k]||SPECIES27[k]
const region=(lat,lon)=>Object.entries(PLANTING27).reduce((best,e)=>{const d=Math.hypot(e[1][0]-lat,(e[1][1]-lon)*Math.cos(lat*D2R));return d<best[0]?[d,e]:best},[Infinity])[1]
// Espécies de uma classe de ocupação do solo: [lista, compasso].
function classSpecies(label,lat,lon){
 const [,[, ,trees,bushes]]=region(lat,lon),l=label.toLowerCase()
 const pick=(re,fallback)=>{const s=trees.filter(k=>re.test(SPECIES27[k]?.[1]||''));return s.length?s:fallback}
 const any=trees.length?trees:['generic']
 if(/^matos|vegetação esclerófita/.test(l))return [bushes.length?bushes:['mastic'],4]
 if(/olival|olivais/.test(l))return [['olive'],8]
 const wide=/silvopastor|agroflorest|montado/.test(l)?16:8
 if(/sobreiro/.test(l))return [['cork'],wide]
 if(/azinheira/.test(l))return [['azinheira'],wide]
 if(/pinheiro manso/.test(l))return [['pine'],wide]
 if(/pinheiro bravo/.test(l))return [['bravo'],wide]
 if(/castanheiro/.test(l))return [['castanheiro'],wide]
 if(/eucalipto/.test(l))return [['eucalipto'],wide]
 if(/carvalho/.test(l))return [pick(/Quercus (robur|pyrenaica|faginea)/,['cerquinho']),wide]
 if(/resinosas/.test(l))return [pick(/Pinus|Cupressus|Juniperus|Taxus/,['pine']),wide]
 if(/folhosas|espécies invasoras/.test(l)&&/florest/.test(l))return [any.filter(k=>!/Pinus|Juniperus/.test(SPECIES27[k]?.[1]||'')),wide]
 return null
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
const DECIDUOUS=/^(tilia|platanus|celtis|populus|fraxinus|acer|ulmus|prunus (avium|cerasifera|serrulata)|quercus (robur|pyrenaica|rubra)|corylus|melia|robinia|gleditsia|aesculus|liquidambar|styphnolobium|sophora|morus|betula|catalpa|ginkgo|koelreuteria|cercis|alnus|salix)/i
function plant(k,x,y,source,tags={}){
 const s=spec(k),j=hash(Math.round(x*3),Math.round(y*3))
 let h=parseFloat(tags.height),crown=parseFloat(tags.diameter_crown)
 if(!(h>0&&h<60))h=s[4]*(source==='osm'?.65:.55+.3*j) // copa adulta raramente atingida em meio urbano (hipótese)
 const tr=Math.min(s[6]*h/s[4],h*.75),depth=h-tr
 let r=crown>0&&crown<40?crown/2:Math.max(.4,s[7]*depth*(s[2]?1:.85));r=Math.min(r,9)
 const w=tags.leaf_cycle==='deciduous'||(k==='generic'&&DECIDUOUS.test(tags.species||''))?.45:s[9]
 return {k,x,y,h,tr,r,d:s[5],w,source,name:k==='generic'&&tags.name?tags.name:s[0]}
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
 const list=[],seen=new Set(),fresh=osmKey===pinPoint.join(',')
 const built=(x,y)=>Math.abs(x)<gridHalf&&Math.abs(y)<gridHalf&&wallField[Math.floor(y+gridHalf)*sizeGrid+Math.floor(x+gridHalf)]>0
 // As árvores cartografadas ficam onde a fonte as põe; só as presumidas evitam os edifícios.
 const add=(k,x,y,src,tags)=>{const q=Math.round(x/2)+','+Math.round(y/2);if(Math.hypot(x,y)>R||seen.has(q)||(src!=='cml'&&src!=='osm'&&built(x,y)))return;seen.add(q);list.push(plant(k,x,y,src,tags))}
 for(const e of fresh?osm:[]){
  if(e.type==='node'){
   const [x,y]=local([e.lon,e.lat]),tags=e.tags||{}
   const pap=parseFloat(tags.pap),k=bySpecies(tags)
   if(pap>0&&!tags.height)tags.height=Math.min(spec(k)[4],3+pap/14) // altura estimada pelo perímetro do tronco (hipótese)
   add(k,x,y,e.source||'osm',tags)
  }else if(e.geometry){const k=bySpecies(e.tags||{}),P=e.geometry.map(p=>local([p.lon,p.lat]));let rest=0
   for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],len=Math.hypot(c-a,d-b);for(;rest<len;rest+=8)add(k,a+(c-a)*rest/len,b+(d-b)*rest/len,'osm',e.tags);rest-=len}
  }
 }
 const real=list.slice()
 let areas=[]
 if(fresh&&cosState==='ok')for(const f of cos){
  const label=f.properties?.cos23_n4_l||'',found=classSpecies(label,lat,lon);if(!found)continue
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
  for(const poly of polys)areas.push({rings:poly.map(r=>r.map(local)),species:found[0],step:found[1],src:'cos'})
 }else if(!fresh||cosState==='indisponível'){
  const [name]=region(lat,lon),[, ,trees,bushes]=PLANTING27[name]
  areas=contextTiles287().wg.green.filter(w=>!w.line).map(w=>{const scrub=w.height<5;return {rings:[w.pts.map(([u,v])=>[u,-v])],species:scrub?bushes:trees,step:scrub?4:8,src:scrub?'mato':'bosque'}}).filter(a=>a.species.length)
 }
 for(const {rings,species,step,src} of areas){
  if(!species.length)continue
  const b=ringBounds284(rings[0])
  for(let Y=Math.ceil(Math.max(-R,b[1])/step)*step;Y<Math.min(R,b[3]);Y+=step)for(let X=Math.ceil(Math.max(-R,b[0])/step)*step;X<Math.min(R,b[2]);X+=step){
   const x=X+(hash(X,Y)-.5)*step*.7,y=Y+(hash(Y,X)-.5)*step*.7
   if(inside11([x,y],rings)&&!real.some(t=>Math.hypot(t.x-x,t.y-y)<5))add(species[Math.floor(hash(X+7,Y+3)*species.length)],x,y,src)
  }
 }
 list.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))
 return {list:list.slice(0,MAX)}
}
const stored=(name,load)=>async()=>{
 try{const saved=JSON.parse(localStorage.getItem(name));if(saved&&Date.now()-saved.at<30*864e5)return saved.data}catch{}
 const data=await load();try{localStorage.setItem(name,JSON.stringify({at:Date.now(),data}))}catch{}
 return data
}
const json=async(url,ms)=>{const r=await fetch(url,{signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(r.status);return r.json()}
function box(){const [lon,lat]=pinPoint,dy=R/111320,dx=R/(111320*Math.cos(lat*D2R));return [lon-dx,lat-dy,lon+dx,lat+dy].map(v=>v.toFixed(5)).join(',')}
const inLisbon=()=>pinPoint[0]>-9.235&&pinPoint[0]<-9.085&&pinPoint[1]>38.69&&pinPoint[1]<38.80
const mainland=()=>pinPoint[0]>-9.6&&pinPoint[0]<-6.1&&pinPoint[1]>36.9&&pinPoint[1]<42.2
async function lisbonTrees(bbox){
 const data=await json('https://services.arcgis.com/1dSrzEWVQn5kHHyK/arcgis/rest/services/Ambiente_DMEVAE/FeatureServer/0/query?'+new URLSearchParams({where:"OCUPACAO='Árvore'",geometry:bbox,geometryType:'esriGeometryEnvelope',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:'ESPECIE_VA,NOME_VULGA,PAP',outSR:'4326',f:'geojson'}),20000)
 return data.features.map(f=>({type:'node',source:'cml',lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],tags:{species:f.properties.ESPECIE_VA||'',name:(f.properties.NOME_VULGA||f.properties.ESPECIE_VA||'').split(';')[0],pap:f.properties.PAP}}))
}
async function osmTrees(){
 const around='(around:'+R+','+pinPoint[1].toFixed(5)+','+pinPoint[0].toFixed(5)+')'
 const q='[out:json][timeout:25];(node["natural"="tree"]'+around+';way["natural"="tree_row"]'+around+';);out tags geom;'
 try{return (await json('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q),20000)).elements||[]}catch{}
 // Alternativa quando o Overpass está sobrecarregado: a API do OpenStreetMap para o mesmo retângulo.
 const all=(await json('https://api.openstreetmap.org/api/0.6/map.json?bbox='+box(),30000)).elements||[]
 const nodes=new Map(all.filter(e=>e.type==='node').map(e=>[e.id,e]))
 return all.flatMap(e=>e.tags?.natural==='tree'&&e.type==='node'?[{type:'node',lat:e.lat,lon:e.lon,tags:e.tags}]:e.tags?.natural==='tree_row'&&e.type==='way'?[{type:'way',tags:e.tags,geometry:e.nodes.map(id=>nodes.get(id)).filter(Boolean)}]:[])
}
function fetchSources(){
 const k=pinPoint.join(',');if(osmKey===k)return
 osmKey=k;osm=[];cos=[];osmState='a ler';cosState=mainland()?'a ler':'indisponível';got++
 const bbox=box(),lisbon=inLisbon()
 const retry=()=>setTimeout(()=>{if(osmKey===k&&(osmState==='indisponível'||(mainland()&&cosState==='indisponível')))osmKey=''},30000)
 ;(lisbon?stored('veg-cml:'+bbox,()=>lisbonTrees(bbox))().then(list=>list.length?list:osmTrees()).catch(()=>osmTrees()):stored('veg-osm:'+bbox,osmTrees)())
  .then(list=>{if(osmKey===k){osm=list;osmState='ok';got++}}).catch(()=>{if(osmKey===k){osmState='indisponível';got++;retry()}})
 if(mainland())stored('veg-cos:'+bbox,async()=>(await json('https://ogcapi.dgterritorio.gov.pt/collections/cos2023v1/items?f=json&limit=500&bbox='+bbox,30000)).features)()
  .then(list=>{if(osmKey===k){cos=list;cosState='ok';got++}}).catch(()=>{if(osmKey===k){cosState='indisponível';got++;retry()}})
}
// Transmissão da radiação direta através das copas, do ponto [leste, sul, z] na direção [leste, sul, cima].
function crownHit(t,p,dir){
 const cz=(t.tr+t.h)/2,rz=(t.h-t.tr)/2
 const ox=(p[0]-t.x)/t.r,oy=(p[1]-t.y)/t.r,oz=(p[2]-cz)/rz,dx=dir[0]/t.r,dy=dir[1]/t.r,dz=dir[2]/rz
 const A=dx*dx+dy*dy+dz*dz,B=ox*dx+oy*dy+oz*dz,C=ox*ox+oy*oy+oz*oz-1,disc=B*B-A*C
 return disc>0&&(-B+Math.sqrt(disc))/A>0
}
const leafShare=month=>month===0?8/12:[12,1,2,3].includes((typeof latitude!=='undefined'&&latitude<0?(month+5)%12+1:month))?0:1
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
 const list=active(),names={},count=s=>list.filter(t=>s.includes(t.source)).length
 for(const t of list)names[t.name]=(names[t.name]||0)+1
 const parts=[[count(['cml']),' do inventário da CML'],[count(['osm']),' do OpenStreetMap'],[count(['cos']),' em manchas COS 2023 (DGT, posições presumidas)'],[count(['bosque','mato']),' em bosque/mato do mapa (presumidas)']].filter(p=>p[0]).map(p=>p[0]+p[1])
 const reading=osmState==='a ler'||cosState==='a ler'
 const top=Object.entries(names).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>e[0]).join(', ')
 note.textContent=list.length?'Vegetação existente: '+parts.join(' · ')+' · '+top+(reading?' · a ler mais…':''):reading?'A ler a vegetação…':osmState==='indisponível'?'Vegetação: fontes indisponíveis de momento':'Vegetação: nenhuma cartografada a '+R+' m'
}
function tick(){
 if(typeof map3==='undefined'||!map3||!mapOK||!pinPoint)return
 fetchSources()
 const k=[pinPoint.join(','),got,contextTiles287().wg.green.length,hood.length].join('|')
 if(k!==key){
  key=k
  const next=build(),sig=JSON.stringify(next.list.map(t=>[t.k,Math.round(t.x*10),Math.round(t.y*10),t.h,t.tr,t.r,t.d,t.w]))
  if(sig!==Veg27.sig){Veg27.sig=sig;items=next.list;version++}
 }
 const month=activeDesk===3?(solarSelectedDay284()?.month??climate28.month):activeDesk===2&&hourlyActive291()?dateParts291().month:activeDesk===2?+period.value:climate28.month,list=active(),view=activeCache.k+'|'+(leafShare(month)===0)+'|'+got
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
