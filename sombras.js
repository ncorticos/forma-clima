/* Sombras sobre um edifício de volumes prismáticos: a própria implantação (L, U, pátio) e a
 * envolvente, como horizonte por ponto. Geometria pura, vale em qualquer território.
 * Referencial local (u, v) da implantação; a = rotação para (este, sul) em radianos.
 * 180 azimutes de 2°, bin = rayBin da app. */
(function (scope) {
'use strict';
const N = 180, PASSO = 2 * Math.PI / N;
const azimute = bin => bin * PASSO;
const bin = (e, n) => (Math.round(Math.atan2(e, n) / PASSO) + N) % N;
/* cells: [{i,j,edges:[4]}] numa grelha nx×ny sobre L×W; Z altura; vizinhos(u,v,alturas) devolve,
 * por altura, a tangente do horizonte em cada azimute (ou null). */
function analisa({cells, nx, ny, L, W, Z, pisos, a, vizinhos = () => null, partes = 3}) {
  const dx = L / nx, dy = W / ny, C = Math.cos(a), S = Math.sin(a);
  const blocos = cells.map(({i, j}) => [i * dx, j * dy, (i + 1) * dx, (j + 1) * dy]);
  const alturas = Array.from({length: pisos}, (_, m) => (m + .5) * Z / pisos);
  const faces = [0, 1, 2, 3].map(k => {
    const [nu, nv] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k], e = nu * C - nv * S, n = -(nu * S + nv * C);
    return {azimute: Math.atan2(e, n), comprimento: 0, patio: 0, pontos: []};
  });
  // Vazios que comunicam com o exterior; os outros são pátios.
  const cheias = new Set(cells.map(c => c.i + ',' + c.j)), fora = new Set(['-1,-1']), fila = [[-1, -1]], lados = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  while (fila.length) {
    const [i, j] = fila.pop();
    for (const [p, q] of lados.map(([x, y]) => [i + x, j + y])) {
      const k = p + ',' + q;
      if (p < -1 || q < -1 || p > nx || q > ny || cheias.has(k) || fora.has(k)) continue;
      fora.add(k); fila.push([p, q]);
    }
  }
  // Distância até à própria implantação em cada azimute, a partir de um ponto da fachada.
  function proprio(u, v) {
    const perto = new Float64Array(N).fill(Infinity);
    for (let b = 0; b < N; b++) {
      const az = azimute(b), e = Math.sin(az), n = Math.cos(az), su = e * C - n * S || 1e-14, sv = -e * S - n * C || 1e-14;
      for (const [x0, y0, x1, y1] of blocos) {
        const A = (x0 - u) / su, B = (x1 - u) / su, c = (y0 - v) / sv, d = (y1 - v) / sv;
        const entra = Math.max(Math.min(A, B), Math.min(c, d));
        if (entra > 1e-7 && entra < Math.min(Math.max(A, B), Math.max(c, d))) perto[b] = Math.min(perto[b], entra);
      }
    }
    return perto;
  }
  for (const {i, j, edges} of cells) edges.forEach((exposta, k) => {
    if (!exposta) return;
    const comprimento = k % 2 ? dy : dx, face = faces[k];
    face.comprimento += comprimento;
    if (!fora.has((i + lados[k][0]) + ',' + (j + lados[k][1]))) face.patio += comprimento;
    for (let s = 0; s < partes; s++) {
      const t = (s + .5) / partes, u = (i + [t, 1, 1 - t, 0][k]) * dx, v = (j + [0, t, 1, 1 - t][k]) * dy;
      // 1,5 cm para fora, para o ponto não ficar sobre a própria parede.
      const pu = u + [0, .015, 0, -.015][k], pv = v + [-.015, 0, .015, 0][k];
      const perto = proprio(pu, pv), viz = vizinhos(pu, pv, alturas);
      alturas.forEach((z, m) => {
        const h = new Float32Array(N);
        for (let b = 0; b < N; b++) h[b] = Math.max((Z - z) / perto[b], viz ? viz[m][b] : 0);
        face.pontos.push({peso: comprimento / partes / pisos, h});
      });
    }
  });
  const telhado = [];
  for (const {i, j} of cells) {
    const viz = vizinhos((i + .5) * dx, (j + .5) * dy, [Z]);
    telhado.push({peso: 1, h: viz ? viz[0] : new Float32Array(N)});
  }
  // Fração do céu isotrópico visível.
  function ceuVertical(h, az) {
    let visto = 0, total = 0;
    for (let b = 0; b < N; b++) {
      const c = Math.cos(azimute(b) - az);
      if (c <= 0) continue;
      const beta = Math.atan(h[b]);
      visto += c * (1 - (beta + Math.sin(2 * beta) / 2) / (Math.PI / 2));
      total += c;
    }
    return visto / total;
  }
  const ceuHorizontal = h => h.reduce((s, t) => s + 1 / (1 + t * t), 0) / N;
  const media = (pontos, f) => { let s = 0, p = 0; for (const q of pontos) { s += q.peso * f(q.h); p += q.peso; } return p ? s / p : 1; };
  const planos = [...faces.map(f => ({pontos: f.pontos, ceu: media(f.pontos, h => ceuVertical(h, f.azimute))})), {pontos: telhado, ceu: media(telhado, ceuHorizontal)}];
  return {
    faces: faces.map(f => ({azimute: f.azimute, comprimento: f.comprimento, patio: f.patio})), // patio: parte virada para um vazio fechado
    areaPiso: cells.length * dx * dy,
    ceu: planos.map(p => p.ceu), // 4 fachadas + cobertura
    // Fração de cada plano ao sol, para um Sol em (este, norte, cima).
    sol(e, n, cima) {
      const b = bin(e, n), tan = cima / Math.max(1e-5, Math.hypot(e, n));
      return planos.map(p => media(p.pontos, h => h[b] < tan ? 1 : 0));
    }
  };
}
/* Pala horizontal comprida (varanda) sobre um vão: prof m, folga entre o topo do vão e a face
 * inferior da laje m, alt do vão m. Sem as fugas laterais.
 * ceu: fração do céu isotrópico que o vão continua a ver (média em altura de sen do ângulo livre).
 * sol(t): fração do vão à sombra da radiação direta, t = tangente da altura solar no plano
 * perpendicular à fachada. */
function pala({prof, folga, alt}) {
  if (!(prof > 0 && alt > 0)) return {ceu: 1, sol: () => 0};
  const g = Math.max(0, folga);
  return {ceu: (Math.hypot(g + alt, prof) - Math.hypot(g, prof)) / alt,
    sol: t => Math.min(1, Math.max(0, (prof * t - g) / alt))};
}
const api = {analisa, bin, pala};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaSombras = api;
})(typeof window !== 'undefined' ? window : globalThis);
