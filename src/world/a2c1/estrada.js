// C04. A estrada de ladrilhos: lajotas sextavadas de barro amarelo-alaranjado, gastas, serpenteando entre flores vermelhas altas até o horizonte,
// com o muro de San Venganza e o portão entreaberto ao fundo. Céu limpo.
import { THREE, mergeGeometries, LOOK, motes, floor, box, bit, cyl, bar, prep, V, rng, clamp, TAU, sky, ridge } from '../ato1b/comum.js';
import { Ringue } from './comum.js';

const TILE = ['#b0844a', '#a37440', '#bc9254', '#946634', '#aa8a56'], EDGE = ['#7c4c30', '#6c4230'], WALL = ['#6e5c48', '#60503f', '#7a6650'];
const mid = z => 5 * Math.sin(z * .062) * clamp((Math.abs(z) - 6) / 14) + 2.2 * Math.sin(z * .021) * clamp((Math.abs(z) - 6) / 14);
/** meia largura da estrada: abre onde se luta */
const half = z => 2.6 + 2.2 * clamp((16 - Math.abs(z)) / 9);
const WALL_Z = -74;

/** uma fita curva: a pétala, com frente e verso */
function ribbon(pts, w, c) {
  const P = [], at = (i, s) => { const p = pts[i], k = w * Math.sin(Math.PI * (i + .6) / (pts.length + .4)); return [p.x + s * k * Math.cos(p.a), p.y, p.z - s * k * Math.sin(p.a)]; };
  for (let i = 0; i < pts.length - 1; i++) { const a = at(i, -1), b = at(i, 1), c_ = at(i + 1, -1), d = at(i + 1, 1); P.push(...a, ...b, ...c_, ...b, ...d, ...c_, ...a, ...c_, ...b, ...b, ...c_, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, 2);
}
/** uma touceira de flores altas: hastes nuas, e em cada uma a coroa de pétalas finas reviradas com os estames compridos */
function clump(seed) {
  const R = rng(seed), g = [];
  for (let f = 0; f < 6; f++) {
    const x = (R() - .5) * .8, z = (R() - .5) * .8, h = .75 + R() * .5, top = V(x + (R() - .5) * .14, h, z + (R() - .5) * .14);
    g.push(bar(V(x, -.05, z), top, .016, .011, '#4a5c2c', 2, 3));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R() * .5, s = Math.sin(a), c = Math.cos(a), l = .12 + R() * .05, pt = (r, y) => ({ x: top.x + s * r, y: top.y + y, z: top.z + c * r, a });
      g.push(ribbon([pt(0, 0), pt(l * .6, .065), pt(l, .045), pt(l * 1.1, -.015)], .022, i % 2 ? '#b01e24' : '#c42a22'));
      if (i % 2) g.push(bar(top, V(top.x + s * l * 1.35, top.y + .13 + R() * .05, top.z + c * l * 1.35), .004, .003, '#d0483a', 2, 3)); }
  }
  for (let i = 0; i < 5; i++) { const a = R() * TAU, d = R() * .4; g.push(bit(new THREE.ConeGeometry(.025, .3 + R() * .2, 3), '#55662e', 2, Math.cos(a) * d, .12, Math.sin(a) * d, 0, (R() - .5) * .8, (R() - .5) * .8)); }
  return mergeGeometries(g);
}
/** de longe: manchas vermelhas sobre o verde */
function dots(seed) {
  const R = rng(seed), g = [];
  for (let i = 0; i < 9; i++) g.push(bit(new THREE.OctahedronGeometry(.11 + R() * .07), i % 3 ? '#a82426' : '#b8322a', 2, (R() - .5) * 2.2, .55 + R() * .4, (R() - .5) * 2.2, R() * 6, 0, 0, 1, .5, 1));
  for (let i = 0; i < 16; i++) g.push(bit(new THREE.ConeGeometry(.11, .7, 3), '#4a5428', 2, (R() - .5) * 2, .3, (R() - .5) * 2, R() * 6, (R() - .5) * .5, (R() - .5) * .5));
  return mergeGeometries(g);
}

export class EstradaLadrilhos extends Ringue {
  get looks() { return [LOOK([1.04, .96, .82], [.42, .44, .60], [.24, .25, .40], [1.3, 1.1, .85], [.62, .70, .82])]; }
  get dust() { return '#c8a878'; }
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(404), g = [], far = [];
    add(new THREE.Mesh(prep(floor(230, 0, 0, -.03, 72), '#5c5434', 9), this.mat), false);
    add(new THREE.Mesh(prep(floor(12.4, 0, 0, -.012, 64), '#857052', 9), this.mat), false); // terra batida em volta, onde se luta
    // o leito da estrada e as lajotas
    { const P = []; for (let z = 40; z > WALL_Z; z -= 1) { const a = [mid(z) - half(z), -.005, z], b = [mid(z) + half(z), -.005, z], c = [mid(z - 1) - half(z - 1), -.005, z - 1], d = [mid(z - 1) + half(z - 1), -.005, z - 1]; P.push(...a, ...b, ...c, ...b, ...d, ...c); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); add(new THREE.Mesh(prep(q, '#7a5c3c', 9), this.mat), false); }
    const r = .4, dz = r * 1.5, dx = r * Math.sqrt(3);
    for (let row = 0, z = 30; z > -52; z -= dz, row++) for (let x = mid(z) - half(z) + (row % 2) * dx / 2; x < mid(z) + half(z) - .1; x += dx) { if (R() < .025) continue; const k = R(), h = .03; g.push(bit(new THREE.CylinderGeometry(r * .94, r * .96, h, 6), TILE[R() * 5 | 0], 2, x + (R() - .5) * .025, .006 - h / 2 + (k < .06 ? .007 : R() * .003), z, (R() - .5) * .07)); }
    // além, onde a lajota já não se distingue, a mesma cor lisa
    { const P = []; for (let z = -52; z > WALL_Z; z -= 2) { const a = [mid(z) - half(z), .012, z], b = [mid(z) + half(z), .012, z], c = [mid(z - 2) - half(z - 2), .012, z - 2], d = [mid(z - 2) + half(z - 2), .012, z - 2]; P.push(...a, ...b, ...c, ...b, ...d, ...c); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); add(new THREE.Mesh(prep(q, '#a07a44', 2), this.mat), false); }
    // o meio-fio de tijolo, quebrado aqui e ali
    for (const s of [-1, 1]) for (let z = 34; z > -60; z -= .52) { if (R() < .08) continue; g.push(box(.2, .09 + R() * .03, .48, mid(z) + s * (half(z) + .08), .03, z, EDGE[R() * 2 | 0], 2, Math.atan2(s * (half(z - .5) - half(z)) + mid(z - .5) - mid(z), -.5) + (R() - .5) * .1)); }
    // flores: de perto, uma a uma; de longe, manchas; até o horizonte
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = V(0, 1, 0);
    const field = (geo, list) => { const m = new THREE.InstancedMesh(geo, this.mat, list.length); list.forEach(([x, z, s], i) => m.setMatrixAt(i, M.compose(V(x, 0, z), Q.setFromAxisAngle(U, x * 7.7 + z * 3.3), V(s, s * (.85 + (Math.abs(x * 13.7) % 1) * .35), s)))); m.frustumCulled = false; scene.add(m); return m; };
    const clear = (x, z, m) => Math.hypot(x, z) > 12.4 && Math.abs(x - mid(z)) > half(z) + m && z > WALL_Z + 8;
    const near = [0, 1, 2].map(() => []), mass = [0, 1].map(() => []), step = .85;
    for (let x = -34; x < 34; x += step) for (let z = -40; z < 34; z += step) { const u = x + (R() - .5) * step, w = z + (R() - .5) * step, d = Math.hypot(u, w); if (d > 33 || !clear(u, w, .65) || d > 26 && R() < .5) continue; near[R() * 3 | 0].push([u, w, .85 + R() * .35]); }
    for (let i = 0; i < 9000; i++) { const a = R() * TAU, d = 30 + Math.pow(R(), 1.5) * 90, x = Math.sin(a) * d, z = Math.cos(a) * d; if (!clear(x, z, 1.4)) continue; mass[i % 2].push([x, z, .9 + R() * .6 + Math.max(0, d - 70) * .02]); }
    near.forEach((l, k) => field(clump(11 + k), l)); mass.forEach((l, k) => field(dots(21 + k), l));
    // mato seco na terra em volta e algumas flores que escaparam
    for (let i = 0; i < 700; i++) { const a = R() * TAU, d = 6 + Math.sqrt(R()) * 8, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x - mid(z)) < half(z) + .4) continue; const k = clamp((d - 7) / 5); for (let j = 0; j < 4; j++) g.push(bit(new THREE.ConeGeometry(.02, (.08 + R() * .2) * (.5 + k), 3), R() < .5 ? '#8a7c48' : '#6c6a38', 2, x + (R() - .5) * .3, .04, z + (R() - .5) * .3, R() * 6, (R() - .5) * .9, (R() - .5) * .9)); }
    { const few = []; for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 12 + R() * 1.6, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x - mid(z)) > half(z) + .8) few.push([x, z, .5 + R() * .3]); } field(clump(17), few); }
    // o muro de San Venganza, com o portão entreaberto onde a estrada chega
    const gx = mid(WALL_Z), H = 14, W = 10;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) { const w = 9, x = gx + s * (W / 2 + 2 + i * w + w / 2 - 2), h = H - (R() < .2 ? 2 : 0) + R() * .6; far.push(box(w + .2, h, 4, x, h / 2, WALL_Z - R() * .4, WALL[i % 3], 0)); for (let k = 0; k < 5; k++) if (R() < .8) far.push(box(1.1, .9, 4.2, x - w / 2 + .9 + k * 1.8, h + .45, WALL_Z - .2, WALL[(i + 1) % 3], 0)); if (i % 3 === 1) far.push(cyl(2.9, 2.6, h + 3, x, 0, WALL_Z, WALL[2], 0, 12), bit(new THREE.ConeGeometry(3.2, 3.6, 12), '#6c4a3a', 2, x, h + 4.8, WALL_Z)); }
      far.push(box(4, H + 3, 5.5, gx + s * (W / 2 + 2), (H + 3) / 2, WALL_Z + .5, WALL[1], 0), box(4.6, .7, 6, gx + s * (W / 2 + 2), H + 3.3, WALL_Z + .5, WALL[2], 0), bit(new THREE.ConeGeometry(3.2, 3, 4), '#6c4a3a', 2, gx + s * (W / 2 + 2), H + 5.1, WALL_Z + .5, Math.PI / 4));
      // as folhas do portão, uma quase fechada e outra aberta para dentro
      const open = s < 0 ? .1 : .9, leaf = [];
      for (let k = 0; k < 6; k++) leaf.push(box(W / 12 - .04, 8.6, .35, -s * (k + .5) * W / 12, 4.3, 0, k % 2 ? '#4a3626' : '#55402c', 0));
      for (const y of [1.2, 4.3, 7.4]) leaf.push(box(W / 2, .28, .45, -s * W / 4, y, 0, '#34302e', 4));
      const T = new THREE.Matrix4().makeRotationY(-s * open).setPosition(gx + s * W / 2, 0, WALL_Z + 1); for (const q of leaf) { q.applyMatrix4(T); far.push(q); }
    }
    far.push(box(W + 1, H - 8.4, 3, gx, 8.6 + (H - 8.4) / 2, WALL_Z, WALL[0], 0), box(W + 2, .8, 4, gx, H + .4, WALL_Z, WALL[2], 0), box(W, 8.6, .2, gx, 4.3, WALL_Z - 3, '#241c18', 2));
    for (let i = 0; i < 26; i++) { const x = gx + (R() - .5) * 90, h = 8 + R() * 9; far.push(box(3 + R() * 4, h, 3, x, h / 2, WALL_Z - 9 - R() * 14, WALL[i % 3], 0), bit(new THREE.ConeGeometry(2.4 + R() * 1.5, 2 + R() * 3, 4), '#6c4a3a', 2, x, h + 1.4, WALL_Z - 9 - R() * 6, Math.PI / 4)); }
    far.push(ridge({ r: 150, w: 50, base: -4, h: 26, seed: 14, color: () => '#76708a' }), ridge({ r: 195, w: 60, base: -4, h: 42, seed: 5, color: () => '#94a0bc' }));
    add(g, false); add(far, false);
    this.deep = 300;
    sky(scene, { top: [.20, .40, .74], low: [.70, .78, .86], cloud: [.95, .93, .90], shade: [.62, .68, .82], cover: .12 });
    motes(scene, { n: 70, box: [26, 4, 26], color: '#d84a3a', size: .05, vel: [.6, .08, .2], sway: 1.3, add: false, leaf: true, alpha: .8 });
    motes(scene, { n: 90, box: [24, 5, 24], color: '#ffe8b0', size: .022, vel: [.3, .05, .1], sway: 1, alpha: .5 });
  }
}
