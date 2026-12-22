const solo = require('./iso13370.js'), iso = require('./iso52016.js'), assert = require('assert');
const perto = (a, b, e = 1e-9) => assert(Math.abs(a - b) < e, a + ' ≠ ' + b);
// Exemplo calculado à mão: 10 × 10 m, paredes de 0,3 m, Rf = 1.
const te = [9, 10, 12, 14, 17, 20, 22, 23, 21, 17, 13, 10];
const g = solo.solo({A: 100, P: 40, w: .3, Rf: 1, te, ti: 23, tiAmp: 3});
perto(g.B, 5); perto(g.dt, 2.72); perto(g.U, 4 / (Math.PI * 5 + 2.72) * Math.log(Math.PI * 5 / 2.72 + 1));
perto(g.Rvi, 1 / g.U - .17 - 1 - .25);
perto(g.fluxo.reduce((a, b) => a + b) / 12, g.Hg * (23 - te.reduce((a, b) => a + b) / 12), 1e-6);
g.tvi.forEach((t, i) => perto(100 * g.U * (23 - 3 * Math.cos(2 * Math.PI * i / 12) - t), g.fluxo[i], 1e-6));
// Em regime permanente o fluxo pelo pavimento é A·ΔT/(Rsi' + Rf + Rgr + Rvi).
const n = solo.nos(1, 4e5, 'I', g), hci = .7;
const zona = {Cint: 0, dSky: 0, fintc: .4, fsolc: .1, fHc: 1, fCc: 1, PH: 1e6, PC: -1e6, Htb: 0,
  elements: [{type: 'GR', A: 100, hci, hri: 5.13, hce: 1 / g.Rvi, hre: 0, Fsk: 0, ...n}]};
const passo = iso.criaZona(zona), q = {te: -50, tsup: 0, Hve: 0, phiInt: 0, Hset: 20, Cset: 26, sol: [0], text: [10]};
let o;
for (let i = 0; i < 60000; i++) o = passo(q);
perto(o.phi, 100 * (o.ar - 10) / (1 / hci + 1 + g.Rgr + g.Rvi), 1e-3);
console.log('OK teste-iso13370');
