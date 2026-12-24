/* Que frases são pedidos diretos de dados, e o que se percebe delas. */
const assert=require('assert');global.window={};require('./dados-diretos.js')
const ler=window.lerDado
const q=(t,tema,periodo,sitio)=>{const r=ler(t);assert(r,t);assert.deepStrictEqual([r.tema,r.periodo,r.sitio],[tema,periodo,sitio],t)}
q('qual é a radiação do mês de fevereiro em Lisboa, no Marquês de Pombal?','rad','fevereiro','lisboa, marquês de pombal')
q('qual é a poluição na cidade de Lisboa?','ar','ano','lisboa')
q('quanto chove em março no Porto?','chuva','março','porto')
q('temperatura em Évora no verão','temp','verão','évora')
q('qual é o vento aqui?','vento','ano','')
q('qual a humidade de Braga?','hum','ano','braga')
q('radiação em agosto','rad','agosto','')
for(const t of ['quero ver a radiação','abre a poluição','mais um piso','como está a qualidade do ar?','chove muito neste sítio?','há muito ruído aqui?','faz muito calor aqui?','como tirar partido da brisa?','quanto sol apanha o edifício?','modo solar'])
 assert.strictEqual(ler(t),null,t)
const fora=require('fs').readdirSync('treino').filter(f=>/^(teste|bateria).*\.json$/.test(f)).flatMap(f=>require('./treino/'+f)).filter(c=>ler(c.t)&&c.f!=='explicar')
console.log('frases de teste desviadas para os dados:',fora.map(c=>c.t))
/* perguntas sobre modelos */
const src=require('fs').readFileSync('index.html','utf8'),i=src.indexOf('const ARQ27='),ARQ=eval('('+src.slice(i+12,src.indexOf('\n',i)).replace(/;\s*$/,'')+')')
const m=window.lerModelo
assert.deepStrictEqual(m('qual é a área do prédio pombalino de gaveto?',ARQ).dados,['area'])
assert(m('quanto vidro tem o arquétipo da casa de colmo de Santana?',ARQ).chaves.includes('md-santana'))
const i1=m('qual seria o ideal para este modelo contemporâneo?',ARQ);assert.strictEqual(i1.dados.length,8);assert.deepStrictEqual(i1.chaves,[])
assert.deepStrictEqual(m('qual é o isolamento ideal do prédio pombalino de gaveto?',ARQ).chaves,['pt-pombalino-gaveto'])
assert.strictEqual(m('qual é a área por piso?',ARQ),null)
for(const t of ['quero ver arquétipos','modelos em Braga','arquétipo de Londres','quantos pisos tem?','explica a orientação atual','o que é o fator de forma?','mostra-me os modelos','faz um bloco compacto'])assert.strictEqual(m(t,ARQ),null,t)
const desvio=require('fs').readdirSync('treino').filter(f=>/^(teste|bateria).*\.json$/.test(f)).flatMap(f=>require('./treino/'+f)).filter(c=>m(c.t,ARQ))
console.log('frases de teste desviadas para os modelos:',desvio.map(c=>c.t))
/* contexto e psicrométrico */
const c=window.lerSitio
assert.strictEqual(c('quantas horas de conforto há em janeiro?').tema,'psi')
assert.strictEqual(c('quantas horas de conforto há em janeiro?').mes,0)
assert.strictEqual(c('qual é o ruído na Avenida da Liberdade, em Lisboa?').tema,'ruido')
assert.strictEqual(c('que serviços há à volta?').sitio,'')
assert.strictEqual(c('há espaços verdes perto da Praça do Giraldo?').sitio,'praça do giraldo')
assert.strictEqual(c('como é o diagrama psicrométrico em Braga?').sitio,'braga')
for(const x of ['mostra o diagrama psicrométrico','abre o contexto','explica o diagrama psicrométrico','contexto','ruído','faz um pátio verde'])assert.strictEqual(c(x),null,x)
console.log('frases de teste desviadas para o sítio:',require('fs').readdirSync('treino').filter(f=>/^(teste|bateria).*\.json$/.test(f)).flatMap(f=>require('./treino/'+f)).filter(x=>c(x.t)).map(x=>x.t))
/* respostas com dados inventados, sem rede: as contas e as caixas */
const dias=[...Array(1827)].map((_,i)=>new Date(Date.UTC(2020,0,1+i)).toISOString().slice(0,10))
global.fetch=async u=>({ok:true,json:async()=>u.includes('nominatim')?[{display_name:'Porto, Portugal',lat:41.15,lon:-8.61},{display_name:'Porto, Portugal',lat:41.9,lon:-8.1}]
 :{daily:{time:dias,precipitation_sum:dias.map(()=>2),shortwave_radiation_sum:dias.map(()=>18)}}})
const falas=[],botoes=[]
const api={message:(_,t)=>{const n={childNodes:[{textContent:t}]};falas.push(n);return n},box:n=>n,option:(_,t)=>botoes.push(t),local:()=>({nome:'Lisboa',lat:38.72,lon:-9.14})}
;(async()=>{
 window.dadoDireto('quanto chove em março no Porto?',api);await new Promise(r=>setTimeout(r,50))
 const t=falas.at(-1).childNodes[0].textContent
 assert(t.startsWith('Chuva · Porto, Portugal · março\n62 mm no período, com 31 dias'),t);assert(botoes.includes('abr')&&botoes.includes('Temperatura'))
 window.dadoDireto('radiação em agosto',api);await new Promise(r=>setTimeout(r,50))
 assert(falas.at(-1).childNodes[0].textContent.includes('5 kWh/m² por dia'),falas.at(-1).childNodes[0].textContent)
 console.log('ok')
})().catch(e=>{console.error(e);process.exit(1)})
