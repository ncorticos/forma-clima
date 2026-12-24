/* Perguntas diretas na conversa: radiação, clima e poluição de um sítio, por mês ou no ano, sem abrir separadores.
   Os valores vêm das fontes (Open-Meteo: ERA5 e CAMS; OpenStreetMap para o sítio), nunca do modelo de IA. */
(()=>{
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
const ESTACOES={'verão':[5,6,7],'inverno':[11,0,1],'primavera':[2,3,4],'outono':[8,9,10]}
const TEMAS=[['rad',/radia[cç][aã]o|insola[cç][aã]o|energia solar|quanto sol/],['ar',/polui[cç][aã]o|qualidade do ar|\bpm ?2[.,]5\b|\bpm ?10\b|\bno2\b|ozono|part[ií]culas/],
 ['temp',/temperatura|quantos graus|\bcalor\b|\bfrio\b/],['chuva',/chuva|chove|precipita[cç][aã]o|pluviosidade/],['hum',/humidade|umidade/],['vento',/\bventos?\b/]]
const NOME={rad:'Radiação solar',ar:'Poluição do ar',temp:'Temperatura',chuva:'Chuva',hum:'Humidade',vento:'Vento'}
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const cache={}
const num=(v,d=1)=>Number(v).toLocaleString('pt-PT',{maximumFractionDigits:d,minimumFractionDigits:0})
async function json(url){if(cache[url])return cache[url];const r=await fetch(url);if(!r.ok)throw Error(String(r.status));return cache[url]=await r.json()}

/* O que se pergunta: tema, meses e sítio; null se não for um pedido de dado */
function ler(texto){
 const t=texto.toLowerCase().replace(/[?!.]+\s*$/,'').trim(),s=sem(t)
 if(/^(abre|mostra|mostra-me|ver|quero ver|vai para|muda)\b|separador/.test(s))return null
 const tema=TEMAS.find(([,re])=>re.test(t))?.[0];if(!tema)return null
 const mes=MESES.findIndex(m=>new RegExp('\\b'+sem(m)+'\\b').test(s))
 const est=Object.keys(ESTACOES).find(e=>new RegExp('\\b'+sem(e)+'\\b').test(s))
 const pergunta=/^(qual|quais|quanto|quanta|quantos|quantas|diz-me|da-me|indica)\b/.test(s)
 let resto=t.replace(new RegExp('\\b(?:(?:em|no|na|de|do|da|durante)\\s+)?(?:(?:o\\s+)?m[eê]s\\s+de\\s+)?(?:'+MESES.join('|')+'|ver[aã]o|inverno|primavera|outono)(?![a-zà-ú])','g'),' ')
  .replace(/\b(neste s[ií]tio|neste local|nesta zona|aqui|no ano|por ano|anual|m[eé]dia|em m[eé]dia)\b/g,' ').replace(/\b(na|da) (cidade|zona|vila) (de|do|da)\b/g,' em ').replace(/\s+/g,' ').trim()
 let sitio=resto.match(/(?:^|\s)(?:em|no|na|nos|nas)\s+(.+)$/)?.[1]
 if(!sitio){const m=resto.match(/(?:^|\s)(?:de|do|da|para)\s+(?!radia|polui|chuva|temperatura|vento|humidade|ar\b|sol\b)([a-zà-ú][^,]*(?:,.*)?)$/);if(m&&!/radia|polui|temperatura|chuva|vento|humidade|edificio|fachada|cobertura|modelo/.test(sem(m[1])))sitio=m[1]}
 if(sitio)sitio=sitio.split(/,|\s+(?:no|na|em)\s+/).map(x=>x.trim()).filter(Boolean).join(', ')
 if(sitio&&/^(o|a)?\s*(edificio|fachada|cobertura|casa|modelo|interior|lote|terreno)\b/.test(sem(sitio)))sitio=''
 if(mes<0&&!est&&!pergunta&&!(sitio&&/^como\b/.test(s)))return null
 // «quanto sol apanha o edifício?» é sobre o projeto, não sobre o sítio
 if(mes<0&&!est&&!sitio&&/\b(edificio|fachada|cobertura|interior|casa|sala)\b/.test(s))return null
 return {tema,meses:mes>=0?[mes]:est?ESTACOES[est]:null,periodo:mes>=0?MESES[mes]:est||'ano',sitio:sitio||''}
}

async function lugares(q){
 const r=await json('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=pt&addressdetails=1&q='+encodeURIComponent(q))
 const vistos=[]
 for(const x of r){const p={nome:x.display_name.split(',').slice(0,3).join(',').trim(),lat:+x.lat,lon:+x.lon,cc:(x.address?.country_code||'').toUpperCase()};if(!vistos.some(v=>v.nome===p.nome||Math.hypot(v.lat-p.lat,v.lon-p.lon)<.2))vistos.push(p)}
 return vistos
}

const media=a=>a.reduce((s,v)=>s+v,0)/a.length
// só as variáveis do tema: o serviço gratuito conta cada variável e cada dia no limite diário
const VARIAVEIS={rad:'shortwave_radiation_sum',temp:'temperature_2m_mean,temperature_2m_max,temperature_2m_min',chuva:'precipitation_sum',hum:'relative_humidity_2m_mean',vento:'wind_speed_10m_mean,wind_direction_10m_dominant'}
async function clima(p,tema){
 return json('https://archive-api.open-meteo.com/v1/archive?latitude='+p.lat.toFixed(3)+'&longitude='+p.lon.toFixed(3)+'&start_date=2020-01-01&end_date=2024-12-31&daily='+VARIAVEIS[tema]+'&wind_speed_unit=ms&timezone=auto&models=era5')
}
function linhasClima(tema,j,meses){
 const d=j.daily,idx=d.time.map((t,i)=>[+t.slice(5,7)-1,i]).filter(([m,i])=>(!meses||meses.includes(m))&&d[VARIAVEIS[tema].split(',')[0]][i]!=null).map(x=>x[1])
 const col=k=>idx.map(i=>d[k][i]).filter(v=>v!=null),anos=5
 if(tema==='rad'){const dia=media(col('shortwave_radiation_sum'))/3.6,dias=idx.length/anos;return ['Em superfície horizontal: '+num(dia,2)+' kWh/m² por dia, em média.','Total do período: '+num(dia*dias,0)+' kWh/m².']}
 if(tema==='temp')return ['Média '+num(media(col('temperature_2m_mean')))+' °C · máximas '+num(media(col('temperature_2m_max')))+' °C · mínimas '+num(media(col('temperature_2m_min')))+' °C.']
 if(tema==='chuva'){const c=col('precipitation_sum');return [num(c.reduce((a,b)=>a+b,0)/anos,0)+' mm no período, com '+num(c.filter(v=>v>=1).length/anos,0)+' dias de chuva (1 mm ou mais).']}
 if(tema==='hum')return ['Humidade relativa média: '+num(media(col('relative_humidity_2m_mean')),0)+' %.']
 const rumos=['norte','nordeste','este','sudeste','sul','sudoeste','oeste','noroeste'],n=Array(8).fill(0);col('wind_direction_10m_dominant').forEach(v=>n[Math.round(v/45)%8]++)
 return ['Velocidade média a 10 m: '+num(media(col('wind_speed_10m_mean')))+' m/s.','Rumo dominante mais frequente: '+rumos[n.indexOf(Math.max(...n))]+' ('+num(100*Math.max(...n)/n.reduce((a,b)=>a+b,0),0)+' % dos dias).']
}
async function ar(p,meses){
 const dia=o=>new Date(Date.now()-o*864e5).toISOString().slice(0,10)
 const base='https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+p.lat.toFixed(3)+'&longitude='+p.lon.toFixed(3)
 const [ano,agora]=await Promise.all([json(base+'&start_date='+dia(367)+'&end_date='+dia(2)+'&hourly=pm2_5,pm10,nitrogen_dioxide,ozone'),json(base+'&current=european_aqi').catch(()=>null)])
 const h=ano.hourly,idx=h.time.map((t,i)=>i).filter(i=>!meses||meses.includes(+h.time[i].slice(5,7)-1))
 const m=k=>{const c=idx.map(i=>h[k][i]).filter(v=>v!=null);return c.length?media(c):null}
 const linha=(n,k,oms)=>m(k)==null?'':n+': '+num(m(k))+' µg/m³'+(oms?' (guia anual da OMS: '+oms+')':'')
 const out=[linha('PM2,5','pm2_5',5),linha('PM10','pm10',15),linha('NO₂','nitrogen_dioxide',10),linha('Ozono','ozone')].filter(Boolean)
 const aqi=agora?.current?.european_aqi
 if(aqi!=null)out.push('Índice europeu agora: '+num(aqi,0)+' (0–20 bom, 20–40 razoável, 40–60 moderado, acima disso mau).')
 return out
}

/* api: {message, box, option, local} da conversa */
async function responder(q,p,api){
 const node=api.message('Projeto','A consultar os dados…'),diz=t=>{node.childNodes[node.childNodes.length-1].textContent=t}
 try{
  const linhas=q.tema==='ar'?await ar(p,q.meses):linhasClima(q.tema,await clima(p,q.tema),q.meses)
  if(!linhas.length)throw Error('vazio')
  const fonte=q.tema==='ar'?'CAMS via Open-Meteo, últimos 12 meses, modelo com malha de cerca de 11 km: não distingue ruas nem praças.':'ERA5 via Open-Meteo, médias de 2020–2024, malha de cerca de 25 km: vale para a zona, não para o lote.'
  diz(NOME[q.tema]+' · '+p.nome+' · '+q.periodo+'\n'+linhas.join('\n')+'\nFonte: '+fonte)
 }catch(e){diz(e.message==='429'?'O serviço gratuito Open-Meteo atingiu o limite de pedidos deste computador. Volte a perguntar mais tarde.':'Não foi possível obter os dados agora (o serviço público pode estar ocupado). Volte a perguntar daqui a pouco.');return}
 const host=api.box(node,'models')
 MESES.forEach((m,i)=>{if(q.periodo!==m)api.option(host,m.slice(0,3),()=>responder({...q,meses:[i],periodo:m},p,api))})
 if(q.periodo!=='ano')api.option(host,'ano',()=>responder({...q,meses:null,periodo:'ano'},p,api))
 Object.keys(NOME).filter(k=>k!==q.tema).forEach(k=>api.option(host,NOME[k],()=>responder({...q,tema:k},p,api)))
}
window.dadoDireto=(texto,api)=>{
 const q=ler(texto);if(!q)return false
 if(!q.sitio){responder(q,api.local(),api);return true}
 lugares(q.sitio).then(l=>{
  if(!l.length){api.message('Projeto','Não encontrei «'+q.sitio+'». Escreva o sítio e a cidade, ou pergunte sem sítio para usar o local do estudo.');return}
  if(l.length===1)return responder(q,l[0],api)
  const node=api.message('Projeto','Há vários sítios com esse nome. Qual?'),host=api.box(node,'models')
  l.forEach(p=>api.option(host,p.nome,()=>responder(q,p,api)))
 }).catch(()=>api.message('Projeto','Não consegui procurar o sítio agora. Tente outra vez daqui a pouco.'))
 return true
}
window.lerDado=ler
window.lugaresDe=lugares
})();

/* Perguntas sobre um modelo: o valor do arquétipo, o do estudo atual e o que se pede hoje a um edifício.
   «Hoje» só mostra o que tem fonte: limites da Portaria 138-I/2021 para o concelho e a referência de vidro de Hyde. */
(()=>{
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const num=(v,d=1)=>Number(v).toLocaleString('pt-PT',{maximumFractionDigits:d})
const DADOS={
 dimensoes:['Dimensões',/dimens|implantac|medidas|tamanho/],area:['Área',/\barea\b|metros quadrados/],pisos:['Pisos',/\bpisos?\b|andar/],
 altura:['Altura',/altura|pe.direito|cercea/],vidro:['Vidro nas fachadas',/vidro|vaos|janela|envidrac|wwr/],av:['Fator de forma (A/V)',/fator de forma|compacidade|\ba\/v\b/],
 isolamento:['Isolamento (U máximo)',/\bu\b|valor u|isolamento|transmitancia|parede|cobertura|termic/],orientacao:['Orientação',/orientac|eixo/]}
const GERAL=new Set('predio casa de do da das dos em com e o a arquetipo modelo tipo lisboa porto braga evora faro terras altas alvenaria piso pisos dois tres tem area altura vidro janelas parede cobertura orientacao fachada para por ser feito este esta com sem que qual mais menos ideal hoje atual'.split(' '))
function ler(texto,arq){
 const s=sem(texto).replace(/[?!.]+\s*$/,'').trim()
 if(/^(abre|mostra|mostra-me|ver|quero ver|muda|poe|mete|faz)\b|separador/.test(s))return null
 const dado=Object.keys(DADOS).filter(k=>DADOS[k][1].test(s)),todos=/\b(dados|valores|ficha|numeros)\b|\bideal\b|recomend|contemporan/.test(s)
 const palavras=s.split(/[^a-z0-9]+/)
 const notas=Object.entries(arq).map(([k,r])=>[k,sem(r[0]).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!GERAL.has(w)&&palavras.includes(w)).length]).filter(x=>x[1])
 const max=Math.max(0,...notas.map(x=>x[1])),nomes=notas.filter(x=>x[1]===max).map(x=>x[0])
 const falaDeModelo=nomes.length||/\b(arquetipo|modelo)\b|\bideal\b|contemporan|recomendad/.test(s)
 const pergunta=/^(qual|quais|quanto|quanta|quantos|quantas|diz-me|da-me|indica|o que seria|que)\b/.test(s)||/\bseria\b|\bideal\b/.test(s)
 if(!falaDeModelo||!pergunta||!(dado.length||todos))return null
 return {chaves:nomes,dados:dado.length?dado:Object.keys(DADOS)}
}
const vidro=r=>{const f=r[10],l=[r[1],r[2],r[1],r[2]];return f.reduce((a,v,i)=>a+v*l[i],0)/l.reduce((a,b)=>a+b,0)}
function linha(k,r,estudo,hoje){
 const H=r[3]*r[4],av=(2*(r[1]+r[2])*H+r[1]*r[2])/(r[1]*r[2]*H),e=estudo
 const semDado='sem limite legal'
 return {
  dimensoes:[num(r[1])+' × '+num(r[2])+' m',num(e.L,2)+' × '+num(e.W,2)+' m',semDado],
  area:[num(r[1]*r[2],0)+' m² por piso · '+num(r[1]*r[2]*r[3],0)+' m² no total',num(e.A/e.nf,0)+' m² por piso · '+num(e.A,0)+' m² no total','depende do programa'],
  pisos:[String(r[3]),String(e.nf),'depende do plano municipal'],
  altura:[num(r[4],2)+' m entre pisos · '+num(H,1)+' m no total',num(e.H,2)+' m entre pisos · '+num(e.H*e.nf,1)+' m no total',semDado],
  vidro:[num(100*vidro(r),0)+' % das fachadas (média)',num(100*e.wwr,0)+' % das fachadas'+(e.wwrHipotese?' (hipótese da app)':''),'referência: vidro a sul 17 % da área do piso (Hyde, clima mediterrânico)'],
  av:[num(av,2)+' m⁻¹ (volume simples, isolado)',num(e.av,3)+' m⁻¹','quanto menor, menos troca de calor; sem limite legal'],
  isolamento:['sem valor medido na app','o que escolher em Parâmetros',hoje?'parede U ≤ '+num(hoje.parede,2)+' · cobertura U ≤ '+num(hoje.cobertura,2)+' W/(m²·K) · '+hoje.vaos:'limites só para Portugal'],
  orientacao:['eixo do modelo '+num(r[6],0)+'°',e.eixo==null?'por calcular':'eixo '+num(e.eixo,0)+'°','fachada principal perto de sul (eixo este–oeste)']
 }[k]
}
async function hojeEm(lat,lon){
 const P=(window.FormaRegras||[]).find(p=>p.id==='PT'),regiao=P?.cobre(lat,lon);if(!regiao)return null
 try{
  const [g,alt]=await Promise.all([fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=pt&lat='+lat.toFixed(4)+'&lon='+lon.toFixed(4)).then(r=>r.json()),
   fetch('https://api.open-meteo.com/v1/elevation?latitude='+lat.toFixed(4)+'&longitude='+lon.toFixed(4)).then(r=>r.json()).then(j=>j.elevation?.[0]).catch(()=>null)])
  const a=g.address||{},c=[a.city,a.town,a.municipality,a.county,a.village].filter(Boolean)
  const reg=P.divisoes(regiao).find(x=>c.some(n=>sem(n)===sem(x[0])));if(!reg)return null
  const m=P.avalia(reg[1],Number.isFinite(alt)?alt:100,'habitacao');if(!m)return null
  return {parede:m.umax('parede'),cobertura:m.umax('cobertura'),vaos:m.vaos.replace(/^Vãos: /,'vãos '),onde:m.titulo,semAltitude:!Number.isFinite(alt)}
 }catch(e){return null}
}
async function responder(q,k,api){
 const r=api.arq()[k],e=api.estudo(),lugar=r[12]?.[0]
 const node=api.message('Projeto','A juntar os valores…'),diz=t=>{node.childNodes[node.childNodes.length-1].textContent=t}
 const hoje=q.dados.includes('isolamento')?await hojeEm(lugar?lugar[2]:e.lat,lugar?lugar[3]:e.lon):null
 const blocos=q.dados.map(d=>{const [a,b,c]=linha(d,r,e,hoje);return DADOS[d][0]+'\n  Arquétipo: '+a+'\n  Estudo atual: '+b+'\n  Edifício de hoje: '+c})
 diz(r[0]+'\n\n'+blocos.join('\n\n')+(hoje?'\n\nLimites: Portaria 138-I/2021, habitação, '+hoje.onde+(hoje.semAltitude?' (altitude assumida de 100 m)':'')+'.':'')+'\nArquétipo: valores do modelo da app, não um levantamento de um edifício concreto.')
 const host=api.box(node,'models')
 Object.keys(DADOS).filter(d=>!q.dados.includes(d)||q.dados.length>1).forEach(d=>api.option(host,DADOS[d][0],()=>responder({...q,dados:[d]},k,api)))
}
window.dadoModelo=(texto,api)=>{
 const arq=api.arq(),q=ler(texto,arq);if(!q)return false
 const chaves=q.chaves.length?q.chaves:[api.atual()].filter(k=>arq[k])
 if(chaves.length===1){responder(q,chaves[0],api);return true}
 const lista=chaves.length?chaves:api.perto().filter(k=>arq[k]).slice(0,8)
 const node=api.message('Projeto','De que modelo?'),host=api.box(node,'models')
 lista.slice(0,10).forEach(k=>api.option(host,arq[k][0],()=>responder(q,k,api)))
 return true
}
window.lerModelo=ler
})();

/* Perguntas sobre o que está à volta (serviços, vegetação, ruído) e sobre o diagrama psicrométrico. */
(()=>{
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const num=(v,d=0)=>Number(v).toLocaleString('pt-PT',{maximumFractionDigits:d})
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
const TEMAS=[['psi',/psicrom|horas?( do ano)? (sao |de )?conforto|conforto termico|(medidas|estrategias) passivas|cada hora/],
 ['ruido',/\bruido\b|barulh|decibeis/],
 ['verde',/vegetacao|(espacos?|zonas?|areas?) verdes?|\bverde\b|arvores|\bparques?\b|jardins?|(ha|perto d\w) (agua|rio)\b/],
 ['serv',/servicos|equipamentos|\bescolas?\b|farmacias?|hospita|centro de saude|comercio|\blojas?\b|supermercad|restaurantes?|\bcafes?\b|transportes?|paragens?|\bmetro (perto|mais proximo)|a (minha )?volta|nas redondezas|\bcontexto\b/]]
const NAO_SITIO=/^(o |a |os |as )?(ano|local|sitio|zona|projeto|lote|terreno|edificio|casa|modelo|fachada|estudo|volta|redondezas|raio|meu|minha|este|esta|neste|nesta|verao|inverno|primavera|outono)\b/
function ler(texto){
 const t=texto.toLowerCase().replace(/[?!.]+\s*$/,'').trim(),s=sem(t)
 if(/^(abre|mostra|mostra-me|ver|quero ver|vai para|muda|explica|o que e|como funciona|poe|mete|faz)\b|separador/.test(s))return null
 const tema=TEMAS.find(([,re])=>re.test(s))?.[0];if(!tema)return null
 const mes=tema==='psi'?MESES.findIndex(m=>new RegExp('\\b'+sem(m)+'\\b').test(s)):-1
 let resto=mes<0?t:t.replace(new RegExp('\\b(?:(?:em|no|na|de|durante)\\s+)?'+MESES[mes]+'(?![a-zà-ú])'),' ')
 const m=resto.match(/(?:^|\s)(?:em|no|na|nos|nas|junto (?:a|ao|à)|(?:perto|volta) (?:de|do|da))\s+(?!volta)(.+)$/)
 let sitio=m?m[1].split(/,|\s+(?:no|na|em)\s+/).map(x=>x.trim()).filter(Boolean).join(', '):''
 if(NAO_SITIO.test(sem(sitio)))sitio=''
 const pergunta=/^(qual|quais|quanto|quanta|quantos|quantas|diz-me|da-me|indica|o que|que|ha|existe|existem|tem|como (e|esta|sao)|onde)\b/.test(s)||/\?\s*$/.test(texto)
 if(!pergunta&&!sitio&&mes<0)return null
 return {tema,sitio,mes}
}

async function ruido(p,diz){
 if(typeof Ambiente==='undefined')throw Error('sem módulo')
 // 1) mapas oficiais: o da CML em Lisboa, os da APA no resto do país
 const cml=await Ambiente.ruidoOficial(p.lon,p.lat)
 if(cml&&cml.lden)return diz(p.nome+' · ruído de tráfego\n\nDia-entardecer-noite (Lden): '+cml.lden+'–'+(cml.lden+5)+' dB(A)\nNoite (Ln): '+cml.ln+'–'+(cml.ln+5)+' dB(A)\nLimites em zona mista: 65 e 55 dB(A) (DL 9/2007).\n\nFonte: Mapa de Ruído de Lisboa 2020, CML.')
 const apa=await Ambiente.ruidoAPA(p.lon,p.lat).catch(()=>null)
 if(apa?.length)return diz(p.nome+' · mapas de ruído oficiais\n\n'+apa.map(x=>x.nome+'\n  Lden: '+(x.lden||'sem dado')+' dB(A) · Ln: '+(x.ln||'sem dado')+' dB(A)').join('\n')+'\nLimites em zona mista: 65 e 55 dB(A) (DL 9/2007).\n\nFonte: APA, SNIAmb.')
 // 2) sem mapa: factos, sem decibéis
 const [e,f]=await Promise.all([Ambiente.envolvente(p.lon,p.lat),Ambiente.fontesProximas(p.lon,p.lat)])
 const vias=e.vias.slice(0,6).map(v=>'  '+v.nome+(v.nome===v.tipo?'':' ('+v.tipo+')')+' · '+v.m+' m · '+(v.v?'limite '+v.v+' km/h':'sem limite registado')+(v.faixas?' · '+v.faixas+' faixa(s)':''))
 diz(p.nome+'\nCaracterização a partir de dados abertos: não é um mapa nem um dado oficial de ruído.\n'+(apa?'Os mapas consultados (CML e APA) não têm valor para este ponto: não dou decibéis.':'O serviço da APA não respondeu, por isso não sei se há mapa oficial aqui. Não dou decibéis.')+
  '\n\nO que está registado num raio de '+e.raio+' m:\n'+(vias.length?'Vias com trânsito:\n'+vias.join('\n'):'Nenhuma via com trânsito automóvel.')+
  '\n'+Ambiente.textoFontes(f)+(e.linha&&e.linha.tipo!=='caminho de ferro'?'\nElétrico ou metro de superfície a '+e.linha.m+' m':'')+'\nObras: '+(e.obras.length?'zona em construção a '+e.obras[0]+' m':'nenhuma registada')+
  '\n\nNão há contagens de trânsito abertas para estas ruas, e as obras temporárias podem não estar registadas. Fonte: OpenStreetMap.')
}
async function verde(p,diz){
 const v=await window.FormaContext287.verde(p.lat,p.lon),pc=x=>num(100*x)+' %'
 diz(p.nome+' · num raio de '+window.FormaContext287.raio+' m\n\nParques, jardins e relvados: '+pc(v.parque)+'\nMata e matos: '+pc(v.bosque)+'\nCampos agrícolas: '+pc(v.cultivo)+'\nÁgua: '+pc(v.agua)+'\n\nFonte: OpenStreetMap, só as áreas desenhadas (árvores de rua isoladas não contam).')
}
async function servicos(p,diz){
 const l=await window.FormaContext287.servicos(p.lat,p.lon)
 diz(p.nome+' · num raio de '+window.FormaContext287.raio+' m\n\n'+l.map(c=>c.nome+': '+(c.total?c.total+' (mais perto a '+c.perto+' m'+(c.qual?', '+c.qual:'')+')':'nenhum registado')).join('\n')+'\n\nDistâncias em linha reta. Fonte: OpenStreetMap.')
}
async function psicro(p,q,diz,node,host,api){
 if(!api.aqui(p)){
  diz(p.nome+'\nO psicrométrico calcula-se com o clima horário do local do estudo (agora: '+api.local().nome+').')
  api.option(host,'Mudar o estudo para '+p.nome.split(',')[0],async()=>{api.ir(p);for(let i=0;i<120&&!api.climaPronto();i++)await new Promise(r=>setTimeout(r,500));responder(q,p,api)})
  return
 }
 for(let i=0;i<40&&!api.climaPronto();i++)await new Promise(r=>setTimeout(r,500))
 if(!api.climaPronto())return diz('O clima deste local ainda não carregou. Volte a perguntar daqui a pouco.')
 let d=await api.dados()
 if(q.mes>=0){
  const idx=[];for(let i=0;i<d.n;i++)if(d.mes[i]===q.mes+1)idx.push(i)
  const corte={};for(const [k,v] of Object.entries(d))corte[k]=k!=='chaves'&&v?.length===d.n?idx.map(i=>v[i]):v
  d={...corte,n:idx.length}
 }
 const g=window.RespostaClima.graficos(d)('balanco');if(!g)return diz('Este clima não traz humidade horária: não há psicrométrico.')
 const periodo=q.mes>=0?MESES[q.mes]:'ano inteiro'
 const frase=x=>q.mes<0?x:x.replace(/do ano/g,'do mês').replace(/por ano/g,'no mês')
 diz(p.nome.split(',')[0]+' · '+periodo+'\n\n'+frase(g.leitura)+'\n\n'+g.lado.linhas.map(l=>l[0].nome+': '+l[1]).join('\n')+'\n\nAr exterior, sem simular o edifício. Fonte do clima: a mesma do separador Clima; zonas do Climate Advisor.')
 const cena=document.createElement('div');cena.style.cssText='display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:8px;border-radius:8px;background:#f4f6ed';node.insertBefore(cena,host)
 window.RespostaClima.monta(cena,{...g,lado:null,titulo:'Carta psicrométrica · '+periodo,sub:'o quadrado cresce com o número de horas',desenha:g.desenha.bind({titulo:g.titulo,leitura:frase(g.leitura)})},()=>320)
 const f=cena.querySelector('figure');f.style.cssText='margin:0;padding:0;width:100%;max-width:none;background:none;border:0'
 f.querySelector('figcaption b').style.setProperty('color','#171c14','important');f.querySelector('figcaption').style.setProperty('color','#4d5647','important')
 ;[-1,0,3,6,9].filter(m=>m!==q.mes).forEach(m=>api.option(host,m<0?'Ano inteiro':MESES[m][0].toUpperCase()+MESES[m].slice(1),()=>responder({...q,mes:m},p,api)))
}

async function responder(q,p,api){
 const node=api.message('Projeto','A consultar os dados…'),alvo=node.childNodes[node.childNodes.length-1],diz=t=>{alvo.textContent=t}
 const host=api.box(node,'models')
 try{
  if(q.tema==='psi')await psicro(p,q,diz,node,host,api)
  else await ({ruido,verde,serv:servicos})[q.tema](p,diz)
  if(q.tema!=='psi')[['serv','Serviços'],['verde','Vegetação e água'],['ruido','Ruído']].filter(x=>x[0]!==q.tema).forEach(([k,n])=>api.option(host,n,()=>responder({...q,tema:k},p,api)))
 }catch(e){diz('Não foi possível obter os dados agora (o serviço não respondeu). Tente daqui a um minuto.');console.warn('Dados do sítio:',e)}
}

window.dadoSitio=(texto,api)=>{
 const q=ler(texto);if(!q)return false
 const aqui={...api.local()}
 if(!q.sitio||sem(q.sitio)===sem(aqui.nome)){responder(q,aqui,api);return true}
 window.lugaresDe(q.sitio).then(l=>{
  if(!l.length){api.message('Projeto','Não encontrei «'+q.sitio+'».');return}
  if(l.length===1)return responder(q,l[0],api)
  const node=api.message('Projeto','Qual destes sítios?'),host=api.box(node,'models')
  l.forEach(p=>api.option(host,p.nome,()=>responder(q,p,api)))
 }).catch(()=>api.message('Projeto','Não foi possível procurar o sítio agora. Tente daqui a um minuto.'))
 return true
}
window.lerSitio=ler
})();
