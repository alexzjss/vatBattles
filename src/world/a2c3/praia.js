// A praia do naufrágio (2.5): o grupo acorda agarrado em tábuas num lugar estranho. Areia, a água verde-escura de uma enseada, a mata
// fechada em volta, névoa e a lua rosada. O que sobrou do navio está encalhado ao norte.
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, box, bit, cyl, ball, bar, tube, sky, ridge, prep, G, V, rng, clamp, TAU, sea, boulder, foliage, barrel, crate, rope, sail } from './comum.js';

const SAND = '#9c9480', WET = '#565448', WOOD = ['#4e3828', '#5a4230', '#42302a'];
/** até onde vai a areia, para leste, em cada z */
export const shore = z => 12.6 + Math.sin(z * .19) * 1.5 + Math.sin(z * .53) * .5;

export class PraiaNaufragio extends Stage {
  get looks() { return [LOOK([.94, .80, .86], [.28, .34, .46], [.14, .17, .28], [1.4, .9, 1.05], [.19, .25, .28])]; }
  get dust() { return '#9a8a74'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m && p.x < shore(p.z) - .8 - m; }
  clampIn(p, m = 0) { p.x = Math.min(p.x, shore(p.z) - .8 - m); return p; }
  fit(A) { this.clampIn(A.pos); }
  build(scene) {
    this.begin(scene, 13.5); this.far = 17; const add = this.add, R = rng(353), g = [], mat = this.mat;
    // a areia até a linha d'água, a faixa molhada e a espuma parada
    { const strip = (x0, x1, y, c, m) => { const P = []; for (let z = -46; z < 46; z += 1) { const a = [x0(z), y, z], b = [x1(z), y, z], d = [x0(z + 1), y, z + 1], e = [x1(z + 1), y, z + 1]; P.push(...a, ...d, ...b, ...b, ...d, ...e); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.computeVertexNormals(); return prep(h, c, m); };
      add(new THREE.Mesh(strip(() => -55, z => shore(z) - 1.6, 0, SAND, 9), mat), false); add(new THREE.Mesh(strip(z => shore(z) - 1.6, z => shore(z) + .1, 0, WET, 9), mat), false);
      add(new THREE.Mesh(strip(z => shore(z) - .15, z => shore(z) + .12 + Math.sin(z * 2.3) * .08, .006, '#b4bcb4', 2), mat), false);
      add(new THREE.Mesh(strip(z => shore(z) + .1, z => shore(z) + 3, -.55, WET, 9), mat), false); }
    // conchas, seixos e algas
    for (let i = 0; i < 240; i++) { const z = (R() - .5) * 34, x = shore(z) - .4 - R() * R() * 9; g.push(bit(new THREE.SphereGeometry(.03 + R() * .05, 6, 4), i % 3 ? '#6a645c' : '#c0b4a0', 2, x, .005, z, R() * 6, 0, 0, 1, .4, 1.4)); }
    for (let i = 0; i < 26; i++) { const z = (R() - .5) * 30, x = shore(z) - 1 - R() * .8; g.push(tube([V(x, .02, z), V(x - .3 - R() * .4, .03, z + (R() - .5)), V(x - .5 - R() * .5, .015, z + (R() - .5) * 1.4)], () => .022, '#2e3a22', 5, 8, 4)); }
    // tábuas soltas (rentes ao chão dentro da luta)
    for (let i = 0; i < 26; i++) { const z = (R() - .5) * 30, x = shore(z) - .6 - R() * 7; g.push(box(.2 + R() * .12, .035, .9 + R() * 1.6, x, .016, z, WOOD[i % 3], 1, R() * 3)); }
    // o casco partido, deitado ao norte, com as cavernas de fora
    { const w = [], P = []; const pt = (i, j) => { const t = i / 14, a = j / 8 * Math.PI * .5, r = 2.6 * Math.pow(Math.sin(Math.PI * (.16 + t * .7)), .6); return [(t - .5) * 12, Math.sin(a) * r * 1.15, -Math.cos(a) * r]; };
      for (let i = 0; i < 14; i++) for (let j = 0; j < 8; j++) { if (j > 3 + 3 * Math.abs(Math.sin(i * 2.7)) || (i === 9 && j > 1)) continue; const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1); P.push(...a, ...b, ...c, ...b, ...d, ...c, ...a, ...c, ...b, ...b, ...c, ...d); }
      const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.computeVertexNormals(); w.push(prep(h, WOOD[0], 1));
      for (let i = 0; i <= 14; i += 2) { let p = V(...pt(i, 0)); for (let j = 1; j <= 8; j++) { const q = V(...pt(i, j)); w.push(bar(p, q, .11, .11, WOOD[2], 1, 6)); p = q; } }
      for (let j = 0; j <= 4; j += 2) for (let i = 0; i < 14; i++) w.push(bar(V(...pt(i, j)), V(...pt(i + 1, j)), .08, .08, '#2e2019', 1, 5));
      const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.22, .42, .08)).setPosition(5, -.1, -15.6); for (const q of w) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); }
      g.push(...w);
      // o mastro caído e a vela vermelha rasgada
      g.push(bar(V(9.5, .3, -13.8), V(-3.5, 1.3, -17.3), .26, .17, WOOD[1], 1, 10), bar(V(2.2, .1, -19.6), V(4.6, 2.3, -14.8), .1, .1, WOOD[1], 1, 7), sail(1.6, 1.75, -16.1, 4.2, 1.7, { c: '#6e1c18', torn: .7, belly: .9, ry: .26, seed: 17 }), ...rope(V(-3.5, 1.3, -17.3), V(-6, .05, -13.4), .3), ...rope(V(4.6, 2.3, -14.8), V(9.4, .05, -12), .5));
      g.push(...barrel(-8.5, -.1, -12.8), ...barrel(10.2, -.25, 10.8), ...crate(9.6, -.1, -13.2, .9, .4), ...crate(-11.8, -.2, 8.4, .8, 1.2)); g.push(bit(new THREE.CylinderGeometry(.42, .36, .95, 12), WOOD[0], 1, 11.6, .18, 3.5, .7, 0, 1.5)); }
    // destroços boiando na enseada
    this.afloat = [];
    for (let i = 0; i < 9; i++) { const z = -18 + i * 4.3 + R() * 2, x = shore(z) + 1.5 + R() * 6, m = new THREE.Mesh(mergeGeometries(i % 3 === 0 ? barrel(0, -.35, 0, .36, .7) : [box(.26, .07, 1.4 + R(), 0, 0, 0, WOOD[i % 3], 1), box(.22, .07, .9, .32, 0, .2, WOOD[(i + 1) % 3], 1)]), mat); m.position.set(x, -.1, z); m.rotation.y = R() * 3; if (i % 3 === 0) m.rotation.z = 1.5; scene.add(m); this.afloat.push(m); }
    // pedras cobertas de musgo nas pontas da praia
    for (const [x, z, s] of [[-13, 12.5, 2.0], [-15, 7, 1.2], [11.5, 17, 1.8], [13.5, -18.5, 2.4], [-12.5, -15.5, 2.2], [15.5, 14, 1.3], [22, -10, 1.7], [25, 8, 2.2], [-16, -5, 1.0]]) g.push(boulder(x, s * .2, z, s, s * .8, s * .9, x * 7 + z | 0, '#4a4e44'));
    add(g);
    // a mata: perto, árvores inteiras, palmeiras e capim; longe, copas
    { const f = foliage();
      for (let i = 0; i < 80; i++) { const a = Math.PI * (.2 + R() * 1.58), d = 16.5 + R() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (x > shore(z) - 3 || x > -3 && x < 12 && z < -12 && z > -22) continue; f.tree(x, z, 5.5 + R() * 4, R, { tint: ['#8fb08a', '#a4bc8c', '#7c9c84'][i % 3] }); }
      for (const [x, z, h] of [[-13.5, -10, 6.4], [-15, 2.5, 5.4], [-14, 16, 6.8], [-6, -18.5, 5.2], [-1, 19.5, 6], [8.5, 17, 7], [12.6, -13.5, 5.8], [-17, -13, 7.5], [-9, 17, 4.6]]) f.palm(x, z, h, R, { lean: Math.atan2(-x, -z) + (R() - .5) * 1.4 });
      for (let i = 0; i < 300; i++) { const a = Math.PI * (.2 + R() * 1.7), d = 14.3 + R() * R() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (x > shore(z) - 1.6 || x > -2 && x < 11.5 && z < -13) continue; if (i % 3) f.tuft(x, z, .5 + R() * .8, R); else f.clump(V(x, .35 + R() * .3, z), .55 + R() * .4, R, { n: 9, tint: '#94ae82' }); }
      // o sub-bosque: moitas em vários andares, que fecham o vão entre os troncos
      for (let i = 0; i < 300; i++) { const a = Math.PI * (.2 + R() * 1.6), d = 16.6 + R() * 11, x = Math.sin(a) * d, z = Math.cos(a) * d; if (x > shore(z) - 2.5 || x > -3 && x < 12 && z < -12 && z > -23) continue; const h = .5 + R() * R() * 4; f.clump(V(x, h, z), .9 + R() * .9, R, { n: 11, tint: ['#6f8c6c', '#86a278', '#5f7c66'][i % 3] }); if (h > 1.8) f.limb(V(x, -.2, z), V(x, h, z), .07, .04, '#3c342a', 4); }
      // cipós pendurados na beira da mata
      for (let i = 0; i < 26; i++) { const a = Math.PI * (.65 + R() * 1.0), d = 15.5 + R() * 3, x = Math.sin(a) * d, z = Math.cos(a) * d; if (x > shore(z) - 3) continue; const y = 4 + R() * 2.5; f.limb(V(x, y, z), V(x + (R() - .5) * .5, 1 + R() * 1.6, z + (R() - .5) * .5), .03, .012, '#3a3a26', 4); f.clump(V(x, y, z), .5, R, { n: 8, tint: '#86a27c' }); }
      f.done(scene);
      const d = foliage();
      for (let i = 0; i < 190; i++) { const a = Math.PI * (.2 + R() * 1.6), r = 27 + R() * 24, x = Math.sin(a) * r, z = Math.cos(a) * r; if (x > shore(z) - 3) continue; d.tree(x, z, 6 + R() * 6, R, { far: true, tint: ['#74907c', '#86a088', '#647e72'][i % 3] }); }
      // a outra margem da enseada
      for (let i = 0; i < 90; i++) { const z = -52 + R() * 104, x = 36 + R() * 14 + Math.sin(z * .09) * 5; if (i % 7) d.tree(x, z, 5 + R() * 6, R, { far: true, tint: ['#6e8a7a', '#809a86', '#5c766c'][i % 3] }); else d.palm(x - 3, z, 6 + R() * 3, R, { lean: -Math.PI / 2 }); }
      d.done(scene, false); }
    { const far = [];
      for (let i = 0; i < 26; i++) { const z = -52 + i * 4.2, x = 40 + Math.sin(z * .09) * 5; far.push(boulder(x, -.5, z, 6, 2 + R() * 2.5, 4, 600 + i, '#3a463c')); }
      far.push(ridge({ a0: .5, a1: Math.PI * 1.85, r: 66, w: 30, base: -2, h: 24, seed: 83, color: u => u > .6 ? '#3c4e48' : '#24342c' }), ridge({ a0: -.2, a1: Math.PI * 2 - .2, r: 112, w: 40, base: -4, h: 36, seed: 87, color: () => '#44585c', mat: 25 }));
      add(far, false); }
    this.seaU = sea(scene, { y: -.16, amp: .09, deep: [.008, .055, .055], shallow: [.035, .16, .14], horizon: [.22, .29, .33], foam: .14 });
    sky(scene, { top: [.055, .085, .17], low: [.34, .34, .42], cloud: [.46, .40, .50], shade: [.12, .14, .23], cover: .42, stars: .55, speed: .8, moon: { dir: [.34, .36, -.86], size: .085, col: [1.28, .72, .80], halo: [.34, .12, .20] } });
    // névoa baixa sobre a água e a mata, e insetos
    this.mist = motes(scene, { n: 150, box: [70, 2.2, 70], color: '#90a4ac', size: 3.2, vel: [.16, 0, .05], sway: .8, add: false, alpha: .05 });
    motes(scene, { n: 60, box: [34, 3, 34], color: '#c8e890', size: .03, vel: [0, .06, 0], sway: 1.1, alpha: .5 });
    this.movers.push(() => { G.uFog.value.set(16, 92, .86); this.afloat.forEach((m, i) => { m.position.y = -.14 + Math.sin(this.t * 1.1 + i * 1.7) * .06; m.rotation.x = Math.sin(this.t * .8 + i) * .07; }); });
  }
}
