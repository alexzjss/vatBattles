// Vanagard (2.4): o porto de Midgard é a entrada da academia, que fica no alto. Cais de pedra, armazéns baixos, a escadaria que sobe a
// rocha e, lá em cima, os prédios fortificados. Manhã clara de vento. O mar fica ao sul e o navio da travessia está atracado.
import { THREE, mergeGeometries, Stage, LOOK, box, bit, cyl, ball, cone, bar, turn, sky, ridge, roof, prep, V, rng, clamp, TAU, sea, boulder, foliage, barrel, crate, coil, rope, sail, motes } from './comum.js';

/** meia largura do cais livre e os limites em z */
export const CAIS = { x: 12.6, z0: -10.4, z1: 8.4 };
const STONE = ['#8a857e', '#7c7872', '#958f86'], DARK = '#55524f', PALE = '#aaa498', SLATE = '#43474f', WOOD = '#5a4232', IRON = '#2a2a30', GLASS = '#232a38', LIT = '#b98a50';

/** um armazém baixo com a frente em z = 0 olhando para +z */
function warehouse(w, R) {
  const g = [], h = 3.6 + R() * .8, d = 6;
  g.push(box(w, h, d, 0, h / 2, -d / 2, STONE[R() * 3 | 0], 0), box(w + .2, .6, d + .2, 0, .3, -d / 2, DARK, 0), box(w + .15, .22, .3, 0, h - .05, .02, PALE, 0));
  g.push(box(2.3, 2.6, .12, 0, 1.3, .03, WOOD, 1)); for (let i = -2; i <= 2; i++) g.push(box(.05, 2.6, .05, i * .46, 1.3, .11, '#3a2a20', 1)); for (const y of [.5, 1.9]) g.push(box(2.3, .12, .07, 0, y, .12, IRON, 4)); g.push(box(2.8, .34, .3, 0, 2.77, .05, PALE, 0));
  for (const s of [-1, 1]) { const x = s * (w / 2 - 1.0); g.push(box(.9, 1.0, .1, x, 1.9, .02, GLASS, 2), box(1.1, .14, .24, x, 1.34, .08, PALE, 0), box(1.1, .18, .18, x, 2.5, .05, PALE, 0), box(.06, 1.0, .14, x, 1.9, .04, WOOD, 1), box(.9, .06, .14, x, 1.9, .04, WOOD, 1)); }
  g.push(...roof(0, h, -d / 2, w + .7, d + .9, 1.9, { c: SLATE, rib: '#53575f', ridge: w * .8, lift: .08, ribs: .42 }));
  // o guincho no alto
  g.push(box(.16, .16, 1.5, w / 4, h - .35, .55, WOOD, 1), bar(V(w / 4, h - .35, 1.2), V(w / 4, 2.3, 1.2), .02, .02, '#6a5c48', 5, 4), ball(.09, w / 4, 2.25, 1.2, IRON, 4, 6));
  return g;
}
/** torre da academia: fuste, friso, telhado pontudo e janelas */
function tower(x, y, z, r, h, R, cap = r * 2.4) {
  const g = [cyl(r * 1.08, r, h, x, y, z, STONE[R() * 3 | 0], 0, 14), cyl(r * 1.2, r * 1.2, .7, x, y + h - .2, z, PALE, 0, 14), bit(new THREE.ConeGeometry(r * 1.32, cap, 14), SLATE, 0, x, y + h + .5 + cap / 2, z), cyl(.07, .03, 1.2, x, y + h + .5 + cap, z, IRON, 4, 5)];
  for (let k = y + 2.2; k < y + h - 1.5; k += 3.1) for (const a of [-.9, 0, .9]) if (R() < .7) g.push(box(.42, 1.05, .14, x + Math.sin(a) * r * 1.03, k, z + Math.cos(a) * r * 1.03, R() < .12 ? LIT : GLASS, R() < .12 ? 7 : 2, a));
  return g;
}
/** um bloco da academia: paredes, pilastras, fileiras de janelas em arco e telhado */
function hall(x, y, z, w, h, d, R, { pitched = true } = {}) {
  const g = [box(w, h, d, x, y + h / 2, z, STONE[R() * 3 | 0], 0), box(w + .4, .5, d + .4, x, y + h, z, PALE, 0)], n = Math.max(2, Math.floor(w / 2.3));
  for (let i = 0; i <= n; i++) g.push(box(.42, h, .34, x - w / 2 + i * w / n, y + h / 2, z + d / 2 + .1, PALE, 0));
  for (let k = y + 1.8; k < y + h - 1.4; k += 3) for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * w / n, on = R() < .1; g.push(box(.8, 1.4, .1, X, k, z + d / 2 + .03, on ? LIT : GLASS, on ? 7 : 2), bit(new THREE.CircleGeometry(.4, 10, 0, Math.PI), on ? LIT : GLASS, on ? 7 : 2, X, k + .7, z + d / 2 + .09), box(1.05, .14, .26, X, k - .78, z + d / 2 + .1, PALE, 0)); }
  if (pitched) g.push(...roof(x, y + h + .2, z, w + .8, d + .8, Math.min(w, d) * .36, { c: SLATE, rib: '#53575f', ridge: w * .75, lift: .1, ribs: .9 }));
  else for (let i = 0; i <= w / 1.6; i++) g.push(box(.8, .9, .6, x - w / 2 + i * 1.6, y + h + .65, z + d / 2 - .1, PALE, 0));
  return g;
}

export class VanagardPorto extends Stage {
  get looks() { return [LOOK([1.12, 1.0, .84], [.42, .46, .62], [.22, .24, .38], [1.3, 1.1, .85], [.48, .58, .70])]; }
  get dust() { return '#a8a096'; }
  inside(p, m = .5) { return Math.abs(p.x) < CAIS.x - m && p.z > CAIS.z0 + m && p.z < CAIS.z1 - m && Math.hypot(p.x, p.z) < this.R - m; }
  clampIn(p, m = .3) { p.x = clamp(p.x, -CAIS.x + m, CAIS.x - m); p.z = clamp(p.z, CAIS.z0 + m, CAIS.z1 - m); return p; }
  fit(A) { this.clampIn(A.pos); }
  build(scene) {
    this.begin(scene, 14); this.far = 19; const add = this.add, R = rng(241), g = [], far = [], mat = this.mat;
    // o cais: lajes molhadas e a borda de pedra sobre a água
    { const f = new THREE.PlaneGeometry(52, 32).rotateX(-Math.PI / 2).toNonIndexed().translate(0, 0, -5); add(new THREE.Mesh(prep(f, '#8d877f', 8), mat), false); }
    for (let x = -26; x < 26; x += 1.6) g.push(box(1.55, .24, .8, x + .8, .0, 10.9, STONE[R() * 3 | 0], 0)); g.push(box(52, 2.6, .7, 0, -1.42, 11.1, DARK, 0));
    for (let x = -22; x <= 22; x += 4.4) { if (Math.abs(x) < 12) { g.push(cyl(.14, .14, 2.8, x + 2.2, -2.4, 11.6, '#4a3a2c', 22, 8)); continue; } g.push(cyl(.26, .2, .55, x, .1, 10.55, IRON, 4, 10), cyl(.3, .3, .1, x, .64, 10.55, IRON, 4, 10), cyl(.14, .14, 2.8, x + 2.2, -2.4, 11.6, '#4a3a2c', 22, 8)); }
    // carga à beira do cais e junto aos armazéns
    for (const [x, z] of [[-13.6, 8.6], [13.8, 7.4], [-14.0, -8.6], [14.2, -9.0], [13.4, -1.0]]) { g.push(...crate(x, 0, z, 1.0 + R() * .3, R()), ...crate(x + .2, 1.15, z - .1, .7, R() * 2), ...barrel(x - 1.0 * Math.sign(x), 0, z + 1.15), ...coil(x + .1 * Math.sign(x), 0, z - 1.3)); }
    for (let i = 0; i < 14; i++) { const x = -20 + i * 3 + R(); if (Math.abs(x) < 7) continue; g.push(...(i % 2 ? barrel(x, 0, -12.2 - R() * .8) : crate(x, 0, -12.4 - R() * .6, .8 + R() * .4, R()))); }
    // lampiões apagados (é dia)
    for (const [x, z] of [[-13.6, 10.1], [13.6, 10.1], [-5.2, -11.4], [5.2, -11.4]]) g.push(cyl(.14, .1, .4, x, 0, z, IRON, 4, 8), cyl(.055, .045, 2.9, x, .3, z, IRON, 4, 7), box(.32, .42, .32, x, 3.35, z, '#c8b890', 2), bit(new THREE.ConeGeometry(.3, .26, 4), IRON, 4, x, 3.7, z, Math.PI / 4));
    // os armazéns baixos dos dois lados, de frente para o cais
    for (const s of [-1, 1]) for (const [z, w] of [[5.6, 7], [-2.4, 7.6], [-10.2, 7]]) g.push(...turn(warehouse(w, R), s * 16, z, -s * Math.PI / 2));
    add(g);
    // a escadaria: sobe do cais até o portão da academia
    { const s = [], N = 40, H = 7.6, z0 = -12.6, z1 = -25; for (let i = 0; i < N; i++) { const t = i / N, y = H * (i + 1) / N, z = z0 + (z1 - z0) * t; s.push(box(7.4, .42, (z0 - z1) / N + .12, 0, y - .2, z, STONE[i % 3], 0)); if (i % 4 === 0) for (const k of [-1, 1]) s.push(box(.8, 1.3, 1.6, k * 4.1, y + .35, z - .5, PALE, 0), box(1.0, .2, 1.8, k * 4.1, y + 1.05, z - .5, DARK, 0)); }
      for (const k of [-1, 1]) { const L = Math.hypot(z0 - z1, H); s.push(box(.9, 1.0, L, k * 4.1, H / 2 + .1, (z0 + z1) / 2, STONE[1], 0, 0, 0, Math.atan2(H, z0 - z1))); s.push(box(1.6, 2.4, 1.6, k * 4.4, 1.2, z0 + .4, PALE, 0), ball(.55, k * 4.4, 2.9, z0 + .4, DARK, 0, 12)); }
      add(s); }
    // a rocha que segura a academia
    { const s = []; for (const k of [-1, 1]) { for (let i = 0; i < 7; i++) { const x = k * (7 + i * 4.6 + R() * 1.5), z = -20 - R() * 7 - i * .6; s.push(boulder(x, .8 + R(), z, 4 + R() * 2, 4 + R() * 3, 4 + R() * 2, 30 + i + k, '#6a6560')); s.push(boulder(x + R() * 2, 3.5 + R() * 1.5, z - 6, 4 + R(), 3.4 + R() * 1.4, 4, 50 + i + k, '#605c5a')); } s.push(boulder(k * 8.5, 1.5, -18, 3.4, 3.4, 4, 70 + k, '#66615d'), boulder(k * 9, 3.5, -25, 4.4, 3.6, 4.5, 72 + k, '#6a6560')); }
      s.push(box(70, 7.6, 18, 0, 3.6, -36.5, '#5e5a58', 24));
      for (const k of [-1, 1]) for (let i = 0; i < 24; i++) s.push(boulder(k * (26 + R() * 14), R() * 2, -14 - R() * 16, 2 + R() * 3, 2 + R() * 5, 2 + R() * 3, 100 + i, '#62605c'));
      add(s); }
    // a academia: muralha, portaria, o salão grande e as torres
    { const y = 7.6, a = [];
      for (const k of [-1, 1]) { a.push(...hall(k * 16, y - .5, -30, 20, 4.6, 2.4, R, { pitched: false }), ...tower(k * 6, y - 1, -29.6, 2.1, 9, R, 4.4), ...tower(k * 27, y - 3, -30, 2.8, 11, R, 6), ...hall(k * 17, y, -40, 12, 10, 8, R), ...tower(k * 11, y, -44, 2.2, 17, R, 7), ...tower(k * 24, y, -45, 1.8, 13, R, 5.5), ...hall(k * 29, y - 2, -40, 8, 8, 7, R)); }
      // o portão em arco
      { const s = new THREE.Shape(); s.moveTo(-5, 0); s.lineTo(-5, 9); s.lineTo(5, 9); s.lineTo(5, 0); s.lineTo(2.6, 0); s.lineTo(2.6, 4); s.absarc(0, 4, 2.6, 0, Math.PI, false); s.lineTo(-2.6, 0); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }).toNonIndexed().translate(0, y, -31); q.computeVertexNormals(); a.push(prep(q, STONE[0], 0)); a.push(box(5.4, 6.8, .3, 0, y + 3.4, -30.6, '#3a2a20', 1)); for (let i = -4; i <= 4; i++) a.push(box(.07, 6.8, .1, i * .6, y + 3.4, -30.4, '#2a1e18', 1)); for (const h of [1.2, 3.2, 5.2]) a.push(box(5.3, .18, .12, 0, y + h, -30.38, IRON, 4)); a.push(...roof(0, y + 9, -30, 11, 3.6, 2.4, { c: SLATE, rib: '#53575f', ridge: 7, lift: .12, ribs: .6 })); }
      a.push(...hall(0, y, -47, 17, 16, 10, R), ...tower(0, y + 8, -53, 3.6, 22, R, 12), ...tower(-6.5, y + 6, -51, 1.5, 17, R, 5), ...tower(6.5, y + 6, -51, 1.5, 17, R, 5));
      for (const q of a) { q.translate(0, -y, 30); q.scale(1.16, 1.22, 1.1); q.translate(0, y, -28.5); q.attributes.aSN.copyArray(q.attributes.normal.array); }
      add(a, false); }
    // a ilha: morros atrás da academia e cabos ao longe
    far.push(ridge({ a0: Math.PI - 1.35, a1: Math.PI + 1.35, r: 84, w: 40, base: -4, h: 34, seed: 71, color: (u, ny) => u > .7 ? '#77787e' : ny > .7 ? '#4e5e42' : '#565652', mat: 25 }));
    for (const s of [-1, 1]) far.push(ridge({ a0: s * 1.1 - .4, a1: s * 1.1 + .4, r: 150, w: 40, base: -6, h: 22, seed: 80 + s, color: () => '#6e7c8e', mat: 25 }));
    add(far, false);
    // pinheiros baixos agarrados à rocha
    { const f = foliage(); for (let i = 0; i < 46; i++) { const k = i % 2 ? 1 : -1, x = k * (10 + R() * 28), z = -20 - R() * 16; f.tree(x, z, 2.4 + R() * 2, R, { y: 3.5 + R() * 3.5, tint: '#7f9678', far: true }); } f.done(scene, false); }
    // o navio atracado
    { const s = [], Z = 17.5, L = 22; const P = [], ring = []; for (let i = 0; i <= 16; i++) { const t = i / 16, w = 3 * Math.pow(Math.sin(Math.PI * (.1 + t * .84)), .6), y = .6 + 1.5 * Math.pow(Math.abs(t - .45) * 1.8, 2), x = (t - .5) * L; ring.push([[x, y, -w], [x, y * .2 - .6, -w * .9], [x * .96, -2.6, -w * .3], [x * .96, -2.6, w * .3], [x, y * .2 - .6, w * .9], [x, y, w]]); }
      for (let i = 0; i < 16; i++) for (let q = 0; q < 5; q++) { const a = ring[i][q], b = ring[i][q + 1], c = ring[i + 1][q], d = ring[i + 1][q + 1]; P.push(...a, ...c, ...b, ...b, ...c, ...d); } { const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.computeVertexNormals(); h.translate(0, 0, Z); s.push(prep(h, '#4a3426', 1)); }
      for (let i = 0; i < 16; i++) for (const e of [0, 5]) { const a = V(...ring[i][e]), b = V(...ring[i + 1][e]); s.push(bar(a.add(V(0, .08, Z)), b.add(V(0, .08, Z)), .14, .14, '#2e2018', 1, 6)); }
      s.push(box(L * .8, .1, 4.4, 0, .5, Z, '#6a5038', 1), box(3.6, 1.6, 4.2, -L * .38, 1.4, Z, '#55402e', 1), box(.7, .5, .1, -L * .38 - 1, 1.6, Z - 2.1, GLASS, 2), box(.7, .5, .1, -L * .38 + 1, 1.6, Z - 2.1, GLASS, 2));
      for (const [x, H] of [[-3.6, 13], [4.2, 11.5]]) { s.push(cyl(.26, .12, H, x, .4, Z, '#5a4232', 1, 8)); for (const [k, w] of [[.5, 5.6], [.74, 4.2]]) { s.push(bar(V(x - w / 2, H * k + .4, Z), V(x + w / 2, H * k + .4, Z), .09, .09, '#5a4232', 1, 6), bar(V(x - w * .46, H * k + .2, Z - .1), V(x + w * .46, H * k + .2, Z - .1), .22, .22, '#8a2a24', 5, 8)); } for (const e of [-1, 1]) for (const j of [-1, 1]) s.push(bar(V(x + j * 1.6, 1.1, Z + e * 2.6), V(x, H * .9, Z), .025, .025, '#3a3028', 5, 4)); }
      s.push(bar(V(L * .46, 1.9, Z), V(L * .68, 4.2, Z), .13, .07, '#5a4232', 1, 6), ...rope(V(-6, 1.3, Z - 2.6), V(-6.6, .7, 10.55), .5), ...rope(V(6, 1.3, Z - 2.6), V(6.6, .7, 10.55), .5));
      // a prancha até o convés
      s.push(box(1.3, .1, 4.6, 0, .45, 12.9, '#6a5038', 1, 0, 0, -.09));
      add(s); }
    this.seaU = sea(scene, { y: -1.7, amp: .28, deep: [.02, .075, .10], shallow: [.07, .19, .21], horizon: [.46, .56, .66], foam: .4, calm: [0, -40, 40, 51] });
    sky(scene, { top: [.24, .40, .66], low: [.66, .72, .78], cloud: [.95, .93, .90], shade: [.52, .57, .68], cover: .45, speed: 1.6 });
    // gaivotas em volta das torres
    { const bird = new THREE.BufferGeometry(); bird.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .1, -.7, .18, -.05, 0, 0, -.18, 0, 0, .1, 0, 0, -.18, .7, .18, -.05, 0, 0, .1, 0, 0, -.18, -.7, .18, -.05, 0, 0, .1, .7, .18, -.05, 0, 0, -.18], 3));
      const m = new THREE.InstancedMesh(bird, new THREE.MeshBasicMaterial({ color: '#e4e6ea' }), 14), M = new THREE.Matrix4(); m.frustumCulled = false; scene.add(m);
      this.movers.push(() => { for (let i = 0; i < 14; i++) { const a = this.t * (.09 + (i % 5) * .012) + i * 2.1, r = 14 + (i * 7) % 22; M.makeRotationY(a + Math.PI / 2).setPosition(Math.sin(a) * r, 20 + (i % 6) * 2.4 + Math.sin(this.t * .8 + i), -30 + Math.cos(a) * r * .7); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; }); }
  }
}
