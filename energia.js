/* Painel «Energia»: necessidades anuais de um bloco retangular pela ISO 52016-1 (iso52016.js),
 * com radiação da ISO 52010-1 (iso52010.js), ventilação natural da EN 16798-7 (en16798.js) e a série
 * horária do local. Internacional. */
(function (scope) {
'use strict';
const el = id => document.getElementById(id);
const num = (v, d = 1) => v.toFixed(d).replace('.', ',');
const depois = el('params'), iso = scope.FormaISO52016;
if (!depois || !iso) return;
const PSI = {terreo: 'piso térreo', intermedio: 'laje intermédia (meia)', varanda: 'varanda (meia)', cobertura: 'cobertura', canto: 'canto saliente', caixilharia: 'caixilharia', estore: 'caixa de estores'};
const box = document.createElement('details');
box.id = 'energia';
const campo = (id, rotulo, valor, min, max, passo) => '<label>' + rotulo + ' <input id="' + id + '" type="number" value="' + valor + '" min="' + min + '" max="' + max + '" step="' + passo + '"></label>';
box.innerHTML = '<summary>Energia · aquecimento e arrefecimento (ISO 52016-1, horário)</summary>' +
  '<style>#energia label{display:inline-block;margin:6px 12px 6px 0;max-width:calc(100% - 12px)}#energia input,#energia select{color:#151c10;background:#fff}#energia select{max-width:100%}#energia input{width:5em}#energia table{border-collapse:collapse;font-size:13px;margin:8px 0}#energia td,#energia th{border-bottom:1px solid #d5dfdc;padding:5px 12px 5px 0;text-align:left}#energia small{display:block;line-height:1.5;color:inherit;opacity:.85}#energia small a,#energia small b{color:inherit}#energia details summary{margin:10px 0;cursor:pointer}</style>' +
  '<label>Fachadas <select id="enParede"></select></label><label>Cobertura <select id="enCobertura"></select></label><br>' +
  campo('enWwr', 'Vidro · % da fachada', 20, 0, 90, 5) + campo('enU', 'Uw dos vãos', 2.8, .5, 6, .1) + campo('enG', 'g do vidro', .65, .1, .9, .05) +
  campo('enH', 'Aquecer até · °C', 20, 10, 25, .5) + campo('enC', 'Arrefecer acima de · °C', 26, 20, 32, .5) +
  campo('enN', 'Renovação de ar · h⁻¹', .6, 0, 10, .1) + campo('enQ', 'Ganhos internos · W/m²', 4, 0, 40, 1) + '<br>' +
  campo('enGs', 'g com proteção fechada', .1, .02, .9, .02) + campo('enLim', 'Fecha acima de · W/m²', 300, 50, 800, 50) +
  '<label><input id="enSombra" type="checkbox" checked style="width:auto"> Sombras da envolvente, do próprio edifício e das varandas</label>' +
  '<br><label>Ventilação natural <select id="enVn"><option value="calc">calculada, pelo vento e pela temperatura (EN 16798-7)</option><option value="fixa">caudal fixo</option></select></label>' +
  '<span id="enVfixo" hidden>' + campo('enNn', 'Caudal · h⁻¹', 3, 0, 30, .5) + '</span>' +
  '<label>Janelas abrem <select id="enHor"><option value="dia">a qualquer hora</option><option value="noite">só das 22 h às 7 h</option></select></label>' + campo('enAc', 'com o interior acima de · °C', 24, 18, 32, .5) +
  '<span id="enVcalc">' + campo('enAb', 'Abertura · % do vão', 15, 0, 100, 5) +
  '<label>Percurso do ar <select id="enPer"><option value="cruzada">cruzado, de fachada a fachada em cada piso</option><option value="frente">fogos com janelas de um só lado</option><option value="escada">cruzado e entre pisos, por escada aberta</option></select></label>' +
  '<label>Terreno <select id="enTer"><option value="cidade">cidade</option><option value="suburbio">subúrbio ou floresta</option><option value="campo">campo</option><option value="agua">costa ou planície lisa</option></select></label>' +
  '<label>Abrigo do vento <select id="enAbr"><option value="abrigado">edifícios próximos de altura semelhante</option><option value="normal">alguns obstáculos</option><option value="exposto">nenhum</option></select></label></span>' +
  '<br><label><input id="enSolo" type="checkbox" checked style="width:auto"> Pavimento térreo sobre o terreno</label>' +
  campo('enIso', 'Isolamento do pavimento · cm', 4, 0, 30, 1) +
  '<br><label>Pontes térmicas <select id="enPT"><option value="pt33">Portugal · pela posição do isolamento (Manual SCE, tab. 33)</option><option value="pt34">Portugal · valores por defeito (tab. 34, edifícios existentes)</option><option value="meus">ψ próprios (ISO 10211 ou catálogo ISO 14683)</option><option value="nao">Não contar</option></select></label><br>' +
  '<span>ψ em W/(m·K): </span>' + Object.entries(PSI).map(([k, nome]) => campo('enPsi_' + k, nome, 0, -.5, 2, .05)).join('') + '<br>' +
  campo('enJl', 'Vão típico · largura m', 1.2, .3, 6, .1) + campo('enJa', 'altura m', 1.2, .3, 4, .1) +
  '<label><input id="enEstore" type="checkbox" checked style="width:auto"> Caixa de estores</label><label><input id="enToca" type="checkbox" style="width:auto"> Isolante da parede toca a caixilharia</label>' +
  '<br>' + campo('enVm', 'Varandas · m por piso', 0, 0, 500, .5) + campo('enVp', 'em quantos pisos elevados', 0, 0, 50, 1) +
  campo('enVd', 'saliência · m', 1, 0, 4, .1) + campo('enVg', 'folga sobre o vão · m', .3, 0, 2, .1) +
  '<label>na fachada <select id="enVf"><option value="eq">mais virada ao equador</option><option value="todas">todas, por igual</option><option value="0">norte</option><option value="90">nascente</option><option value="180">sul</option><option value="270">poente</option></select></label>' +
  '<p><button type="button" id="enCalc">Calcular</button></p><div id="enOut" aria-live="polite"></div>' +
  '<small>Método horário da <a href="https://www.iso.org/standard/65696.html" target="_blank" rel="noopener">ISO 52016-1:2017</a>. As equações reproduzem, hora a hora, a <a href="https://epb.center/document/demo-en-iso-52016-1/" target="_blank" rel="noopener">folha de demonstração do EPB Center</a> nos casos BESTEST 600 e 940; o texto integral da norma não foi revisto e isto não é uma declaração de conformidade.</small>' +
  '<details><summary>Método, limites e hipóteses</summary>' +
  '<small><b>Modelo.</b> Uma só zona, a implantação escolhida (recortes em L, U ou pátio; saguões e mansardas não entram), sem vegetação nem humidade. Condutibilidades indicativas.</small>' +
  '<small><b>Sombras.</b> Horizonte de cada ponto de fachada pela própria implantação e pelos edifícios à volta; a radiação refletida pelo solo não é reduzida.</small>' +
  '<small><b>Pavimento térreo (ISO 13370).</b> Laje sobre o terreno, areia e gravilha (λ = 2), sem isolamento periférico nem caves; a temperatura interior usada no solo varia entre as de aquecimento e de arrefecimento. Desligado, o pavimento é adiabático.</small>' +
  '<small><b>Pontes térmicas.</b> Htb = Σ ψ·l ligado entre o ar interior e o exterior; comprimentos tirados da implantação, pisos e vãos, em medidas exteriores (os ψ do Manual SCE pressupõem medidas interiores); a laje intermédia e a varanda contam duas metades cada; no troço com varanda, a ligação da laje é a da varanda (laje contínua, sem corte térmico nos valores do Manual SCE); os cantos reentrantes e as paredes interiores não entram. Os ψ portugueses só se aplicam por defeito a locais em Portugal.</small>' +
  '<small><b>Varandas na radiação.</b> Cada laje faz de pala ao piso de baixo, como pala comprida (sem fugas laterais), na fachada escolhida; reduz a radiação direta pela altura solar e a difusa pelo céu que deixa de se ver.</small>' +
  '<small><b>Controlo (hipóteses de utilização).</b> A proteção móvel fecha quando a radiação no vão passa o limiar e a temperatura interior passa o meio da banda de conforto; as janelas abrem quando a temperatura operativa da hora anterior passa o limite escolhido e o exterior está mais fresco do que ela e do que o ar interior (regra do <a href="https://epb.center/case-study/case-study-on-en-16798-7-natural-ventilation/" target="_blank" rel="noopener">estudo de caso do EPB Center</a>, com o ar interior a mais), e abrem menos, ou fecham, se o caudal todo obrigasse a aquecer.</small>' +
  '<small><b>Ventilação natural.</b> Método das pressões da <a href="https://epb.center/document/en-16798-7/" target="_blank" rel="noopener">EN 16798-7</a>, a norma europeia que fornece o caudal à ISO 52016-1 (não se encontrou uma ISO equivalente; o texto integral não foi revisto). Em cada hora, o vento e a diferença de temperatura fazem entrar e sair a mesma massa de ar pelas janelas de cada piso; o vento da estação é corrigido pelo terreno (ISO 15927-1) e os coeficientes de pressão são os valores por defeito da norma, por altura e abrigo. Acima de 3 m/s no local o vento não conta mais, como quem fecha as janelas com vento forte. O percurso cruzado serve moradias e prédios em que pelo menos metade da área tem duas frentes. Nos fogos com janelas de um só lado usa-se a expressão simplificada da mesma norma, em que quase só conta a temperatura. Terreno e abrigo começam pela densidade observada à volta. Referência de abertura: 15 % numa janela basculante, 50 % numa de correr. O caudal soma-se à renovação de ar de base; não conta portas interiores fechadas, chaminés, redes, chuva, ruído nem segurança, e nas janelas para um pátio fechado só conta a temperatura.</small>' + '</details>';
depois.after(box);

function opcoes(sel, grupo, escolhida) {
  for (const [k, m] of Object.entries(scope.FormaThermal296?.materials || {})) if (m.group === grupo) sel.add(new Option(m.name, k, false, k === escolhida));
}
opcoes(el('enParede'), 'wall', 'wallETICS');
opcoes(el('enCobertura'), 'roof', 'roofTile');

// Construção → R, capacidade e posição da massa em relação ao isolamento (camadas de fora para dentro).
function construcao(m, tipo) {
  const R = m.layers.reduce((s, c) => s + c.thickness / c.conductivity, 0), cap = c => c.thickness * c.density * c.specificHeat;
  const iso_ = m.layers.findIndex(c => c.conductivity < .06);
  const fora = m.layers.slice(0, Math.max(0, iso_)).reduce((s, c) => s + cap(c), 0), dentro = m.layers.slice(iso_ + 1).reduce((s, c) => s + cap(c), 0);
  const classe = iso_ < 0 ? 'D' : fora > 2 * dentro ? 'E' : dentro > 2 * fora ? 'I' : 'IE';
  const kappa = m.layers.reduce((s, c) => s + cap(c), 0);
  return {R, kappa, classe, asol: m.solar, parts: iso.nos(tipo, R, kappa, classe, m.solar)};
}

const perfilPT = () => (scope.FormaRegras || []).find(p => p.id === 'PT');
let escolhido = false;
// Preenche os ψ a partir do perfil nacional; fora de Portugal não se presume nenhum valor.
function preenche() {
  const sel = el('enPT'), pt = perfilPT();
  if (!escolhido) sel.value = typeof pinPoint !== 'undefined' && pt?.cobre(pinPoint[1], pinPoint[0]) ? 'pt33' : 'meus';
  if (sel.value === 'meus' || !pt) return;
  const classe = id => construcao(scope.FormaThermal296.materials[el(id).value], 'OP').classe;
  const v = sel.value === 'pt33' ? pt.pontes.tabela33(classe('enParede'), classe('enCobertura'), el('enToca').checked) : sel.value === 'pt34' ? pt.pontes.tabela34() : {};
  for (const k in PSI) el('enPsi_' + k).value = v[k] || 0;
}
el('enPT').onchange = () => { escolhido = true; preenche(); };
for (const id of ['enParede', 'enCobertura', 'enToca']) el(id).onchange = preenche;
for (const k in PSI) el('enPsi_' + k).oninput = () => { escolhido = true; el('enPT').value = 'meus'; };
// Terreno pela densidade observada (desconhecida: cidade, a que dá menos vento) e abrigo pelo terreno.
let terrenoMeu = false, abrigoMeu = false;
function exposicao() {
  if (!terrenoMeu) el('enTer').value = el('density')?.selectedIndex === 1 ? 'suburbio' : 'cidade';
  if (!abrigoMeu) el('enAbr').value = {cidade: 'abrigado', suburbio: 'normal'}[el('enTer').value] || 'exposto';
}
el('enTer').onchange = () => { terrenoMeu = true; exposicao(); };
el('enAbr').onchange = () => { abrigoMeu = true; };
el('enVn').onchange = () => { el('enVcalc').hidden = !(el('enVfixo').hidden = el('enVn').value === 'calc'); };
box.addEventListener('toggle', () => { if (box.open) { preenche(); exposicao(); } });

function calcula() {
  const out = el('enOut'), x = scope.currentForm?.();
  if (!x || typeof series === 'undefined' || !series || series.length < 8760) { out.innerHTML = '<p>Falta a série horária do local: espere pelo clima ou carregue um EPW.</p>'; return; }
  const v = id => parseFloat(el(id).value), materiais = scope.FormaThermal296.materials, c = iso.COEF;
  const L = x.L, W = x.W, Z = x.Z, pisos = x.floors, padrao = patterns[x.id];
  const gira = (x.angle - 90 + (reversed ? 180 : 0)) * Math.PI / 180, comSombra = el('enSombra').checked;
  // Horizonte dos edifícios à volta (os da app); o ponto entra no referencial da implantação.
  const temEnvolvente = !!horizon11([0, 0], [1], true);
  const geo = scope.FormaSombras.analisa({cells: padrao.cells, nx: padrao.nx, ny: padrao.ny, L, W, Z, pisos, a: gira,
    vizinhos: (u, v, zs) => horizon11(meshPoint(x, u - L / 2, v - W / 2), zs)});
  const areaPiso = geo.areaPiso, area = areaPiso * pisos;
  const parede = construcao(materiais[el('enParede').value], 'OP'), coberta = construcao(materiais[el('enCobertura').value], 'OP');
  const Rv = Math.max(.01, 1 / v('enU') - .17), wwr = v('enWwr') / 100;
  const base = {hri: c.hri, hce: c.hce, hre: c.hre};
  const elements = [], planos = [];
  geo.faces.forEach((face, k) => {
    const bruta = face.comprimento * Z;
    elements.push({type: 'OP', A: bruta * (1 - wwr), ...base, hci: c.hci.parede, Fsk: .5, tau: 0, ...parede.parts});
    planos.push([face.azimute, Math.PI / 2, k]);
    elements.push({type: 'W', A: bruta * wwr, ...base, hci: c.hci.parede, Fsk: .5, tau: .9 * v('enG'), ...iso.nos('W', Rv)});
    planos.push([face.azimute, Math.PI / 2, k]);
  });
  elements.push({type: 'OP', A: areaPiso, ...base, hci: c.hci.cobertura, Fsk: 1, tau: 0, ...coberta.parts});
  planos.push([0, 0, 4]);
  // Lajes (18 cm de betão) como massa interior sem troca com o exterior.
  // Pavimento térreo: betonilha e laje (R = 0,10; 0,2 m) com XPS por baixo (λ = 0,035).
  const comSolo = el('enSolo').checked, Rf = .1 + v('enIso') / 100 / .035, ciclo = series.slice(0, 8760);
  let solo = null, iSolo = -1;
  if (comSolo) {
    const soma = Array(12).fill(0), n = Array(12).fill(0);
    for (const row of ciclo) { soma[row[1] - 1] += row[6]; n[row[1] - 1]++; }
    const te = soma.map((s, m) => s / n[m]);
    solo = scope.FormaISO13370.solo({A: areaPiso, P: geo.faces.reduce((s, f) => s + f.comprimento, 0), w: .35, Rf, te,
      ti: (v('enH') + v('enC')) / 2, tiAmp: (v('enC') - v('enH')) / 2, frio: pinPoint[1] >= 0 ? 1 : 7});
    iSolo = elements.length;
    elements.push({type: 'GR', A: areaPiso, hri: c.hri, hce: 1 / solo.Rvi, hre: 0, hci: c.hci.pavimento, Fsk: 0, tau: 0,
      ...scope.FormaISO13370.nos(Rf, .2 * 2200 * 900, v('enIso') > 0 ? 'I' : 'D', solo)});
    planos.push(null);
  }
  elements.push({type: 'OP', A: comSolo ? area - areaPiso : area, hri: c.hri, hce: 0, hre: 0, hci: 2.5, Fsk: 0, tau: 0, ...iso.nos('OP', .1, .18 * 2400 * 880, 'I')});
  planos.push(null);
  preenche();
  const P = geo.faces.reduce((s, f) => s + f.comprimento, 0), vaos = P * Z * wwr;
  const semPT = el('enPT').value === 'nao';
  const psi = Object.fromEntries(Object.keys(PSI).map(k => [k, semPT ? 0 : v('enPsi_' + k) || 0]));
  const compr = scope.FormaPontes.comprimentos({cells: padrao.cells, P, Z, pisos, vaos, terreo: comSolo,
    varanda: {metros: v('enVm') || 0, pisos: v('enVp') || 0},
    vao: {largura: Math.max(.3, v('enJl') || 1.2), altura: Math.max(.3, v('enJa') || 1.2)}, estores: el('enEstore').checked});
  const ptl = scope.FormaPontes.htb(psi, compr);
  const UA = (P * Z - vaos) / (parede.R + .17) + vaos * v('enU') + areaPiso / (coberta.R + .14) + (solo ? areaPiso * solo.U : 0);
  const zona = {Cint: 10000 * area, dSky: c.dSky, fintc: .4, fsolc: .1, fHc: 1, fCc: 1, PH: 1e9, PC: -1e9, Htb: ptl.total, elements};
  const EN = scope.FormaEN16798, altitude = Math.min(6000, Math.max(-430, stationZ || 0));
  const Hde = n => .336 * EN.densidade(altitude) / EN.RHO * n * areaPiso * Z, phiInt = v('enQ') * area;
  // Radiação por elemento, sem e com sombras: a direta (com a circunsolar) pela fração ao sol,
  // a difusa pela fração de céu visível.
  const livre = [], tapada = [];
  // Varandas: cada laje faz de pala ao piso de baixo, só no troço que ocupa. Vãos e parede por igual
  // quanto ao troço; a altura sombreada é a do vão ou a do piso inteiro.
  const vm = Math.max(0, v('enVm') || 0), vp = Math.max(0, Math.min(pisos - 1, Math.floor(v('enVp') || 0))), prof = Math.max(0, v('enVd') || 0);
  const altVao = Math.max(.3, v('enJa') || 1.2), folga = Math.max(0, v('enVg') || 0);
  const palas = [scope.FormaSombras.pala({prof, folga, alt: altVao}), scope.FormaSombras.pala({prof, folga: 0, alt: Z / pisos})];
  const fracao = [0, 0, 0, 0];
  if (vm && vp && prof) {
    const onde = el('enVf').value, comFace = geo.faces.map((f, k) => k).filter(k => geo.faces[k].comprimento);
    if (onde === 'todas') { const soma = comFace.reduce((s, k) => s + geo.faces[k].comprimento, 0); for (const k of comFace) fracao[k] = Math.min(1, vm / soma) * vp / pisos; }
    else {
      const alvo = (onde === 'eq' ? (pinPoint[1] >= 0 ? 180 : 0) : +onde) * Math.PI / 180;
      const k = comFace.reduce((a, b) => Math.cos(geo.faces[b].azimute - alvo) > Math.cos(geo.faces[a].azimute - alvo) ? b : a);
      fracao[k] = Math.min(1, vm / geo.faces[k].comprimento) * vp / pisos;
    }
  }
  for (const row of ciclo) {
    const [cosZ, e, n] = sun(Date.UTC(row[0], row[1] - 1, row[2]) + (row[3] - .5 - zoneOffset) * 3600000, pinPoint[1], pinPoint[0]);
    const dia = scope.FormaISO52010.diaDoAno(row[0], row[1], row[2]), aoSol = cosZ > 0 ? geo.sol(e, n, cosZ) : null;
    const partes = planos.map(p => {
      if (!p) return null;
      const [az, beta] = p, cosInc = Math.sin(beta) * (e * Math.sin(az) + n * Math.cos(az)) + Math.cos(beta) * cosZ;
      return scope.FormaISO52010.plano(row[14], row[15], row[13], cosZ, dia, cosInc, beta);
    });
    livre.push(partes.map(q => q ? q.total : 0));
    tapada.push(partes.map((q, i) => {
      if (!q) return 0;
      const [az, , face] = planos[i], fr = fracao[face] || 0;
      let direta = q.direta * (aoSol ? aoSol[face] : 0), difusa = q.difusa * geo.ceu[face];
      if (fr) {
        const pala = palas[elements[i].type === 'W' ? 0 : 1], frente = e * Math.sin(az) + n * Math.cos(az);
        if (frente > 0 && cosZ > 0) direta *= 1 - fr * pala.sol(cosZ / frente);
        difusa *= 1 - fr * (1 - pala.ceu);
      }
      return direta + difusa + q.refletida;
    }));
  }
  const radiacao = comSombra ? tapada : livre;
  const tauProtegido = elements.map(e => e.type === 'W' ? .9 * v('enGs') : undefined);
  // Janelas: as viradas para um pátio fechado entram à parte (sem pressão do vento).
  exposicao();
  const calculada = el('enVn').value === 'calc', soNoite = el('enHor').value === 'noite', limite = v('enAc'), terreno = el('enTer').value, percurso = el('enPer').value;
  const janelas = EN.edificio({pisos, Z, abertura: (v('enAb') || 0) / 100, alturaVao: altVao, terreno, abrigo: el('enAbr').value, percurso, altitude,
    faces: geo.faces.flatMap(f => [false, true].map(patio => ({azimute: f.azimute, patio, vidro: (patio ? f.patio : f.comprimento - f.patio) * Z / pisos * wwr})))});
  const vento = ciclo.map(r => r[20] >= 0 && r[20] <= 360 && r[21] >= 0 && r[21] < 99 ? [r[21], r[20]] : null);
  const Hbase = Hde(v('enN')), Hfixo = Hde(v('enNn') || 0), H1 = Hde(1), q = {Hset: v('enH'), Cset: v('enC'), limiar: v('enLim')};
  let caudais;
  function ano(protecao, natural, radiacao, z = zona) {
    const passo = iso.criaZona(z);
    caudais = [];
    let topo = 20, ar = 20, aq = 0, arr = 0, pAq = 0, pArr = 0;
    const corre = (h, conta) => {
      const te = ciclo[h][6], sol = radiacao[h];
      const tau = protecao ? elements.map((e, i) => e.type === 'W' && iso.protege(sol[i], topo, q) ? tauProtegido[i] : undefined) : undefined;
      const text = solo ? [] : undefined;
      if (solo) text[iSolo] = solo.tvi[ciclo[h][1] - 1];
      const hora = {text, te, tsup: te, Hve: Hbase, phiInt, Hset: q.Hset, Cset: q.Cset, sol, tau};
      let o = null, extra = 0;
      if (natural && EN.abre(soNoite, ciclo[h][3], topo, ar, te, limite)) {
        const cheio = calculada ? EN.CA * janelas(...(vento[h] || [0, 0]), te, ar) : Hfixo;
        // Abre menos, ou fecha, se o caudal todo obrigasse a aquecer nesta hora.
        for (const f of cheio > 0 ? [1, .5, .25] : []) if (o = passo({...hora, Hve: Hbase + f * cheio, semAquecer: true})) { extra = f * cheio; break; }
      }
      o ||= passo(hora);
      topo = o.top; ar = o.ar;
      if (!conta) return;
      if (extra) caudais.push(extra / H1);
      if (o.phi > 0) { aq += o.phi; pAq = Math.max(pAq, o.phi); } else { arr -= o.phi; pArr = Math.max(pArr, -o.phi); }
    };
    // Arranque: um mês; com o terreno, um ano inteiro (inércia muito maior).
    for (let h = solo ? 0 : 8760 - 744; h < 8760; h++) corre(h, false);
    for (let h = 0; h < 8760; h++) corre(h, true);
    return [aq / 1000 / area, arr / 1000 / area, pAq / area, pArr / area];
  }
  const casos = [['Sem proteções nem ventilação natural', false, false], ['Com proteções solares', true, false], ['Com ventilação natural', false, true], ['Com as duas', true, true]];
  const linhas = casos.map(([nome, p, n]) => '<tr><td>' + nome + '</td>' + ano(p, n, radiacao).map(x => '<td>' + num(x) + '</td>').join('') + '</tr>').join('');
  // Caudal com janelas abertas, no caso «Com as duas» (o último calculado).
  caudais.sort((a, b) => a - b);
  const abertas = caudais.length, quantil = p => caudais[Math.min(abertas - 1, Math.floor(p * abertas))], semVento = vento.filter(x => !x).length;
  const notaAr = abertas ? 'Janelas abertas ' + num(abertas, 0) + ' h por ano (com as duas), em média com ' + num(caudais.reduce((s, x) => s + x, 0) / abertas) + ' renovações por hora' +
    (calculada ? ', entre ' + num(quantil(.1)) + ' e ' + num(quantil(.9)) + ' em 80 % dessas horas. Vento no local: ' + Math.round(100 * EN.rugosidade(terreno, percurso === 'frente' ? 10 : Z / 2)) + ' % do medido na estação, a ' + (percurso === 'frente' ? '10 m do solo.' : 'meia altura do edifício.') : '.') : 'Com estas condições as janelas nunca abrem.';
  out.innerHTML = '<div style="overflow-x:auto"><table><thead><tr><th></th><th>Aquec.<br>kWh/m²·ano</th><th>Arref.<br>kWh/m²·ano</th><th>Pico aquec.<br>W/m²</th><th>Pico arref.<br>W/m²</th></tr></thead><tbody>' +
    linhas + (comSombra ? '<tr><td>Referência: sem sombras nem controlos</td>' + ano(false, false, livre).map(x => '<td>' + num(x) + '</td>').join('') + '</tr>' : '') +
    (ptl.total ? '<tr><td>Referência: sem pontes térmicas nem controlos</td>' + ano(false, false, radiacao, {...zona, Htb: 0}).map(x => '<td>' + num(x) + '</td>').join('') + '</tr>' : '') + '</tbody></table></div>' +
    '<small>' + notaAr + (calculada && semVento ? ' <strong>Faltam dados de vento em ' + semVento + ' horas:</strong> nessas só contou a temperatura.' : '') + '</small>' +
    '<small>' + (comSombra ? 'Céu visível: fachadas ' + geo.ceu.slice(0, 4).map((c, k) => geo.faces[k].comprimento ? Math.round(c * 100) + ' %' : null).filter(Boolean).join(' · ') + '; cobertura ' + Math.round(geo.ceu[4] * 100) + ' %. ' +
      (temEnvolvente ? 'Envolvente: os edifícios carregados no mapa.' : '<strong>Envolvente não carregada: só entra a sombra do próprio edifício.</strong> Abra «Contexto» e calcule de novo.') : 'Sem sombras.') + '</small>' +
    (solo ? '<small>Pavimento: U com o terreno ' + num(solo.U, 2) + ' W/(m²·K); temperatura virtual do solo entre ' + num(Math.min(...solo.tvi)) + ' e ' + num(Math.max(...solo.tvi)) + ' °C.</small>' : '') +
    '<small>' + (ptl.total ? 'Pontes térmicas: Htb ' + num(ptl.total, 0) + ' W/K, ' + Math.round(100 * ptl.total / (UA + ptl.total)) + ' % das perdas por transmissão (' +
      Object.keys(PSI).filter(k => ptl.partes[k]).map(k => PSI[k] + ' ' + num(ptl.partes[k], 0)).join(' · ') + ').' :
      semPT ? 'Pontes térmicas não contadas.' : '<strong>Pontes térmicas a zero:</strong> introduza os ψ do seu território.') + '</small>' +
    '<small>Implantação em ' + num(L, 2) + ' × ' + num(W, 2) + ' × ' + num(Z, 1) + ' m · ' + pisos + (pisos === 1 ? ' piso' : ' pisos') + ' · ' + num(area, 0) + ' m² · eixo ' + num(x.angle, 0) + '°. Energia útil, sem rendimento de equipamentos.</small>';
}
el('enCalc').onclick = () => { el('enOut').textContent = 'A calcular…'; setTimeout(calcula, 30); };
})(typeof window !== 'undefined' ? window : globalThis);
