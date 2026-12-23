const iso = require('./iso52016.js'), assert = require('assert');
// Regime permanente com um só elemento leve, calculado à mão.
const A = 10, R = .5, hci = 2.5, hce = 20, hre = 4.14, Hve = 5, te = 0, set = 20;
const zona = {Cint: 0, dSky: 0, fintc: .4, fsolc: .1, fHc: 1, fCc: 1, PH: 1e6, PC: -1e6, Htb: 0,
  elements: [{type: 'W', A, hci, hri: 5.13, hce, hre, Fsk: 0, tau: 0, ...iso.nos('W', R)}]};
const K = 1 / (R + 1 / (hce + hre)), ar = (set - .5 * K * te / (hci + K)) / (.5 + .5 * hci / (hci + K)), si = (hci * ar + K * te) / (hci + K);
const o = iso.criaZona(zona)({te, tsup: te, Hve, phiInt: 0, Hset: set, Cset: 26, sol: [0]});
assert(Math.abs(o.phi - (Hve * (ar - te) + A * hci * (ar - si))) < 1e-9);
assert(Math.abs(o.top - set) < 1e-9);
// Repartição dos nós (6.5.7).
assert.deepStrictEqual(iso.nos('OP', 3, 800, 'D').h, [2, 1, 1, 2]);
assert.deepStrictEqual(iso.nos('OP', 3, 800, 'D').k, [100, 200, 200, 200, 100]);
assert.deepStrictEqual(iso.nos('OP', 3, 800, 'IE').k, [400, 0, 0, 0, 400]);
// Controlos e transmissão horária.
const q = {Hset: 20, Cset: 26, limiar: 300};
assert(iso.protege(301, 24, q) && !iso.protege(299, 24, q) && !iso.protege(500, 22, q));
// Hora de ensaio: com aquecimento devolve null e não avança o estado; sem aquecimento é uma hora normal.
const ensaia = iso.criaZona({...zona, Cint: 1e6}), direta = iso.criaZona({...zona, Cint: 1e6}), hora = {te, tsup: te, Hve, phiInt: 0, Hset: set, Cset: 26, sol: [0]};
assert.strictEqual(ensaia({...hora, semAquecer: true}), null);
assert.deepStrictEqual(ensaia(hora), direta(hora));
assert.deepStrictEqual(ensaia({...hora, te: 30, tsup: 30, semAquecer: true}), direta({...hora, te: 30, tsup: 30}));
const sol = {te, tsup: te, Hve, phiInt: 0, Hset: set, Cset: 26, sol: [500]};
const vidro = () => iso.criaZona({...zona, elements: [{...zona.elements[0], tau: .6}]});
assert(vidro()({...sol, tau: [0]}).phi > vidro()(sol).phi);
console.log('OK teste-iso52016');
