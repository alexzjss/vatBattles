// C01. A vila fantasma: casas de tábua sem telhado, portas penduradas, a praça de terra com o poço seco e a neblina baixa. Fim de tarde encoberto.
import { THREE, LOOK, motes, floor, box, bit, cyl, bar, rock, prep, V, rng, TAU, sky, ridge, deadTree, pine } from '../ato1b/comum.js';
import { Ringue, mist } from './comum.js';

const WOOD = ['#6d5a48', '#5c4c3e', '#7a6650', '#665648', '#514336'], DARK = '#3b302a', STONE = ['#7c7872', '#6a6660', '#8a857c'];

/** uma casa abandonada, a frente virada para +z, depois posta em (x, z) e girada ry */
function house(R, { x, z, ry, w = 5.5, d = 4.6, h = 3.2, door = true }) {
  const g = [], wood = () => WOOD[R() * WOOD.length | 0], step = .34;
  const side = (len, at, holes, gable) => {
    for (let u = -len / 2 + step / 2; u < len / 2; u += step) {
      const top = h + (gable ? (1 - Math.abs(u) / (len / 2)) * 1.3 * (R() < .45 ? R() * .5 : 1) : 0) - R() * R() * (R() < .16 ? 2.2 : .5), c = wood(), lean = R() < .04 ? (R() - .5) * .22 : 0;
      let from = 0; const cuts = holes.filter(q => u > q[0] && u < q[1]);
      for (const [, , y0, y1] of cuts) { if (y0 - from > .05) g.push(at(u, (from + y0) / 2, y0 - from, c, 0)); from = y1; }
      if (R() < .03) continue; // uma tábua que já caiu
      if (top - from > .1) g.push(at(u, (from + top) / 2, top - from, c, lean));
    }
  };
  const front = (u, y, l, c, t) => box(step * .9, l, .1, u, y, d / 2, c, 0, 0, t), back = (u, y, l, c, t) => box(step * .9, l, .1, u, y, -d / 2, c, 0, 0, t);
  const wall = s => (u, y, l, c, t) => box(.1, l, step * .9, s * w / 2, y, u, c, 0, 0, 0, t);
  const win = u => [u - .5, u + .5, 1.15, 2.15];
  side(w, front, [...(door ? [[-.65, .65, 0, 2.3]] : []), win(-w * .32), win(w * .32)], true);
  side(w, back, [win((R() - .5) * 2)], true); side(d, wall(-1), [win(0)]); side(d, wall(1), R() < .5 ? [win(0)] : []);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(box(.2, h + R() * .3, .2, sx * w / 2, h / 2, sz * d / 2, DARK, 0));
  g.push(box(w + .2, .16, .16, 0, h, d / 2, DARK, 0), box(w + .2, .16, .16, 0, h, -d / 2, DARK, 0), box(.16, .16, d, -w / 2, h, 0, DARK, 0), box(.16, .16, d, w / 2, h, 0, DARK, 0));
  // o que sobrou do telhado: caibros nus, a cumeeira partida e um ou outro caído para dentro
  const ridgeY = h + 1.3;
  g.push(bar(V(0, ridgeY, -d / 2), V(0, ridgeY - (R() < .5 ? .9 : .05), d / 2 * (R() < .5 ? .3 : 1)), .08, .08, DARK, 0, 5));
  for (let i = 0; i < 5; i++) { const zz = -d / 2 + d * i / 4; for (const s of [-1, 1]) if (R() < .7) { const fallen = R() < .15; g.push(bar(V(s * (w / 2 + .2), h - .05, zz), fallen ? V(s * .6, h - 1.6 - R(), zz + (R() - .5)) : V(0, ridgeY, zz), .06, .06, wood(), 0, 5)); } }
  if (door) { // a porta presa por uma dobradiça só
    const tilt = .16 + R() * .2, sw = .5 + R() * .9, door_ = [];
    for (let i = 0; i < 4; i++) door_.push(box(.28, 2.1 - R() * .2, .08, i * .3 + .15, 1.05, 0, WOOD[i % 2], 0));
    door_.push(box(1.2, .14, .1, .6, .4, .02, DARK, 0), box(1.2, .14, .1, .6, 1.7, .02, DARK, 0));
    const M = new THREE.Matrix4().compose(V(-.62, .12, d / 2 + .1), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -sw, -tilt)), V(1, 1, 1));
    for (const q of door_) { q.applyMatrix4(M); g.push(q); }
  }
  // degrau e alpendre
  g.push(box(w * .9, .14, 1.1, 0, .07, d / 2 + .65, DARK, 0));
  if (R() < .55) { for (const s of [-1, 1]) g.push(bar(V(s * w * .42, 0, d / 2 + 1.2), V(s * w * .42 + (R() - .5) * .3, 2.5, d / 2 + 1.2), .08, .07, DARK, 0, 5)); g.push(bar(V(-w * .42, 2.5, d / 2 + 1.2), V(w * .42, 2.5 - R() * .7, d / 2 + 1.2), .08, .08, DARK, 0, 5)); }
  const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); for (const q of g) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); }
  return g;
}

export class VilaFantasma extends Ringue {
  get looks() { return [LOOK([.86, .86, .88], [.40, .42, .50], [.22, .23, .30], [.95, .98, 1.1], [.44, .47, .50])]; }
  get dust() { return '#8a8078'; }
  build(scene) {
    this.begin(scene, 13); const add = this.add, R = rng(211), g = [], near = [], far = [];
    add(new THREE.Mesh(prep(floor(120, 0, 0, -.012, 64), '#736456', 9), this.mat), false);
    add(new THREE.Mesh(prep(floor(12.5, 0, 0, 0, 64), '#7a6b5c', 9), this.mat), false);
    // o poço seco, na beira da praça
    const wx = -10.2, wz = -9.4; this.poco = V(wx, 0, wz); this.stops = [[wx, wz, 1.25]];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const a = (i + j % 2 * .5) / 16 * TAU; g.push(box(.42 - R() * .04, .24, .3, wx + Math.sin(a) * 1.02, .13 + j * .245, wz + Math.cos(a) * 1.02, STONE[R() * 3 | 0], 0, a + (R() - .5) * .06)); }
    add([prep(floor(.92, 0, 0, .06, 24), '#141012', 2).translate(wx, 0, wz)], false);
    for (const s of [-1, 1]) g.push(bar(V(wx + s * .98, .4, wz), V(wx + s * 1.02, 2.5, wz), .09, .08, DARK, 0, 6));
    g.push(bar(V(wx - 1.3, 2.45, wz), V(wx + 1.3, 2.38, wz), .07, .07, WOOD[0], 0, 6), bar(V(wx + .1, 2.4, wz), V(wx + .16, 1.35, wz + .05), .015, .015, '#8a7a5a', 2, 4));
    g.push(bit(new THREE.CylinderGeometry(.24, .2, .34, 10, 1, true), DARK, 0, wx + 1.7, .2, wz + .8, 0, 0, 1.35), bit(new THREE.TorusGeometry(.22, .02, 5, 12), '#4a4440', 4, wx + 1.55, .2, wz + .8, 1.57, 0, 1.35));
    // as casas em volta da praça, com quatro ruas entre elas
    this.entradas = [0, 1, 2, 3].map(i => { const a = i * TAU / 4 + TAU / 8; return { entrada: V(Math.sin(a) * 12, 0, Math.cos(a) * 12), origem: V(Math.sin(a) * 24, 0, Math.cos(a) * 24) }; });
    for (let q = 0; q < 4; q++) for (let k = -1; k <= 1; k++) { const a = q * TAU / 4 + k * .43 + (R() - .5) * .05, d = 16.8 + Math.abs(k) * 1.6 + R(); near.push(...house(R, { x: Math.sin(a) * d, z: Math.cos(a) * d, ry: a + Math.PI + (R() - .5) * .16, w: 4.8 + R() * 1.8, h: 2.9 + R() * .9 + (k === 0 && q === 2 ? 1.4 : 0), d: 4.2 + R() })); }
    // as ruas de trás
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + R() * .12, d = 29 + R() * 11; far.push(...house(R, { x: Math.sin(a) * d, z: Math.cos(a) * d, ry: a + Math.PI + (R() - .5) * .8, w: 4 + R() * 2.5, h: 2.6 + R() * 1.6, door: R() < .5 })); }
    // cercas quebradas, tábuas no chão, pedras e mato seco: tudo fora do ringue, menos o que é rasteiro
    for (let q = 0; q < 4; q++) for (let i = 0; i < 8; i++) { const a = q * TAU / 4 + (i - 3.5) * .085, d = 14.6, at = (j, y) => { const b = a + j * .085; return V(Math.sin(b) * d, y, Math.cos(b) * d); }; const h = .75 + R() * .2; near.push(bar(at(0, -.05), at((R() - .5) * .3, h), .06, .05, WOOD[i % 5], 0, 5)); if (i < 7) for (const y of [.35, .62]) if (R() < .7) near.push(bar(at(0, y + (R() - .5) * .1), at(1, R() < .18 ? .03 : y + (R() - .5) * .12), .028, .028, DARK, 0, 4)); }
    for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 7 + R() * 9; g.push(box(.14, .035, .5 + R() * 1.2, Math.sin(a) * d, .018, Math.cos(a) * d, WOOD[i % 5], 0, R() * TAU)); }
    for (let i = 0; i < 900; i++) { const a = R() * TAU, d = i < 80 ? 3 + R() * 9 : 12.4 + R() * R() * 20, x = Math.sin(a) * d, z = Math.cos(a) * d, k = i < 80 ? .4 : 1; for (let j = 0; j < 3; j++) g.push(bit(new THREE.ConeGeometry(.022, (.18 + R() * .34) * k, 3), R() < .5 ? '#8a7c58' : '#6e6446', 2, x + (R() - .5) * .3, .08 * k, z + (R() - .5) * .3, R() * 6, (R() - .5) * .9, (R() - .5) * .9)); }
    // uma carroça tombada
    { const c = []; for (let i = 0; i < 5; i++) c.push(box(.3, .08, 2.4, -.64 + i * .32, .9, 0, WOOD[i], 0)); for (const s of [-1, 1]) c.push(box(.08, .45, 2.4, s * .82, 1.1, 0, DARK, 0), bit(new THREE.TorusGeometry(.6, .06, 6, 18), DARK, 0, s * .95, .62, s > 0 ? .6 : -.5, Math.PI / 2, 0, s > 0 ? .25 : 0)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) c.push(bar(V(s * .95, .62 - .58, s > 0 ? .6 : -.5), V(s * .95, .62 + .58, s > 0 ? .6 : -.5), .025, .025, WOOD[1], 0, 4).translate(0, -.62, s > 0 ? -.6 : .5).rotateX(i * Math.PI / 4).translate(0, .62, s > 0 ? .6 : -.5)); c.push(bar(V(0, .75, 1.2), V(.3, .05, 3), .06, .05, DARK, 0, 5)); const M = new THREE.Matrix4().compose(V(11.4, -.1, -8.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -.9, .18)), V(1, 1, 1)); for (const q of c) { q.applyMatrix4(M); near.push(q); } this.stops.push([11.4, -8.6, 1.4]); }
    for (let i = 0; i < 34; i++) { const a = R() * TAU, d = 24 + R() * 22; far.push(...deadTree(Math.sin(a) * d, Math.cos(a) * d, 5 + R() * 5, R, { c: '#453a34' })); }
    for (let i = 0; i < 160; i++) { const a = R() * TAU, d = 46 + R() * 22; far.push(...pine(Math.sin(a) * d, Math.cos(a) * d, 6 + R() * 7, R, { c: '#2c3832' })); }
    far.push(ridge({ r: 92, w: 36, base: -4, h: 30, seed: 41, color: () => '#59606a' }), ridge({ r: 140, w: 44, base: -4, h: 46, seed: 17, color: () => '#7a828e' }));
    add(g); add(far, false); this.ring(near);
    const fog = []; for (let i = 0; i < 110; i++) { const a = R() * TAU, d = 10 + R() * R() * 30; fog.push([Math.sin(a) * d, .35 + R() * .5, Math.cos(a) * d, 5 + R() * 8]); }
    mist(scene, fog, '#9aa0a6', .34);
    sky(scene, { top: [.34, .37, .43], low: [.62, .62, .63], cloud: [.70, .69, .69], shade: [.33, .35, .42], cover: .92 });
    motes(scene, { n: 90, box: [26, 7, 26], color: '#b0a89c', size: .026, vel: [.35, -.05, .1], sway: 1.3, add: false, alpha: .55 });
  }
}
