const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const context = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'modelos/pombalino-gaveto-vaos.js'),'utf8'),context);
const source = context.window.GavetoOpenings;
const close = (a,b,tolerance=1e-4) => assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`);
const area = ring => Math.abs(ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0))/2;
const signedCross = (a,b,p) => (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const counts = [8,9,9,9,9,3], areas = [26.16679,15.26616,15.26616,11.28034,11.78136,8.6805];
assert.equal(source.openings.length,47);
for(let floor=1;floor<=6;floor++){
  const openings=source.openings.filter(w=>w.floor===floor);
  assert.equal(openings.length,counts[floor-1]);
  close(openings.reduce((sum,w)=>sum+w.clearArea,0),areas[floor-1]);
  for(const w of openings){
    close(area(w.outline),w.grossArea);
    close(w.panes.reduce((sum,ring)=>sum+area(ring),0),w.clearArea);
    assert.ok(w.clearArea>0&&w.clearArea<w.grossArea);
    for(const pane of w.panes){
      assert.ok(area(pane)>0);
      for(const point of pane){
        assert.ok(w.outline.every((a,k)=>signedCross(a,w.outline[(k+1)%w.outline.length],point)>-2e-5),'A pane leaves the source glass outline');
      }
    }
  }
}
assert.ok(source.openings.filter(w=>w.floor===4).every(w=>w.outline.length>4),'Arched glazing must retain its profile');
assert.equal(new Set(source.openings.filter(w=>w.floor===6).map(w=>`${w.face}/${w.plane}`)).size,3);
close(source.levels[0].base,.02);close(source.levels[1].base,4.02);close(source.levels[5].base,18.02);
console.log('Blender glazing: 47 openings, six slab levels, net pane polygons and arched profiles verified.');
