const assert = require('node:assert/strict');
const thermal = require('./thermal.js');

// A column at uniform temperature and zero net forcing must remain uniform.
const equilibrium = thermal.column(thermal.materials.wallConcrete);
thermal.initialize(equilibrium, 20, 20);
for (let i = 0; i < 200; i++) thermal.advance(equilibrium, 20, 2, 20, 0, 20);
assert(Math.abs(equilibrium.skin - 20) < 1e-8);

// At steady state compare the numerical surface balance to the complete
// resistance network and the nonlinear Stefan–Boltzmann radiation term.
const material = thermal.materials.wallBrick;
const steady = thermal.column(material);
thermal.initialize(steady, 20, 20);
for (let i = 0; i < 4000; i++) thermal.advance(steady, 28, 2, 20, 650, 22);
const resistance = .13 + material.layers.reduce((sum, item) => sum + item.thickness / item.conductivity, 0);
const temperature = steady.skin;
const residual = material.solar * 650 + (5.7 + 3.8 * 2) * (28 - temperature)
  + material.emissivity * thermal.sigma * ((20 + 273.15) ** 4 - (temperature + 273.15) ** 4)
  + (22 - temperature) / resistance;
assert(Math.abs(residual) < .02, `Steady surface balance residual: ${residual} W/m²`);

// Isolate solar absorptance (same wall composition) and thermal inertia
// (same optical properties with a thin versus a thick concrete outer layer).
const dark = thermal.column(thermal.materials.wallDark);
const white = thermal.column(thermal.materials.wallLight);
const heavyMaterial = thermal.materials.wallConcrete;
const heavy = thermal.column(heavyMaterial);
const light = thermal.column({...heavyMaterial, layers: [{...heavyMaterial.layers[0], thickness: .015}, ...heavyMaterial.layers.slice(1)]});
const columns = [dark, white, heavy, light];
for (const state of columns) thermal.initialize(state, 20, 20);
for (let i = 0; i < 12; i++) for (const state of columns) thermal.advance(state, 25, 1.5, 20, 750, 20);
assert(dark.skin > white.skin + 5);
assert(light.skin > heavy.skin);
for (let i = 0; i < 6; i++) for (const state of columns) thermal.advance(state, 20, 1.5, 14, 0, 20);
assert(heavy.skin > light.skin, 'The thick wall must release the stored heat more slowly');

// A periodic meteorological input permits checking the warmed-up boundaries
// of two independently requested weeks, including a shaded ground sample.
const weather = new Float32Array(thermal.hourCount * thermal.weatherWidth);
const size = 100, half = size / 2, heights = new Float32Array(size * size);
for (let y = 35; y < 65; y++) for (let x = 56; x < 60; x++) heights[y * size + x] = 18;
for (let h = 0; h < thermal.hourCount; h++) {
  const time = h % 24, altitude = Math.max(0, Math.sin((time - 6) * Math.PI / 12));
  weather.set([20 + 4 * Math.sin((time - 9) * Math.PI / 12), 2, 350, altitude > 0 ? 700 : 0, 80 * altitude, Math.sqrt(1 - altitude ** 2), 0, altitude, 55, 0, 101325], h * thermal.weatherWidth);
}
const samples = [
  {point: [0, 0, .1], normal: [0, 0, 1], material: 'groundAsphalt'},
  {point: [-30, -30, .1], normal: [0, 0, 1], material: 'groundAsphalt'},
  {point: [-30, -30, .1], normal: [0, 0, 1], material: 'groundStone'}
];
const prepared = thermal.prepare({samples, heights, size, half, weather, interior: 22});
const first = thermal.solveBlock(prepared, 0), second = thermal.solveBlock(prepared, thermal.blockHours);
assert(first.values.every(Number.isFinite));
assert(prepared.geometry[0].skyView < prepared.geometry[1].skyView);
assert(thermal.capacity(thermal.materials.groundAsphalt) > 100000);
for (let i = 0; i < samples.length; i++) assert(Math.abs(first.values[first.count * samples.length + i] - second.values[i]) < .15);
const peak = i => Math.max(...first.values.filter((_, n) => n % samples.length === i));
assert(peak(1) > peak(0));
assert(peak(1) > peak(2));
console.log('Thermal model: equilibrium, energy balance, absorptance, inertia, shade, pavement and weekly continuity passed.');

// Soil water, energy and evapotranspiration: compare identical meteorology and
// exposure under sequeiro, irrigated and intentionally dry vegetation.
const humid = thermal.evapClimate(28, 90, 2, 101325), arid = thermal.evapClimate(28, 30, 2, 101325);
assert(thermal.evapDemand(thermal.materials.groundGreen, arid, 700, 350, true) > thermal.evapDemand(thermal.materials.groundGreen, humid, 700, 350, true));
const soilColumn = thermal.column(thermal.materials.groundGreen);
thermal.updateMoisture(soilColumn, .10, thermal.soilTextures.loam);
const dryC = soilColumn.nodes[0].c, dryR = soilColumn.nodes[0].r;
thermal.updateMoisture(soilColumn, .29, thermal.soilTextures.loam);
assert(soilColumn.nodes[0].c > dryC && soilColumn.nodes[0].r < dryR);
const summer = new Float32Array(thermal.hourCount * thermal.weatherWidth);
for(let h=0;h<thermal.hourCount;h++){
  const time=h%24,z=Math.max(0,Math.sin((time-6)*Math.PI/12));
  summer.set([26,2,350,700*z,100*z,Math.sqrt(1-z*z),0,z,45,h%168===12?10:0,101325],h*thermal.weatherWidth);
}
const commonSamples=[{point:[0,0,.1],normal:[0,0,1],material:'groundAsphalt'},{point:[0,0,.1],normal:[0,0,1],material:'groundGreen'}];
const environment={samples:commonSamples,heights:new Float32Array(size*size),size,half,weather:summer,interior:22};
const rainfed=thermal.prepare({...environment,moistureMode:'rainfed'}),irrigated=thermal.prepare({...environment,moistureMode:'irrigated'}),dry=thermal.prepare({...environment,moistureMode:'dry'});
const rainBlock=thermal.solveBlock(rainfed,0),wetBlock=thermal.solveBlock(irrigated,0),dryBlock=thermal.solveBlock(dry,0);
for(const simulation of [rainfed,irrigated,dry])for(const profile of simulation.waterProfiles.values()){
  const a=profile.totals;assert(Math.abs(a.rain+a.irrigation-a.evaporation-a.runoff-a.drainage-a.storageChange)<1e-5);
}
const noon=12*commonSamples.length+1;
assert(wetBlock.moisture[noon]>rainBlock.moisture[noon]&&rainBlock.moisture[noon]>dryBlock.moisture[noon]);
assert(wetBlock.evap[noon]>dryBlock.evap[noon]&&dryBlock.evap[noon]===0);
assert(wetBlock.values[noon]<dryBlock.values[noon]&&wetBlock.values[noon]<wetBlock.values[noon-1]);
assert(irrigated.waterProfiles.get(1).totals.irrigation>0);
assert(Number.isNaN(wetBlock.moisture[noon-1]));
// The ground below a permeable tree canopy receives less shortwave and has
// reduced evaporative demand relative to the same exposed ground.
const treeGrid=new Float32Array(size*size);for(let y=42;y<58;y++)for(let x=42;x<58;x++)treeGrid[y*size+x]=8;
const tree=thermal.prepare({...environment,canopy:treeGrid,moistureMode:'irrigated'}),treeBlock=thermal.solveBlock(tree,0);
assert(tree.geometry[1].skyView<irrigated.geometry[1].skyView);
assert(treeBlock.values[noon]<wetBlock.values[noon]);
console.log('Hydrothermal model: humidity demand, moisture-dependent properties, annual water balance, rain/irrigation/dry scenarios, wet ground cooling and canopy shade passed.');

// Compact TMY weather files contain only seven fields. When rainfall is
// absent, preserve discrete wet days from the daily reference climatology.
const compact = [], dates = [], totals = [];
for(let ordinal=0;ordinal<365;ordinal++){
  const date=new Date(Date.UTC(2023,0,1+ordinal)),month=date.getUTCMonth()+1,day=date.getUTCDate();
  dates.push(date.toISOString().slice(0,10));totals.push(day===5?10:0);
  for(let h=1;h<=24;h++){const row=[2023,month,day,h,60];row[8]=65;row[13]=200;compact.push(row);}
}
const rainfall=thermal.precipitationFromWeather(compact,{time:dates,precipitation_sum:totals});
assert(Math.abs(rainfall.annual-120)<.001&&rainfall.eraDays===365);
assert(rainfall.values.filter(v=>v>0).length<100);
const observed=compact.map(row=>{const r=row.slice();r[33]=0;r[34]=1;return r;});observed[100][33]=12;observed[100][34]=3;
const measured=thermal.precipitationFromWeather(observed,{time:dates,precipitation_sum:totals});
assert.equal(measured.annual,12);assert.deepEqual([...measured.values.slice(98,101)],[4,4,4]);
console.log('Rainfall reconstruction: legacy compact EPW and multi-hour precipitation passed.');

// Copas individuais: sombra de uma árvore a sul reduz a irradiação e a temperatura no solo.
{
  const T = require('./thermal.js'), assert = require('assert');
  const hours = T.hourCount, width = T.weatherWidth, weather = new Float32Array(hours * width);
  for (let h = 0; h < hours; h++) weather.set([20, 2, 330, 700, 100, 0, -.5, .866, 50, 0, 101325], h * width);
  const run = (crowns) => {
    const p = T.prepare({samples: [{point: [0, 0, .05], normal: [0, 0, 1], material: 'groundAsphalt'}], heights: new Float32Array(100 * 100), size: 100, half: 50, weather, interior: 22, crowns});
    return T.solveBlock(p, 4320).values[12];
  };
  const open = run([]), shaded = run([{x: 0, y: 4, h: 10, tr: 2, r: 4, d: .8, w: 1}]), north = run([{x: 0, y: -20, h: 6, tr: 2, r: 2, d: .8, w: 1}]);
  assert(shaded < open - 5, 'árvore a sul arrefece o solo: ' + open + ' / ' + shaded);
  assert(Math.abs(north - open) < 1, 'árvore a norte quase sem efeito');
  console.log('Copas: sol ' + open.toFixed(1) + ' °C · sombra ' + shaded.toFixed(1) + ' °C.');
}
