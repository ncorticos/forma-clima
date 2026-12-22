// Avalia os scripts clássicos do index.html com um DOM falso, para obter typologyLayout27.
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.argv[2],html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const any=()=>{const f=function(){};const store={};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k===Symbol.iterator)return function*(){};if(k==='then')return undefined;if(k==='length')return 0;if(k==='value'||k==='textContent'||k==='innerHTML')return k in store?store[k]:'';if(!(k in store))store[k]=any();return store[k];},set(t,k,v){store[k]=v;return true;},apply(){return any();},construct(){return any();},has(){return true;}});};
const ctx={console:{log(){},warn(){},error(){}},setTimeout:()=>0,setInterval:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},URLSearchParams,URL,TextDecoder,TextEncoder,structuredClone};
Object.assign(ctx,{window:ctx,self:ctx,document:any(),navigator:any(),location:{search:'',hash:'',href:'http://x/'},history:any(),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},addEventListener(){},matchMedia:()=>any(),fetch:()=>new Promise(()=>{}),Worker:function(){return any()},MutationObserver:function(){return any()},ResizeObserver:function(){return any()},IntersectionObserver:function(){return any()},devicePixelRatio:1,indexedDB:any(),caches:any(),speechSynthesis:any(),performance,Image:function(){return any()},DOMParser:function(){return any()},CSS:any(),Option:function(){return any()},getComputedStyle:()=>any()});
for(const x of html.matchAll(/\sid="?([A-Za-z_$][\w$]*)/g))if(!(x[1] in ctx))ctx[x[1]]=any();
vm.createContext(ctx);
const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,errors=[];
while((m=re.exec(html))){const src=m[1].match(/src="([^"?]+)/);if(/type="(module|application)/.test(m[1]))continue;
 let code=m[2];if(src){if(/^https?:|vendor/.test(src[1]))continue;code=fs.readFileSync(path.join(root,src[1]),'utf8');}
 if(code.length>400000&&/define\("shared"/.test(code))continue;
 try{vm.runInContext(code,ctx,{filename:src?src[1]:'inline@'+m.index});}catch(e){errors.push((src?src[1]:m.index)+': '+e.message.slice(0,120));}}
module.exports={ctx,run:c=>vm.runInContext(c,ctx),errors};
