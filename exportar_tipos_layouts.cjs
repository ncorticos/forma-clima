const X=require('./exportar_tipos_extrair.cjs'),fs=require('fs');
const out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const keys=JSON.parse(X.run('JSON.stringify(Object.keys(ARQ27))')),bad=[];
for(const k of keys){try{
 const s=X.run(`(()=>{const k=${JSON.stringify(k)},r=ARQ27[k];arch27=k;roofOv27=null;const a={id:r[5]==='L'?2:0,L:r[1],W:r[2],Z:r[3]*r[4],floors:r[3],angle:archAngle27(r),az:r[6],arch:r,archKey:k,sci:false};if(k==='pt-casa-judeus')Object.assign(a,{angle:88,az:178,sci:true});return JSON.stringify(typologyLayout27(a,archEnv27(a)))})()`);
 fs.writeFileSync(out+'/'+k+'.json',s);}catch(e){bad.push(k+': '+e.message)}}
console.log(keys.length,'falhas',bad.length,bad.slice(0,6));
