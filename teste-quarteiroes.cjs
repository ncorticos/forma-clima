const assert=require('node:assert/strict');
const fs=require('node:fs');
const Blocks=require('./urban-block-data.js');
const Modules=require('./typology-modules.js');
const catalogue=JSON.parse(fs.readFileSync(require.resolve('./index.html'),'utf8').match(/^const ARQ27=(\{[^\n]+\})$/m)[1]);
function bounds(b){const turn=Math.abs(Math.sin(b.rotation))>.5,l=turn?b.W:b.L,w=turn?b.L:b.W;return [b.u-l/2,b.v-w/2,b.u+l/2,b.v+w/2];}
function verify(d,values){
 const a=Blocks.layout(d,values),boxes=a.buildings.map(bounds);
 assert.ok(a.buildings.length>0&&a.court>=d.minCourt-1e-7);
 for(const b of a.buildings)assert.ok(b.L>0&&b.W>0&&b.floors===values.floors&&b.Z>0);
 for(const [i,B] of boxes.entries()){
  assert.ok(B[0]>=-a.L/2-1e-7&&B[1]>=-a.W/2-1e-7&&B[2]<=a.L/2+1e-7&&B[3]<=a.W/2+1e-7);
  for(const C of boxes.slice(i+1))assert.ok(Math.min(B[2],C[2])-Math.max(B[0],C[0])<1e-7||Math.min(B[3],C[3])-Math.max(B[1],C[1])<1e-7,'Buildings overlap');
 }
 return a;
}
for(const key of Object.keys(Blocks.keys)){
 const d=Blocks.definition(key,catalogue[key]),start=Blocks.initial(d);verify(d,start);
 for(const [field,value] of [['length',start.length*1.35],['width',start.width*1.4],['depth',start.depth*.8],['count',start.count+2],['ratio',1.8],['floors',3]]){
  const state=Blocks.normalize(d,start,field,value);verify(d,state);
 }
}
const d=Blocks.definition('pt-pombalino',catalogue['pt-pombalino']),ref=verify(d,Blocks.initial(d));
assert.equal(ref.buildings.filter(b=>b.variant==='corner').length,4);
assert.equal(ref.buildings.filter(b=>b.variant==='mid').length,6);
assert.equal(ref.buildings.filter(b=>b.variant==='closure').length,2);
assert.equal(ref.court,3);assert.equal(ref.L,73.2);assert.equal(ref.W,27);
const roofs=Modules.tesouroPlanes(10,5,3,42),area=pts=>Math.abs(pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-p[1]*q[0];},0))/2;
assert.equal(roofs.length,8);assert.ok(Math.abs(roofs.reduce((s,p)=>s+area(p.points),0)-50)<1e-7);
console.log(`Urban models: ${Object.keys(Blocks.keys).length} catalogue variants, original Pombaline dimensions, roofs and adjustable layouts without overlaps verified.`);
