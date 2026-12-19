// Verificações do módulo ambiente.js: emissão CNOSSOS, Lden e estatísticas do ar.
const fs=require('fs'),assert=require('assert')
const el=()=>({style:{},dataset:{},append(){},insertBefore(){},addEventListener(){},querySelector:()=>el(),parentElement:null,querySelectorAll:()=>[],setAttribute(){}})
const document={createElement:el,head:el(),querySelector:()=>{const e=el();e.parentElement=el();return e}}
const A=new Function('document','location','setInterval','setTimeout','pinPoint',fs.readFileSync(__dirname+'/ambiente.js','utf8')+';return Ambiente')(document,{hash:''},()=>0,()=>0,null)
assert(Math.abs(A.lden(60,55,50)-60)<1e-9,'Lden de 60/55/50 é 60')
const total=b=>10*Math.log10(b.reduce((s,l)=>s+10**(l/10),0))
const slow=total(A.linePower('service',30,0,false)),fast=total(A.linePower('service',80,0,false)),busy=total(A.linePower('small',30,0,false))
assert(fast>slow&&busy>slow,'mais velocidade ou mais tráfego = mais emissão')
// quadruplicar o tráfego com a mesma composição soma 6 dB
A.traffic.dead.q=[100,100,100];A.traffic.service.q=[400,400,400];A.traffic.service.p=A.traffic.dead.p
assert(Math.abs(total(A.linePower('service',50,0,false))-total(A.linePower('dead',50,0,false))-10*Math.log10(4))<1e-9)
const open={at:()=>0},wall={at:(u,v)=>v>-10&&v<-6?12:0}
const src=[{u:0,v:0,p:[0,1,2].map(()=>Array(8).fill(1e8))}]
const near=A.receive(0,-20,src,open)[0],far=A.receive(0,-40,src,open)[0],behind=A.receive(0,-20,src,wall)[0]
assert(near-far>5&&near-far<7,'duplicar a distância ≈ −6 dB')
assert(near-behind>10,'um edifício no caminho atenua')
const hourly={pm2_5:Array(24*365).fill(8)}
const s=A.statistics(hourly).pm2_5;assert(s.annual===8&&s.p99===8)
// PT-TM06: a origem da projeção é (0, 0) e um grau de latitude mede cerca de 111 km
assert(Math.hypot(...A.tm06(-8.133108333333334,39.66825833333333))<.001)
assert(Math.abs(A.tm06(-8.133108333333334,40.66825833333333)[1]-111035)<100)
console.log('Ambiente: emissão '+slow.toFixed(1)+' dB/m · 20 m '+near.toFixed(1)+' dB · atrás de edifício '+behind.toFixed(1)+' dB · passou.')
