const assert=require('node:assert/strict'),fs=require('node:fs');
const F=require('./typology-features.js'),M=require('./typology-modules.js');
const catalogue=JSON.parse(fs.readFileSync(require.resolve('./index.html'),'utf8').match(/^const ARQ27=(\{[^\n]+\})$/m)[1]);
for(const key of F.keys)assert.ok(catalogue[key],'Traço sem tipo no catálogo: '+key);
let count=0;
for(const key of F.keys)for(const ratio of [1,1.6,3]){
 const r=catalogue[key],area=r[1]*r[2],L=Math.sqrt(area*ratio),W=area/L,Z=r[3]*r[4];
 const front={du:L,dv:0,normal:[0,-1],windows:[{door:true}]};
 const f=F.features({archKey:key,L,W,Z,floors:r[3],style:M.style('gen',key,r[0]),edges:[front]});
 for(const p of f.prims){const n=p.t==='poly'?p.pts.flat():p.t==='line'?[...p.a,...p.b,p.r]:[p.u,p.v,p.z0,p.z1,p.r0,p.r1];assert.ok(n.every(Number.isFinite),key+' '+ratio);count++;}
}
console.log(`Traços tipológicos: ${F.keys.length} tipos, 3 rácios, ${count} peças finitas.`);
