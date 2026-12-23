/* Gráficos do clima para o arquiteto, em «Ver resposta ao clima»: o ano hora a hora, o sol por orientação,
 * a carta solar com as palas, a luz do céu, a rosa dos ventos e a carta psicrométrica, sempre com a planta
 * e as fachadas do edifício. Os dados horários e as zonas bioclimáticas (Manzano-Agugliaro et al. 2015,
 * a partir de Givoni) são calculados pelo módulo Climate Advisor 1.7.0 (© 2026 Carlos C. Duarte, EUPL-1.2)
 * sobre a série do local; a radiação por orientação é da ISO 52010-1 (iso52010.js) e a sombra das palas de
 * sombras.js. O desenho é próprio: cada gráfico devolve texto SVG, sem tocar no documento. */
(function (scope) {
'use strict';
const no = typeof module !== 'undefined' && module.exports;
const ISO = () => no ? require('./iso52010.js') : scope.FormaISO52010, SOMBRAS = () => no ? require('./sombras.js') : scope.FormaSombras;
const RAD = Math.PI / 180;
const COR = {gelo: '#143f74', frio: '#2b6cb0', fresco: '#7ea9d4', ameno: '#9db63a', quente: '#c9531f', abrasa: '#852a0c', brasa: '#451102',
  tinta: '#171c14', texto: '#4d5647', grelha: '#d3d9c6', fundo: '#f4f6ed', corpo: '#dde2d0'};
// Faixas térmicas do Climate Advisor. Três classes em todos os gráficos: frio, ameno, calor.
// Sombra a partir de 20 °C: zona 8 (proteção solar) das mesmas zonas bioclimáticas.
const FRIO = 18, CALOR = 26, SOMBRA = 20, TRES = [COR.frio, COR.ameno, COR.quente];
const FAIXAS = [{ate: 0, nome: '< 0 °C', cor: COR.gelo}, {ate: 12, nome: '0–12 °C', cor: COR.frio}, {ate: FRIO, nome: '12–18 °C', cor: COR.fresco},
  {ate: CALOR, nome: '18–26 °C', cor: COR.ameno}, {ate: 32, nome: '26–32 °C', cor: COR.quente}, {ate: Infinity, nome: '≥ 32 °C', cor: COR.abrasa}];
const LUZ = [[1, '#cf9a3c'], [2, '#b0761f'], [3, '#875410'], [5, '#5d3608'], [Infinity, '#381e04']]; // fator de luz do dia, %
const GRUPOS = [
  {nome: 'Aquecimento ativo', de: ['heat', 'asolar'], cor: COR.gelo, ativo: true},
  {nome: 'Ganhos solares', de: ['psolar'], cor: COR.frio},
  {nome: 'Ganhos internos', de: ['gains'], cor: COR.fresco},
  {nome: 'Conforto', de: ['comfort', 'permissible'], cor: COR.ameno},
  {nome: 'Ventilação', de: ['vent'], cor: COR.quente},
  {nome: 'Inércia e evaporação', de: ['mass', 'massnight', 'evap', 'humid'], cor: COR.abrasa},
  {nome: 'Ar condicionado', de: ['ac', 'dehum'], cor: COR.brasa, ativo: true}];
const MES = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const R16 = 'N NNE NE ENE E ESE SE SSE S SSO SO OSO O ONO NO NNO'.split(' ');
const R8 = 'norte nordeste este sudeste sul sudoeste oeste noroeste'.split(' ');

const soma = v => v.reduce((a, b) => a + b, 0), volta = a => (a % 360 + 360) % 360;
const classe = t => !Number.isFinite(t) ? -1 : t < FRIO ? 0 : t < CALOR ? 1 : 2;
const rumo = a => R16[Math.round(volta(a) / 22.5) % 16], rumoLongo = a => R8[Math.round(volta(a) / 45) % 8];
const num = (v, c = 1) => Number.isFinite(v) ? (Math.abs(v) < .5 * 10 ** -c ? 0 : v).toLocaleString('pt-PT', {minimumFractionDigits: c, maximumFractionDigits: c}) : '—';
const pct = v => !Number.isFinite(v) ? '—' : v > 0 && v < .005 ? '< 1 %' : v < 1 && v > .995 ? '> 99 %' : Math.round(100 * v) + ' %';
// Em frase corrida, sem sinais.
const parte = v => v > 0 && v < .005 ? 'menos de 1 %' : v < 1 && v > .995 ? 'mais de 99 %' : pct(v);
// Número e unidade na mesma linha.
const cola = s => s.replace(/([\d<>≥≤]) (?=[%°\d]|(?:h|lx|klx|m|kWh|g)\b)/g, '$1\u00a0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const lista = v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
const maior = v => v.reduce((a, b, i) => b > v[a] ? i : a, 0), menor = v => v.reduce((a, b, i) => b < v[a] ? i : a, 0);
// Menor janela seguida (cíclica) com pelo menos a parte pedida do total: [início, comprimento].
function janela(v, parte) {
  const n = v.length, alvo = parte * soma(v);
  for (let k = 1; k < n; k++) {
    const s = v.map((_, i) => soma(Array.from({length: k}, (_, j) => v[(i + j) % n]))), i = maior(s);
    if (s[i] >= alvo - 1e-9) return [i, k];
  }
  return [0, n];
}
const emMeses = ([i, k]) => k > 10 ? 'todo o ano' : k === 1 ? 'em ' + MESES[i] : 'de ' + MESES[i] + ' a ' + MESES[(i + k - 1) % 12];
const emHoras = ([i, k]) => k > 21 ? 'a qualquer hora' : 'das ' + i + ' às ' + ((i + k) % 24 || 24) + ' h';
const emEpoca = i => 'de ' + MESES[i] + ' a ' + MESES[(i + 2) % 12];

// ——— Preparação: d vem do módulo (ver a ponte «siteDados» em index.html), com uma posição por hora do ano.
function prepara(d) {
  const n = d.n, luz = new Float32Array(n), ha = v => { let k = 0; for (let i = 0; i < n; i++) if (Number.isFinite(v[i])) k++; return k / n; };
  const medida = ha(d.lux) > .9;
  for (let i = 0; i < n; i++) luz[i] = (medida ? d.lux[i] : 120 * d.dhi[i]) || 0;
  const mt = MES.map(() => [0, 0]);
  for (let i = 0; i < n; i++) if (Number.isFinite(d.t[i])) { const m = mt[d.mes[i] - 1]; m[0] += d.t[i]; m[1]++; }
  let vento = 0;
  for (let i = 0; i < n; i++) if (Number.isFinite(d.vel[i]) && Number.isFinite(d.dir[i])) vento++;
  // Nos polos os rumos são convencionais: não há orientação para comparar.
  return {...d, luz, medida, polo: Math.abs(d.lat) > 89.5, media: mt.map(m => m[0] / m[1]), nDias: Math.ceil(n / 24), temRadiacao: ha(d.dni) > .9 && ha(d.dhi) > .9, temVento: vento > .5 * n, temHumidade: ha(d.w) > .5};
}
// Fachadas do edifício; sem orientação conhecida, as quatro direções cardeais.
const faces = P => P ? P.faces : [0, 90, 180, 270].map(az => ({az, nome: '', cega: false}));
const nomeFace = f => rumo(f.az) + (f.nome ? ' · ' + f.nome : '');

// ——— Peças de desenho
const r1 = v => Math.round(v * 10) / 10;
const texto = (x, y, s, {t = 11, c = COR.texto, a, p, h} = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + t + '" fill="' + c + '"' + (a ? ' text-anchor="' + a + '"' : '') +
  (p ? ' font-weight="' + p + '"' : '') + (h ? ' stroke="' + COR.fundo + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"' : '') + '>' + esc(s) + '</text>';
const circulo = (x, y, r, a) => '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" ' + a + '/>';
const linha = (p, a, fecha) => '<path d="M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L') + (fecha ? 'Z' : '') + '" ' + a + '/>';
const polar = (cx, cy, r, az) => [cx + r * Math.sin(az * RAD), cy - r * Math.cos(az * RAD)];
const quadro = (L, A, dentro, nome) => '<svg viewBox="0 0 ' + L + ' ' + A + '" width="' + L + '" height="' + A + '" role="img" aria-label="' + esc(nome) + '">' + dentro + '</svg>';
// Planta no norte verdadeiro: a face 0 aponta ao azimute P.rot.
function planta(P, cx, cy, raio) {
  if (!P) return '';
  const e = raio / Math.hypot(P.L / 2, P.W / 2), dx = P.L * e / P.nx, dy = P.W * e / P.ny, x0 = -P.L * e / 2, y0 = -P.W * e / 2;
  let chao = '', bordo = '';
  for (const {i, j, edges} of P.cells) {
    const a = x0 + i * dx, b = y0 + j * dy, c = a + dx, d = b + dy;
    chao += 'M' + r1(a) + ' ' + r1(b) + 'H' + r1(c) + 'V' + r1(d) + 'H' + r1(a) + 'Z';
    [[a, b, c, b], [c, b, c, d], [c, d, a, d], [a, d, a, b]].forEach(([x, y, u, v], k) => { if (edges[k]) bordo += 'M' + r1(x) + ' ' + r1(y) + 'L' + r1(u) + ' ' + r1(v); });
  }
  return '<g transform="translate(' + r1(cx) + ' ' + r1(cy) + ') rotate(' + r1(P.rot) + ')"><path d="' + chao + '" fill="' + COR.corpo + '"/><path d="' + bordo + '" fill="none" stroke="' + COR.tinta + '" stroke-width="1.4" stroke-linecap="square"/></g>';
}
const cardeais = (cx, cy, r) => ['N', 'E', 'S', 'O'].map((s, k) => { const [x, y] = polar(cx, cy, r, 90 * k); return texto(x, y + 4, s, {t: 12, c: COR.tinta, a: 'middle', p: 600}); }).join('');
// Rumo das fachadas que não caem nos cardeais.
const rumosFaces = (P, cx, cy, r) => P ? P.faces.filter(f => { const d = volta(f.az) % 90; return d > 12 && d < 78; }).map(f => { const [x, y] = polar(cx, cy, r, f.az); return texto(x, y + 4, rumo(f.az), {t: 10, a: 'middle'}); }).join('') : '';
const passoBonito = (max, n) => { const p = 10 ** Math.floor(Math.log10(max / n)); return [1, 2, 5, 10].map(k => k * p).find(v => max / v <= n) || 10 * p; };

// ——— 1. O ano, hora a hora
function ano(C) {
  const horas = FAIXAS.map(() => 0), porMes = MES.map(() => ({n: 0, min: 1e9, max: -1e9, k: [0, 0, 0]})), porHora = [0, 1, 2].map(() => Array(24).fill(0)), faixa = new Int8Array(C.n).fill(-1);
  let n = 0, frioDia = 0;
  for (let i = 0; i < C.n; i++) {
    const t = C.t[i], c = classe(t);
    if (c < 0) continue;
    const k = faixa[i] = FAIXAS.findIndex(f => t < f.ate), m = porMes[C.mes[i] - 1];
    horas[k]++; n++; m.n++; m.min = Math.min(m.min, t); m.max = Math.max(m.max, t); m.k[c]++;
    if (!c && C.alt[i] > 0) frioDia++;
    porHora[c][C.hora[i] - 1]++;
  }
  const tot = [0, 1, 2].map(c => soma(porMes.map(m => m.k[c]))), [f, a, q] = tot.map(v => v / n);
  const quando = c => emMeses(janela(porMes.map(m => m.k[c]), .85)) + ', ' + emHoras(janela(porHora[c], .8));
  const leitura = [f >= .5 ? 'O frio domina: ' + parte(f) + ' das horas ficam abaixo de 18 °C.' : q >= .5 ? 'O calor domina: ' + parte(q) + ' das horas chegam a 26 °C.' : parte(a) + ' das horas ficam entre 18 e 26 °C.',
    f >= .02 ? 'Das horas frias, ' + parte(frioDia / tot[0]) + ' são de dia, quando o sol pode aquecer; nas outras contam o isolamento e a inércia.' : '',
    q >= .5 ? tot[1] ? 'O ar mais fresco (18 a 26 °C) aparece ' + quando(1) + '.' : '' : q >= .01 ? 'O calor concentra-se ' + quando(2) + '.' : tot[2] ? 'Só ' + tot[2] + ' horas por ano chegam a 26 °C.' : 'Nunca chega a 26 °C.'];
  return {
    chave: 'ano', titulo: 'O ano, hora a hora', sub: 'temperatura do ar exterior e parte do ano em cada faixa', leitura: leitura.filter(Boolean).join(' '),
    legenda: FAIXAS.map((x, k) => ({...x, valor: pct(horas[k] / n), h: horas[k]})).filter(x => x.h),
    partes: [f, a, q],
    tabela: {cab: ['Mês', 'Média °C', 'Mín.', 'Máx.', '< 18 °C', '18–26 °C', '≥ 26 °C'], linhas: porMes.map((m, i) => [MESES[i], num(C.media[i]), num(m.min), num(m.max), ...m.k.map(v => pct(v / m.n))])},
    altura: (L, alto) => Math.min(alto, Math.max(150, L * .52)),
    desenha(L, A) {
      const X = 30, Y = 6, w = L - X - 2, h = A - Y - 18, dx = w / C.nDias, dy = h / 24, y = v => Y + h - v * dy;
      const d = FAIXAS.map(() => '');
      for (let j = 0; j < 24; j++) for (let i = 0; i < C.nDias;) {
        const k = faixa[24 * i + j]; let f = i + 1;
        while (f < C.nDias && faixa[24 * f + j] === k) f++;
        if (k >= 0) d[k] += 'M' + r1(X + i * dx) + ' ' + r1(y(j + 1)) + 'H' + r1(X + f * dx) + 'V' + r1(y(j)) + 'H' + r1(X + i * dx) + 'Z';
        i = f;
      }
      let s = d.map((p, k) => p && '<path d="' + p + '" fill="' + FAIXAS[k].cor + '" shape-rendering="crispEdges"/>').join('');
      const inicio = MES.map((_, m) => { for (let i = 0; i < C.nDias; i++) if (C.mes[24 * i] === m + 1) return i; return 0; });
      inicio.forEach((i, m) => {
        if (m) s += '<path d="M' + r1(X + i * dx) + ' ' + Y + 'v' + r1(h) + '" stroke="' + COR.fundo + '" stroke-width="1" opacity=".75"/>';
        s += texto(X + (i + 15) * dx, A - 4, L < 420 ? MES[m][0].toUpperCase() : MES[m], {a: 'middle'});
      });
      for (const v of [0, 6, 12, 18, 24]) s += texto(X - 5, Math.min(A - 18, Math.max(Y + 8, y(v) + 4)), v + ' h', {a: 'end', t: 10});
      for (const lado of [0, 1]) { // nascer e pôr do sol
        let troco = [], troc = [];
        C.sol.forEach((q, i) => { if (q && q[lado] > 0 && q[lado] < 24) troco.push([X + (i + .5) * dx, y(q[lado])]); else if (troco.length) { troc.push(troco); troco = []; } });
        for (const p of [...troc, troco]) if (p.length > 1) s += linha(p, 'fill="none" stroke="' + COR.fundo + '" stroke-width="4" opacity=".8"') + linha(p, 'fill="none" stroke="' + COR.tinta + '" stroke-width="1.6"');
        const q = C.sol[45 % C.sol.length];
        if (q) s += texto(X + 14 * dx, y(q[lado]) + (lado ? -6 : 15), lado ? 'pôr do sol' : 'nascer do sol', {c: COR.tinta, h: true});
      }
      return {svg: quadro(L, A, s, this.titulo + '. ' + this.leitura), onde: (x, z) => {
        const i = Math.floor((x - X) / dx), j = Math.floor((Y + h - z) / dy), k = 24 * i + j;
        return i >= 0 && i < C.nDias && j >= 0 && j < 24 && faixa[k] >= 0 ? C.dia[k] + ' de ' + MESES[C.mes[k] - 1] + ', ' + j + '–' + (j + 1) + ' h · ' + num(C.t[k]) + ' °C' + (Number.isFinite(C.rh[k]) ? ' · ' + num(C.rh[k], 0) + ' % HR' : '') : null;
      }};
    }};
}

// ——— 2. Sol por orientação: os três meses seguidos mais frios e os três mais quentes
function orientacoes(C, P) {
  if (!C.temRadiacao || C.polo) return null;
  const tres = C.media.map((_, i) => C.media[i] + C.media[(i + 1) % 12] + C.media[(i + 2) % 12]), epoca = [menor(tres), maior(tres)];
  const F = faces(P), az = [...Array.from({length: 36}, (_, k) => 10 * k), ...F.map(f => f.az)], E = [0, 1].map(() => new Float64Array(az.length + 1)), horas = [0, 0], plano = ISO().plano;
  for (let i = 0; i < C.n; i++) {
    const q = epoca.findIndex(e => (C.mes[i] - 1 - e + 12) % 12 < 3);
    if (q < 0) continue;
    horas[q]++;
    const g = C.ghi[i] || 0, d = C.dhi[i] || 0;
    if (!(g > 0 || d > 0)) continue;
    const cz = Math.sin(C.alt[i] * RAD), dni = cz > 0 ? C.dni[i] || 0 : 0, ch = Math.cos(C.alt[i] * RAD);
    az.forEach((a, k) => { E[q][k] += plano(dni, d, g, cz, C.diaAno[i], ch * Math.cos((C.azi[i] - a) * RAD), Math.PI / 2).total; });
    E[q][az.length] += plano(dni, d, g, cz, C.diaAno[i], cz, 0).total;
  }
  const v = E.map((x, q) => Array.from(x, y => y / 1000 / (horas[q] / 24))), curva = v.map(x => x.slice(0, 36)), nas = v.map(x => x.slice(36, 36 + F.length)), cobertura = v.map(x => x[x.length - 1]);
  const nome = epoca.map(e => MES[e] + '–' + MES[(e + 2) % 12]);
  const vivas = F.map((_, k) => k).filter(k => !F[k].cega), ab = vivas.length ? vivas : F.map((_, k) => k);
  const kF = ab.reduce((a, b) => nas[0][b] > nas[0][a] ? b : a), kQ = ab.reduce((a, b) => nas[1][b] > nas[1][a] ? b : a), azF = 10 * maior(curva[0]), azQ = 10 * menor(curva[1]);
  const abaixo = soma(Array.from(C.t, t => t < FRIO ? 1 : 0)) / C.n, topo = Math.max(...curva[0]), frente = ab.includes(P?.frente) ? P.frente : ab[0], dita = k => (P ? 'a fachada ' : 'a direção ') + rumoLongo(F[k].az);
  const noite = topo < .1, leitura = [P ? '' : 'Orientação por confirmar: compare as quatro direções.',
    emEpoca(epoca[0]).replace('de', 'De') + (noite ? ' quase não há sol; ' : ', ' + dita(kF) + ' é a que mais sol recebe (' + num(nas[0][kF]) + ' kWh/m² por dia); ') + emEpoca(epoca[1]) + ', ' + (noite ? dita(kQ) + ' é a que mais recebe' : kF === kQ ? 'também' : dita(kQ)) + ' (' + num(nas[1][kQ]) + (noite ? ' kWh/m² por dia' : '') + ').',
    noite ? '' : abaixo < .1 ? 'Com pouco frio, interessa fugir ao sol: nos meses mais quentes, a direção que menos recebe é ' + azQ + '° (' + rumoLongo(azQ) + ').' :
      'O máximo no frio está a ' + azF + '° (' + rumoLongo(azF) + ')' + (P && nas[0][frente] < .7 * topo ? '; a fachada principal, virada a ' + rumoLongo(F[frente].az) + ', recebe ' + pct(nas[0][frente] / topo) + ' desse valor.' : '.'),
    cobertura[1] > Math.max(...ab.map(k => nas[1][k])) ? 'No calor, a cobertura é a superfície mais exposta: isolá-la primeiro.' : ''];
  return {
    chave: 'orientacoes', titulo: 'Sol recebido por orientação', sub: 'parede vertical sem obstáculos, kWh/m² por dia', leitura: leitura.filter(Boolean).join(' '),
    legenda: [{cor: COR.frio, nome: nome[0] + ', mais frio'}, {cor: COR.quente, nome: nome[1] + ', mais quente'}],
    lado: {cab: [P ? 'Fachada' : 'Direção', ...nome], linhas: [...F.map((f, k) => [nomeFace(f), num(nas[0][k]), num(nas[1][k])]), ['Cobertura horizontal', num(cobertura[0]), num(cobertura[1])]]},
    tabela: {cab: ['Azimute', ...nome], linhas: curva[0].map((x, k) => [10 * k + '° ' + rumo(10 * k), num(x, 2), num(curva[1][k], 2)])},
    curva, nas, cobertura, epoca,
    altura: (L, alto) => Math.min(L, alto),
    desenha(L, A) {
      const cx = L / 2, cy = A / 2, R = Math.min(L, A) / 2 - 18, r0 = .27 * R, max = Math.max(...curva[0], ...curva[1]), passo = passoBonito(max, 4), k = (R - r0) / max, r = x => r0 + x * k;
      let s = '';
      for (let x = 0; x <= max; x += passo) s += circulo(cx, cy, r(x), 'fill="none" stroke="' + COR.grelha + '" stroke-width="' + (x ? 1 : 1.4) + '"');
      if (P) for (const f of P.faces) s += linha([polar(cx, cy, r0, f.az), polar(cx, cy, R, f.az)], 'stroke="' + (f.cega ? COR.grelha : '#8d9684') + '" stroke-width="1"' + (f.cega ? ' stroke-dasharray="3 3"' : ''));
      s += planta(P, cx, cy, .82 * r0);
      [1, 0].forEach(q => { const p = curva[q].map((x, j) => polar(cx, cy, r(x), 10 * j)); s += linha(p, 'fill="' + [COR.frio, COR.quente][q] + '" fill-opacity=".09" stroke="' + [COR.frio, COR.quente][q] + '" stroke-width="2" stroke-linejoin="round"', true); });
      for (let x = passo; x <= max; x += passo) { const [u, w] = polar(cx, cy, r(x), 45); s += texto(u, w + 3, num(x, passo < 1 ? 1 : 0), {t: 10, a: 'middle', h: true}); }
      F.forEach((f, j) => { if (!f.cega) [1, 0].forEach(q => { const [u, w] = polar(cx, cy, r(nas[q][j]), f.az); s += circulo(u, w, 4.5, 'fill="' + [COR.frio, COR.quente][q] + '" stroke="' + COR.fundo + '" stroke-width="2"'); }); });
      s += cardeais(cx, cy, R + 10) + rumosFaces(P, cx, cy, R + 10);
      return {svg: quadro(L, A, s, this.titulo + '. ' + this.leitura), onde: (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 6 || d > R + 14) return null;
        const j = Math.round(volta(Math.atan2(x - cx, cy - y) / RAD) / 10) % 36;
        return 10 * j + '° (' + rumo(10 * j) + ') · ' + nome[0] + ' ' + num(curva[0][j]) + ' · ' + nome[1] + ' ' + num(curva[1][j]) + ' kWh/m² por dia';
      }};
    }};
}

// ——— 3. Carta solar (estereográfica): posição média do sol em cada mês e hora, pela temperatura; palas por fachada
const PALAS = Array.from({length: 10}, (_, i) => (i + 1) / 10);
function cartaSolar(C, P) {
  if (C.polo) return null;
  const cel = Array.from({length: 288}, () => ({n: 0, e: 0, s: 0, z: 0, t: 0, q: 0})), F = faces(P), S = SOMBRAS(), palas = PALAS.map(p => S.pala({prof: p, folga: 0, alt: 1}));
  const ac = F.map(() => [0, 1].map(() => ({h: 0, e: 0, corta: PALAS.map(() => 0)}))); // [frio, calor] por fachada
  let deSol = 0, solFrio = 0, solQuente = 0;
  for (let i = 0; i < C.n; i++) {
    const c = classe(C.t[i]), x = cel[24 * (C.mes[i] - 1) + C.hora[i] - 1], a = C.alt[i] * RAD, z = C.azi[i] * RAD;
    if (c < 0) continue;
    x.n++; x.t += C.t[i]; x.e += Math.cos(a) * Math.sin(z); x.s += Math.cos(a) * Math.cos(z); x.z += Math.sin(a); if (c === 2) x.q++;
    if (a <= 0) continue;
    deSol++; if (!c) solFrio++; if (C.t[i] >= SOMBRA) solQuente++;
    const dni = C.dni[i];
    if (c && C.t[i] < SOMBRA || !(dni > 0)) continue;
    F.forEach((f, k) => {
      const frente = Math.cos(a) * Math.cos(z - f.az * RAD), o = ac[k][c ? 1 : 0];
      if (frente < .01) return;
      const e = dni * frente;
      if (e > 200) o.h++;
      o.e += e; palas.forEach((p, j) => { o.corta[j] += e * p.sol(Math.sin(a) / frente); });
    });
  }
  const pontos = cel.map((x, k) => x.n && {mes: Math.floor(k / 24), h: k % 24, alt: Math.atan2(x.z, Math.hypot(x.e, x.s)) / RAD, azi: volta(Math.atan2(x.e, x.s) / RAD), t: x.t / x.n, q: x.q / x.n}).filter(x => x && x.alt > 0);
  // Pala: a profundidade que melhor junta o que corta no calor e o que deixa entrar no frio.
  const face = F.map((f, k) => {
    const [fr, ca] = ac[k], corta = j => ca.e ? ca.corta[j] / ca.e : 0, deixa = j => fr.e ? 1 - fr.corta[j] / fr.e : 1;
    if (f.cega) return {f, cega: true};
    if (ca.h < 60) return {f, h: ca.h, dispensa: true};
    const semFrio = fr.e < .05 * (fr.e + ca.e), js = PALAS.map((_, j) => j), ok = js.find(j => corta(j) >= .8);
    const j = semFrio ? ok ?? js.length - 1 : js.reduce((a, b) => corta(b) + deixa(b) > corta(a) + deixa(a) + 1e-9 ? b : a);
    return {f, h: ca.h, pala: PALAS[j], corta: corta(j), deixa: semFrio ? NaN : deixa(j)};
  });
  const boas = face.filter(x => x.corta >= .7), fracas = face.filter(x => x.corta < .7), a = v => lista(v.map(x => rumoLongo(x.f.az)).filter((x, i, w) => w.indexOf(x) === i)), melhor = boas[0] && boas.reduce((x, y) => y.corta + (y.deixa || 0) > x.corta + (x.deixa || 0) ? y : x);
  const leitura = [solFrio ? 'Em ' + parte(solFrio / deSol) + ' das horas de sol o ar está abaixo de 18 °C: deixar entrar.' : 'Nunca há sol com ar abaixo de 18 °C.', solQuente ? 'Em ' + parte(solQuente / deSol) + ' está a 20 °C ou mais: sombrear.' : '',
    melhor ? 'A ' + rumoLongo(melhor.f.az) + ', uma pala de ' + num(melhor.pala) + ' m por metro de altura do vão corta ' + parte(melhor.corta) + ' desse sol' + (Number.isFinite(melhor.deixa) ? ' e deixa entrar ' + parte(melhor.deixa) + ' do sol do frio.' : '.') : '',
    fracas.length ? 'A ' + a(fracas) + ' a pala não chega: proteção vertical ou móvel, pelo exterior.' : '',
    !boas.length && !fracas.length ? 'Nenhuma fachada tem sol com calor que justifique uma pala fixa.' : ''];
  const linhas = face.filter(x => !x.cega).map(x => x.dispensa ? [nomeFace(x.f), 'dispensa', '—', '—'] : [nomeFace(x.f), num(x.pala), pct(x.corta), pct(x.deixa)]);
  return {
    chave: 'sol', titulo: 'Quando o sol ajuda e quando estorva', sub: 'posição média do sol em cada mês e hora, pela temperatura do ar', leitura: leitura.filter(Boolean).join(' '),
    legenda: [{cor: TRES[0], nome: '< 18 °C, deixar entrar'}, {cor: TRES[1], nome: '18–26 °C, sombrear desde 20'}, {cor: TRES[2], nome: '≥ 26 °C, sombrear'}],
    lado: C.temRadiacao ? {cab: [P ? 'Fachada' : 'Direção', 'Pala', 'Corta ≥ 20 °C', 'Deixa < 18 °C'], linhas, nota: 'Pala: profundidade por metro de altura do vão. Percentagens do sol direto na fachada.' + (face.some(x => x.dispensa) ? ' Dispensa: menos de 60 h por ano com 20 °C e mais de 200 W/m² de sol direto.' : '')} : null,
    tabela: {cab: ['Hora', ...MES], linhas: Array.from({length: 24}, (_, h) => h).filter(h => pontos.some(p => p.h === h)).map(h => [h + '–' + (h + 1), ...MES.map((_, m) => { const p = pontos.find(p => p.h === h && p.mes === m); return p ? num(p.t, 0) : ''; })]), nota: 'Temperatura média em °C nas horas com sol.'},
    pontos, face,
    altura: (L, alto) => Math.min(L, alto),
    desenha(L, A) {
      const cx = L / 2, cy = A / 2, R = Math.min(L, A) / 2 - 18, r = alt => R * Math.tan((90 - alt) / 2 * RAD), ponto = Math.max(3, Math.min(5.5, R / 34));
      let s = [0, 30, 60].map(a => circulo(cx, cy, r(a), 'fill="none" stroke="' + COR.grelha + '" stroke-width="' + (a ? 1 : 1.4) + '"')).join('') + planta(P, cx, cy, .13 * R);
      // Percursos de 21 de junho, 21 de março e 21 de dezembro.
      const la = C.lat * RAD, arcos = [[23.44, 'jun'], [0, 'mar/set'], [-23.44, 'dez']];
      for (const [dec] of arcos) {
        const d = dec * RAD; let p = [];
        const fecha = () => { if (p.length > 1) s += linha(p, 'fill="none" stroke="#9aa38f" stroke-width="1"'); p = []; };
        for (let H = -180; H <= 180; H += 3) {
          const h = H * RAD, z = Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(h), e = -Math.cos(d) * Math.sin(h), n = Math.cos(la) * Math.sin(d) - Math.sin(la) * Math.cos(d) * Math.cos(h);
          if (z < 0) { fecha(); continue; }
          p.push(polar(cx, cy, r(Math.asin(z) / RAD), Math.atan2(e, n) / RAD));
        }
        fecha();
      }
      const xy = pontos.map(p => polar(cx, cy, r(p.alt), p.azi));
      pontos.forEach((p, i) => { s += circulo(xy[i][0], xy[i][1], ponto, 'fill="' + TRES[classe(p.t)] + '" stroke="' + COR.fundo + '" stroke-width="1"'); });
      // Horas junto ao solstício em que o sol anda mais baixo ao meio-dia: ficam do lado de fora do percurso.
      const baixo = C.lat >= 0 ? 11 : 5;
      for (const h of [8, 10, 12, 14, 16]) { const p = pontos.find(p => p.mes === baixo && p.h === h); if (p && r(p.alt) < R - 14) { const [u, w] = polar(cx, cy, r(p.alt) + 13, p.azi); s += texto(u, w + 3, h + '–' + (h + 1) + ' h', {t: 10, a: 'middle', h: true}); } }
      for (const a of [30, 60]) s += texto(cx, cy + (C.lat >= 0 ? -1 : 1) * r(a) + 3, a + '°', {t: 10, a: 'middle', h: true});
      s += cardeais(cx, cy, R + 10) + rumosFaces(P, cx, cy, R + 10);
      return {svg: quadro(L, A, s, this.titulo + '. ' + this.leitura), onde: (x, y) => {
        const k = menor(xy.map(q => Math.hypot(q[0] - x, q[1] - y)));
        if (k < 0 || !xy[k] || Math.hypot(xy[k][0] - x, xy[k][1] - y) > 14) return null;
        const p = pontos[k];
        return MESES[p.mes] + ', ' + p.h + '–' + (p.h + 1) + ' h · ' + num(p.t) + ' °C em média · sol a ' + num(p.alt, 0) + '° de altura, azimute ' + num(p.azi, 0) + '°' + (p.q > .01 ? ' · ' + pct(p.q) + ' dos dias com 26 °C ou mais' : '');
      }};
    }};
}

// ——— 4. Luz do céu: fator de luz do dia que dá 300 lx em cada mês e hora
function luzDoCeu(C) {
  const med = v => { v.sort((a, b) => a - b); const k = v.length >> 1; return v.length % 2 ? v[k] : (v[k - 1] + v[k]) / 2; };
  const cel = Array.from({length: 288}, () => []);
  for (let i = 0; i < C.n; i++) cel[24 * (C.mes[i] - 1) + C.hora[i] - 1].push(C.luz[i]);
  const E = cel.map(v => v.length ? med(v) : 0), D = E.map(e => e >= 1000 ? 30000 / e : NaN); // abaixo de 1 000 lx: noite e crepúsculo
  const claras = Array.from(C.luz).sort((a, b) => b - a).slice(0, 4380), mediana = med(claras.slice());
  if (!(mediana > 0)) return null;
  const alvo = 30000 / mediana, parte = d => claras.filter(e => e * d >= 30000).length / claras.length;
  const chega = m => Array.from({length: 24}, (_, h) => h).filter(h => D[24 * m + h] <= 2), n2 = MES.map((_, m) => chega(m).length), pior = menor(n2), melhor = maior(n2);
  const intervalo = m => { const h = chega(m); return (h.length > 21 ? 'a qualquer hora' : 'das ' + h[0] + ' às ' + (h[h.length - 1] + 1) + ' h') + ' em ' + MESES[m]; };
  const leitura = 'Um ponto com fator de luz do dia de ' + num(alvo) + ' % tem 300 lx, só com a luz do céu, em metade das horas de luz do ano: é a base da EN 17037. ' +
    (!n2[melhor] ? 'Com 2 % não chega em nenhum mês.' : 'Com 2 % chega ' + intervalo(melhor) + (n2[pior] ? pior === melhor ? '.' : ' e ' + intervalo(pior) + '.' : '; em ' + MESES[pior] + ' não chega a nenhuma hora.'));
  const h0 = Math.min(...D.map((d, k) => d ? k % 24 : 24)), h1 = Math.max(...D.map((d, k) => d ? k % 24 + 1 : 0));
  return {
    chave: 'luz', titulo: 'Quanta luz do céu é preciso deixar entrar', sub: 'fator de luz do dia para ter 300 lx, por mês e hora', leitura, alvo, mediana, D,
    destaque: 'Fator de luz do dia · ' + num(alvo) + ' %',
    lado: {cab: ['Fator de luz do dia', 'Horas com 300 lx'], linhas: LUZ.map(([d, cor]) => [{cor, nome: Number.isFinite(d) ? 'até ' + d + ' %' : 'mais de 5 %'}, Number.isFinite(d) ? pct(parte(d)) : 'o resto']), nota: 'Parte das 4380 horas com mais luz do céu.'},
    tabela: {cab: ['Hora', ...MES], linhas: Array.from({length: h1 - h0}, (_, i) => h0 + i).map(h => [h + '–' + (h + 1), ...MES.map((_, m) => D[24 * m + h] ? num(D[24 * m + h]) : '')]), nota: 'Fator de luz do dia em %, com a iluminância difusa mediana de cada mês e hora' + (C.medida ? '.' : ', estimada a 120 lm/W.')},
    altura: (L, alto) => Math.min(alto, Math.max(200, L * .8)),
    desenha(L, A) {
      const X = 30, Y = 4, w = L - X - 2, h = A - Y - 18, dx = w / 12, dy = h / (h1 - h0), g = L < 340 ? 1 : 2;
      let s = '';
      D.forEach((d, k) => { if (d) { const m = Math.floor(k / 24), j = k % 24; s += '<rect x="' + r1(X + m * dx + g / 2) + '" y="' + r1(Y + h - (j + 1 - h0) * dy + g / 2) + '" width="' + r1(dx - g) + '" height="' + r1(dy - g) + '" fill="' + LUZ.find(x => d <= x[0])[1] + '"/>'; } });
      MES.forEach((m, i) => { s += texto(X + (i + .5) * dx, A - 4, L < 420 ? m[0].toUpperCase() : m, {a: 'middle'}); });
      for (let v = Math.ceil(h0 / 3) * 3; v <= h1; v += 3) s += texto(X - 5, Math.min(A - 18, Math.max(Y + 8, Y + h - (v - h0) * dy + 4)), v + ' h', {a: 'end', t: 10});
      return {svg: quadro(L, A, s, this.titulo + '. ' + this.leitura), onde: (x, y) => {
        const m = Math.floor((x - X) / dx), j = h0 + Math.floor((Y + h - y) / dy), k = 24 * m + j;
        if (m < 0 || m > 11 || j < h0 || j >= h1) return null;
        return MESES[m] + ', ' + j + '–' + (j + 1) + ' h · ' + (D[k] ? num(E[k] / 1000) + ' klx de luz do céu · ' + num(D[k]) + ' % dão 300 lx' : 'noite ou crepúsculo');
      }};
    }};
}

// ——— 5. Rosa dos ventos: brisa útil (18–26 °C), vento frio e vento quente
function ventos(C, P) {
  if (!C.temVento || C.polo) return null;
  // 12 setores de 30°: as direções registadas em dezenas de grau repartem-se por igual (com 8 ou 16, não).
  const N = 12, set = Array.from({length: N}, () => [0, 0, 0]), F = faces(P), face = F.map(() => [0, 0, 0]), tot = [0, 0, 0], ordem = [1, 2, 0];
  let vUtil = 0, n = 0, calma = 0;
  for (let i = 0; i < C.n; i++) {
    const c = classe(C.t[i]), v = C.vel[i], d = C.dir[i];
    if (c < 0 || !Number.isFinite(v)) continue;
    n++;
    if (v < .3) { calma++; continue; }
    if (!Number.isFinite(d)) continue;
    set[Math.round(d / 360 * N) % N][c]++; tot[c]++;
    if (c === 1) vUtil += v;
    face[maior(F.map(f => Math.cos((d - f.az) * RAD)))][c]++; // cada hora conta para a fachada mais de frente
  }
  if (!soma(tot)) return null;
  const pc = set.map(x => x.map(v => v / n)), max = Math.max(...pc.map(soma)), parteFace = c => face.map(x => tot[c] ? x[c] / tot[c] : NaN);
  const util = parteFace(1), frio = parteFace(0), quente = parteFace(2), quenteManda = tot[2] > 2 * tot[1], kU = maior(quenteManda ? quente : util), kF = maior(frio), oposta = F.length === 4 ? (kU + 2) % 4 : -1, nome = k => (!P ? 'de ' : F[k].nome === 'empena' ? 'à empena ' : 'à fachada ') + rumoLongo(F[k].az);
  const conta = c => tot[c] >= .02 * n, leitura = [
    quenteManda ? 'O vento chega quase sempre com 26 °C ou mais: já não arrefece o edifício, mas o ar em movimento refresca as pessoas. Vem sobretudo ' + nome(kU).replace(/^à/, 'da') + ' (' + parte(quente[kU]) + ').' :
      conta(1) ? 'A brisa útil (' + parte(tot[1] / n) + ' do ano, ' + num(vUtil / tot[1]) + ' m/s em média) chega sobretudo ' + nome(kU) + ' (' + parte(util[kU]) + ').' : 'Quase não há vento entre 18 e 26 °C.',
    (conta(1) || quenteManda) && oposta >= 0 ? F[kU].cega ? 'Aí não há vãos: captar o ar pela cobertura, por um pátio ou saguão, ou por outra fachada.' : F[oposta].cega ? 'A face oposta não tem vãos: saída pela cobertura, pátio ou saguão.' : 'Para o ar cruzar, abrir também a ' + rumoLongo(F[oposta].az) + '.' : '',
    conta(0) ? 'O vento frio ' + (kF === kU && conta(1) ? 'vem do mesmo lado (' + parte(frio[kF]) + ')' + (F[kF].cega ? ', já fechado.' : ': vãos que vedem bem.') :
      (P ? 'bate mais ' + nome(kF).replace(/^à/, 'na') : 'vem mais ' + nome(kF)) + ' (' + parte(frio[kF]) + ')' + (F[kF].cega ? ', já fechada.' : ': aí, vãos que vedem bem.')) : ''];
  const cols = [1, 0, 2].filter(conta);
  return {
    chave: 'vento', titulo: 'Brisa útil e vento frio', sub: 'de onde vem o vento, em % das horas do ano (estação, 10 m)', leitura: leitura.filter(Boolean).join(' '),
    legenda: ordem.filter(c => tot[c]).map(c => ({cor: TRES[c], nome: ['< 18 °C, abrigar', '18–26 °C, brisa útil', '≥ 26 °C'][c]})),
    lado: {cab: [P ? 'Fachada' : 'Direção', ...cols.map(c => ['Vento frio', 'Brisa útil', 'Vento quente'][c])], linhas: F.map((f, k) => [nomeFace(f), ...cols.map(c => pct(face[k][c] / tot[c]))]), nota: 'Parte das horas em que o vento vem mais de frente para cada ' + (P ? 'fachada.' : 'direção.')},
    tabela: {cab: ['Direção', '18–26 °C', '< 18 °C', '≥ 26 °C'], linhas: [...pc.map((x, k) => [360 * k / N + '° ' + rumo(360 * k / N), num(100 * x[1]) + ' %', num(100 * x[0]) + ' %', num(100 * x[2]) + ' %']), ['Calmaria', num(100 * calma / n) + ' %', '', '']]},
    pc, face, tot, calma: calma / n, destaque: conta(1) ? 'Brisa útil · ' + pct(tot[1] / n) + ' do ano' : null,
    altura: (L, alto) => Math.min(L, alto),
    desenha(L, A) {
      const cx = L / 2, cy = A / 2, R = Math.min(L, A) / 2 - 18, r0 = .27 * R, passo = passoBonito(100 * max, 4), k = (R - r0) / (100 * max), meio = 180 / N * .82;
      let s = '';
      for (let x = 0; x <= 100 * max; x += passo) s += circulo(cx, cy, r0 + x * k, 'fill="none" stroke="' + COR.grelha + '" stroke-width="' + (x ? 1 : 1.4) + '"');
      pc.forEach((x, j) => {
        let a = 0; const az = 360 * j / N;
        for (const c of ordem) {
          if (!x[c]) continue;
          const u = r0 + 100 * a * k, v = r0 + 100 * (a + x[c]) * k, p = [polar(cx, cy, u, az - meio), polar(cx, cy, v, az - meio), polar(cx, cy, v, az + meio), polar(cx, cy, u, az + meio)].map(q => r1(q[0]) + ' ' + r1(q[1]));
          s += '<path d="M' + p[0] + 'L' + p[1] + 'A' + r1(v) + ' ' + r1(v) + ' 0 0 1 ' + p[2] + 'L' + p[3] + 'A' + r1(u) + ' ' + r1(u) + ' 0 0 0 ' + p[0] + 'Z" fill="' + TRES[c] + '" stroke="' + COR.fundo + '" stroke-width="1.5"/>';
          a += x[c];
        }
      });
      s += planta(P, cx, cy, .82 * r0);
      const livre = 360 / N * (menor(pc.map(soma)) + .5); // etiquetas da escala no setor com menos vento
      for (let x = passo; x <= 100 * max; x += passo) { const [u, w] = polar(cx, cy, r0 + x * k, livre); s += texto(u, w + 3, num(x, passo < 1 ? 1 : 0) + ' %', {t: 10, a: 'middle', h: true}); }
      s += cardeais(cx, cy, R + 10) + rumosFaces(P, cx, cy, R + 10);
      return {svg: quadro(L, A, s, this.titulo + '. ' + this.leitura), onde: (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d < r0 || d > R + 14) return null;
        const j = Math.round(volta(Math.atan2(x - cx, cy - y) / RAD) / 360 * N) % N;
        return rumo(360 * j / N) + ' (' + 360 * j / N + '°) · ' + num(100 * soma(pc[j])) + ' % das horas · brisa útil ' + num(100 * pc[j][1]) + ' % · frio ' + num(100 * pc[j][0]) + ' %' + (pc[j][2] ? ' · quente ' + num(100 * pc[j][2]) + ' %' : '');
      }};
    }};
}

// ——— 6. Carta psicrométrica: cada hora entregue a uma só medida
function psicrometrica(C) {
  if (!C.temHumidade) return null;
  const grupo = C.chaves.map(k => GRUPOS.findIndex(g => g.de.includes(k))), h = GRUPOS.map(() => 0), g = new Int8Array(C.n).fill(-1);
  let n = 0, tMin = 5, tMax = 35, wMax = 18;
  for (let i = 0; i < C.n; i++) {
    if (!Number.isFinite(C.t[i]) || !Number.isFinite(C.w[i])) continue;
    h[g[i] = grupo[C.nec[i]]]++; n++; tMin = Math.min(tMin, C.t[i]); tMax = Math.max(tMax, C.t[i]); wMax = Math.max(wMax, 1000 * C.w[i]);
  }
  tMin = Math.floor(tMin / 5) * 5; tMax = Math.ceil(tMax / 5) * 5; wMax = Math.ceil((wMax + 1) / 5) * 5;
  const p = h.map(v => v / n), passivas = [1, 2, 4, 5], k = passivas.reduce((a, b) => p[b] > p[a] ? b : a), ate = p[3] + soma(passivas.map(i => p[i]));
  const falta = [p[0] >= .005 ? pct(p[0]) + ' a pedir aquecimento ativo' : '', p[6] >= .005 ? pct(p[6]) + ' a pedir ar condicionado' : ''].filter(Boolean);
  const leitura = (p[3] < .005 ? 'Quase nenhuma hora é de conforto.' : pct(p[3]) + ' das horas já são de conforto.') + ' Com medidas passivas chega-se a ' + parte(ate) + (falta.length ? '; o resto: ' + lista(falta) + '.' : ' do ano.') +
    (p[k] > .02 ? ' A medida que mais pesa: ' + GRUPOS[k].nome.toLowerCase() + ' (' + pct(p[k]) + ').' : '');
  return {
    chave: 'balanco', titulo: 'O que cada hora do ano pede', sub: 'carta psicrométrica com as zonas de Givoni; o quadrado cresce com o número de horas', leitura, partes: p, passivo: ate,
    lado: {cab: ['Medida', 'Horas do ano'], linhas: GRUPOS.map((x, i) => [{cor: x.cor, nome: x.nome}, pct(p[i]), p[i]]).filter(x => x[2] > 0).map(x => x.slice(0, 2)), nota: 'Cada hora conta uma só vez. Ar exterior, sem simular o edifício.'},
    tabela: {cab: ['Medida', 'Horas', '% do ano'], linhas: GRUPOS.map((x, i) => [x.nome, num(h[i], 0), num(100 * p[i]) + ' %'])},
    altura: (L, alto) => Math.min(alto, Math.max(190, L * .8)),
    desenha(L, A) {
      const X = 8, Y = 8, D = 32, w = L - X - D, H = A - Y - 30, x = t => X + (t - tMin) / (tMax - tMin) * w, y = v => Y + H - v / wMax * H;
      const dT = [1, 2, 2.5, 5].find(d => d / (tMax - tMin) * w >= 8) || 5, dW = [1, 2].find(d => d / wMax * H >= 8) || 2, cel = new Map(), id = 'psi' + Math.round(L) + 'x' + Math.round(A);
      for (let i = 0; i < C.n; i++) if (g[i] >= 0) { const a = Math.floor(C.t[i] / dT), b = Math.floor(1000 * C.w[i] / dW), q = a + '/' + b; let c = cel.get(q); if (!c) cel.set(q, c = {a, b, n: 0, g: GRUPOS.map(() => 0)}); c.n++; c.g[g[i]]++; }
      const cells = [...cel.values()], cheio = Math.max(...cells.map(c => c.n)), lado = Math.min(dT / (tMax - tMin) * w, dW / wMax * H);
      const curva = hr => hr.pts.filter(q => q[0] >= tMin && q[0] <= tMax && 1000 * q[1] <= wMax).map(q => [x(q[0]), y(1000 * q[1])]), sat = C.hr.find(q => q.rh === 100);
      let s = '<defs><clipPath id="' + id + '"><rect x="' + X + '" y="' + Y + '" width="' + r1(w) + '" height="' + r1(H) + '"/></clipPath></defs>';
      const passoT = (tMax - tMin) / 5 * 24 > w ? 10 : 5, passoW = wMax / 5 * 18 > H ? 10 : 5;
      for (let t = Math.ceil(tMin / passoT) * passoT; t <= tMax; t += passoT) s += texto(x(t), A - 17, t, {t: 10, a: 'middle'}) + '<path d="M' + r1(x(t)) + ' ' + r1(Y + H) + 'v4" stroke="' + COR.grelha + '"/>';
      for (let v = passoW; v <= wMax; v += passoW) s += '<path d="M' + X + ' ' + r1(y(v)) + 'h' + r1(w) + '" stroke="' + COR.grelha + '" stroke-width="1"/>' + texto(L - D + 5, y(v) + 3, v, {t: 10});
      s += '<path d="M' + X + ' ' + r1(Y + H) + 'h' + r1(w) + '" stroke="#9aa38f"/>' + texto(X, A - 4, 'temperatura do ar, °C', {t: 10}) + texto(L - 2, A - 4, 'humidade, g/kg', {t: 10, a: 'end'});
      s += C.hr.map(q => { const p = curva(q); return p.length > 1 ? linha(p, 'fill="none" stroke="' + (q === sat ? '#7f8973' : COR.grelha) + '" stroke-width="' + (q === sat ? 1.4 : 1) + '"') : ''; }).join('');
      const zona = z => linha(C.zonas[z].map(q => [x(q[0]), y(1000 * q[1])]), 'fill="' + COR.ameno + '" fill-opacity=".18" stroke="' + COR.tinta + '" stroke-width="1.2" clip-path="url(#' + id + ')"', true);
      s += zona('permissible');
      for (const c of cells) { const a = Math.max(1.6, lado * Math.sqrt(c.n / cheio)); s += '<rect x="' + r1(x((c.a + .5) * dT) - a / 2) + '" y="' + r1(y((c.b + .5) * dW) - a / 2) + '" width="' + r1(a) + '" height="' + r1(a) + '" fill="' + GRUPOS[maior(c.g)].cor + '"/>'; }
      for (const hr of C.hr) if (hr.rh === 100 || hr.rh === 40) { const p = curva(hr); if (p.length) { const q = p[Math.floor(p.length * (hr.rh === 40 ? .97 : .7))]; s += texto(q[0] - 5, q[1] - 4, hr.rh + ' % HR', {t: 10, a: 'end', h: true}); } }
      s += texto(x(23.5), y(1000 * C.zonas.permissible.reduce((a, q) => Math.min(a, q[1]), 1)) + 13, 'conforto', {t: 10, c: COR.tinta, a: 'middle', h: true});
      return {svg: quadro(L, A, s, this.titulo + '. ' + this.leitura), onde: (u, v) => {
        const t = tMin + (u - X) / w * (tMax - tMin), q = (Y + H - v) / H * wMax, c = cel.get(Math.floor(t / dT) + '/' + Math.floor(q / dW));
        if (!c) return null;
        return num(c.a * dT, dT % 1 ? 1 : 0) + '–' + num((c.a + 1) * dT, dT % 1 ? 1 : 0) + ' °C, ' + c.b * dW + '–' + (c.b + 1) * dW + ' g/kg · ' + c.n + ' h por ano · ' + GRUPOS[maior(c.g)].nome.toLowerCase();
      }};
    }};
}

const FAZ = {ano, orientacoes, sol: cartaSolar, luz: luzDoCeu, vento: ventos, balanco: psicrometrica};
// Gráficos feitos só quando pedidos e guardados por edifício.
function graficos(d, P) {
  const C = prepara(d), feito = {};
  return chave => {
    if (!(chave in feito)) { const g = feito[chave] = FAZ[chave] ? FAZ[chave](C, P) : null; if (g) g.leitura = cola(g.leitura); }
    return feito[chave];
  };
}

// ——— Montagem no documento
const chip = x => '<i style="background:' + x.cor + '"></i>' + esc(x.nome);
const quadroHTML = (t, c = '') => '<table class="' + c + '"><thead><tr>' + t.cab.map(x => '<th scope="col">' + esc(cola(x)) + '</th>').join('') + '</tr></thead><tbody>' +
  t.linhas.map(l => '<tr>' + l.map((x, i) => i ? '<td>' + esc(x) + '</td>' : '<th scope="row">' + (x && x.cor ? chip(x) : esc(x)) + '</th>').join('') + '</tr>').join('') + '</tbody></table>' + (t.nota ? '<small>' + esc(t.nota) + '</small>' : '');
function monta(cena, g, alto, aoMexer) {
  cena.innerHTML = '<figure class="graf23' + (g.lado ? ' com23' : '') + '"><figcaption><b>' + esc(g.titulo) + '</b> <span>' + esc(g.sub) + '</span></figcaption>' +
    (g.legenda ? '<div class="leg23">' + g.legenda.map(x => '<span>' + chip(x) + (x.valor ? ' <b>' + esc(x.valor) + '</b>' : '') + '</span>').join('') + '</div>' : '') +
    '<div class="corpo23"><div class="tela23"></div>' + (g.lado ? '<div class="lado23">' + quadroHTML(g.lado) + '</div>' : '') + '</div><div class="dica23" role="status" hidden></div></figure>';
  const fig = cena.firstChild, tela = fig.querySelector('.tela23'), dica = fig.querySelector('.dica23');
  let feito = 0, r;
  const desenha = () => {
    const L = Math.round(tela.clientWidth);
    if (L < 60 || Math.abs(L - feito) < 4) return;
    feito = L; dica.hidden = true;
    r = g.desenha(L, Math.round(g.altura(L, alto())));
    tela.innerHTML = r.svg;
  };
  desenha();
  const esconde = () => { dica.hidden = true; };
  tela.onpointermove = tela.onpointerdown = e => {
    const b = tela.firstChild.getBoundingClientRect(), f = fig.getBoundingClientRect(), s = r.onde(e.clientX - b.left, e.clientY - b.top);
    if (!s) return esconde();
    dica.textContent = s; dica.hidden = false; aoMexer?.();
    const x = e.clientX - f.left, y = e.clientY - f.top, w = dica.offsetWidth, h = dica.offsetHeight;
    dica.style.left = Math.max(0, Math.min(f.width - w, x - w / 2)) + 'px';
    dica.style.top = (y - h - 14 < 0 ? y + 18 : y - h - 14) + 'px';
  };
  tela.onpointerleave = esconde;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => requestAnimationFrame(desenha)) : null;
  ro?.observe(tela);
  return () => ro?.disconnect();
}

const api = {prepara, graficos, monta, quadroHTML, janela, classe, rumo, faces, FAIXAS, GRUPOS, LUZ};
if (no) module.exports = api;
else scope.RespostaClima = api;
})(typeof window !== 'undefined' ? window : globalThis);
