/* Pavimento térreo · ISO 13370:2017 (laje sobre o terreno) ligada ao método horário da ISO 52016-1.
 * Vale em qualquer território. Fórmulas como na folha de demonstração v3.00 do EPB Center;
 * o texto integral das normas não foi revisto. Sem isolamento periférico nem caves. */
(function (scope) {
'use strict';
const TERRENO = {lambda: 2, rhoc: 2e6, delta: 3.2}; // areia e gravilha; δ: profundidade de penetração, m
const RSI = .17, RSE = .04;
/* A área m², P perímetro exposto m, w espessura das paredes m, Rf resistência do pavimento m²K/W,
 * te: 12 médias mensais exteriores; ti, tiAmp: média anual e amplitude interiores; frio: mês mais frio. */
function solo({A, P, w, Rf, te, ti, tiAmp, frio = 1, terreno = TERRENO}) {
  const {lambda, rhoc, delta} = terreno, B = A / (.5 * P), dt = w + lambda * (RSI + Rf + RSE);
  const U = dt < B ? 2 * lambda / (Math.PI * B + dt) * Math.log(Math.PI * B / dt + 1) : lambda / (.457 * B + dt);
  const Hg = A * U, Hpi = A * lambda / dt * Math.sqrt(2 / ((1 + delta / dt) ** 2 + 1)), Hpe = .37 * P * lambda * Math.log(delta / dt + 1);
  const teMed = te.reduce((a, b) => a + b, 0) / 12, teAmp = (Math.max(...te) - Math.min(...te)) / 2;
  const fase = (m, atraso) => Math.cos(2 * Math.PI * (m - frio + atraso) / 12);
  const Rgr = .5 / lambda, Rvi = 1 / U - RSI - Rf - Rgr;
  const fluxo = [], tvi = [];
  for (let m = 1; m <= 12; m++) {
    const interior = ti - tiAmp * fase(m, 0);
    const phi = Hg * (ti - teMed) - Hpi * tiAmp * fase(m, 0) + Hpe * teAmp * fase(m, -1);
    fluxo.push(phi); tvi.push(interior - phi / Hg);
  }
  return {B, dt, U, Hg, Hpi, Hpe, Rvi: Math.max(.001, Rvi), Rgr, kappaGr: .5 * rhoc, fluxo, tvi};
}
// Nós do pavimento térreo (ISO 52016-1, 6.5.7): de fora (camada virtual) para dentro.
function nos(Rf, kappa, classe, g) {
  const m = {I: [0, 0, 1], E: [1, 0, 0], IE: [.5, 0, .5], D: [.25, .5, .25], M: [0, 1, 0]}[classe];
  return {h: [2 / g.Rgr, 1 / (Rf / 4 + g.Rgr / 2), 2 / Rf, 4 / Rf], k: [0, g.kappaGr, ...m.map(f => f * kappa)], a: [0, 0, 0, 0, 0]};
}
const api = {solo, nos, TERRENO};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaISO13370 = api;
})(typeof window !== 'undefined' ? window : globalThis);
