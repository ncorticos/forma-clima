// Acabamentos de leitura: separadores no telemóvel, legendas longas recolhidas e uso sem rede.
(()=>{
const css=document.createElement('style');
css.textContent=`@media(max-width:700px){body header nav{display:flex!important;flex-wrap:nowrap;overflow-x:auto;gap:4px!important;scrollbar-width:none;scroll-snap-type:x proximity;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent)}body header nav a{flex:0 0 auto;white-space:nowrap;scroll-snap-align:start}body header nav a:last-child{margin-right:36px}}
.recolhida{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
body .verMais{background:none!important;border:0!important;min-height:0;padding:6px 0;font:inherit;font-size:12px;color:inherit;text-decoration:underline;cursor:pointer}
.certeza{font-size:12px;margin-top:4px}
#avisoDados{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:auto;padding:10px 14px;border-radius:8px;background:#2b2a20;color:#f4f0d8;font:13px/1.4 system-ui}`;
document.head.append(css);
function tipoDe(src){
 const n=src.split('?')[0].split('/').pop().replace('.jpg','');
 if(src.includes('modelos/tipos/'))return n;
 const m=n.match(/^(pombalino|gaioleiro|porto)-(gaveto|intercalar)/);
 if(m)return 'pt-'+(m[1]==='porto'?'porto-esguia':m[1])+(m[2]==='gaveto'?'-gaveto':'');
 return n.startsWith('lisboa-patio')?'pt-lisboa-patio':'';
}
function recolher(){
 for(const f of document.querySelectorAll('figure:not([data-certeza])')){
  const src=f.querySelector('img')?.getAttribute('src')||'';if(!src.startsWith('modelos/'))continue;f.dataset.certeza=1;
  const c=window.CERTEZA?.[tipoDe(src)],d=document.createElement('details');d.className='certeza';
  d.innerHTML='<summary>O que é certo e o que é ilustrativo</summary>'+(c?'<p><b>Planta e medidas · '+c[0]+':</b> '+c[1]+'.</p><p><b>Forma e materiais · '+c[2]+':</b> '+c[3]+'.</p>':'')+'<p><b>Ilustrativo:</b> escadas, alpendres, muros, anexos, pavimentos, vegetação, vizinhos e o desenho das telhas.</p><p><a href="modelos/tipos/CERTEZA.csv" download>Tabela dos 119 tipos (CSV)</a></p>';
  f.append(d);
 }
 for(const c of document.querySelectorAll('figcaption:not([data-lida])')){
  if(!c.offsetParent)continue;c.dataset.lida=1;
  if(c.textContent.length<220)continue;
  const b=document.createElement('button');b.type='button';b.className='verMais';b.textContent='Ver legenda e fontes';b.setAttribute('aria-expanded','false');
  c.classList.add('recolhida');c.after(b);
  b.onclick=()=>{const fechada=c.classList.toggle('recolhida');b.textContent=fechada?'Ver legenda e fontes':'Recolher';b.setAttribute('aria-expanded',String(!fechada));};
 }
}
let marcado;new MutationObserver(()=>{clearTimeout(marcado);marcado=setTimeout(recolher,200);}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style','open']});recolher();
function mostrarAtivo(){document.querySelector('header nav a[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});}
addEventListener('hashchange',()=>setTimeout(mostrarAtivo,100));
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('sw.js').catch(()=>{});
 navigator.serviceWorker.addEventListener('message',({data})=>{
  if(data?.tipo!=='dados-guardados')return;
  let a=document.getElementById('avisoDados');if(!a){a=document.createElement('div');a.id='avisoDados';a.setAttribute('role','status');document.body.append(a);}
  a.textContent='Serviço de dados indisponível: a mostrar a resposta guardada'+(data.data?' de '+new Date(data.data).toLocaleDateString('pt-PT'):'')+'.';
  clearTimeout(a.t);a.t=setTimeout(()=>a.remove(),9000);
 });
}
})();
