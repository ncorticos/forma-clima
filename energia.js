/* Painel «Energia»: necessidades anuais de um bloco retangular pela ISO 52016-1 (iso52016.js),
 * com radiação da ISO 52010-1 (iso52010.js) e a série horária do local. Internacional. */
(function (scope) {
'use strict';
const el = id => document.getElementById(id);
const num = (v, d = 1) => v.toFixed(d).replace('.', ',');
const depois = el('params'), iso = scope.FormaISO52016;
if (!depois || !iso) return;
const box = document.createElement('details');
box.id = 'energia';
const campo = (id, rotulo, valor, min, max, passo) => '<label>' + rotulo + ' <input id="' + id + '" type="number" value="' + valor + '" min="' + min + '" max="' + max + '" step="' + passo + '"></label>';
box.innerHTML = '<summary>Energia · aquecimento e arrefecimento (ISO 52016-1, horário)</summary>' +
  '<style>#energia label{display:inline-block;margin:6px 12px 6px 0}#energia input,#energia select{color:#151c10;background:#fff}#energia input{width:5em}#energia table{border-collapse:collapse;font-size:13px;margin:8px 0}#energia td,#energia th{border-bottom:1px solid #d5dfdc;padding:5px 12px 5px 0;text-align:left}#energia small{display:block;line-height:1.5}</style>' +
  '<label>Fachadas <select id="enParede"></select></label><label>Cobertura <select id="enCobertura"></select></label><br>' +
  campo('enWwr', 'Vidro · % da fachada', 20, 0, 90, 5) + campo('enU', 'Uw dos vãos', 2.8, .5, 6, .1) + campo('enG', 'g do vidro', .65, .1, .9, .05) +
  campo('enH', 'Aquecer até · °C', 20, 10, 25, .5) + campo('enC', 'Arrefecer acima de · °C', 26, 20, 32, .5) +
  campo('enN', 'Renovação de ar · h⁻¹', .6, 0, 10, .1) + campo('enQ', 'Ganhos internos · W/m²', 4, 0, 40, 1) + '<br>' +
  campo('enGs', 'g com proteção fechada', .1, .02, .9, .02) + campo('enLim', 'Fecha acima de · W/m²', 300, 50, 800, 50) + campo('enNn', 'Ventilação noturna · h⁻¹', 3, 0, 10, .5) +
  '<p><button type="button" id="enCalc">Calcular</button></p><div id="enOut" aria-live="polite"></div>' +
  '<small>Método horário da <a href="https://www.iso.org/standard/65696.html" target="_blank" rel="noopener">ISO 52016-1:2017</a>. As equações reproduzem, hora a hora, a <a href="https://epb.center/document/demo-en-iso-52016-1/" target="_blank" rel="noopener">folha de demonstração do EPB Center</a> nos casos BESTEST 600 e 940; o texto integral da norma não foi revisto e isto não é uma declaração de conformidade. Modelo: uma só zona, bloco retangular com a mesma implantação (os recortes em L, U ou pátio não entram), pavimento térreo adiabático (sem ISO 13370), sem sombras da envolvente nem do próprio edifício, sem humidade. Condutibilidades indicativas. Controlo (hipóteses de utilização): a proteção móvel fecha quando a radiação no vão passa o limiar e a temperatura interior passa o meio da banda de conforto; a ventilação noturna funciona das 22 h às 7 h quando o exterior está pelo menos 2 °C mais fresco e o interior acima da temperatura de aquecimento + 2 °C. A ventilação noturna supõe janelas ou grelhas que permitam esse caudal.</small>';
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

function calcula() {
  const out = el('enOut'), x = scope.currentForm?.();
  if (!x || typeof series === 'undefined' || !series || series.length < 8760) { out.innerHTML = '<p>Falta a série horária do local: espere pelo clima ou carregue um EPW.</p>'; return; }
  const v = id => parseFloat(el(id).value), materiais = scope.FormaThermal296.materials, c = iso.COEF;
  const L = x.L, W = x.W, Z = x.Z, pisos = x.floors, areaPiso = L * W, area = areaPiso * pisos;
  const parede = construcao(materiais[el('enParede').value], 'OP'), coberta = construcao(materiais[el('enCobertura').value], 'OP');
  const Rv = Math.max(.01, 1 / v('enU') - .17), wwr = v('enWwr') / 100;
  const base = {hri: c.hri, hce: c.hce, hre: c.hre};
  const elements = [], planos = [];
  // Fachadas longas: normais a eixo ± 90°; curtas: no eixo e no oposto.
  for (const [desvio, comprimento] of [[-90, L], [90, L], [0, W], [180, W]]) {
    const az = (x.angle + desvio) * Math.PI / 180, bruta = comprimento * Z;
    elements.push({type: 'OP', A: bruta * (1 - wwr), ...base, hci: c.hci.parede, Fsk: .5, tau: 0, ...parede.parts});
    planos.push([az, Math.PI / 2]);
    elements.push({type: 'W', A: bruta * wwr, ...base, hci: c.hci.parede, Fsk: .5, tau: .9 * v('enG'), ...iso.nos('W', Rv)});
    planos.push([az, Math.PI / 2]);
  }
  elements.push({type: 'OP', A: areaPiso, ...base, hci: c.hci.cobertura, Fsk: 1, tau: 0, ...coberta.parts});
  planos.push([0, 0]);
  // Lajes (18 cm de betão) como massa interior sem troca com o exterior.
  elements.push({type: 'OP', A: area, hri: c.hri, hce: 0, hre: 0, hci: 2.5, Fsk: 0, tau: 0, ...iso.nos('OP', .1, .18 * 2400 * 880, 'I')});
  planos.push(null);
  const zona = {Cint: 10000 * area, dSky: c.dSky, fintc: .4, fsolc: .1, fHc: 1, fCc: 1, PH: 1e9, PC: -1e9, Htb: 0, elements};
  const Hde = n => .336 * n * areaPiso * Z, phiInt = v('enQ') * area, ciclo = series.slice(0, 8760);
  const radiacao = ciclo.map(row => {
    const [cosZ, e, n] = sun(Date.UTC(row[0], row[1] - 1, row[2]) + (row[3] - .5 - zoneOffset) * 3600000, pinPoint[1], pinPoint[0]);
    const dia = scope.FormaISO52010.diaDoAno(row[0], row[1], row[2]);
    return planos.map(p => {
      if (!p) return 0;
      const [az, beta] = p, cosInc = Math.sin(beta) * (e * Math.sin(az) + n * Math.cos(az)) + Math.cos(beta) * cosZ;
      return scope.FormaISO52010.plano(row[14], row[15], row[13], cosZ, dia, cosInc, beta).total;
    });
  });
  const tauProtegido = elements.map(e => e.type === 'W' ? .9 * v('enGs') : undefined);
  function ano(protecao, noturna) {
    const passo = iso.criaZona(zona), q = {Hset: v('enH'), Cset: v('enC'), limiar: v('enLim')};
    let topo = 20, ar = 20, aq = 0, arr = 0, pAq = 0, pArr = 0;
    const corre = (h, conta) => {
      const te = ciclo[h][6], sol = radiacao[h];
      const tau = protecao ? elements.map((e, i) => e.type === 'W' && iso.protege(sol[i], topo, q) ? tauProtegido[i] : undefined) : undefined;
      const extra = noturna && iso.noite(ciclo[h][3], topo, ar, te, q.Hset) ? v('enNn') : 0;
      const o = passo({te, tsup: te, Hve: Hde(v('enN') + extra), phiInt, Hset: q.Hset, Cset: q.Cset, sol, tau});
      topo = o.top; ar = o.ar;
      if (!conta) return;
      if (o.phi > 0) { aq += o.phi; pAq = Math.max(pAq, o.phi); } else { arr -= o.phi; pArr = Math.max(pArr, -o.phi); }
    };
    for (let h = 8760 - 744; h < 8760; h++) corre(h, false); // dezembro de arranque
    for (let h = 0; h < 8760; h++) corre(h, true);
    return [aq / 1000 / area, arr / 1000 / area, pAq / area, pArr / area];
  }
  const casos = [['Sem proteções nem ventilação noturna', false, false], ['Com proteções solares', true, false], ['Com ventilação noturna', false, true], ['Com as duas', true, true]];
  out.innerHTML = '<div style="overflow-x:auto"><table><thead><tr><th></th><th>Aquecimento kWh/(m²·ano)</th><th>Arrefecimento kWh/(m²·ano)</th><th>Pico aquec. W/m²</th><th>Pico arref. W/m²</th></tr></thead><tbody>' +
    casos.map(([nome, p, n]) => '<tr><td>' + nome + '</td>' + ano(p, n).map(x => '<td>' + num(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
    '<small>Bloco ' + num(L, 2) + ' × ' + num(W, 2) + ' × ' + num(Z, 1) + ' m · ' + pisos + (pisos === 1 ? ' piso' : ' pisos') + ' · ' + num(area, 0) + ' m² · eixo ' + num(x.angle, 0) + '°. Energia útil, sem rendimento de equipamentos.</small>';
}
el('enCalc').onclick = () => { el('enOut').textContent = 'A calcular…'; setTimeout(calcula, 30); };
})(typeof window !== 'undefined' ? window : globalThis);
