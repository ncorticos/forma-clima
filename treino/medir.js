/* Mede a conversa da app com as frases de teste, sem rede (colar na consola, com a app aberta num servidor local).
   Devolve quantas frases dão a ação certa, por função, e quantas ficam à espera do modelo de IA. */
(async()=>{
 const casos=await (await fetch('treino/'+(window.__conjunto||'teste.json'))).json()
 const real=window.fetch;window.fetch=(u,o)=>String(u).startsWith('http')?Promise.reject(Error('sem rede')):real(u,o)
 window.alert=()=>{}
 const log=document.getElementById('historyAI'),q=document.getElementById('q'),form=document.getElementById('search')
 const dorme=ms=>new Promise(r=>setTimeout(r,ms))
 const ocupado=()=>document.getElementById('statusAI').textContent.startsWith('A responder')
 const envia=async t=>{q.value=t;form.requestSubmit();await dorme(120);while(ocupado())await dorme(150)}
 const prepara=envia
 const estado=()=>({city,nf,A:+area.value,H:+level.value,manual,chosen,view})
 const limpa=()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Limpar conversa')?.click()
 const res=[]
 const F={bloco:'0',patio:'1',L:'2',U:'3',H:'4',T:'5'}
 for(const c0 of casos){
  const c={...c0,a:c0.a||''};if(c.f==='forma'&&c.a in F)c.a=F[c.a]
  window.__feito=res.length
  limpa()
  await prepara('estuda Lisboa com 3 pisos')  // com números vai pelas regras, sem gastar o modelo
  area.value=600;level.value=3;manual=null;chosen=0;view=1;nf=3;fixedFloors=3
  if(c.f==='forma'&&c.a==='0'){chosen=1}
  if(c.f==='repor_orientacao')manual=40
  if(c.f==='desfazer')await prepara('quero 4 pisos')
  if(c.f!=='desfazer')limpa()
  const a=estado(),h=location.hash
  if(c.f==='rodar')manual=40
  await envia(c.t)
  const b=estado(),txt=log.innerText,bot=[...log.children].filter(n=>!n.classList.contains('you')).map(n=>n.innerText).join('\n')
  const botoes=!!log.querySelector('.models button'),ia=/Ative a IA|modelo ainda está a carregar/.test(txt)
  const num=+c.a,perto=(x,y)=>Math.abs(x-y)<.6
  const certo={
   modelos:()=>botoes&&(!c.a||b.city.startsWith(c.a)),
   mundo:()=>b.city.startsWith(c.a),
   local:()=>b.city.startsWith(c.a),
   pisos:()=>b.nf===num,pisos_mais:()=>b.nf===a.nf+1,pisos_menos:()=>b.nf===a.nf-1,
   area:()=>perto(b.A,num),area_pct:()=>perto(b.A,a.A*num),altura:()=>b.H===num,
   rodar:()=>b.manual===(40+num+180)%180,eixo:()=>b.manual===num,repor_orientacao:()=>b.manual===null,
   forma:()=>b.chosen===num&&!ia,
   modo:()=>b.view===['solar','bio','vern'].indexOf(c.a)&&(c.a!=='bio'||/bioclim/i.test(document.getElementById('badge').textContent)),
   comparar:()=>(bot.match(/A\/V/g)||[]).length>1&&!ia,
   desfazer:()=>b.nf===3,
   resumo:()=>/m²/.test(bot)&&b.nf===a.nf&&b.A===a.A&&!ia,
   explicar:()=>!ia&&new RegExp({orientacao:'eixo|azimute|orienta',compacidade:'A/V|compac|forma',ventilacao:'vento|ventil',clima:'°C|clima|precipita|chuva'}[c.a],'i').test(bot),
   separador:()=>location.hash==='#'+c.a&&(h!==location.hash||c.a==='lab'),
   outro:()=>JSON.stringify(a)===JSON.stringify(b)&&location.hash===h
  }[c.f]()
  res.push({...c,ok:!!certo,ia})
  if(location.hash!==h)history.replaceState(null,'',h||location.pathname)
 }
 window.fetch=real
 const por={};for(const r of res){const p=por[r.f]??={n:0,ok:0,ia:0};p.n++;p.ok+=r.ok;p.ia+=r.ia}
 window.__medida={total:res.length,ok:res.filter(r=>r.ok).length,ia:res.filter(r=>r.ia).length,por,falhas:res.filter(r=>!r.ok).map(r=>r.t+' → '+r.f+'|'+r.a+(r.ia?' [IA]':''))}
 return window.__medida
})()
