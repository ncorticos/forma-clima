/* Ventilação natural por janelas abertas · EN 16798-7:2017 (6.4, método das pressões). É a norma
 * europeia do módulo que fornece o caudal à ISO 52016-1; não se encontrou uma ISO equivalente.
 * Vento no local: rugosidade do terreno da ISO 15927-1. Vale em qualquer território.
 * Fórmulas e valores por defeito (anexo B) conferidos em fontes públicas que os reproduzem
 * (HEM-TP-06, Reino Unido; ensaios da EURAC); o texto da norma não foi revisto.
 * Não inclui: fugas da envolvente, grelhas, condutas, chaminés, nem portas interiores fechadas. */
(function (scope) {
'use strict';
const RHO = 1.204, T0 = 293.15, G = 9.81, CD = .67; // quadro 11 (ar a 20 °C) e B.3.2 (descarga da janela)
const CW = .001, CS = .0035; // quadro 11: vento e temperatura no método simplificado
const UMAX = 3; // m/s no local a 10 m: acima disto o vento não conta mais nas janelas (defeito do anexo B)
const CA = .279; // calor específico do ar, Wh/(kg·K)
// ISO 15927-1, 7.2.2: K_R, z0 (m) e altura mínima (m).
const TERRENO = {agua: [.17, .01, 2], campo: [.19, .05, 4], suburbio: [.22, .3, 8], cidade: [.24, 1, 16]};
const rugosidade = (terreno, z) => { const [k, z0, min] = TERRENO[terreno]; return k * Math.log(Math.max(z, min) / z0); };
// Quadro B.7, fachadas: [barlavento, sotavento] abaixo de 15 m, de 15 a 50 m e acima de 50 m.
// Acima de 50 m só há valores para o caso exposto; nos outros usam-se os de 15 a 50 m.
const CP = {exposto: [[.5, -.7], [.65, -.7], [.8, -.7]], normal: [[.25, -.5], [.45, -.5], [.45, -.5]], abrigado: [[.05, -.3], [.25, -.3], [.25, -.3]]};
/* Coeficiente de pressão de uma fachada. azimute e vento (de onde sopra) em radianos, do norte para
 * nascente. Até 60° da normal é barlavento, a partir de 120° sotavento, entre os dois 0. */
function cp(azimute, vento, z, abrigo) {
  const c = Math.cos(azimute - vento), lado = c > .5 - 1e-9 ? 0 : c < 1e-9 - .5 ? 1 : -1;
  return lado < 0 ? 0 : CP[abrigo][z < 15 ? 0 : z < 50 ? 1 : 2][lado];
}
const densidade = altitude => RHO * (1 - .00651 * altitude / 293) ** 4.255;
/* (4)–(6): a diferença de pressão numa abertura é este potencial menos a pressão interior de
 * referência. re e rz: densidade do ar exterior e interior; h: altura da abertura. */
const potencial = (cp, u, h, re, rz) => re * (.5 * cp * u * u - h * G) + rz * h * G;
/* Uma zona de ventilação. vias: [{A: abertura livre m², h: meia altura m, hfa: altura livre m, cp,
 * u: vento no local m/s}]; te, tz em °C. Devolve o ar que entra, qm em kg/h e qv em m³/h (a te). */
function caudal(vias, te, tz, altitude = 0) {
  const ref = densidade(altitude), re = ref * T0 / (te + 273.15), rz = ref * T0 / (tz + 273.15), k = 3600 * CD * Math.sqrt(2 / ref);
  const partes = [];
  // (53)–(55): cada janela em duas metades, para o ar poder entrar por baixo e sair por cima.
  for (const v of vias) if (v.A > 0) for (const d of [-.25, .25]) partes.push([k * v.A / 2, potencial(v.cp, v.u, v.h + d * v.hfa, re, rz)]);
  if (!partes.length) return {qm: 0, qv: 0, pz: 0};
  // (65)–(67): pressão interior que iguala a massa que entra e a que sai (função decrescente).
  let a = Math.min(...partes.map(p => p[1])), b = Math.max(...partes.map(p => p[1]));
  for (let i = 0; i < 45 && b - a > 1e-10; i++) {
    const pz = (a + b) / 2;
    let saldo = 0;
    for (const [c, s] of partes) saldo += s > pz ? re * c * Math.sqrt(s - pz) : -rz * c * Math.sqrt(pz - s);
    if (saldo > 0) a = pz; else b = pz;
  }
  const pz = (a + b) / 2, qv = partes.reduce((t, [c, s]) => t + (s > pz ? c * Math.sqrt(s - pz) : 0), 0);
  return {qm: re * qv, qv, pz};
}
/* (44)–(46): espaço com janelas de um só lado, kg/h. A: abertura livre m²; hst: do ponto mais baixo ao
 * mais alto das aberturas m; u10: vento no local a 10 m do solo, m/s. */
const umaFrente = (A, hst, u10, te, tz, altitude = 0) => 3600 * densidade(altitude) * A / 2 * Math.sqrt(Math.max(CW * u10 * u10, CS * hst * Math.abs(tz - te)));
/* Edifício com janelas iguais em todos os pisos. faces: [{azimute rad, vidro: m² por piso, patio?}]
 * (nas viradas para um pátio fechado o vento não conta: a norma não lhes dá coeficiente);
 * abertura: fração do vão que abre; percurso do ar: 'cruzada' (de fachada a fachada, piso a piso),
 * 'escada' (também entre pisos: uma só zona, com efeito de chaminé) ou 'frente' (cada fogo só tem
 * janelas de um lado). Devolve (vento da estação a 10 m, direção em graus, te, tz) → kg/h de ar novo. */
function edificio({faces, pisos, Z, abertura, alturaVao, terreno, abrigo, percurso, altitude = 0}) {
  const hp = Z / pisos, hfa = Math.min(alturaVao, hp), comVidro = faces.filter(f => f.vidro > 0);
  const r10 = rugosidade(terreno, 10);
  if (percurso === 'frente') return (u10, direcao, te, tz) => comVidro.reduce((s, f) => s + umaFrente(abertura * f.vidro * pisos, hfa, f.patio ? 0 : r10 * u10, te, tz, altitude), 0);
  const niveis = Array.from({length: pisos}, (_, m) => ({h: (m + .5) * hp, r: rugosidade(terreno, (m + .5) * hp)}));
  return function (u10, direcao, te, tz) {
    // A norma põe este limite no método simplificado; aqui faz as vezes de quem fecha com vento forte.
    const vento = direcao * Math.PI / 180, uc = Math.min(u10, UMAX / r10);
    const zonas = niveis.map(({h, r}) => comVidro.map(f => ({A: abertura * f.vidro, h, hfa, u: r * uc, cp: f.patio ? 0 : cp(f.azimute, vento, h, abrigo)})));
    return (percurso === 'escada' ? [zonas.flat()] : zonas).reduce((s, vias) => s + caudal(vias, te, tz, altitude).qm, 0);
  };
}
// Hipótese de utilização (a norma não trata da abertura das janelas): a do estudo de caso do EPB
// Center, abrir quando o interior passa o limite e o exterior está mais fresco (temperatura
// operativa), com o estado da hora anterior. Junta-se a do ar interior: com arrefecimento ligado, o ar
// está abaixo da operativa e abrir traria calor. De noite: das 22 h às 7 h (hora final 23–7).
const abre = (soNoite, hora, topo, ar, te, limite) => (!soNoite || hora > 22 || hora <= 7) && topo > limite && te < Math.min(topo, ar);
const api = {RHO, CA, CD, rugosidade, cp, densidade, potencial, caudal, umaFrente, edificio, abre};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaEN16798 = api;
})(typeof window !== 'undefined' ? window : globalThis);
