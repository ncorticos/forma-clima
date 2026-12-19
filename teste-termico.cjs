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
  weather.set([20 + 4 * Math.sin((time - 9) * Math.PI / 12), 2, 350, altitude > 0 ? 700 : 0, 80 * altitude, Math.sqrt(1 - altitude ** 2), 0, altitude], h * thermal.weatherWidth);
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
