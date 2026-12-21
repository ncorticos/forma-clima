const assert = require('node:assert/strict');
(async () => {
  const {streetBands,pombalinoPaving} = await import('./pombalino-paving.js');
  const area = r => (r[2]-r[0])*(r[3]-r[1]);
  const extension = 1.90 + .16 + 3.20;
  for(const type of ['gaveto','intercalar'])for(const ratio of [1,1.3,2,3]){
    const L=12.7*Math.sqrt(ratio),W=12.7/Math.sqrt(ratio),sides=type==='gaveto'?['east','south']:['south'];
    const bands=streetBands([-L/2,-W/2,L/2,W/2],sides),rects=Object.values(bands).flat();
    const total=rects.reduce((sum,r)=>sum+area(r),0);
    assert.ok(Math.abs(total-((L+(type==='gaveto'?extension:0))*(W+extension)-L*W))<1e-8);
    assert.ok(rects.every(r=>r[1]>=W/2||r[3]<=-W/2||r[0]>=L/2||r[2]<=-L/2));
    const model=pombalinoPaving({L,W,pombalino:type});
    assert.equal(model.children.length,4);
    assert.ok(model.children.every(m=>m.material.userData.surfaceRole==='street'));
    assert.ok(model.children[3].geometry.getAttribute('position').count>0);
    model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }
  const court={start:-7,end:7,width:3},paving=pombalinoPaving({L:14,W:12,pombalino:'intercalar',court},false);
  assert.equal(paving.children.length,2);assert.equal(paving.userData.streetBase,false);
  const pos=paving.children[1].geometry.getAttribute('position');for(let i=0;i<pos.count;i++)assert.ok(pos.getX(i)>=-9&&pos.getX(i)<=-6&&pos.getZ(i)>=-7&&pos.getZ(i)<=7);
  const ring=Object.values(streetBands([-14.8,-21.95,14.8,21.95],['north','south','east','west'])).flat();
  assert.ok(Math.abs(ring.reduce((sum,r)=>sum+area(r),0)-((29.6+2*extension)*(43.9+2*extension)-29.6*43.9))<1e-8);
  console.log('Portuguese paving: disjoint metric bands, correct street faces, curb and half roadway at four aspect ratios.');
})().catch(error=>{console.error(error);process.exitCode=1;});
