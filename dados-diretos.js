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
 const r=await json('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=pt&q='+encodeURIComponent(q))
 const vistos=[]
 for(const x of r){const p={nome:x.display_name.split(',').slice(0,3).join(',').trim(),lat:+x.lat,lon:+x.lon};if(!vistos.some(v=>v.nome===p.nome||Math.hypot(v.lat-p.lat,v.lon-p.lon)<.2))vistos.push(p)}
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
})()
