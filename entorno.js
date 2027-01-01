/* Entorno ilustrativo das maquetas do catálogo (terreno, rua, pátio), para os
 * edifícios não flutuarem. Não entra nos cálculos nem nas análises. */
import * as THREE from './vendor/three/three.module.min.js';
import { mergeGeometries } from './vendor/three/BufferGeometryUtils.js';

const CIDADE = /^pt-(pombalino|gaioleiro|porto-esguia|porto-ilha|lisboa-patio|vila-operaria|casa-|povoa$|povoado|meia-casa|alg-pescadores|tavira|rib-vila|ale-)|^(az-angra|md-funchal|az-imperio)$/;
const AREIA = /^pt-(monte-gordo|carrasqueira|palheiro|costa-nova|avieiro|salina)/;
const SUL = /^pt-(alentejo|alg|sado|ale|setubal|ribatejo|rib-|monte|cercal|alfarroba|candeeiros|saloia|torreada|forno-sul|forno-cal|nora|choca|chafurdao|malhada)/;
// Casas encostadas: as empenas sem vãos recebem um vizinho.
const BANDA = /^pt-(pombalino$|gaioleiro$|porto-esguia$|casa-judeus|ale-|rib-vila|meia-casa)/;

export function contexto(key) {
  if (CIDADE.test(key)) return 'cidade';
  if (AREIA.test(key)) return 'areia';
  return /^md-/.test(key) ? 'madeira' : /^az-/.test(key) ? 'acores' : SUL.test(key) ? 'sul' : 'norte';
}

const SOLO = {
  norte: {chao: '#8f9670', caminho: '#b3a68a', muro: '#8d8a80', copa: ['#566b3f', '#64794a', '#4c6140']},
  sul: {chao: '#c2ac7e', caminho: '#d6c5a0', muro: '#d8d3c6', copa: ['#77825a', '#868d66', '#6b7650']},
  madeira: {chao: '#7f8f5e', caminho: '#a99f8c', muro: '#5f5b55', copa: ['#4f7038', '#5f8243', '#436232']},
  acores: {chao: '#869a63', caminho: '#9b958a', muro: '#4a4845', copa: ['#4d6b42', '#5c7b4c', '#6f86a8']},
  areia: {chao: '#d9c9a3', caminho: '#c9b58d', muro: '#8a7457', copa: ['#98945f', '#a7a26c', '#8a8a58']},
};

export function entorno(layout, model) {
  const key = String(layout.archKey || ''), zona = contexto(key), group = new THREE.Group();
  group.name = 'entorno ilustrativo';
  if (key === 'pt-coimbra-sargento-mor') return group; // a rua e o desnível fazem parte da maqueta
  let seed = 7; for (const ch of key) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const parts = new Map();
  const add = (color, geometry) => { if (!parts.has(color)) parts.set(color, []); parts.get(color).push(geometry.index ? geometry : index(geometry)); };
  function index(g) { g.setIndex([...Array(g.getAttribute('position').count).keys()]); return g; }

  // Referencial da fachada principal: f para a frente, r para o lado.
  const doors = layout.edges.filter(e => e.windows.some(w => w.door));
  const front = doors.find(e => Math.abs(e.du) >= Math.abs(e.dv)) || doors[0] || layout.edges[0];
  const [nu, nv] = front.normal, F = [-nv, nu], R = [F[1], -F[0]];
  const xz = (r, f) => [R[0] * r + F[0] * f, R[1] * r + F[1] * f];
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  let r0 = Infinity, r1 = -Infinity, f0 = Infinity, f1 = -Infinity;
  for (const x of [box.min.x, box.max.x]) for (const z of [box.min.z, box.max.z]) {
    const r = x * R[0] + z * R[1], f = x * F[0] + z * F[1];
    r0 = Math.min(r0, r); r1 = Math.max(r1, r); f0 = Math.min(f0, f); f1 = Math.max(f1, f);
  }
  const cr = (r0 + r1) / 2, cf = (f0 + f1) / 2;

  function block(color, a0, a1, b0, b1, y0, y1) {
    const [x0, z0] = xz(a0, b0), [x1, z1] = xz(a1, b1);
    const g = new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0));
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); add(color, g);
  }
  // Pavimento em peças, com junta e três tons.
  function pave(tones, joint, a0, a1, b0, b1, size, y = .004) {
    block(joint, a0, a1, b0, b1, y - .05, y - .008);
    const nx = Math.min(48, Math.max(1, Math.round((a1 - a0) / size))), ny = Math.min(24, Math.max(1, Math.round((b1 - b0) / size)));
    const dx = (a1 - a0) / nx, dy = (b1 - b0) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = a0 + i * dx, b = b0 + j * dy;
      block(tones[Math.floor(random() * tones.length)], a + .02, a + dx - .02, b + .02, b + dy - .02, y - .02, y);
    }
  }

  if (zona === 'cidade' && layout.pavement !== 'granite-setts') {
    const patio = key === 'pt-lisboa-patio', a0 = r0 - 7, a1 = r1 + 7, walk = f1 + .05;
    block('#aaa69a', a0, a1, f0 - 3, walk, -.3, -.03);
    if (patio) {
      // Pátio comum: lajedo, muro lateral e a correnteza fronteira, baixa.
      const depth = 6.5;
      pave(['#b9b4a6', '#aea99b', '#c4bfb1'], '#8f8a7e', r0 - 1.5, r1 + 1.5, walk, walk + depth, .55);
      block('#dedbd2', r0 - 1.8, r0 - 1.5, f1 - 1, walk + depth, 0, 2.1);
      block('#dedbd2', r1 + 1.5, r1 + 1.8, f1 - 1, walk + depth, 0, 2.1);
      block('#d9d7cf', r0 - 1.8, r1 + 1.8, walk + depth, walk + depth + 2.6, 0, 1.1);
    } else {
      pave(['#d4d0c3', '#ddd9ca', '#c9c6b8'], '#a5a195', a0, a1, walk, walk + 1.9, .42);
      block('#b3b0a5', a0, a1, walk + 1.9, walk + 2.06, -.2, .012);
      block('#5b5e60', a0, a1, walk + 2.06, walk + 5.3, -.3, -.14);
      block('#aaa69a', a0, a1, walk + 5.3, walk + 6.2, -.3, -.02);
    }
    if (BANDA.test(key) && r1 - r0 < (layout.L || 0) * 1.7 + 3) {
      const height = Math.max(2.6, layout.Z * .82), width = Math.min(5, Math.max(3, (r1 - r0) * .55));
      for (const side of [-1, 1]) {
        const blind = layout.edges.every(e => {
          const [u, v] = e.normal, x = -v, z = u;
          return (x * R[0] + z * R[1]) * side < .9 || !e.windows.length;
        });
        if (!blind) continue;
        const a = side < 0 ? r0 - width : r1 + .02, b = side < 0 ? r0 - .02 : r1 + width;
        block('#d6d4cc', a, b, f0, f1, 0, height);
        block('#b9ada2', a - .02, b + .02, f0 - .05, f1 + .05, height, height + .22);
      }
    }
  } else {
    const solo = SOLO[zona] || SOLO.norte, rr = (r1 - r0) / 2 + 4.2, rf = (f1 - f0) / 2 + 4.2, n = 40, ring = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, k = .9 + random() * .22, c = Math.cos(t), s = Math.sin(t);
      // superelipse: cobre os cantos da implantação sem parecer um tapete
      ring.push(xz(cr + Math.sign(c) * Math.sqrt(Math.abs(c)) * rr * k, cf + Math.sign(s) * Math.sqrt(Math.abs(s)) * rf * k));
    }
    const centre = xz(cr, cf), positions = [], y = -.03;
    for (let i = 0; i < n; i++) {
      let a = ring[i], b = ring[(i + 1) % n];
      if ((a[1] - centre[1]) * (b[0] - centre[0]) - (a[0] - centre[0]) * (b[1] - centre[1]) < 0) [a, b] = [b, a];
      positions.push(centre[0], y, centre[1], a[0], y, a[1], b[0], y, b[1]);
    }
    const ground = new THREE.BufferGeometry();
    ground.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); ground.computeVertexNormals();
    ground.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3 * 2), 2));
    add(solo.chao, ground);
    // Caminho até à porta.
    const ruaCalcetada = layout.pavement === 'granite-setts';
    for (let i = 0; !ruaCalcetada && i < 6; i++) {
      const a = cr + (random() - .5) * .35, b = f1 + .1 + i * .72;
      block(solo.caminho, a - .55, a + .55, b, b + .7, -.06, -.014 - i * .0005);
    }
    // Muro de pedra solta ou caiado, atrás e num dos lados.
    const back = f0 - 2.4;
    for (let a = r0 - 2.4; a < r1 + 2.4; a += .62) block(solo.muro, a, a + .58, back, back + .34, -.03, .5 + random() * .22);
    if (zona !== 'areia') for (let b = back + .4; b < cf; b += .62) block(solo.muro, r0 - 2.4, r0 - 2.06, b, b + .58, -.03, .5 + random() * .22);
    const plant = (a, b, radius, trunk) => {
      const [x, z] = xz(a, b), color = solo.copa[Math.floor(random() * solo.copa.length)];
      if (trunk) { const t = new THREE.CylinderGeometry(.09, .13, trunk, 6); t.translate(x, trunk / 2, z); add('#6e5a44', t); }
      const y = trunk ? trunk + radius * .55 : radius * .4, flat = trunk ? .85 : .62;
      // copa em quatro volumes arredondados, para não parecer um poliedro
      for (const [dx, dy, dz, k] of [[0, 0, 0, .86], [.48, -.12, .12, .58], [-.4, -.05, -.34, .62], [-.08, .38, .3, .52]]) {
        const g = new THREE.SphereGeometry(radius * k, 12, 9); g.scale(1, flat, 1);
        g.translate(x + dx * radius, y + dy * radius * flat, z + dz * radius); add(color, g);
      }
    };
    if (zona !== 'areia') {
      plant(r1 + 2.3, f0 - 1.3, 1.05, 1.1); plant(r0 - 1.2, f0 - 1.4, .8, .9); plant(r1 + 2.9, cf - .3, .7, .8);
    }
    for (let i = 0; i < 11; i++) {
      const side = random() < .5 ? -1 : 1, a = side < 0 ? r0 - .9 - random() * 2 : r1 + .9 + random() * 2;
      plant(a, f0 - 1.5 + random() * (f1 - f0 + 3), zona === 'areia' ? .16 + random() * .16 : .22 + random() * .3, 0);
    }
  }

  for (const [color, list] of parts) {
    const geometry = mergeGeometries(list, false); list.forEach(g => g.dispose());
    const material = new THREE.MeshStandardMaterial({color, roughness: .92, side: THREE.DoubleSide});
    material.userData.surfaceRole = 'street';
    const mesh = new THREE.Mesh(geometry, material); mesh.name = 'entorno'; group.add(mesh);
  }
  return group;
}
