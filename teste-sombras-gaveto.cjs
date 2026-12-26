const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const Shade=require('./gaveto-shade.js');
const context={window:{}};
for(const f of ['pombalino-gaveto-vaos.js','pombalino-gaveto-sombras.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'modelos',f),'utf8'),context);
const openings=context.window.GavetoOpenings,geometry=context.window.GavetoShadingGeometry;
assert.equal(geometry.sourceSha256,openings.sourceSha256);
assert.ok(geometry.parts.some(p=>p.kind==='sacada')&&geometry.parts.some(p=>p.kind==='beiral / cornija')&&geometry.parts.some(p=>p.kind==='beiral de trapeira'));
const parts=Shade.prepare(geometry.parts);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Independent 3-D Möller–Trumbore ray/triangle intersection.
function intersects(origin,direction,triangle){
  const [a,b,c]=triangle,e1=sub(b,a),e2=sub(c,a),h=cross(direction,e2),det=dot(e1,h);
  if(Math.abs(det)<1e-10)return false;
  const inv=1/det,t=sub(origin,a),u=inv*dot(t,h);if(u<0||u>1)return false;
  const q=cross(t,e1),v=inv*dot(direction,q);if(v<0||u+v>1)return false;
  return inv*dot(e2,q)>1e-6;
}
const triangles=parts.map(part=>({part,triangles:part.faces.flatMap(face=>face.slice(1,-1).map((v,i)=>[part.vertices[face[0]],part.vertices[v],part.vertices[face[i+2]]]))}));
function contains(p,ring){return ring.every((a,i)=>{const b=ring[(i+1)%ring.length];return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=-1e-8;});}
let checked=0,shaded=0;
for(const opening of openings.openings){
  const edge=opening.face===0?{A:[-7.8,opening.plane],du:15.6,dv:0,length:15.6,inward:[0,1]}:{A:[opening.plane,-6.35],du:0,dv:12.7,length:12.7,inward:[-1,0]};
  const offset=opening.face===0?edge.A[0]:edge.A[1],scale=edge.length;
  const points=opening.outline.map(([s,z])=>[(s-offset)/scale,z]);
  const pBounds=ring=>({points:ring,t:Math.min(...ring.map(p=>p[0])),r:Math.max(...ring.map(p=>p[0])),bottom:Math.min(...ring.map(p=>p[1])),top:Math.max(...ring.map(p=>p[1]))});
  const w={...pBounds(points),panes:opening.panes.map(r=>pBounds(r.map(([s,z])=>[(s-offset)/scale,z]))),clearArea:opening.clearArea};
  const selected=Shade.candidates(parts,edge),ids=new Set(selected.map(p=>p.id)),independent=triangles.filter(t=>ids.has(t.part.id));
  const samples=Shade.samples(w,edge,3);assert.ok(Math.abs(samples.reduce((a,p)=>a+p.area,0)-w.clearArea)<1e-7);
  for(const angle of [-.61,.12,.53])for(const altitude of [.25,.72,1.22]){
    const outward=edge.inward.map(v=>-v),sx=outward[0]*Math.cos(angle)-outward[1]*Math.sin(angle),sy=outward[0]*Math.sin(angle)+outward[1]*Math.cos(angle),slope=Math.tan(altitude),dir=[sx,sy,slope];
    const lit=Shade.sunlitPanes(selected,edge,w,dir),litArea=lit.reduce((sum,p)=>sum+Shade.area(p.points)*edge.length,0);
    assert.ok(litArea<=w.clearArea+1e-4&&litArea>=0);
    // Use centers of individual convex clear panes, which cannot fall inside a mullion.
    for(const pane of w.panes.filter((_,i)=>i%Math.max(1,Math.floor(w.panes.length/4))===0)){
      const p=pane.points.reduce((sum,q)=>[sum[0]+q[0]/pane.points.length,sum[1]+q[1]/pane.points.length],[0,0]);
      const origin=[edge.A[0]+edge.du*p[0],edge.A[1]+edge.dv*p[0],p[1]];
      const hit=independent.some(o=>o.triangles.some(t=>intersects(origin,dir,t)));
      const intervals=Shade.blockedIntervals(selected,origin,sx,sy,0,slope-.00001,slope+.00001),blocked=intervals.some(([lo,hi])=>slope>=lo&&slope<=hi);
      assert.equal(blocked,hit,`ray/interval ${opening.id} ${angle}/${altitude}`);
      assert.equal(lit.some(q=>contains(p,q.points)),!hit,`mask/ray ${opening.id} ${angle}/${altitude}`);
      checked++;if(hit)shaded++;
    }
  }
}
assert.ok(shaded>0&&shaded<checked);
console.log(`Blender self-shading: ${parts.length} opaque meshes, ${checked} independent ray/triangle comparisons, ${shaded} shaded rays.`);
// On the south façade below the continuous fifth-storey balcony, the
// high summer sun is blocked while the low winter beam is admitted.
function southFraction(floor,altitude){
  let lit=0,total=0;
  for(const w of openings.openings.filter(w=>w.face===1&&w.floor===floor)){
    const edge={A:[w.plane,-6.35],du:0,dv:12.7,length:12.7,inward:[-1,0]};
    const normalise=ring=>ring.map(([a,z])=>[(a+6.35)/edge.length,z]);
    const data=points=>({points,t:Math.min(...points.map(p=>p[0])),r:Math.max(...points.map(p=>p[0])),bottom:Math.min(...points.map(p=>p[1])),top:Math.max(...points.map(p=>p[1]))});
    const aperture={...data(normalise(w.outline)),panes:w.panes.map(r=>data(normalise(r)))};
    const angle=altitude*Math.PI/180;
    lit+=Shade.sunlitPanes(Shade.candidates(parts,edge),edge,aperture,[Math.cos(angle),0,Math.sin(angle)]).reduce((sum,p)=>sum+Shade.area(p.points)*edge.length,0);
    total+=w.clearArea;
  }
  return Math.max(0,Math.min(1,lit/total));
}
assert.ok(southFraction(4,28)>.98&&southFraction(4,75)<.02);
console.log('South-facing floor 4: low winter sun admitted, high summer sun blocked by the actual continuous balcony.');
// The whole-building glass visualization shares the same exact shadow masks.
const day=Shade.glazingState(openings,parts,[.258819,0,.965926]);
const winter=Shade.glazingState(openings,parts,[.882948,0,.469472]);
const night=Shade.glazingState(openings,parts,[0,0,-1]);
assert.equal(day.windows.length,47);assert.ok(Math.abs(day.total-88.44131)<1e-5);
assert.equal(night.sunlit,0);assert.ok(night.night&&night.windows.every(w=>!w.lit.length));
assert.ok(day.sunlit<winter.sunlit&&winter.sunlit<day.total);
for(const state of [day,winter])for(const w of state.windows){
  assert.ok(w.litArea>=0&&w.litArea<=w.area+1e-7);
  assert.ok(Math.abs(w.lit.reduce((sum,p)=>sum+Shade.area(p),0)-w.litArea)<1e-4);
  if(w.face===0)assert.equal(w.litArea,0); // south sun is tangent to the east façade
}
console.log(`Glass visualization: ${day.sunlit.toFixed(2)} m² sunlit at high altitude; ${winter.sunlit.toFixed(2)} m² at low altitude; 0 m² at night.`);

// A building volume, courtyard and leafy crown are also geometric obstructions.
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const triangulate=()=>[0,1,2,0,2,3];
const glass={openings:[{id:'sample',face:1,floor:1,plane:0,clearArea:16,outline:rect(-2,.5,2,4.5),panes:[rect(-2,.5,2,4.5)]}]};
const tree={x:5,y:0,tr:1,h:7,r:2,d:.7,w:.25};
const obstacle={h:3,rings:[rect(3,-1,4,1)]};
const env=Shade.environment([obstacle],[tree],triangulate);
assert.equal(env.buildingCount,1);assert.equal(env.treeCount,1);
const slope=.25,ray=[1,0,slope];
const summer=Shade.glazingState(glass,[],ray,env,1),leafless=Shade.glazingState(glass,[],ray,env,0);
assert.ok(summer.treeArea>0&&summer.sunlit>0&&summer.total-summer.sunlit-summer.treeArea>0);
assert.ok(Math.abs(summer.effective-summer.sunlit-summer.treeArea*.3)<1e-6);
assert.ok(Math.abs(leafless.effective-leafless.sunlit-leafless.treeArea*.825)<1e-6);
assert.ok(leafless.effective>summer.effective);
const court={h:8,rings:[rect(3,-3,9,3),rect(4,-2,8,2)],bounds:[3,-3,0,9,3,8]};
// Starting inside a courtyard, a horizontal ray crosses its outer wing only.
assert.equal(Shade.urbanIntervals([court],[5,0,2],1,0).some(([a,b])=>a<=0&&b>=0),true);
assert.equal(Shade.urbanIntervals([court],[5,0,2],1,0,0,3.01,10).length,0);
function crownHit(origin,direction,crown){
  const radii=[crown.r,crown.r,(crown.h-crown.tr)/2],center=[crown.x,crown.y,(crown.h+crown.tr)/2];
  const p=origin.map((v,i)=>(v-center[i])/radii[i]),v=direction.map((d,i)=>d/radii[i]);
  const a=dot(v,v),b=2*dot(p,v),c=dot(p,p)-1,discriminant=b*b-4*a*c;
  return discriminant>1e-8&&(-b+Math.sqrt(discriminant))/(2*a)>1e-6;
}
const urbanTriangles=env.prisms.flatMap(p=>p.faces.flatMap(f=>f.slice(1,-1).map((v,i)=>[p.vertices[f[0]],p.vertices[v],p.vertices[f[i+2]]])));
let contextChecks=0,maskChecks=0;
for(const angle of [-.6,0,.5])for(const alt of [.12,.4,.8,1.3]){
  const sx=Math.cos(angle),sy=Math.sin(angle),k=Math.tan(alt),direction=[sx,sy,k],view=Shade.glazingState(glass,[],direction,env,1).windows[0];
  for(let y=-1.85;y<2;y+=.31)for(let z=.65;z<4.5;z+=.29){
    const origin=[0,y,z],opaque=urbanTriangles.some(t=>intersects(origin,direction,t)),crown=crownHit(origin,direction,tree);
    const open=Shade.subtractIntervals([[0,Infinity]],Shade.urbanIntervals(env.urban,origin,sx,sy)),filtered=Shade.weightedIntervals(open,Shade.treeIntervals(env.trees,origin,sx,sy));
    const expected=opaque?0:crown?.3:1;
    assert.ok(Math.abs(Shade.transmissionAt(filtered,k,1)-expected)<1e-7,`environment ray ${angle}/${alt}/${y}/${z}`);
    const p=[y,z],visible=view.lit.some(q=>contains(p,q)),canopy=view.filtered.find(q=>contains(p,q.points));
    // The projected crown is a 48-sided approximation; independent rays near its edge may differ slightly.
    if(Math.abs((visible?1:canopy?.transmission??0)-expected)<1e-7)maskChecks++;
    contextChecks++;
  }
}
assert.ok(maskChecks/contextChecks>.99);
console.log(`Urban and canopy shadows: ${contextChecks} independent 3-D rays, ${maskChecks} matching projected masks, seasonal transmission verified.`);

// Monthly integration preserves geometric daylight hours, radiation in kWh,
// and illuminance in lux-hours even when the direct beam is zero (cloud cover).
const monthly=Shade.monthlyDirections([
  {u:1,v:0,month:1,slope:.2,radiation:.1,light:19000},
  {u:1,v:0,month:1,slope:.8,radiation:.6,light:65000},
  {u:1,v:0,month:1,slope:.5,radiation:0,light:0},
  {u:1,v:0,month:7,slope:.8,radiation:.7,light:75000}
],4)[1].months;
assert.equal(Shade.monthlyInterval(monthly[0],0,Infinity).hours,3);
const mid=Shade.monthlyInterval(monthly[0],.4,.9);
assert.equal(mid.hours,2);assert.ok(Math.abs(mid.radiation-.6)<1e-10);assert.equal(mid.light,65000);
assert.equal(Shade.monthlyInterval(monthly[6],0,Infinity).hours,1);
assert.equal(Shade.monthlyInterval(monthly[1],0,Infinity).light,0);
console.log('Monthly geometric exposure and independent radiation / illuminance integration verified.');

// The modular building retains the same pane shapes and derives aperture and
// shadow geometry from the very modules that are rendered in the browser.
const Parametric=require('./gaveto-parametric.js');
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'modelos','gaveto-modulos-sombras.js'),'utf8'),context);
const moduleShadows=context.window.GavetoModuleShadows;
for(const ratio of [1,1.25,1.5,2,2.5,3]){
  const W=Math.sqrt(198.12/ratio),L=W*ratio,form={L,W,Z:18,floors:5};
  const layout=Parametric.layout(form,openings,moduleShadows);
  assert.ok(Math.abs(layout.L*layout.W-198.12)<1e-8);
  const count=layout.faces.reduce((sum,f)=>sum+f.count,0);
  assert.equal(layout.openings.filter(w=>w.floor===2).length,count);
  assert.equal(layout.openings.filter(w=>w.floor===6).length,layout.dormers.length);
  assert.equal(new Set(layout.openings.map(w=>w.id)).size,layout.openings.length);
  for(const w of layout.openings){
    const area=w.panes.reduce((sum,p)=>sum+Shade.area(p),0);
    assert.ok(Math.abs(area-w.clearArea)<.001,`pane area ${ratio}/${w.id}`);
    assert.ok(w.clearArea>0&&w.clearArea<=w.grossArea+1e-5);
    assert.ok(w.plane>-(W/2)-1e-8&&w.plane<=L/2+1e-8);
  }
  const state=Shade.glazingState(layout,Shade.prepare(layout.parts),[.7,-.5,.51]);
  assert.ok(state.total>0&&state.sunlit>=0&&state.sunlit<=state.total);
}
const expanded=[198.12,300,450].map(area=>{const W=Math.sqrt(area/3);return Parametric.layout({L:3*W,W,Z:18,floors:5},openings,moduleShadows)});
for(let i=1;i<expanded.length;i++){
  assert.ok(expanded[i].faces[0].count>expanded[i-1].faces[0].count);
  assert.ok(expanded[i].openings.length>expanded[i-1].openings.length);
  assert.ok(expanded[i].dormers.length>=expanded[i-1].dormers.length);
}
console.log('Modular gaveto: ratios 1:1–1:3, dimensions, bay counts, dormers, net glazing and shadows verified.');

// The new Pombaline courtyard layouts retain all original street glazing and
// add measured rear timber windows; the courtyard is a shared outdoor strip.
for(const f of ['pombalino-gaveto-saguao-vaos.js','pombalino-intercalar-saguao-vaos.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'modelos',f),'utf8'),context);
const newCorner=context.window.PombalinoGavetoOpenings,newIntercal=context.window.PombalinoIntercalarOpenings;
assert.equal(newCorner.openings.length,52);assert.equal(newIntercal.openings.length,41);
const street=newCorner.openings.filter(w=>w.face!==2);
assert.equal(street.length,47);
// A trapeira pequena passou de Assunção para a rua lateral (no saguão a água do tardoz não a deixava assentar):
// é o mesmo vão, noutro sítio; os restantes têm de ser iguais à referência.
const small=list=>list.filter(w=>w.floor===6).reduce((a,w)=>a.grossArea<w.grossArea?a:w);
const moved=small(street),ref=small(openings.openings);
assert.equal(moved.face,0);assert.equal(ref.face,1);assert.equal(moved.clearArea,ref.clearArea);
const rest=street.filter(w=>w!==moved),refRest=openings.openings.filter(w=>w!==ref);
assert.equal(rest.length,refRest.length);
for(let i=0;i<rest.length;i++){
  assert.deepEqual(rest[i].clearCentroid,refRest[i].clearCentroid);
  assert.equal(rest[i].clearArea,refRest[i].clearArea);
}
for(const [archKey,source,L,W,expected,courtLength] of [['pt-pombalino-gaveto',newCorner,15.6,12.7,5,2.2],['pt-pombalino',newIntercal,14,12,20,14]]){
  const layout=Parametric.layout({archKey,L,W,Z:18,floors:5},openings,moduleShadows,geometry.parts,source);
  assert.equal(layout.court.width,3);assert.equal(layout.court.length,courtLength);
  for(const w of layout.openings.filter(w=>w.face===2))assert.ok(w.outline.every(([u])=>u>=layout.court.start-1e-5&&u<=layout.court.end+1e-5));
  assert.equal(layout.openings.filter(w=>w.face===2).length,expected);
  assert.equal(layout.roof.length,archKey.endsWith('gaveto')?3:2);
  assert.equal(layout.chimneys.length,2);
  assert.equal(layout.parts.filter(p=>p.kind==='chaminé').length,2*layout.chimneys.length);
  if(archKey==='pt-pombalino'){assert.equal(layout.dormers.length,2);assert.ok(layout.dormers.every(d=>d.hip&&d.e===.22&&d.z===18.42));}
  assert.equal(layout.openings.filter(w=>w.face===3).length,0);
  if(archKey==='pt-pombalino')assert.equal(layout.openings.filter(w=>w.face===1).length,0);
  if(archKey==='pt-pombalino'){const narrow=Parametric.layout({archKey,L:9,W:12,Z:18,floors:5},openings,moduleShadows,geometry.parts,source);assert.equal(narrow.faces[0].count,3);assert.equal(narrow.faces.length,2);assert.equal(narrow.roof.length,2);assert.ok(narrow.openings.filter(w=>w.floor===6).length>0);}
  const state=Shade.glazingState(layout,Shade.prepare(layout.parts),[0,1,.8]);
  assert.ok(state.windows.filter(w=>w.face===2).some(w=>w.litArea>0));
  assert.ok(state.windows.filter(w=>w.face===0).every(w=>w.litArea===0));
  for(const ratio of [1,1.3,2,3]){
    const width=Math.sqrt(L*W/ratio),form={archKey,L:width*ratio,W:width,Z:14.4,floors:4},variant=Parametric.layout(form,openings,moduleShadows,geometry.parts,source),rear=variant.faces.find(f=>f.face===2);
    assert.equal(variant.openings.filter(w=>w.face===2).length,4*rear.count);
    assert.equal(variant.court.width,3);assert.ok(Math.abs(variant.court.length-(archKey.endsWith('gaveto')?2.2:form.L))<1e-8);
    if(archKey.endsWith('gaveto'))assert.equal(rear.count,1);
    for(const w of variant.openings.filter(w=>w.face===2))assert.ok(w.outline.every(([u])=>u>=variant.court.start-1e-5&&u<=variant.court.end+1e-5));
    for(const w of variant.openings.filter(w=>w.face===2))assert.ok(w.clearArea>0&&w.plane<variant.W/2&&w.plane>0);
  }
}
console.log('Pombaline block: 47 unchanged street openings, 25 measured rear openings, both courtyard types and rear glazing solar exposure verified.');
