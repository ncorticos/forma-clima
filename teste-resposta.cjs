// Gráficos de «Ver resposta ao clima»: corre o módulo Climate Advisor embutido em index.html, com a mesma
// ponte da app, sobre estações reais e sobre climas inventados, e confere as contas e o desenho.
'use strict';
const assert = require('assert'), fs = require('fs'), zlib = require('zlib'), vm = require('vm'), path = require('path');
const R = require('./resposta.js'), ISO = require('./iso52010.js');
const ler = f => fs.readFileSync(path.join(__dirname, f));
const perto = (a, b, tol, m) => assert(Math.abs(a - b) <= tol, (m || '') + ' ' + a + ' ≠ ' + b);
const soma = v => v.reduce((a, b) => a + b, 0);

// Módulo: só as partes de leitura e cálculo, sem páginas, mais o recetor «siteDados» tal como a app o junta.
const html = ler('index.html').toString('utf8'), base = Buffer.from(html.match(/TextDecoder\(\)\.decode\(Uint8Array\.from\(atob\('([A-Za-z0-9+/=]+)'/)[1], 'base64').toString('utf8');
const codigo = base.slice(base.indexOf('<script>') + 8, base.lastIndexOf('/* ------------------------------------------------------- 5. CHART ENGINE'));
const zonas = base.slice(base.indexOf('const BIO_TMIN'), base.indexOf('function buildPsychro('));
assert.equal(base.split('</body>').length, 2, 'o módulo tem um só </body>');
const inicio = html.indexOf('const advisorPatches=['), remendos = vm.runInNewContext(html.slice(inicio + 'const advisorPatches='.length, html.indexOf('\n]\n', inicio) + 2));
for (const [a] of remendos) assert(base.includes(a), 'remendo sem alvo no módulo: ' + a.slice(0, 60));
const ponte = remendos.find(x => x[0] === '</body>')[1].match(/<script>([\s\S]*)<\/script>/)[1];
let ouve, resposta;
const pai = {postMessage: m => { resposta = m; }}, janela = {addEventListener: (_, f) => { ouve = f; }};
vm.runInNewContext(codigo + '\n' + zonas + '\n' + ponte, {window: janela, parent: pai, console, document: {}, localStorage: {}, Float32Array, Uint8Array, Uint16Array});
function modulo(header, rows) { resposta = null; ouve({source: pai, data: {kind: 'siteDados', id: 'x', header, rows}}); assert.equal(resposta.kind, 'dadosCA'); assert.equal(resposta.id, 'x'); return resposta; }
function estacao(f) {
  const L = zlib.gunzipSync(ler('epw/' + f)).toString('latin1').trim().split(/\r?\n/);
  const local = L[0].split(',');
  return {...modulo(local, L.slice(8).map(l => l.split(',').map(s => s.trim() === '' ? NaN : Number(s)))), fuso: +local[8]};
}
const LOTE = {rot: 90, L: 15.6, W: 12.7, nx: 1, ny: 1, cells: [{i: 0, j: 0, edges: [true, true, true, true]}],
  faces: [{az: 90, nome: 'rua', cega: false}, {az: 180, nome: 'rua', cega: false}, {az: 270, nome: 'tardoz', cega: false}, {az: 0, nome: 'empena', cega: true}]};
const CHAVES = ['ano', 'orientacoes', 'sol', 'luz', 'vento', 'balanco'];
module.exports = {modulo, estacao, LOTE, CHAVES};
if (require.main !== module) return;

// Janelas de meses e horas.
assert.deepEqual(R.janela([0, 0, 1, 5, 6, 2, 0, 0], .8), [3, 3]);
assert.deepEqual(R.janela([5, 1, 0, 0, 0, 0, 1, 5], .8), [7, 2]);
assert.deepEqual([17.9, 18, 25.9, 26, NaN].map(R.classe), [0, 1, 1, 2, -1]);

// Implantação passada pela app: a face 0 aponta a angle − 90 e a principal é a de a.az.
const p23 = html.slice(html.indexOf('function planta23('), html.indexOf('function story23('));
const implanta = (a, env, reversed = false) => vm.runInNewContext('(' + p23.trim() + ')', {patterns: [{nx: 1, ny: 1, cells: LOTE.cells}], reversed})(a, env);
{
  const g = implanta({id: 0, angle: 0, az: 90, L: 9, W: 6}), a = implanta({id: 0, angle: 88, az: 358, L: 14, W: 12, arch: {}}, {faces: [{street: true, wwr: .2}, {party: true, wwr: 0}, {rear: true, wwr: .1}, {party: true, wwr: 0}]});
  assert.deepEqual([g.rot, g.frente, g.faces[2].az, g.faces[2].nome, g.faces[0].nome], [270, 2, 90, 'principal', '']);
  assert.deepEqual([a.rot, a.frente, ...a.faces.map(f => f.az + f.nome + (f.cega ? '*' : ''))], [358, 0, '358rua', '88empena*', '178tardoz', '268empena*']);
  assert.equal(implanta({id: 0, angle: 0, az: 90, L: 9, W: 6}, null, true).rot, 90);
}
// Estações reais, com o edifício e sem orientação conhecida.
const lista = JSON.parse(ler('tmyx.json')).filter(r => r[2].endsWith('epw.gz'));
const LUGARES = {Lisboa: [38.7192, -9.1497], Porto: [41.1386, -8.6025], Oslo: [59.9422, 10.72], Mumbai: [19.089, 72.868], Sydney: [-33.8608, 151.205], Singapura: [1.36, 103.91], Dubai: [25.255, 55.364], Dunhuang: [40.15, 94.6833], Gronelândia: [83.588, -33.296], 'Polo Sul': [-90, 0]};
const nomes = Object.keys(LUGARES).filter(k => !process.argv[2] || k === process.argv[2]);
for (const f of nomes) for (const P of /Lisboa|Sydney/.test(f) || process.argv[2] ? [LOTE, undefined] : [LOTE]) {
  const [la, lo] = LUGARES[f], r = lista.reduce((a, b) => Math.hypot(b[0] - la, b[1] - lo) < Math.hypot(a[0] - la, a[1] - lo) ? b : a);
  assert(Math.hypot(r[0] - la, r[1] - lo) < .1, 'falta a estação de ' + f);
  const d = estacao(r[2]), G = R.graficos(d, P);
  if (f === 'Polo Sul') for (const k of ['orientacoes', 'sol', 'vento']) assert.equal(G(k), null, 'no polo não há orientação: ' + k);
  for (const k of CHAVES) {
    const g = G(k);
    if (f === 'Polo Sul' && !g) continue;
    assert(g, f + ' sem gráfico ' + k);
    assert(!/NaN|undefined|Infinity|—\s*%/.test(g.leitura), f + ' ' + k + ': ' + g.leitura);
    for (const [L, alto] of [[250, 270], [370, 340], [580, 340]]) {
      const A = Math.round(g.altura(L, alto)), r = g.desenha(L, A);
      assert(!/NaN|undefined|Infinity/.test(r.svg), f + ' ' + k + ' desenho com valores inválidos');
      let com = 0;
      for (let x = 2; x < L; x += 7) for (let y = 2; y < A; y += 7) { const s = r.onde(x, y); if (s) { com++; assert(!/NaN|undefined/.test(s), s); } }
      assert(com > 20, f + ' ' + k + ' sem etiquetas');
      // Texto dentro do quadro, com a largura média de 0,56 em.
      for (const [, at, dito] of r.svg.matchAll(/<text ([^>]*)>([^<]*)</g)) {
        const q = Object.fromEntries([...at.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]])), w = dito.length * .56 * q['font-size'], x = q.x - ({middle: w / 2, end: w}[q['text-anchor']] || 0);
        assert(x > -4 && x + w < L + 4 && q.y > 6 && q.y <= A, f + ' ' + k + ' ' + L + ': texto fora do quadro «' + dito + '» ' + x.toFixed(0) + '–' + (x + w).toFixed(0) + ' / ' + q.y);
      }
    }
    for (const t of [g.tabela, g.lado].filter(Boolean)) for (const l of t.linhas) { assert.equal(l.length, t.cab.length, f + ' ' + k + ' tabela desalinhada'); assert(!/NaN|undefined/.test(JSON.stringify(l)), f + ' ' + k + ' ' + l); }
  }
  // Contas refeitas aqui, por outro caminho.
  const n = d.n, conta = p => { let s = 0; for (let i = 0; i < n; i++) if (p(i)) s++; return s; };
  const ano = G('ano'); perto(soma(ano.partes), 1, 1e-9); perto(ano.partes[0], conta(i => d.t[i] < 18) / conta(i => isFinite(d.t[i])), 1e-9, f + ' frio');
  const bal = G('balanco'); perto(soma(bal.partes), 1, 1e-9); perto(bal.partes[3], conta(i => ['comfort', 'permissible'].includes(d.chaves[d.nec[i]]) && isFinite(d.w[i])) / conta(i => isFinite(d.t[i]) && isFinite(d.w[i])), 1e-9, f + ' conforto');
  const z = G('luz'), claras = Array.from(d.lux).sort((a, b) => b - a).slice(0, 4380); perto(z.alvo, 30000 / ((claras[2189] + claras[2190]) / 2), .01, f + ' fator de luz do dia');
  if (f === 'Polo Sul') continue;
  // Posição do sol a meio da hora pela série de Spencer (o módulo usa outra). Acima de 80° o azimute dele falha à meia-noite.
  if (Math.abs(d.lat) < 80) for (let i = 0; i < n; i++) {
    const g = 2 * Math.PI * (d.diaAno[i] - 1) / 365, R = Math.PI / 180, dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    const h = ((d.hora[i] - .5) * 60 + 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)) + 4 * d.lon - 60 * d.fuso) / 4 - 180, la = d.lat * R;
    const cima = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h * R), este = -Math.cos(dec) * Math.sin(h * R), norte = Math.cos(la) * Math.sin(dec) - Math.sin(la) * Math.cos(dec) * Math.cos(h * R);
    if (cima < .035) continue;
    const a = d.alt[i] * R, b = d.azi[i] * R; assert(Math.cos(a) * Math.sin(b) * este + Math.cos(a) * Math.cos(b) * norte + Math.sin(a) * cima > Math.cos(.3 * R), f + ' posição do sol na hora ' + i);
  }
  const v = G('vento'), th = conta(i => isFinite(d.t[i]) && isFinite(d.vel[i])); perto(soma(v.pc.map(soma)) + v.calma, 1, .03, f + ' rosa');
  perto(soma(v.pc.map(x => x[1])), conta(i => d.t[i] >= 18 && d.t[i] < 26 && d.vel[i] >= .3 && isFinite(d.dir[i])) / th, 1e-9, f + ' brisa');
  assert.equal(soma(v.face.map(x => x[0])), v.tot[0], 'cada hora numa só fachada');
  // Radiação: a fachada a 90° é o ponto 9 da curva; na horizontal, direta × seno da altura mais difusa.
  const o = G('orientacoes'); perto(o.nas[0][P ? 0 : 1], o.curva[0][9], 1e-9); perto(o.nas[1][P ? 1 : 2], o.curva[1][18], 1e-9);
  o.epoca.forEach((e, q) => { let g = 0, h = 0; for (let i = 0; i < n; i++) if ((d.mes[i] - 1 - e + 12) % 12 < 3) { g += Math.max(0, Math.sin(d.alt[i] * Math.PI / 180)) * (d.dni[i] || 0) + (d.dhi[i] || 0); h++; } g = g / 1000 / (h / 24); perto(o.cobertura[q], g, .01 + .02 * g, f + ' horizontal'); });
  // Palas: parte sombreada de um vão de altura 1 pelo ângulo de perfil, fora de sombras.js.
  for (const x of G('sol').face) if (x.pala) {
    const s = [[0, 0], [0, 0]];
    for (let i = 0; i < n; i++) {
      const a = d.alt[i] * Math.PI / 180, z = Math.cos((d.azi[i] - x.f.az) * Math.PI / 180), c = Math.cos(a) * z, q = d.t[i] < 18 ? 0 : d.t[i] >= 20 ? 1 : -1;
      if (q >= 0 && a > 0 && c >= .01 && d.dni[i] > 0) { s[q][0] += d.dni[i] * c; s[q][1] += d.dni[i] * c * Math.min(1, x.pala * Math.tan(a) / z); }
    }
    perto(x.corta, s[1][1] / s[1][0], 1e-6, f + ' pala, calor'); if (Number.isFinite(x.deixa)) perto(x.deixa, 1 - s[0][1] / s[0][0], 1e-6, f + ' pala, frio');
  }
  if (process.argv[2]) { if (P) for (const k of CHAVES) if (G(k)) console.log('\n' + k + ' · ' + G(k).leitura + (G(k).lado ? '\n' + G(k).lado.linhas.map(l => l.map(x => x.nome || x).join(' | ')).join('\n') : '')); }
}
console.log('Resposta ao clima: ' + nomes.length + ' estações, seis gráficos, contas e desenho verificados.');
