/* Necessidades horárias de aquecimento e arrefecimento de uma zona térmica · método horário da
 * ISO 52016-1:2017 (6.5). Vale em qualquer território.
 * Base: estrutura das equações na folha de demonstração v3.00 do EPB Center (epb.center), que ilustra
 * a norma e não a substitui. O texto integral da norma não foi revisto.
 * Não inclui: solo (ISO 13370), humidade, zonas não aquecidas, sombreamento (entra já na radiação). */
(function (scope) {
'use strict';
// Coeficientes usados nos casos de referência (W/(m²·K)); hci depende do sentido do fluxo.
const COEF = {hci: {parede: 2.5, cobertura: 5, pavimento: .7}, hri: 5.13, hce: 20, hre: 4.14, dSky: 11};
// 6.5.7: nós e capacidade. classe: I (massa interior), E (exterior), IE, D (distribuída), M (meio).
const MASSA = {I: [0, 0, 0, 0, 1], E: [1, 0, 0, 0, 0], IE: [.5, 0, 0, 0, .5], D: [.125, .25, .25, .25, .125], M: [0, 0, 1, 0, 0]};
function nos(tipo, R, kappa = 0, classe = 'D', asol = 0) {
  if (tipo === 'W') return {h: [1 / R], k: [0, 0], a: [0, 0]};
  return {h: [6 / R, 3 / R, 3 / R, 6 / R], k: MASSA[classe].map(f => f * kappa), a: [asol, 0, 0, 0, 0]};
}
// Resolve A·x = b para várias colunas b (eliminação de Gauss com pivô parcial).
function resolve(A, B, n) {
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (p !== i) { [A[i], A[p]] = [A[p], A[i]]; for (const b of B) [b[i], b[p]] = [b[p], b[i]]; }
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      if (!f) continue;
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      for (const b of B) b[r] -= f * b[i];
    }
  }
  for (const b of B) for (let i = n - 1; i >= 0; i--) {
    for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c];
    b[i] /= A[i][i];
  }
}
/* zona: {Cint J/K, elements:[{type:'OP'|'W', A, h, k, a, tau, hci, hri, hce, hre, Fsk}], Htb W/K,
 *        dSky K, fintc, fsolc, fHc, fCc, PH W, PC W (negativo)}
 * hora: {te, tsup, Hve W/K, phiInt W, Hset, Cset, sol:[W/m² por elemento], tau?:[transmissão nesta hora, por elemento],
 *        text?:[temperatura exterior própria, por elemento]} */
function criaZona(zona, inicial = 20, dt = 3600) {
  const els = zona.elements.filter(e => e.A > 0), idx = zona.elements.map((e, i) => i).filter(i => zona.elements[i].A > 0);
  const base = [];
  let n = 1;
  for (const e of els) { base.push(n); n += e.k.length; }
  const Atot = els.reduce((s, e) => s + e.A, 0);
  const hriMedio = els.reduce((s, e) => s + e.A * e.hri, 0) / Atot;
  let anterior = new Float64Array(n).fill(inicial);
  const top = x => {
    let rm = 0;
    els.forEach((e, j) => { rm += e.A * x[base[j] + e.k.length - 1]; });
    return .5 * x[0] + .5 * rm / Atot;
  };
  return function passo(q) {
    const A = Array.from({length: n}, () => new Float64Array(n)), b = new Float64Array(n), u = new Float64Array(n), du = new Float64Array(n);
    let phiSol = 0;
    els.forEach((e, j) => { phiSol += (q.tau?.[idx[j]] ?? e.tau ?? 0) * e.A * (q.sol[idx[j]] || 0); });
    const Htb = zona.Htb || 0, C = zona.Cint / dt;
    // Nó do ar.
    A[0][0] = C + Htb + q.Hve + els.reduce((s, e) => s + e.A * e.hci, 0);
    b[0] = Htb * q.te + q.Hve * q.tsup + zona.fintc * q.phiInt + zona.fsolc * phiSol + C * anterior[0];
    els.forEach((e, j) => {
      const N = e.k.length, I = q.sol[idx[j]] || 0;
      A[0][base[j] + N - 1] -= e.A * e.hci;
      for (let p = 0; p < N; p++) {
        const r = base[j] + p, c = e.k[p] / dt;
        A[r][r] += c;
        b[r] += c * anterior[r] + (e.a[p] || 0) * I;
        if (p > 0) { A[r][r] += e.h[p - 1]; A[r][r - 1] -= e.h[p - 1]; }
        if (p < N - 1) { A[r][r] += e.h[p]; A[r][r + 1] -= e.h[p]; }
      }
      const fora = base[j], dentro = base[j] + N - 1, te = q.text?.[idx[j]] ?? q.te; // o solo tem temperatura própria
      A[fora][fora] += e.hce + e.hre;
      b[fora] += (e.hce + e.hre) * te - e.Fsk * e.hre * zona.dSky;
      A[dentro][dentro] += e.hci + hriMedio;
      A[dentro][0] -= e.hci;
      els.forEach((o, k) => { A[dentro][base[k] + o.k.length - 1] -= o.A / Atot * o.hri; });
      b[dentro] += ((1 - zona.fintc) * q.phiInt + (1 - zona.fsolc) * phiSol) / Atot;
    });
    // Resposta a 1 W de climatização, para cada modo (aquecer e arrefecer podem ter repartição diferente).
    const resposta = (v, fc) => { v[0] = fc; els.forEach((e, j) => { v[base[j] + e.k.length - 1] = (1 - fc) / Atot; }); };
    resposta(u, zona.fHc); resposta(du, zona.fCc);
    resolve(A, [b, u, du], n);
    const livre = top(b);
    let phi = 0, r = u;
    if (livre < q.Hset) phi = Math.min(zona.PH, (q.Hset - livre) / top(u));
    else if (livre > q.Cset) { r = du; phi = Math.max(zona.PC, (q.Cset - livre) / top(du)); }
    for (let i = 0; i < n; i++) anterior[i] = b[i] + phi * r[i];
    return {phi, top: top(anterior), ar: anterior[0]};
  };
}
// Controlo por hora, com o estado da hora anterior. Hipóteses de utilização, não da norma.
// Proteção móvel: fecha com radiação forte no vão e interior já ameno (não corta os ganhos de inverno).
const protege = (radiacao, topo, q) => radiacao > q.limiar && topo > (q.Hset + q.Cset) / 2;
// Ventilação noturna: das 22 h às 7 h (hora final do intervalo 23–7), com o exterior pelo menos 2 °C
// mais fresco e sem arrefecer abaixo de Hset + 2.
const noite = (hora, topo, ar, te, Hset) => (hora > 22 || hora <= 7) && topo > Hset + 2 && ar > te + 2;
const api = {COEF, MASSA, nos, criaZona, protege, noite};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaISO52016 = api;
})(typeof window !== 'undefined' ? window : globalThis);
