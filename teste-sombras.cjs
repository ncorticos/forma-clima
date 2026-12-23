const s = require('./sombras.js'), assert = require('assert');
const rect = {cells: [{i: 0, j: 0, edges: [true, true, true, true]}], nx: 1, ny: 1, L: 10, W: 8, Z: 6, pisos: 2, a: 0};
const g = s.analisa(rect);
// Sem obstáculos: tudo ao sol e céu inteiro. Com a = 0 a face 0 (v = 0) olha a norte e a face 2 a sul.
assert(g.ceu.every(c => Math.abs(c - 1) < 1e-9));
// Sol a sul: a face sul e a cobertura ao sol; a face norte fica na sombra do próprio volume.
assert(g.sol(0, -1, 1)[2] === 1 && g.sol(0, -1, 1)[4] === 1 && g.sol(0, -1, 1)[0] === 0);
assert(Math.abs(g.faces[0].azimute) < 1e-9 && Math.abs(Math.abs(g.faces[2].azimute) - Math.PI) < 1e-9);
assert(g.areaPiso === 80);
// Vizinho a sul com horizonte a 45°: tapa o Sol abaixo disso só na face sul.
const sul = (u, v, zs) => zs.map(() => Float32Array.from({length: 180}, (_, b) => v > 8 ? 1 : 0));
const o = s.analisa({...rect, vizinhos: sul}), baixo = o.sol(0, -1, .5), alto = o.sol(0, -1, 2);
assert(baixo[2] === 0 && alto[2] === 1 && baixo[4] === 1 && o.ceu[2] < .5 && Math.abs(o.ceu[0] - 1) < 1e-9);
// Implantação em L: há sombra própria e o céu fica reduzido numa reentrância.
const L = s.analisa({cells: [{i: 0, j: 0, edges: [true, false, true, true]}, {i: 1, j: 0, edges: [true, true, false, false]}, {i: 1, j: 1, edges: [false, true, true, true]}], nx: 2, ny: 2, L: 10, W: 10, Z: 9, pisos: 3, a: 0});
assert(L.ceu[2] < 1 && L.ceu[3] < 1 && Math.abs(L.ceu[0] - 1) < 1e-9 && L.areaPiso === 75);
// Fachadas viradas para um vazio fechado (anel 3 × 3) contam-se à parte; numa planta em L não há.
const anel = [];
for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (i !== 1 || j !== 1) anel.push({i, j, edges: [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => i + x < 0 || i + x > 2 || j + y < 0 || j + y > 2 || (i + x === 1 && j + y === 1))});
const P = s.analisa({cells: anel, nx: 3, ny: 3, L: 12, W: 9, Z: 6, pisos: 2, a: 0});
assert.deepStrictEqual(P.faces.map(f => [f.comprimento, f.patio]), [[16, 4], [12, 3], [16, 4], [12, 3]]);
assert(L.faces.every(f => f.patio === 0) && g.faces.every(f => f.patio === 0));
{
  const p = require('./sombras.js').pala({prof: 1, folga: .3, alt: 1.2}), perto = (a, b) => Math.abs(a - b) < 1e-9;
  require('assert')(perto(p.sol(0), 0) && perto(p.sol(.9), .5) && perto(p.sol(5), 1));
  require('assert')(perto(p.ceu, (Math.hypot(1.5, 1) - Math.hypot(.3, 1)) / 1.2));
  require('assert')(require('./sombras.js').pala({prof: 0, folga: 0, alt: 1}).ceu === 1);
}
console.log('OK teste-sombras');
