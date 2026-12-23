/* Painel «Normas»: cálculo internacional (ISO) em qualquer local; limites e zonas só onde houver um
 * perfil nacional registado em FormaRegras (ver regras-pt.js). */
(function (scope) {
'use strict';
const el = id => document.getElementById(id);
const num = v => v.toFixed(2).replace('.', ',');
const depois = el('params'), iso = scope.FormaISO6946;
if (!depois || !iso) return;
const box = document.createElement('details');
box.id = 'normas';
box.innerHTML = '<summary>Normas · valores U (ISO 6946) e limites nacionais</summary>' +
  '<style>#normas label{display:inline-block;margin:6px 12px 6px 0;max-width:calc(100% - 12px)}#normas select{max-width:100%}#normas table{border-collapse:collapse;font-size:13px;width:100%;margin:8px 0}#normas td,#normas th{border-bottom:1px solid #d5dfdc;padding:5px 8px;text-align:left}#normas select,#normas input{color:#151c10;background:#fff}#normas b{color:inherit}#normas .nao{color:#ff9a8b;font-weight:600}#normas .sim{color:#9fdc9f;font-weight:600}#normas tr[data-ativo]{background:#eef4e2;color:#151c10}#normas tr[data-ativo] .nao{color:#9b2c1f}#normas tr[data-ativo] .sim{color:#22633a}#normas .rola{overflow-x:auto}#normas small{display:block;line-height:1.5;color:inherit;opacity:.85}#normas small a{color:inherit}</style>' +
  '<div id="normasLocal" hidden><label><span id="normasRotulo"></span> <select id="normasDivisao"></select></label><label>Altitude · m <input id="normasAlt" type="number" min="-50" max="5000" step="1"></label><label>Uso <select id="normasUso"></select></label></div>' +
  '<div id="normasOut" aria-live="polite"></div>' +
  '<small>U pela <a href="https://www.iso.org/standard/65708.html" target="_blank" rel="noopener">ISO 6946</a>, camadas homogéneas, sem pontes térmicas, fixações ou caixas de ar; condutibilidades indicativas, não de um produto concreto. Pré-dimensionamento.</small><small id="normasFontes"></small>';
depois.after(box);
const local = el('normasLocal'), sel = el('normasDivisao'), alt = el('normasAlt'), uso = el('normasUso'), out = el('normasOut');
let chave = '', perfil = null, lista = '';

function onde() {
  const a = parseFloat(el('lat')?.value), b = parseFloat(el('lon')?.value);
  for (const p of scope.FormaRegras || []) { const r = p.cobre(a, b); if (r) return {a, b, p, r}; }
  return {a, b, p: null};
}

function desenha() {
  const x = perfil && sel.value && alt.value !== '' ? perfil.avalia(sel.value, +alt.value, uso.value) : null;
  const ativos = [el('thermalFacade296')?.value, el('thermalRoof296')?.value];
  const linhas = Object.entries(scope.FormaThermal296?.materials || {}).filter(([, m]) => m.group === 'wall' || m.group === 'roof').map(([k, m]) => {
    const e = m.group === 'roof' ? 'cobertura' : 'parede', U = iso.valorU(m.layers, e);
    let fim = '';
    if (x) { const max = x.umax(e), ok = +U.toFixed(2) <= max; fim = '<td>' + num(max) + '</td><td class="' + (ok ? 'sim">dentro' : 'nao">acima') + ' do limite</td>'; }
    return '<tr' + (ativos.includes(k) ? ' data-ativo' : '') + '><td>' + m.name + '</td><td>' + num(U) + '</td>' + fim + '</tr>';
  }).join('');
  const aviso = x ? '<p><b>' + x.titulo + '</b><br>' + x.resumo + '</p>' :
    perfil ? '<p>Escolha a divisão administrativa e a altitude para comparar com os limites de ' + perfil.pais + '.</p>' :
    '<p>Sem perfil nacional para este local: só o cálculo internacional, sem limites regulamentares.</p>';
  out.innerHTML = aviso + '<div class="rola"><table><thead><tr><th>Paredes e coberturas exteriores</th><th>U W/(m²·K)</th>' + (x ? '<th>U máx.</th><th>Verificação</th>' : '') + '</tr></thead><tbody>' + linhas + '</tbody></table></div>' +
    (x ? '<p>' + x.vaos + '</p><small>O índice de exposição dos arquétipos usa U 0,80 nas fachadas, um valor só de comparação.</small>' : '');
}

async function segue() {
  const p = onde(), nova = p.a.toFixed(3) + ',' + p.b.toFixed(3);
  if (nova === chave) return;
  chave = nova;
  perfil = p.p;
  local.hidden = !perfil;
  el('normasFontes').innerHTML = perfil ? perfil.fontes : '';
  if (perfil) {
    const id = perfil.id + p.r;
    if (id !== lista) {
      lista = id;
      el('normasRotulo').textContent = perfil.rotuloDivisao;
      sel.replaceChildren(new Option('Escolha', ''), ...perfil.divisoes(p.r).sort((x, y) => x[0].localeCompare(y[0])).map(d => new Option(d[0], d[1])));
      uso.replaceChildren(...perfil.usos.map(u => new Option(u[1], u[0])));
    }
    const nome = (el('town')?.textContent || '').split(/[,·(]/)[0].trim();
    sel.value = [...sel.options].find(o => o.text === nome)?.value || '';
  }
  alt.value = '';
  desenha();
  if (!perfil) return;
  try {
    const j = await (await fetch('https://api.open-meteo.com/v1/elevation?latitude=' + p.a + '&longitude=' + p.b)).json();
    if (chave === nova && alt.value === '' && Number.isFinite(j.elevation?.[0])) { alt.value = Math.round(j.elevation[0]); desenha(); }
  } catch { /* sem rede: a altitude fica por preencher */ }
}

for (const x of [sel, alt, uso]) x.addEventListener('input', desenha);
document.addEventListener('change', e => { if (/^thermal(Facade|Roof)296$/.test(e.target.id)) desenha(); });
box.addEventListener('toggle', () => { segue(); desenha(); });
for (const id of ['town', 'coords']) if (el(id)) new MutationObserver(segue).observe(el(id), {childList: true, characterData: true, subtree: true});
setTimeout(segue, 1500);
})(typeof window !== 'undefined' ? window : globalThis);
