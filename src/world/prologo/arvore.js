// A árvore gigante. TreeClimb: a subida por dentro do tronco oco, em degraus que a própria madeira fez, até o cogumelo dourado e a luz lá de cima.
// TreeCrown: o alto do tronco, para luta, com o que restou da parede em volta. Nas duas, a fase 1 é a árvore em chamas; a fase 0 apaga o fogo.
import * as THREE from 'three';
import { walk, SpiralTrail, START, END } from '../walk.js'; import { box, bit, cyl, ball, cone, bar, tube, pools, beam } from '../kit.js'; import { wedge } from '../descent.js'; import { tongues } from '../parlor.js'; import { prep, lights, G } from '../../render/cel.js'; import { V, rng, lerp, clamp, TAU } from '../../core/math.js';
import { Stage, LOOK, seaSky, darkSky, motes, fish, floor } from './stage.js'; import { shroom } from './floresta.js'; import { tuft } from './ponte.js';

const BARK = ['#4a3428', '#5a4030', '#3c2a24', '#654a34'], PALE = '#a4825c', HEART = '#8a6844', LEAF = ['#2f6a5c', '#3f8468', '#274a58', '#5c9a6a'], GOLD = '#ffd34a', FIRE = '#ff9a30';
const INSIDE = [LOOK([.95, .82, .62], [.30, .22, .32], [.13, .09, .19], [1.5, 1.05, .6], [.09, .055, .06]), LOOK([1.25, .68, .40], [.40, .15, .16], [.20, .06, .09], [2.2, .9, .35], [.22, .07, .03])];
const OUTSIDE = [LOOK([.80, .84, 1.02], [.30, .32, .52], [.14, .14, .30], [.9, 1.1, 1.7], [.11, .15, .30]), LOOK([1.25, .72, .48], [.40, .17, .20], [.20, .07, .11], [2.3, .95, .35], [.24, .08, .05])];

/** o cogumelo dourado */
function golden(x, y, z, s, R) { const g = shroom(x, z, 1.5 * s, .85 * s, R, { y, gills: '#fff2b0' }); const c = new THREE.Color(GOLD); for (const q of g) { const a = q.attributes.aColor, m = q.attributes.aMat; for (let i = 0; i < a.count; i++) { a.setXYZ(i, c.r, c.g, c.b); if (m.getX(i) !== 7) m.setX(i, 2); } } g.push(ball(.3 * s, x, y + 1.62 * s, z, '#ffe680', 7, 10, 1.6, .5, 1.6)); return g; }

/** o fogo de um cenário: chamas em cruz nos pontos dados e brasas no ar; sobe e desce com a fase */
function burning(A, scene, spots, light) {
  const list = spots.flatMap(([x, y, z, w, h], i) => { const a = Math.atan2(x, z), at = (i % 7) * .08; return [[x, y, z, a, w, h, at], [x, y, z, a + Math.PI / 2, w * .7, h * .8, at + .1]]; });
  const f = tongues(list); f.frustumCulled = false; scene.add(f);
  const embers = motes(scene, { n: 420, box: [30, 16, 30], y: -2, color: '#ffae4a', size: .07, vel: [.2, 1.7, 0], sway: .6, alpha: 0 });
  A.burn = 0; (A.movers ||= []).push(() => { const b = A.burn = clamp(A.k || 0); f.visible = b > .01; f.material.uniforms.k.value = b; embers.k.value = b; if (b > .01) light?.(b); });
}

class Up extends SpiralTrail {
  constructor(A, o) { super(A, o); this.rise = z => o.high * clamp((START - z) / (START - END)); }
  overlook(p) { return V(p.x * .2, 6.5, p.z * .2); }
}

export class TreeClimb extends walk(Stage) {
  get seed() { return 37; }
  get looks() { return INSIDE; }
  get dust() { return '#8a6a48'; }
  road(o) { return new Up(this, o); }
  trail() { return { R: 8, high: 19, half: () => 2.1, nooks: [[-30, 1, 2.2, 8]] }; }
  things() { this.accent = GOLD; this.view = V(0, 6, 0); return []; }
  setPhase(n, instant) { Stage.prototype.setPhase.call(this, n, instant); }
  resetTower() { super.resetTower(); this.setPhase(0, true); }
  lay(add, R, T) {
    const g = [], far = [], fire = [], H = T.rise(END), top = H + 16, DZ = .7;
    // os degraus: nós e raízes da própria madeira
    for (let z = START + 7, i = 0; z > END - 7; z -= DZ, i++) {
      const c = z - DZ / 2, y = T.rise(clamp(c, END, START)), a = T.angle(z) - .004, b = T.angle(z - DZ) + .004, out = T.radius(c, 1), inn = T.radius(c, -1, .3);
      g.push(wedge(a, b, inn, out + 1.6, y, .5, i % 3 ? PALE : HEART, 2));
      if (i % 2 === 0) { const p = T.point(c, inn + .15), q = T.point(c - 2, T.radius(c - 2, -1, .15)); g.push(bar(V(p.x, y - .15, p.z), V(q.x, T.rise(clamp(c - 2, END, START)) - .15, q.z), .24, .2, BARK[i % 3], 2, 6)); }
      if (i % 7 === 3) { const p = T.point(c, inn + .1); g.push(bar(V(p.x, y - .3, p.z), V(p.x * .72, y - 2 - R() * 3, p.z * .72), .11, .02, BARK[1], 2, 5)); }
    }
    // o tronco por dentro: gomos de casca, costelas tortas e algumas fendas por onde entra a luz
    for (let k = 0; k < 44; k++) {
      const a = k / 44 * TAU, b = a + TAU / 44 + .004, r = 12.4 + Math.sin(k * 2.7) * .5;
      for (let y = -4; y < top; y += 3.2) { const hole = (k % 11 === 4) && y > 3 && Math.sin(y * .7 + k) > .1; if (!hole) far.push(wedge(a, b, r + R() * .25, r + 1.6, y + 3.21, 3.21, BARK[(k + (y > H ? 1 : 0)) % 3], 2)); }
      if (k % 2 === 0) { const pts = []; for (let y = -4; y <= top + 2; y += 6) { const q = a + Math.sin(y * .21 + k) * .09; pts.push(V(Math.sin(q) * (r - .05), y, Math.cos(q) * (r - .05))); } far.push(tube(pts, t => .28 + .14 * Math.sin(t * 9 + k), BARK[3], 2, 24, 5)); }
    }
    far.push(prep(floor(13.5, 0, 0, -6), '#241812', 2));
    // orelhas-de-pau e cogumelinhos acesos pela parede
    const C = ['#ff9ad0', '#5fd8ff', '#b88cff', '#7fffd0'];
    for (let i = 0; i < 90; i++) { const z = START + 6 - R() * 116, y = T.rise(clamp(z, END, START)) + .4 + R() * 3.5, a = T.angle(z) + R() * .3, r = 11.9; const p = V(Math.sin(a) * r, y, Math.cos(a) * r), w = .3 + R() * .6; g.push(bit(new THREE.SphereGeometry(w, 9, 4, 0, TAU, 0, Math.PI / 2), i % 3 ? '#d89a62' : '#b47ca0', 2, p.x, p.y, p.z, 0, 0, 0, 1, .4, 1), bit(new THREE.CircleGeometry(w * .55, 9).rotateX(Math.PI / 2), C[i % 4], 7, p.x, p.y - .01, p.z)); }
    // o cogumelo dourado no nicho, e a saída para o alto
    { const p = T.point(-30, T.radius(-30, 1, -.7)), y = T.rise(-30); g.push(...golden(p.x, y, p.z, 1.2, R)); add(pools([[p.x, p.z, 2.6, [.36, .25, .05]]], y + .05), false); }
    { const p = T.point(END - 2), a = T.angle(END - 2), y = H; for (const s of [-1.5, 1.5]) { const q = T.point(END - 2, T.radius(END - 2, 0) + s * 1.7); g.push(bar(V(q.x, y - .3, q.z), V(q.x, y + 3.4, q.z), .45, .3, BARK[1], 2, 7)); } this.scene.add(beam(V(p.x * .7, y + 12, p.z * .7), V(p.x, y - .5, p.z), .8, 2.6, [.20, .20, .24])); }
    for (let i = 0; i < 30; i++) { const a = R() * TAU, d = 8 + R() * 4, y = top - 4 + R() * 6; g.push(...tuft(Math.sin(a) * d, y, Math.cos(a) * d, 1 + R(), R, LEAF)); }
    // o que pega fogo
    for (let i = 0; i < 70; i++) { const z = START + 4 - i * 1.55, y = T.rise(clamp(z, END, START)); if (i % 2) { const a = T.angle(z), r = 11.6; fire.push([Math.sin(a) * r, y - 1 + R() * 3, Math.cos(a) * r, .7 + R() * .6, 2 + R() * 3]); } else { const p = T.point(z, T.radius(z, i % 4 ? 1 : -1, i % 4 ? .7 : .45)); fire.push([p.x, y - .1, p.z, .3 + R() * .25, .7 + R() * .9]); } }
    add(g); add(far, false);
    add(pools([[0, 0, 5, [.12, .09, .04]]], -5.9), false); this.scene.add(beam(V(3, top + 6, -2), V(-1, -6, 1), 2, 6, [.09, .08, .06]));
    darkSky(this.scene, '#10202e'); motes(this.scene, { n: 200, box: [20, 12, 20], color: '#ffe8a0', size: .04, vel: [0, .18, 0], sway: .7 });
    burning(this, this.scene, fire, b => { const P = this.track, z = P.was ?? START, a = P.angle(z), L = lights.pool[3]; L.life = L.max = 1; L.r = 16; L.pos.set(Math.sin(a) * 10, 2.5, Math.cos(a) * 10); L.col.setRGB(1.3, .5, .14).multiplyScalar(b * (.85 + .15 * Math.sin(this.t * 13) * Math.sin(this.t * 5.1))); });
  }
  lift(z) { const y = this.track.rise(z); this.scene.position.y = -y; G.uShift.value = -y; if (Math.abs(y - (this.at_ ?? 99)) > .3) { this.at_ = y; this.shadowDirty = true; } this.shade.z = 0; }
}

export class TreeCrown extends Stage {
  get looks() { return OUTSIDE; }
  get dust() { return '#8a6a48'; }
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(39), g = [], far = [], fire = [], near = [];
    // o chão: o miolo do tronco, com os anéis da madeira
    g.push(prep(floor(13.2, 0, 0, -.02), PALE, 2));
    for (let i = 1; i < 11; i++) { const r = i * 1.15 + R() * .3; g.push(prep(new THREE.RingGeometry(r, r + .09 + R() * .1, 80).rotateX(-Math.PI / 2).toNonIndexed().translate((R() - .5) * .2, .005 + i * .0004, (R() - .5) * .2), HEART, 2)); }
    for (let i = 0; i < 16; i++) { const a = R() * TAU, l = 2 + R() * 5, r = 4 + R() * 4; g.push(box(.05, .012, l, Math.sin(a) * r, .012, Math.cos(a) * r, BARK[0], 2, a)); }
    // o tronco para baixo e a borda lascada
    far.push(prep(new THREE.CylinderGeometry(13.4, 17, 50, 40, 1, true).toNonIndexed().translate(0, -25, 0), BARK[0], 2));
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; far.push(tube([V(Math.sin(a) * 17, -40, Math.cos(a) * 17), V(Math.sin(a + .06) * 14.2, -14, Math.cos(a + .06) * 14.2), V(Math.sin(a) * 13.3, .1, Math.cos(a) * 13.3)], t => .75 - t * .3, BARK[i % 4], 2, 8, 6)); near.push(cone(.35 + R() * .3, .4 + R() * 1.0, Math.sin(a) * 13.1, -.1, Math.cos(a) * 13.1, BARK[(i + 1) % 4], 2, 5)); }
    // o que restou da parede, atrás e dos lados: dá para quem luta ficar nela
    for (let i = 0; i < 34; i++) { const a = Math.PI + (i / 33 - .5) * 3.5, h = 2.5 + Math.abs(Math.sin(i * 1.7)) * 5.5 + (Math.abs(i - 16) < 8 ? 2.5 : 0), r = 13.6; near.push(wedge(a - .057, a + .057, r, r + 1.1 + R() * .4, h, h + .3, BARK[i % 3], 2), cone(.55, 1 + R() * 2, Math.sin(a) * (r + .6), h - .1, Math.cos(a) * (r + .6), BARK[3], 2, 5)); if (i % 3 === 0) near.push(tube([V(Math.sin(a) * 13.5, 0, Math.cos(a) * 13.5), V(Math.sin(a + .08) * 13.45, h * .55, Math.cos(a + .08) * 13.45), V(Math.sin(a) * 13.8, h + .6, Math.cos(a) * 13.8)], t => .32 - t * .15, BARK[3], 2, 12, 6)); if (i % 2) fire.push([Math.sin(a) * 13.3, h * R() * .6, Math.cos(a) * 13.3, .8 + R() * .7, 2.4 + R() * 3]); fire.push([Math.sin(a) * 14, h - .3, Math.cos(a) * 14, .6 + R() * .5, 1.6 + R() * 2]); }
    for (let i = 0; i < 26; i++) { const a = R() * TAU, r = 13.1 + R() * .4; fire.push([Math.sin(a) * r, -.2, Math.cos(a) * r, .4 + R() * .4, 1 + R() * 1.4]); }
    // galhos com folhas
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .3, y = -3 + R() * 10, l = 20 + R() * 9, e = V(Math.sin(a + .2) * l, y + 3 + R() * 4, Math.cos(a + .2) * l); far.push(tube([V(Math.sin(a) * 13.6, y - 2, Math.cos(a) * 13.6), V(Math.sin(a + .1) * (l * .8), y + 1, Math.cos(a + .1) * (l * .8)), e], t => .9 - t * .75, BARK[i % 3], 2, 14, 7)); for (let k = 0; k < 4; k++) g.push(...tuft(e.x + (R() - .5) * 4, e.y + (R() - .3) * 2, e.z + (R() - .5) * 4, 1.4 + R(), R, LEAF)); fire.push([e.x, e.y - .5, e.z, 1.6, 4]); }
    near.push(...golden(-11.2, 0, -7.2, 1.3, R));
    // lá embaixo, a floresta de cogumelos
    const C = ['#8d3b52', '#6b3f8e', '#35528f', '#a5483f'], GL = ['#ff9ad0', '#5fd8ff', '#b88cff', '#7fffd0'];
    far.push(prep(floor(140, 0, 0, -38), '#1b1a3a', 2));
    for (let i = 0; i < 260; i++) { const a = R() * TAU, d = 20 + R() * 75, x = Math.sin(a) * d, z = Math.cos(a) * d, r = 1.2 + R() * 2.6, y = -35 + R() * 8; far.push(bit(new THREE.SphereGeometry(r, 9, 4, 0, TAU, 0, Math.PI / 2), C[i % 4], 2, x, y, z, 0, 0, 0, 1, .55, 1)); if (i % 3 === 0) far.push(ball(r * .22, x, y + r * .6, z, GL[i % 4 | 0], 7, 5)); }
    add(g); add(far, false); this.ring(near);
    add(pools([[-11.2, -7.2, 3.4, [.34, .24, .05]]], .03), false);
    seaSky(scene, { top: [.20, .42, .66], deep: [.035, .05, .14], frame: .8 }); const swim = fish(this, scene, { n: 40, y: [8, 36], r: [34, 48], color: '#0e1c36' }); this.movers.push(swim);
    motes(scene, { n: 200, box: [34, 14, 34], color: '#c8f0a0', size: .05, vel: [.15, .1, 0], sway: 1.4 });
    burning(this, scene, fire, b => { for (const [i, x, z] of [[3, -9, -9], [2, 9, -9]]) { const L = lights.pool[i]; L.life = L.max = 1; L.r = 20; L.pos.set(x, 3, z); L.col.setRGB(1.3, .5, .14).multiplyScalar(b * (.85 + .15 * Math.sin(this.t * 13 + i) * Math.sin(this.t * 5.1))); } });
  }
}
