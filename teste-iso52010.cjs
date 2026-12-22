const iso = require('./iso52010.js'), assert = require('assert'), perto = (a, b, t = .05) => assert(Math.abs(a - b) < t, a + ' != ' + b);
// Céu encoberto (dni = 0): ε = 1, primeiro intervalo. Zénite 60°, dia 80: m = 1,994; E0 = 1374,8.
const enc = iso.coeficientes(0, 200, .5, 80);
perto(enc.F1, Math.max(0, -.008 + .588 * (200 * 1.9943 / 1374.8) - .062 * Math.PI / 3), 1e-3);
perto(enc.F2, -.060 + .072 * (200 * 1.9943 / 1374.8) - .022 * Math.PI / 3, 1e-3);
// Céu limpo: último intervalo; há circunsolar e horizonte positivos.
const limpo = iso.coeficientes(900, 80, .7, 172);
assert(limpo.F1 > .2 && limpo.F2 > 0);
// Plano horizontal voltado ao Sol recompõe o global (GHI = DNI·cos z + DHI).
const h = iso.plano(800, 100, 800 * .7 + 100, .7, 172, .7, 0);
perto(h.total, 800 * .7 + 100, 1e-6);
assert.strictEqual(h.refletida, 0);
// Sem Sol acima do horizonte não há circunsolar.
assert.deepStrictEqual(iso.ceu(0, 10, -.1, 1), {direct: 0, diffuse: 10, horizon: 0});
assert.strictEqual(iso.diaDoAno(2026, 3, 21), 80);
console.log('OK teste-iso52010');
