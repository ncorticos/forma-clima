const assert = require('node:assert/strict');
const fs = require('node:fs');
const Modules = require('./typology-modules.js');

const plans = [ ['1'], ['1111','1001','1001','1111'], ['100','100','111'],
  ['101','101','111'], ['101','111','101'], ['111','010','010'] ];
const projectedArea = points => Math.abs(points.reduce((sum, p, i) => {
  const q = points[(i+1)%points.length];
  return sum+p[0]*q[1]-p[1]*q[0];
},0))/2;
for (const rows of plans) {
  const pattern = {nx:rows[0].length, ny:rows.length, cells:[]};
  rows.forEach((row,j)=>[...row].forEach((value,i)=>{if(value==='1')pattern.cells.push({i,j});}));
  for (const ratio of [1,1.3,1.8,3]) {
    const W = Math.sqrt(600/ratio), L = W*ratio, H = 9;
    const area = 600*pattern.cells.length/(pattern.nx*pattern.ny);
    for (const n of [0,1,2,3,4]) {
      const planes = Modules.wingPlanes(pattern,L,W,H,n,32);
      assert.ok(Math.abs(planes.reduce((s,p)=>s+projectedArea(p.points),0)-area)<1e-8);
      for (const face of planes) for (const [u,v,z] of face.points) {
        assert.ok(Modules.roofHeight(planes,u,v,H)>=z-1e-6);
      }
      if(n===0)assert.equal(Modules.roofBands(planes,H).length,0);
      else assert.ok(Modules.roofBands(planes,H).every(b=>b.top>b.base&&b.base>=H&&projectedArea(b.ring)>0));
    }
  }
}
for(const [L,W] of [[13.4,20.9],[17,23],[9,20],[24,12]])for(const corner of [false,true]){
  const planes=Modules.mansardPlanes(L,W,16,corner,15);
  assert.equal(planes.length,corner?6:4);
  assert.ok(Math.abs(planes.reduce((s,p)=>s+projectedArea(p.points),0)-L*W)<1e-8);
  assert.ok(planes.flatMap(p=>p.points).every(([u,v,z])=>Modules.roofHeight(planes,u,v,16)>=z-1e-6));
  const style=Modules.style('urb','pt-gaioleiro');
  const chimneys=Modules.chimneyLayout(style,[{u0:-L/2,u1:L/2,v0:-W/2,v1:W/2}],L,W,16,planes);
  assert.ok(chimneys.length&&chimneys.every(c=>c.type==='brick'&&c.z1>c.z0));
}
for(const [L,W] of [[6,15],[6.5,15],[4,24],[10,10],[15,6]]){
  const pattern={nx:1,ny:1,cells:[{i:0,j:0}]},Z=13,slope=32;
  const roof=Modules.wingPlanes(pattern,L,W,Z,4,slope);
  assert.equal(roof.length,4);
  assert.ok(Math.abs(roof.reduce((sum,p)=>sum+projectedArea(p.points),0)-L*W)<1e-8);
  assert.ok(Math.abs(Modules.roofHeight(roof,0,0,Z)-Z-Math.min(L,W)/2*Math.tan(slope*Math.PI/180))<1e-7);
  const lantern=Modules.portoLantern(L,W,Z,roof);assert.ok(lantern.radius>0&&lantern.eave>lantern.base&&lantern.top>lantern.eave);
  const front={porto:'intercalar',street:true,length:L,wwr:.32,entry:true,pitch:2,widthLimit:1.05};
  const rows=Modules.vernacular(L,4,3.25,front,'urb');assert.equal(rows[0].filter(w=>w.door).length,1);
  assert.ok(Modules.vernacular(W,4,3.25,{...front,party:true},'urb').every(row=>row.length===0));
}
assert.equal(Modules.style('gen','pt-espigueiro').chimney,null);
assert.equal(Modules.style('gen','pt-alg-acoteia').chimney,'algarvia');
assert.equal(Modules.style('gen','pt-alentejo').chimney,'large');
assert.equal(Modules.style('gen','az-integrada').chimney,'azorean');
for(const target of [.1,.2,.4,.7])for(const entry of [false,true]){
  const short=Modules.generic(8,entry,target,2,6),long=Modules.generic(24,entry,target,2,6);
  assert.ok(long.n>short.n);
  for(const length of [3,8,24])for(const floors of [1,2,6]){
    const result=Modules.generic(length,entry,target,floors,3*floors);
    for(const w of result.windows){
      assert.ok(w.t>=0&&w.r<=1&&w.r>w.t&&w.top>w.bottom&&w.top<=3*floors);
      assert.ok((w.r-w.t)*length<=1.95+1e-7);
      if(w.m===0&&result.door&&w.bottom<result.door.top)assert.ok(w.r<=result.door.t||w.t>=result.door.r);
    }
    if(floors>1)assert.equal(result.windows.filter(w=>w.m===floors-1).length,result.n);
  }
}
const catalogue = JSON.parse(fs.readFileSync(require.resolve('./index.html'),'utf8').match(/^const ARQ27=(\{[^\n]+\})$/m)[1]);
let count=0;
for(const [key,r] of Object.entries(catalogue)){
  if(key==='pt-pombalino-gaveto')continue;
  const cls=/pombalino|gaioleiro|^pt-porto-esguia/.test(key)?'urb':/saloi|torreada/.test(key)?'sal':'gen';
  for(let j=0;j<4;j++){
    const length=j%2?r[2]:r[1],pitch=Modules.facadePitch(length,r[11][j]),widthLimit=Math.max(.65,Math.min(cls==='urb'?1.5:cls==='sal'?1.10:1.35,r[10][j]*pitch/(cls==='urb'?.62:cls==='sal'?.45:.55)*1.35));
    const facade={length,pitch,widthLimit,wwr:r[10][j],entry:j===2};
    for(const scale of [.5,1,2,3]){
      const l=length*scale;
      for(const floors of [1,3,5]){
        const rows=Modules.vernacular(l,floors,r[4],facade,cls);
        assert.equal(rows.length,floors);
        for(const [floor,row] of rows.entries())for(const w of row){
          assert.ok(w.width>0&&w.height>0&&w.cx-w.width/2>=-1e-8&&w.cx+w.width/2<=l+1e-8);
          assert.ok(w.bottom>=floor*r[4]-1e-8&&w.bottom+w.height<=(floor+1)*r[4]+1e-8);
          if(!w.door)assert.ok(w.width<=widthLimit+1e-8);
        }
        count++;
      }
    }
  }
}
console.log(`Modular typologies: six plan families, five roof types, ${Object.keys(catalogue).length-1} catalogue entries and ${count} facade configurations verified.`);
