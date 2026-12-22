/* Radiação em superfícies orientadas · modelo de céu anisotrópico de Perez (1990), o adotado pela
 * ISO 52010-1. Vale em qualquer território. Coeficientes «allsitescomposite1990», conferidos com pvlib.
 * O texto integral da norma não foi revisto. Ângulos a partir da posição solar; irradiâncias em W/m². */
(function (scope) {
'use strict';
const BINS = [1.065, 1.23, 1.5, 1.95, 2.8, 4.5, 6.2];
const F = [
  [-.008, .588, -.062, -.060, .072, -.022], [.130, .683, -.151, -.019, .066, -.029],
  [.330, .487, -.221, .055, -.064, -.026], [.568, .187, -.295, .109, -.152, -.014],
  [.873, -.392, -.362, .226, -.462, .001], [1.132, -1.237, -.412, .288, -.823, .056],
  [1.060, -1.600, -.359, .264, -1.127, .131], [.678, -.327, -.250, .156, -1.377, .251]];
const B85 = Math.cos(85 * Math.PI / 180);
// dni, dhi: normal direta e difusa horizontal; cosZ: cosseno do zénite; dia: 1–365.
function coeficientes(dni, dhi, cosZ, dia) {
  if (!(cosZ > 0 && dhi > 0)) return {F1: 0, F2: 0, b: B85};
  const z = Math.acos(Math.min(1, cosZ)), graus = z * 180 / Math.PI;
  const massa = 1 / (cosZ + .50572 * Math.pow(96.07995 - graus, -1.6364)); // Kasten e Young (1989)
  const extra = 1367 * (1 + .033 * Math.cos(2 * Math.PI * dia / 365));
  const k = 1.041 * z * z * z, eps = ((dhi + Math.max(0, dni)) / dhi + k) / (1 + k);
  const delta = dhi * massa / extra;
  let i = 0;
  while (i < BINS.length && eps >= BINS[i]) i++;
  const f = F[i];
  return {F1: Math.max(0, f[0] + f[1] * delta + f[2] * z), F2: f[3] + f[4] * delta + f[5] * z, b: Math.max(B85, cosZ)};
}
// Separa o céu em três parcelas: a circunsolar segue o Sol (e é sombreada com a direta),
// a isotrópica vê-se por (1+cos β)/2 e a do horizonte por sen β.
function ceu(dni, dhi, cosZ, dia) {
  const {F1, F2, b} = coeficientes(dni, dhi, cosZ, dia), d = Math.max(0, dhi || 0);
  return {direct: Math.max(0, dni || 0) + d * F1 / b, diffuse: d * (1 - F1), horizon: d * F2};
}
// Irradiância num plano sem obstáculos: cosInc = cosseno da incidência, beta em radianos.
function plano(dni, dhi, ghi, cosZ, dia, cosInc, beta, albedo = .2) {
  const s = ceu(dni, dhi, cosZ, dia);
  const direta = s.direct * Math.max(0, cosInc);
  const difusa = Math.max(0, s.diffuse * (1 + Math.cos(beta)) / 2 + s.horizon * Math.sin(beta));
  const refletida = albedo * Math.max(0, ghi) * (1 - Math.cos(beta)) / 2;
  return {direta, difusa, refletida, total: direta + difusa + refletida};
}
const diaDoAno = (ano, mes, dia) => Math.round((Date.UTC(ano, mes - 1, dia) - Date.UTC(ano, 0, 0)) / 864e5);
const api = {coeficientes, ceu, plano, diaDoAno};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaISO52010 = api;
})(typeof window !== 'undefined' ? window : globalThis);
