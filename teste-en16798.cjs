const v = require('./en16798.js'), assert = require('assert');
const perto = (a, b, tol = 1e-6) => assert(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' ≠ ' + b);
const ar = t => v.RHO * 293.15 / (t + 273.15), graus = g => g * Math.PI / 180;

// Valores de referência externos: ensaios publicados do Home Energy Model (Reino Unido, EN 16798-7 e ISO 15927-1).
const dp = (cp, u, h, te, tz, pz) => v.potencial(cp, u, h, ar(te), ar(tz)) - pz;
perto(dp(.45, 1, .4, 21.8, 26, 2.5), -2.2966793114, 1e-9);
const C = 3600 * v.CD * 1.5 * Math.sqrt(2 / v.RHO), q = d => C * Math.sign(d) * Math.sqrt(Math.abs(d));
perto(q(dp(-.7, 3.7, 1, 0, 20, 1)), -13235.33116157, 1e-5); // o ensaio deles arredonda C a 4663,05
perto(ar(20) * q(dp(-.2, 5, 1.5, 0, 20, 1)), -13199.752632683054, 1e-9);
for (const [t, r] of [['agua', .9386483560365819], ['campo', .8325850605880374], ['suburbio', .7223511561212699], ['cidade', .6654212933375474]]) perto(v.rugosidade(t, 2.5), r, 1e-9);

// Folha de demonstração do EPB Center (EN 16798-7, 2021-07-13): duas janelas em duas metades, 21,8 → 26 °C, sem vento.
for (const [A, cp, h, d, m3] of [[.732, .45, 1.1, .015316414137913625, 140.81168439166188], [.732, .45, 1.9, -.11653575003237648, -388.40939930668696], [.87, -.5, 3.6, -.39672159889425984, -851.74822579510283], [.87, -.5, 4.4, -.52857376306456416, -983.15301609409528]]) {
  const x = dp(cp, 0, h, 21.8, 26, -.19661313987207454);
  perto(x, d, 1e-9);
  perto(3600 * v.CD * A / 2 * Math.sqrt(2 / v.RHO) * Math.sign(x) * Math.sqrt(Math.abs(x)), m3, 1e-9);
}
// A mesma folha, janelas de um só lado: caso guardado e primeira hora da série (−9,7 → 21 °C).
perto(v.umaFrente(1.602, 4.1, 0, 21.8, 26) / ar(21.8), 712.26911736541285, 1e-9);
perto(v.umaFrente(1.602, 4.1, 0, -9.699999999999989, 21) / ar(-9.699999999999989), 1720.039654844383, 1e-9);

// Só vento, duas aberturas iguais e frente a frente: a pressão reparte-se ao meio.
const via = (A, cp, u, h = 1.5, hfa = 1.2) => ({A, cp, u, h, hfa});
const u = 3, metade = .5 * v.RHO * (.25 + .5) * u * u / 2;
perto(v.caudal([via(1, .25, u), via(1, -.5, u)], 20, 20).qv, 3600 * v.CD * Math.sqrt(2 * metade / v.RHO), 1e-6);
// Áreas diferentes em série: A = 1/√(1/A1² + 1/A2²).
perto(v.caudal([via(1, .25, u), via(3, -.5, u)], 20, 20).qv, 3600 * v.CD * Math.sqrt(.75 * u * u) / Math.sqrt(1 + 1 / 9), 1e-6);
// Só temperatura, uma janela: entra por baixo o que sai por cima; o sinal da diferença não importa.
const s = v.caudal([via(1, 0, 0)], 10, 20), parte = 3600 * v.CD * .5 * Math.sqrt(2 / v.RHO);
const baixo = v.potencial(0, 0, 1.2, ar(10), ar(20)) - s.pz, cima = v.potencial(0, 0, 1.8, ar(10), ar(20)) - s.pz;
assert(baixo * cima < 0);
perto(ar(10) * parte * Math.sqrt(Math.max(baixo, cima)), ar(20) * parte * Math.sqrt(-Math.min(baixo, cima)), 1e-6);
perto(Math.abs(baixo - cima), 9.81 * .6 * (ar(10) - ar(20)), 1e-9);
// Sem vento nem diferença de temperatura, sem janelas: nada.
perto(v.caudal([via(1, .25, 0), via(1, -.5, 0)], 20, 20).qv, 0, 1e-3);
assert.strictEqual(v.caudal([], 10, 20).qm, 0);

// Vento e temperatura juntos, janelas a várias alturas: a massa que entra é a que sai.
const vias = [via(1, .5, 4, 1.8), via(.4, -.7, 4, 5.4), via(2, 0, 4, 9), via(.7, -.3, 2, 12.6)], j = v.caudal(vias, 8, 24);
let sai = 0;
for (const x of vias) for (const h of [x.h - .3, x.h + .3]) { const d = v.potencial(x.cp, x.u, h, ar(8), ar(24)) - j.pz; if (d < 0) sai += ar(24) * 3600 * v.CD * x.A / 2 * Math.sqrt(-2 * d / v.RHO); }
perto(j.qm, sai, 1e-6);
// Janelas de um só lado, (45): caso calculado à mão nos ensaios da EURAC (1,5 m², 1 m de altura, 5 → 20 °C, 2 m/s).
perto(v.umaFrente(1.5, 1, 2, 5, 20) / ar(5), 3600 * v.RHO / ar(5) * .75 * Math.sqrt(.0035 * 15), 1e-12);
perto(v.umaFrente(1.5, 1, 9, 20, 21), 3600 * v.RHO * .75 * Math.sqrt(.081), 1e-12); // aqui manda o vento

// Setores do vento e quadro B.7.
const c = (g, z = 10, abrigo = 'normal') => v.cp(0, graus(g), z, abrigo);
assert.deepStrictEqual([0, 60, 61, 119, 120, 180, 240, 300].map(g => c(g)), [.25, .25, 0, 0, -.5, -.5, -.5, .25]);
assert.deepStrictEqual([c(0, 20), c(0, 60, 'exposto'), c(0, 60, 'abrigado'), c(0, 5, 'abrigado'), c(180, 5, 'abrigado')], [.45, .8, .25, .05, -.3]);

// Edifício: 4 fachadas iguais, 3 pisos.
const faces = [0, 90, 180, 270].map(g => ({azimute: graus(g), vidro: 10}));
const base = {faces, pisos: 3, Z: 9, abertura: .15, alturaVao: 1.2, terreno: 'campo', abrigo: 'normal', percurso: 'cruzada'};
const com = extra => v.edificio({...base, ...extra});
const f = com({});
perto(f(4, 0, 20, 26), f(4, 90, 20, 26));                                  // simétrico
perto(com({abertura: .3})(4, 0, 20, 26), 2 * f(4, 0, 20, 26), 1e-6);       // proporcional à abertura
assert(f(4, 0, 20, 26) > f(2, 0, 20, 26) && f(2, 0, 16, 26) > f(2, 0, 20, 26));
assert(com({percurso: 'frente'})(4, 0, 20, 26) < f(4, 0, 20, 26));
perto(com({percurso: 'frente'})(0, 0, 20, 26), 3 * v.umaFrente(.15 * 40, 1.2, 0, 20, 26));
assert(com({terreno: 'cidade'})(2, 0, 20, 26) < f(2, 0, 20, 26));
perto(f(9, 0, 20, 26), f(20, 0, 20, 26)); // acima de 3 m/s no local o vento não conta mais
assert(f(2.9, 0, 20, 26) < f(9, 0, 20, 26));
assert(com({abrigo: 'abrigado'})(4, 0, 20, 26) < f(4, 0, 20, 26));
assert(com({percurso: 'escada'})(0, 0, 16, 26) > 1.5 * f(0, 0, 16, 26));        // chaminé entre pisos
perto(com({faces: [faces[0]]})(0, 0, 16, 26) * 4, f(0, 0, 16, 26), 1e-6);  // sem vento, cada fachada por si
assert.strictEqual(com({faces: []})(4, 0, 20, 26), 0);
// Pátio fechado: o vento não atua nessas janelas.
const patio = com({faces: faces.map(x => ({...x, patio: true}))});
perto(patio(8, 0, 16, 26), patio(0, 0, 16, 26));
assert(v.densidade(0) === 1.204 && Math.abs(v.densidade(2240) / 1.204 - .803) < .01);

assert(v.abre(false, 12, 25, 25, 20, 24) && !v.abre(true, 12, 25, 25, 20, 24) && v.abre(true, 23, 25, 25, 20, 24) && v.abre(true, 7, 25, 25, 20, 24));
assert(!v.abre(false, 12, 23.9, 25, 20, 24) && !v.abre(false, 12, 25, 26, 25, 24) && !v.abre(false, 12, 26, 23, 24, 24));
console.log('ventilação natural (EN 16798-7): ok');
