const assert=require('node:assert/strict');
const V=require('./block-ventilation.js');
const wind={N:12,dx:1,speed:0,local:0,region:new Uint8Array(144).fill(2),vertical:new Float32Array(144)};
const well={id:'B1',name:'Saguão',rect:[-1.5,-1.5,1.5,1.5],height:20,solids:[],Ta:10,Ti:22,rho:V.density(10),wind,conductance:500,surfaceTemp:22,openings:[{center:[-1.5,0],z:2,effectiveArea:.3,pressure:0,ends:[[-1.5,-.5],[-1.5,.5]],normal:[1,0],bottom:1,top:3}]};
const warm=V.solve(well),sealed=V.solve({...well,openings:[]}),neutral=V.solve({...well,surfaceTemp:10,Ti:10}),cold=V.solve({...well,surfaceTemp:0,Ti:0});
assert.ok(warm.air>10&&warm.air<22&&warm.stackHead>0&&warm.net>0);
assert.ok(warm.windowIn>0&&warm.windOnlyNet<1e-7&&warm.energyResidual<.01);
assert.ok(sealed.net===0&&sealed.roofThermalExchange>0&&Math.abs(sealed.fine.roofUp-sealed.fine.roofDown)<1e-8);
assert.ok(Math.abs(neutral.net)<1e-7&&neutral.roofThermalExchange<1e-7);
assert.ok(cold.stackHead<0&&cold.net<0&&cold.roofThermalExchange===0);
for(const r of [warm,sealed,neutral,cold]){
 assert.ok(r.fine.nx>=12&&r.fine.ny>=12&&r.fine.dx<=.25&&r.fine.dz<=.5);
 assert.ok(r.fine.balance<1e-10&&r.fine.maxDiv<1e-4&&r.fine.missed<1e-8);
 assert.ok(Math.abs(r.fine.roofUp-r.fine.roofDown-r.net)<1e-8);
 assert.ok(Number.isFinite(r.relative));
}
const rect=(a,b,c,d,z=0)=>[[a,b,z],[c,b,z],[c,d,z],[a,d,z]];
const geometry={yards:[],buildings:[{id:0,well:rect(-1.5,-1.5,1.5,1.5),Z:20,roof:[{points:rect(-1.5,-1.5,1.5,1.5,20)}],rects:[rect(-4,-4,-1.5,4),rect(1.5,-4,4,4)],edges:[{A:[-1.5,-1.5],B:[-1.5,1.5],normal:[1,0,0],length:3,windows:[{t:.25,r:.75,bottom:1,top:3,floor:1}]},{A:[-4,-4],B:[-4,4],normal:[-1,0,0],length:8,windows:[{t:.25,r:.75,bottom:1,top:3,floor:1}]}]}]};
const thermal={samples:[{kind:'shaft-wall',center:[-1.5,0,1.5],n:[1,0,0],area:60}],values:[22]};
const weather=[0,0,0,0,0,0,0,0,0,10],domains=V.prepare(geometry,thermal,weather,wind,.2,22);
const highAltitude=V.prepare(geometry,thermal,weather,wind,.2,22,80000)[0];assert.ok(highAltitude.rho<domains[0].rho&&highAltitude.airPressure===80000);
assert.equal(domains.length,1);assert.equal(domains[0].openings.length,1);
assert.ok(domains[0].openings[0].effectiveArea<.6&&domains[0].conductance===150);
assert.equal(V.prepare(geometry,thermal,weather,wind,0,22)[0].openings.length,0);
const noExterior=structuredClone(geometry);noExterior.buildings[0].edges.pop();assert.equal(V.prepare(noExterior,thermal,weather,wind,.2,22)[0].openings.length,0);
const openLane={yards:[[-10,-1.5,10,1.5]],buildings:[{rects:[rect(-10,-5,10,-1.5)],Z:5},{rects:[rect(-10,1.5,10,5)],Z:5}]};assert.equal(V.domains(openLane).length,0);
const two=structuredClone(geometry);two.buildings[0].wells=[rect(-3,-1,-1,1),rect(1,-1,3,1)];
two.buildings[0].rects=[];two.buildings[0].roof=[];
// One additional aperture into each shaft, with a shared external inlet per floor.
two.buildings[0].edges=[{A:[-3,-1],B:[-3,1],normal:[1,0,0],length:2,windows:[{t:.25,r:.75,bottom:1,top:3,floor:1}]},{A:[3,1],B:[3,-1],normal:[-1,0,0],length:2,windows:[{t:.25,r:.75,bottom:1,top:3,floor:1}]},geometry.buildings[0].edges[1]];
const both=V.prepare(two,{samples:[],values:[]},weather,wind,.2,22);assert.equal(both.length,2);assert.notEqual(both[0].id,both[1].id);assert.equal(both[0].building,both[1].building);assert.ok(both.every(d=>d.openings.length===1));
assert.ok(both.reduce((s,d)=>s+d.openings[0].effectiveArea,0)<geometry.buildings[0].edges[1].length*.5*2*.2);
console.log('Stack pressure, warm/cold reversal, two-way top exchange, opening area, closed inlet, local mass conservation and 3D mesh refinement verified.');
