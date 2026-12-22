/* Pontes térmicas lineares: Htb = Σ ψ·l (ISO 13789), ligada diretamente entre o ar interior e o
 * exterior no método horário da ISO 52016-1. Vale em qualquer território: os valores de ψ vêm de
 * fora (cálculo ISO 10211, catálogo ISO 14683 ou perfil nacional). Aqui só os comprimentos. */
(function (scope) {
'use strict';
const TIPOS = ['terreo', 'intermedio', 'varanda', 'cobertura', 'canto', 'caixilharia', 'estore'];
// Arestas verticais salientes da implantação (as reentrantes não contam).
function salientes(cells) {
  const ha = new Set(cells.map(c => c.i + ',' + c.j)), visto = new Set();
  let total = 0;
  for (const {i, j} of cells) for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) {
    if (visto.has(a + ',' + b)) continue;
    visto.add(a + ',' + b);
    const q = [[a - 1, b - 1], [a, b - 1], [a - 1, b], [a, b]].map(p => ha.has(p[0] + ',' + p[1]));
    const n = q.filter(Boolean).length;
    if (n === 1) total += 1;
    else if (n === 2 && q[0] === q[3]) total += 2; // duas células só em diagonal
  }
  return total;
}
/* cells, P perímetro m, Z altura m, pisos, vaos m², vao {largura, altura} m, estores, terreo (há pavimento),
 * varanda {metros por piso, pisos com varanda}: nesse troço a ligação da laje passa a ser a da varanda.
 * A laje intermédia perde para o piso de cima e para o de baixo: conta duas metades. */
function comprimentos({cells, P, Z, pisos, vaos, vao, estores, terreo = true, varanda = {metros: 0, pisos: 0}}) {
  const n = vaos / (vao.largura * vao.altura), caixa = estores ? n * vao.largura : 0;
  const bal = Math.max(0, Math.min(P, varanda.metros || 0)) * Math.max(0, Math.min(pisos - 1, Math.floor(varanda.pisos || 0)));
  return {terreo: terreo ? P : 0, intermedio: 2 * (P * (pisos - 1) - bal), varanda: 2 * bal, cobertura: P, canto: salientes(cells) * Z,
    caixilharia: n * 2 * (vao.largura + vao.altura) - caixa, estore: caixa};
}
// psi em W/(m·K). Devolve Htb em W/K e a parcela de cada ligação.
function htb(psi, l) {
  const partes = {};
  let total = 0;
  for (const t of TIPOS) { partes[t] = (psi[t] || 0) * (l[t] || 0); total += partes[t]; }
  return {total, partes};
}
const api = {TIPOS, salientes, comprimentos, htb};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaPontes = api;
})(typeof window !== 'undefined' ? window : globalThis);
