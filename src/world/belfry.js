// The roof of the town hall of Appel-Kai, under its clock: a round leaded terrace with the city all round it, far below. Phase 0 is the end of the afternoon; in the second phase the sky closes.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, box } from './arena.js'; import { celEnv, G } from '../render/cel.js'; import { V, rng, TAU } from '../core/math.js'; import { bit, cyl, turn } from './kit.js'; import { Kai } from './kai.js';
const STONE = '#c9bda6', PALE = '#e6dcc4', DARK = '#8d8070', IRON = '#2c3038', TEAL = '#1f7a80', IVORY = '#efe6cf', GOLD = '#d3a84c', GLASS = '#33465e', R0 = 11.5;
export class Belfry extends Arena {
  build(scene) {
    this.R = R0; this.bare = 1; this.camR = 14.5; this.t = 0; this.shade = V(0, 0, 0); const mat = this.mat = celEnv(), R = rng(31), add = (list, sh = true) => { const m = new THREE.Mesh(mergeGeometries(list), mat); if (sh) m.layers.enable(1); scene.add(m); return m; };
    const g = [cyl(R0 + 1.1, R0 + 1.1, 11, 0, -11.06, 0, '#d8c8a4', 0, 48), cyl(R0 + 1.5, R0 + 1.5, .34, 0, -.34, 0, PALE, 0, 48), cyl(.1, .1, .02, 0, 0, 0, DARK)];
    // the floor: rings of slabs round a bronze star
    for (let k = 1; k <= 9; k++) { const r = k * 1.3 - .6, n = Math.round(TAU * r / 1.3); for (let i = 0; i < n; i++) { const a = (i + (k % 2) * .5) / n * TAU; g.push(box(TAU * r / n - .05, .05, 1.24, Math.sin(a) * r, -.03 + R() * .006, Math.cos(a) * r, ['#8d8478', '#989084', '#857d74', '#a0978a'][R() * 4 | 0], 0, a)); } }
    for (let i = 0; i < 8; i++) g.push(box(.3, .02, i % 2 ? 1.6 : 2.8, Math.sin(i / 8 * TAU) * (i % 2 ? .8 : 1.4), .008, Math.cos(i / 8 * TAU) * (i % 2 ? .8 : 1.4), GOLD, 4, i / 8 * TAU));
    // the parapet, with its posts and lamps
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU, r = R0 + .75, x = Math.sin(a) * r, z = Math.cos(a) * r; g.push(cyl(.12, .09, .62, x, 0, z, STONE, 0, 8), box(TAU * r / 56 + .06, .14, .42, x, .7, z, PALE, 0, a)); if (i % 7 === 3) g.push(box(.55, 1.15, .55, x, .57, z, STONE, 0, a), bit(new THREE.SphereGeometry(.24, 10, 8), '#e8dcb8', 2, x, 1.36, z)); }
    add(g);
    // the clock tower behind, to the north
    { const z = -R0 - 5.5, t = [box(8, 15, 8, 0, 4, z, '#e0cfa8'), box(9, .7, 9, 0, 11.6, z, PALE), box(8.6, .5, 8.6, 0, 3.2, z, PALE), bit(new THREE.CylinderGeometry(2.5, 2.5, .25, 30).rotateX(Math.PI / 2), GOLD, 4, 0, 7.6, z + 4.05), bit(new THREE.CircleGeometry(2.15, 30), IVORY, 5, 0, 7.6, z + 4.19), bit(new THREE.SphereGeometry(4.2, 22, 10, 0, TAU, 0, Math.PI / 2), '#4f8a86', 0, 0, 11.9, z), cyl(.12, .07, 4, 0, 16, z, GOLD, 4, 6), box(1.8, 1.1, .05, .95, 19.4, z, TEAL, 5), box(2.2, 2.8, .2, 0, 1.4, z + 4.02, '#40313c', 2)];
      for (let i = 0; i < 12; i++) t.push(bit(new THREE.BoxGeometry(.12, i % 3 ? .28 : .56, .05).translate(0, 1.75, 0).rotateZ(i / 12 * TAU), IRON, 2, 0, 7.6, z + 4.22)); t.push(bit(new THREE.BoxGeometry(.17, 1.6, .05).translate(0, .66, 0).rotateZ(-.3), IRON, 2, 0, 7.6, z + 4.25), bit(new THREE.BoxGeometry(.22, 1.1, .05).translate(0, .42, 0).rotateZ(1.25), IRON, 2, 0, 7.6, z + 4.27));
      for (const s of [-1, 1]) t.push(box(1.4, 4.4, .05, s * 3, 5, z + 4.06, TEAL, 5), box(1.4, .3, .06, s * 3, 3.6, z + 4.08, IVORY, 5), box(1.7, .12, .12, s * 3, 7.25, z + 4.08, GOLD, 4)); add(t); }
    // the city, far below, and the river
    { const c = [box(300, 1, 300, 0, -23, 0, '#6e675f')]; const WALL = ['#d9a86a', '#c98d74', '#e2cfa2', '#a9bda8', '#c7b4c0', '#b9c4cf', '#d8bf98'], TILE = ['#8a5246', '#56687a'];
      for (let i = 0; i < 260; i++) { const a = R() * TAU, d = 20 + R() * R() * 75, x = Math.sin(a) * d, z = Math.cos(a) * d; if (x < -34 && x > -52) continue; const h = 5 + R() * 9, w = 4 + R() * 6, dd = 4 + R() * 6, top = -22.5 + h; c.push(box(w, h, dd, x, -22.5 + h / 2, z, WALL[R() * 7 | 0]), bit(new THREE.ConeGeometry(.74, 1, 4).rotateY(Math.PI / 4).scale(w, 1.8 + R() * 2, dd), TILE[R() * 2 | 0], 0, x, top + 1.1, z)); for (let k = -1; k <= 1; k++) c.push(box(.9, 1.1, .1, x + k * w * .3, top - 1.8, z + dd / 2 + .02, GLASS, 2)); if (i % 31 === 0) c.push(box(3, 18, 3, x + 5, -13, z, STONE), bit(new THREE.ConeGeometry(2.4, 6, 8), '#4f8a86', 2, x + 5, -1, z)); }
      c.push(box(18, .2, 300, -43, -22.3, 0, '#3e7c84')); for (let i = 0; i < 50; i++) c.push(box(6, .06, .5, -48 + i * 13 % 11, -22.17, -140 + i * 5.6, '#8fc4c8')); add(c, false); }
    this.sky(); this.phase = 0;
  }
  setPhase(n, instant) { this.phase = n; this.target = .45 + Math.min(1, n) * .55; if (instant) { G.uPhase.value = this.target; G.uCrack.value = 0; this.shadowDirty = true; } }
  /** the sky clears again, once he is free */
  dawn() { this.target = 0; }
  resetTower() { }
}
Belfry.prototype.sky = Kai.prototype.sky; Belfry.prototype.update = Kai.prototype.update;
