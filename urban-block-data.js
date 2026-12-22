/* Typological urban studies. Reference dimensions describe the illustrated
 * models; the adjustable block dimensions are design hypotheses, not surveys. */
(function(root){
 'use strict';
 const refs={
  pombalino:{name:'Quarteirão pombalino',mode:'pombalino',mid:'pt-pombalino',corner:'pt-pombalino-gaveto',front:14,cornerFront:15.6,depth:12,cornerExtra:.7,length:73.2,width:27,count:3,minCourt:1.6,ground:'paved',note:'Baixa de Lisboa · quatro gavetos, seis intercalares e saguão comum de 3 m. Modelo do Blender na configuração de referência.',sources:[['Vieira (2018), pp. 119–120','https://repositorio.iscte-iul.pt/server/api/core/bitstreams/05915876-293d-459a-8c18-ce3b8c15f1f6/content#page=139'],['Godinho (2007), ficha 41','https://scholar.tecnico.ulisboa.pt/api/records/SZ0IrtQlHnhCKxtJzYgA2FYnvQFCyodFPx--/file/98ffa4d853828bd728e1c1dfc76dfac7856536217e53d29c3744d6c911b1e126.pdf#page=142'],['Duarte e Morais (2020)','https://doi.org/10.1088/1757-899X/960/3/032043']]},
  gaioleiro:{name:'Quarteirão gaioleiro',mode:'perimeter',mid:'pt-gaioleiro',corner:'pt-gaioleiro-gaveto',front:13.4,cornerFront:17,depth:20.9,cornerExtra:2.1,length:100,width:100,count:5,minCourt:4,ground:'gardens',note:'Avenidas Novas · quarteirão próximo de 100 m de lado; edifícios periféricos, logradouros interiores, mansardas. Frentes de referência 13,4 e 17 m; profundidades 20,9 e 23 m; saguão central de referência de 3 × 3 m em cada prédio.',sources:[['Silva (2019), p. 25','https://fenix.tecnico.ulisboa.pt/downloadFile/281870113705304/Tese%20Bruno%20Silva_AposDiscussao_RB.pdf#page=25'],['Vieira (2018), p. 343','https://repositorio.iscte-iul.pt/server/api/core/bitstreams/05915876-293d-459a-8c18-ce3b8c15f1f6/content#page=363'],['Património Cultural · gaveto Avenida da República','https://imovel.patrimoniocultural.gov.pt/detalhes.php?code=70987']]},
  porto:{name:'Quarteirão da casa burguesa do Porto',mode:'perimeter',mid:'pt-porto-esguia',corner:'pt-porto-esguia-gaveto',front:6,cornerFront:6.5,depth:15,cornerExtra:0,length:55,width:54,count:7,minCourt:2,ground:'gardens',note:'Frentes estreitas de 6–6,5 m, casa profunda, logradouros privados, claraboia central e telha de quatro águas. A dimensão de cada logradouro varia com o lote.',sources:[['Teixeira (2013)','https://repositorio-aberto.up.pt/items/ab8ded08-8b49-42c2-9aaa-670d3b072135'],['Silva (2022), fotografias e medidas, pp. 58–60','https://sigarra.up.pt/reitoria/pt/pub_geral.show_file?pi_doc_id=379462#page=59'],['Campo Lindo · gaveto','https://www.archdaily.com/pt/921492/edificio-campo-lindo-pedro-vasco-ferreira-architecture-studio']]},
  alentejo:{name:'Quarteirão urbano alentejano',mode:'perimeter',minCourt:2,ground:'gardens',note:'Casas em banda, com quintais nas traseiras. A tipologia de cada parcela segue o modelo escolhido.',sources:[['A casa tradicional urbana no Alentejo · 507 casos, desenhos e fotografias','https://idus.us.es/items/ef0ef0c1-8ffa-49e8-ae4e-200b7a248ad5'],['TerraBrasil (2006), p. 139','https://redeterrabrasil.net.br/wp-content/uploads/2020/09/Livro-TerraBrasil-2006.pdf#page=139']]},
  olhao:{name:'Quarteirão de Olhão',mode:'perimeter',minCourt:.8,ground:'paved',note:'Estudo regularizado de uma malha originalmente irregular: casas baixas caiadas, açoteias, platibandas e pequenos volumes em cobertura. As dimensões são ajustáveis. Os volumes emergentes são representados graficamente.',sources:[['APOS · bairro histórico da Barreta','https://www.olhaocubista.pt/patrimonio/Barreta.htm'],['Agarez · bairros de pescadores, p. 123','https://pdfs.semanticscholar.org/e7b2/f14e8f70f98ac79785ca57b8cee2e1757fcb.pdf#page=123']]},
  medieval:{name:'Quarteirão de casas de sobrado',mode:'perimeter',front:4.4,depth:13.2,minCourt:1.5,ground:'gardens',note:'Frente de 4,4 m e profundidade de referência de 13,2 m (1:3), lotes estreitos em banda e casas em altura. A geometria de conjunto é um ensaio.',sources:[['Arquitetura civil e militar durante o românico · lotes de 3,30–4,40 m, proporção 1:3','https://www.romanicodigital.com/sites/default/files/pdfs/files/5_Arte%20romanica%20civil.pdf#page=1'],['Casa da Rua Nova, Guimarães · estudo de reabilitação','https://recil.ulusofona.pt/server/api/core/bitstreams/d08e72e7-22f5-449c-beba-6df18d8c5f8c/content#page=166']]},
  angra:{name:'Quarteirão de Angra do Heroísmo',mode:'perimeter',front:6.6,minCourt:1,ground:'gardens',note:'Lotes históricos de 30 palmos (6,6 m) de frente, filas costas-com-costas e sobrados com três vãos. Estudo regularizado do tecido histórico.',sources:[['Evolução Urbana de Cidades Insulares, p. 71','https://repositorio.iscte-iul.pt/server/api/core/bitstreams/61c77c95-e2da-4bd6-9d21-f80cd852f599/content#page=71'],['Arquivo da Presidência · planta tradicional e fotografia','https://www.arquivo.presidencia.pt/details?id=37011']]},
  funchal:{name:'Quarteirão do Funchal',mode:'perimeter',minCourt:2,ground:'gardens',note:'Modelo esquemático de quarteirão da cidade histórica, com casas no alinhamento da rua e torres avista-navios selecionadas, representadas graficamente.',sources:[['Morfologia Urbana da Cidade do Funchal (2010)','https://recil.ulusofona.pt/server/api/core/bitstreams/8fba724e-af33-4422-9260-4ed0863b00c1/content#page=15'],['António Aragão · levantamento fotográfico de 1966','https://www.aragao.org/']]},
  tavira:{name:'Quarteirão de Tavira',mode:'perimeter',minCourt:2,ground:'gardens',note:'Casas urbanas em alinhamento, telhados de tesouro sobre os compartimentos e quintais interiores. Geometria esquemática de conjunto.',sources:[['PDM de Tavira · caracterização, figuras 17–18','https://cm-tavira.pt/site/wp-content/uploads/2021/04/Estudos-de-Caracterizacao-e-Diagnostico-da-Revisao-do-PDM-de-Tavira-%E2%80%93-Vol.-III.pdf#page=29'],['RTP · fotografias aéreas dos telhados de tesouro','https://arquivos.rtp.pt/conteudos/telhados-de-tesouro-em-tavira-e-faro/']]},
  ilha:{name:'Ilha operária do Porto',mode:'passage',front:4,depth:4,count:8,length:32,width:10,minCourt:1.2,ground:'paved',note:'Unidades de cerca de 4 × 4 m, três paredes meeiras e uma frente voltada para o corredor. Estudo do conjunto de habitações.',sources:[['Varea Oro et al. · ilhas, medidas e fotografias (2023)','https://www.scielo.pt/scielo.php?pid=S2182-30302023000300069&script=sci_arttext'],['As ilhas no percurso das famílias trabalhadoras','https://ler.letras.up.pt/uploads/ficheiros/10672.pdf#page=487']]},
  vila:{name:'Vila operária de Lisboa',mode:'passage',front:4.5,depth:7,length:36,width:19,count:8,minCourt:2,ground:'paved',note:'Fileiras de casas voltadas para a rua privativa; dimensões de exploração a partir da tipologia em banda.',sources:[['Património Cultural · Vila Berta, duas linhas de edifícios','https://imovel2.patrimoniocultural.gov.pt/detalhes.php?code=72359'],['Reis e Silva (2013), p. 36','https://repositorio.iscte-iul.pt/bitstream/10071/6967/1/2013_ESPP_DH_Dissertacao_Maria_Margarida_de_Almeida_Reis_e_Silva.pdf#page=36']]},
  patio:{name:'Pátio operário de Lisboa',mode:'courtyard',front:4,depth:6,length:24,width:18,count:4,minCourt:2,ground:'paved',note:'Ensaio de pátio comum com três alas de pequenas casas caiadas, cobertas de telha e com portas voltadas para o espaço partilhado. Entrada por um dos extremos. Geometria 24 × 18 m de referência e dimensões ajustáveis; não corresponde ao levantamento de um pátio específico.',sources:[['Reis e Silva (2013), p. 32','https://repositorio.iscte-iul.pt/bitstream/10071/6967/1/2013_ESPP_DH_Dissertacao_Maria_Margarida_de_Almeida_Reis_e_Silva.pdf#page=32'],['Pátio do Biaggi · fotografia histórica de Eduardo Portugal, AML','https://repositorio.iscte-iul.pt/server/api/core/bitstreams/20143fed-9113-4ce6-90ca-c75037c1e544/content#page=127'],['Pátios e vilas de Lisboa · Nuno Teotónio Pereira (1994)','https://nunoteotoniopereira.pt/multimedia/patios-e-vilas-de-lisboa-1994/'],['Pátio do Carrasco · fotografia do interior','https://www.timeout.pt/lisboa/pt/atraccoes/patio-do-carrasco']]},
  economica:{name:'Bairro-jardim de casas económicas',mode:'garden',front:7,depth:8,length:60,width:34,count:6,minCourt:6,ground:'garden-suburban',note:'Moradias geminadas em pares, afastadas da rua com jardim frontal e quintal posterior. As dimensões de conjunto são um ensaio.',sources:[['Família, espaço doméstico e espaço social no Porto contemporâneo, p. 508','https://ler.letras.up.pt/uploads/ficheiros/10672.pdf#page=508'],['Habitação: cem anos de políticas públicas · fotografia histórica, p. 103','https://catesoc.gep.mtsss.gov.pt/uploads/c0ccf5599d8e6f8fdd137fcb931577e5.pdf#page=103']]},
  povoa:{name:'Banda urbana da Póvoa de Varzim',mode:'perimeter',front:4,minCourt:2,ground:'gardens',note:'Habitação de pescadores em parcelas estreitas e profundas. O módulo de frente de 4 m representa a subdivisão documentada de uma casa de 8 m; a profundidade mantém o valor do catálogo.',sources:[['PFS Arquitectura · casa de pescadores, dimensões e fotografias','https://www.homify.pt/foto/970828/house-nm_povoa-de-varzim_2015']]},
  caminha:{name:'Banda das meias-casas de Caminha',mode:'perimeter',minCourt:2,ground:'gardens',note:'Estudo modular das casas de pescadores voltadas para a rua; composição regularizada a partir da tipologia.',sources:[['Renata Monteiro · investigação sobre as meias-casas','https://minhodigital.pt/casas-de-pescadores/'],['Registo local da Rua dos Pescadores','https://www.caminha2000.com/jornal/n748/caminha.html']]}
 };
 const keys={'pt-pombalino':'pombalino','pt-pombalino-gaveto':'pombalino','pt-gaioleiro':'gaioleiro','pt-gaioleiro-gaveto':'gaioleiro','pt-porto-esguia':'porto','pt-porto-esguia-gaveto':'porto','pt-povoado':'alentejo','pt-ale-a1a':'alentejo','pt-ale-c1':'alentejo','pt-ale-b2':'alentejo','pt-ale-d':'alentejo','pt-alg-pescadores':'olhao','pt-casa-corrente':'medieval','az-angra':'angra','md-funchal':'funchal','pt-tavira':'tavira','pt-porto-ilha':'ilha','pt-vila-operaria':'vila','pt-lisboa-patio':'patio','pt-povoa':'povoa','pt-meia-casa':'caminha','pt-casa-economica':'economica'};
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 function definition(key,record){
  const kind=keys[key];if(!kind||!record)return null;const r=refs[kind],front=r.front||record[1],depth=r.depth||record[2],cornerFront=r.cornerFront||front,count=r.count||4;
  return {...r,kind,id:r.mid||key,mid:r.mid||key,corner:r.corner||key,front,cornerFront,depth,cornerExtra:r.cornerExtra||0,count,length:r.length||2*cornerFront+count*front,width:r.width||2*depth+Math.max(4,depth*.7),floors:record[3],height:record[4]};
 }
 function initial(d){return {length:d.length,width:d.width,depth:d.depth,count:d.count,floors:d.floors};}
 function normalize(d,s,field,value){
  const a={...s},v=Number(value);if(!Number.isFinite(v)||v<=0)return a;
  if(field==='ratio')a.length=a.width*clamp(v,.25,12);
  else a[field]=field==='count'||field==='floors'?Math.round(v):v;
  const frontMin=Math.max(2.2,d.front*.48),frontMax=d.front*1.7,end=d.mode==='courtyard'?s.depth:d.mode==='passage'||d.mode==='garden'?0:2*d.cornerFront;
  a.depth=clamp(a.depth,Math.max(2.5,d.depth*.5),d.depth*1.8);
  if(d.mode==='courtyard'){
   a.count=clamp(Math.round(a.count),1,16);a.floors=clamp(Math.round(a.floors||d.floors),1,12);
   if(field==='count')a.width=a.depth+a.count*d.front;
   if(field==='width')a.count=clamp(Math.round((a.width-a.depth)/d.front),1,16);
   a.width=clamp(a.width,2*a.depth+d.minCourt,200);a.length=clamp(a.length,Math.max(8,d.minCourt/(1-2*a.depth/a.width)),200);
   return a;
  }
  a.count=clamp(Math.round(a.count),1,16);a.floors=clamp(Math.round(a.floors||d.floors),1,12);
  if(field==='count')a.length=(d.mode==='courtyard'?a.depth:end)+a.count*d.front;
  if(field==='length'||field==='ratio')a.count=clamp(Math.round((a.length-end)/d.front),1,16);
  a.length=clamp(a.length,(d.mode==='courtyard'?a.depth:end)+a.count*frontMin,(d.mode==='courtyard'?a.depth:end)+a.count*frontMax);
  if(d.mode==='garden'){a.count=clamp(2*Math.round(a.count/2),2,16);const gaps=3*(a.count/2+1);if(field==='count')a.length=a.count*d.front+gaps;a.length=clamp(a.length,a.count*frontMin+gaps,a.count*frontMax+gaps);}
  a.width=clamp(a.width,2*(a.depth+d.cornerExtra)+d.minCourt+(d.mode==='garden'?4:0),Math.max(200,2*a.depth+d.minCourt));
  return a;
 }
 function layout(d,s){
  const {length:L,width:W,depth:D,count}=s,buildings=[],yards=[],half=L/2,hd=W/2,extra=d.cornerExtra,cd=D+extra;
  const add=(key,u,v,l,w,rotation,mirror=false,variant='mid',closedRear=false)=>buildings.push({key,u,v,L:l,W:w,rotation,mirror,variant,closedRear,floors:s.floors||d.floors,Z:(s.floors||d.floors)*d.height});
  if(d.mode==='garden'){
   const gap=3,setback=2,front=(L-gap*(count/2+1))/count;
   for(const sign of [-1,1])for(let i=0;i<count;i++){
    const u=-half+gap*(Math.floor(i/2)+1)+front*(i+.5),pairLeft=i%2===0;
    add(d.mid,u,sign*(hd-D/2-setback),front,D,sign<0?0:Math.PI,false,(pairLeft===(sign<0))?'pair-left':'pair-right');
   }
   yards.push([-half,-hd,half,-hd+setback],[-half,hd-setback,half,hd],[-half,-hd+setback+D,half,hd-setback-D]);
   return {L,W,buildings,yards,streetSides:['north','east','south','west'],court:W-2*D-2*setback,ground:d.ground};
  }
  if(d.mode==='courtyard'){
   // Three wings around the common yard; the reference matches the U-form
   // 24 x 18 m maquette (8 m side wings, 6 m closing wing).
   const sideDepth=Math.min((L-d.minCourt)/2,D*L/W),front=(W-D)/count,inner=L-2*sideDepth,backCount=clamp(Math.round(inner/d.front),1,16),backFront=inner/backCount;
   for(const sign of [-1,1])for(let i=0;i<count;i++)add(d.mid,sign*(half-sideDepth/2),-hd+front*(i+.5),front,sideDepth,sign<0?-Math.PI/2:Math.PI/2,false,'passage',true);
   for(let i=0;i<backCount;i++)add(d.mid,-inner/2+backFront*(i+.5),hd-D/2,backFront,D,0,false,'passage',true);
   return {L,W,buildings,yards:[[-inner/2,-hd,inner/2,hd-D]],streetSides:['south'],court:inner,ground:d.ground};
  }
  if(d.mode==='passage'){
   const front=L/count;
   for(const sign of [-1,1])for(let i=0;i<count;i++)add(d.mid,-half+front*(i+.5),sign*(hd-D/2),front,D,sign<0?Math.PI:0,false,'passage',true);
   return {L,W,buildings,yards:[[-half,-hd+D,half,hd-D]],streetSides:['east','west'],court:W-2*D,ground:d.ground};
  }
  const cf=d.cornerFront,front=(L-2*cf)/count;
  for(const sign of [-1,1]){
   for(let i=0;i<count;i++)add(d.mid,-half+cf+front*(i+.5),sign*(hd-D/2),front,D,sign<0?0:Math.PI);
   for(const end of [-1,1])add(d.corner,end*(half-cf/2),sign*(hd-cd/2),cf,cd,sign<0?0:Math.PI,end===sign,'corner',d.mode!=='pombalino');
  }
  const sideLength=W-2*cd;
  if(d.mode==='pombalino'){
   // The historic block closes the narrow inner lane at both ends.
   const closure=Math.min(cf-1,Math.max(1,cf-2.2));
   for(const side of [-1,1]){
    if(sideLength<5)add(d.mid,side*(half-closure/2),0,sideLength,closure,side<0?Math.PI/2:-Math.PI/2,false,'closure');
    else{const n=clamp(Math.round(sideLength/d.front),1,16),front=sideLength/n;for(let i=0;i<n;i++)add(d.mid,side*(half-closure/2),-sideLength/2+(i+.5)*front,front,closure,side<0?Math.PI/2:-Math.PI/2);}
   }
   yards.push([-half+closure,-hd+D,half-closure,hd-D]);
  }else{
   const sideCount=clamp(Math.round(sideLength/d.front),1,16),frontSide=sideLength/sideCount;
   const sideDepth=Math.min(D,Math.max(.5,(L-2)/2));
   for(const side of [-1,1])for(let i=0;i<sideCount;i++)add(d.mid,side*(half-sideDepth/2),-sideLength/2+(i+.5)*frontSide,frontSide,sideDepth,side<0?Math.PI/2:-Math.PI/2);
   yards.push([-half+sideDepth,-sideLength/2,half-sideDepth,sideLength/2]);
  }
  return {L,W,buildings,yards,streetSides:['north','east','south','west'],court:W-2*D,ground:d.ground};
 }
 const api={definition,initial,normalize,layout,keys};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.UrbanBlocks=api;
})(typeof window==='undefined'?globalThis:window);
