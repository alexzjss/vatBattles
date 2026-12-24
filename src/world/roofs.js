// The roofs of Appel-Kai, at the end of the afternoon: a course of houses with streets between them, a wide terrace halfway and the town hall tower at the end. Everything walkable is at height 0; the street is far below.
// The course runs towards -z. ROOFS, CHIMNEYS and WALLS are what combat/chase.js holds the runner to; track.hold is handed over to it, as arenas with a track do (see descent.js).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, box } from './arena.js'; import { celEnv, G } from '../render/cel.js'; import { V, rng } from '../core/math.js'; import { bit, cyl } from './kit.js'; import { Kai, hall } from './kai.js';
/** [length, the street after it, middle, half width] */
const PLAN = [[24, 3.0, 0, 4.2], [16, 3.2, 0, 3.8], [18, 3.4, 1.6, 3.8], [22, 3.2, .4, 4.4], [18, 3.4, -1.0, 4.0], [28, 3.2, 0, 7.4], [17, 3.4, -1.8, 3.8], [22, 3.2, 0, 4.4], [18, 3.6, 1.2, 3.8], [18, 7.0, 0, 4.2], [22, 0, 0, 7.6]];
export const ROOFS = (() => { let z = 8; return PLAN.map(([len, gap, x, half]) => { const r = { z0: z, z1: z - len, x, half, gap }; z -= len + gap; return r; }); })();
export const TERRACE = 5, LAST = ROOFS.length - 1;
const on = (i, t, dx) => [ROOFS[i].x + dx, ROOFS[i].z0 - t];
/** stacks to go round: [x, z, radius] */
export const CHIMNEYS = [[...on(1, 9, -1.4), .7], [...on(2, 7, 1.2), .7], [...on(3, 6, -1.8), .75], [...on(3, 11, 1.6), .75], [...on(3, 16, -.4), .75], [...on(5, 9, -3.6), .8], [...on(5, 18, 3.4), .8], [...on(6, 8, .8), .7], [...on(7, 7, 1.8), .75], [...on(7, 12, -1.6), .75], [...on(8, 9, -.6), .7]];
/** low walls across a roof, to hop with a dodge: [roof, z] */
export const WALLS = [[4, ROOFS[4].z0 - 9], [7, ROOFS[7].z0 - 16], [8, ROOFS[8].z0 - 13]];
const STONE = '#c9bda6', PALE = '#e6dcc4', DARK = '#8d8070', IRON = '#2c3038', TEAL = '#1f7a80', IVORY = '#efe6cf', GLASS = '#33465e', BRICK = '#a0604e';
const WALL = ['#d9a86a', '#c98d74', '#e2cfa2', '#a9bda8', '#c7b4c0', '#b9c4cf', '#d8bf98'], TILE = [['#8a5246', '#96604f', '#7d4a42', '#8f584a'], ['#56687a', '#617386', '#4d5e70', '#5b6d80'], ['#8d8478', '#989084', '#857d74', '#a0978a']];
function stack(g, x, z, r) { const w = r * 1.35; g.push(box(w, 1.7, w, x, .85, z, BRICK), box(w + .2, .18, w + .2, x, 1.78, z, DARK)); for (const s of [-.25, .25]) g.push(cyl(.14, .12, .5, x + s * w, 1.86, z, '#3a2e2a', 2, 8)); }
function house(r, i) {
  const g = [], R = rng(60 + i), len = r.z0 - r.z1, zc = (r.z0 + r.z1) / 2, W = r.half * 2 + 1.1, c = WALL[i * 3 % 7], tile = TILE[i === TERRACE || i === LAST ? 2 : i % 2];
  g.push(box(W, 10, len, r.x, -5.06, zc, c), box(W + .5, .3, len + .1, r.x, -.3, zc, PALE), box(W + .2, .2, len, r.x, -3.6, zc, PALE));
  const nx = Math.round(W / 1.1), nz = Math.round(len / 1.0); for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) g.push(box(W / nx - .04, .05, len / nz - .04, r.x - W / 2 + (a + .5) * W / nx, -.035 + R() * .008, r.z1 + (b + .5) * len / nz, tile[R() * 4 | 0]));
  // the two ends over the street, pale so that the edge is seen in time, and the low parapets at the sides
  for (const z of [r.z0 - .2, r.z1 + .2]) g.push(box(W + .1, .08, .4, r.x, .035, z, PALE)); for (const s of [-1, 1]) { g.push(box(.28, .42, len - .5, r.x + s * (W / 2 - .1), .21, zc, DARK), box(.4, .09, len - .4, r.x + s * (W / 2 - .1), .47, zc, PALE)); }
  for (const [z, face] of [[r.z0, 1], [r.z1, -1]]) for (const y of [-2.0, -5.2, -8.0]) for (let x = -r.half + .9; x <= r.half - .5; x += 2.1) { g.push(box(1.1, 1.6, .1, r.x + x, y, z + face * .04, PALE), box(.86, 1.36, .12, r.x + x, y, z + face * .05, R() < .25 ? '#d9b27a' : GLASS, 2), box(.06, 1.36, .14, r.x + x, y, z + face * .06, IVORY, 2)); }
  for (const s of [-1, 1]) for (const y of [-2.0, -5.2]) for (let z = r.z1 + 1.6; z < r.z0 - 1; z += 2.6) g.push(box(.1, 1.6, 1.1, r.x + s * (W / 2 + .01), y, z, PALE), box(.12, 1.36, .86, r.x + s * (W / 2 + .02), y, z, GLASS, 2));
  // beside the runway: a lower wing with a pitched roof, washing, a weathervane
  if (i !== LAST) for (const s of [-1, 1]) { const x = r.x + s * (W / 2 + 2.2); g.push(box(3.6, 7.5, len * .7, x, -6, zc + (R() - .5) * 3, WALL[(i * 3 + 2 + (s > 0 ? 1 : 0)) % 7])); g.push(bit(new THREE.CylinderGeometry(2.3, 2.3, len * .7, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1.05, .55, 1), TILE[(i + (s > 0 ? 0 : 1)) % 2][0], 0, x, -1.62, zc)); }
  if (i % 3 === 1) { const x = r.x - W / 2 - .5; for (const z of [zc - 3, zc + 3]) g.push(cyl(.05, .05, 2.2, x, 0, z, IRON, 4, 6)); g.push(box(.03, .03, 6, x, 2.15, zc, IRON, 4)); for (let k = 0; k < 5; k++) g.push(box(.05, .6 + R() * .4, .7, x, 1.7, zc - 2.2 + k * 1.1, [IVORY, '#b8485a', TEAL, '#d9b27a'][R() * 4 | 0], 5)); }
  { const x = r.x + W / 2 - .3, z = r.z1 + 2; g.push(cyl(.04, .03, 1.9, x, .4, z, IRON, 4, 6), box(.05, .05, .8, x, 2.1, z, IRON, 4), bit(new THREE.ConeGeometry(.14, .34, 4).rotateX(Math.PI / 2), '#d3a84c', 4, x, 2.1, z + .5), box(.04, .34, .5, x, 2.45, z - .15, TEAL, 5)); }
  if (i === TERRACE) for (const s of [-1, 1]) for (let z = r.z1 + 3; z < r.z0; z += 7) g.push(cyl(.08, .06, 2.4, r.x + s * (r.half + .2), .4, z, IRON, 4, 8), bit(new THREE.SphereGeometry(.2, 10, 8), '#e8dcb8', 2, r.x + s * (r.half + .2), 2.95, z));
  return mergeGeometries(g);
}
export class Roofs extends Arena {
  build(scene) {
    this.R = 500; this.bare = 1; this.far = 1e5; this.t = 0; this.shade = V(0, 0, -10); const mat = this.mat = celEnv(), add = (g, sh = true) => { const m = new THREE.Mesh(g, mat); if (sh) m.layers.enable(1); scene.add(m); return m; };
    ROOFS.forEach((r, i) => add(house(r, i)));
    { const g = []; for (const [x, z, r] of CHIMNEYS) stack(g, x, z, r); for (const [i, z] of WALLS) { const r = ROOFS[i]; g.push(box(r.half * 2 + .9, .62, .36, r.x, .31, z, BRICK), box(r.half * 2 + 1.0, .1, .48, r.x, .66, z, PALE)); } add(mergeGeometries(g)); }
    // the city below and around
    const end = ROOFS[LAST].z1; { const g = [box(220, 1, 420, 0, -11, -120, '#6e675f')], R = rng(23); for (let i = 0; i < 230; i++) { const s = R() < .5 ? -1 : 1, x = s * (13 + R() * R() * 60), z = 30 - R() * 340; if (s < 0 && x < -46 || z < end - 2 && Math.abs(x) < 24) continue; const h = 4 + R() * 8, w = 4 + R() * 5, d = 4 + R() * 6, top = -10 + h; g.push(box(w, h, d, x, -10 + h / 2, z, WALL[R() * 7 | 0]), bit(new THREE.ConeGeometry(.74, 1, 4).rotateY(Math.PI / 4).scale(w, 1.6 + R() * 1.6, d), TILE[R() * 2 | 0][0], 0, x, top + 1, z)); for (let k = -1; k <= 1; k++) g.push(box(.1, 1.0, .8, x - s * (w / 2 + .02), top - 1.6, z + k * d * .3, GLASS, 2)); if (i % 23 === 0) g.push(box(2.6, 11, 2.6, x + s * 4, -4.5, z, STONE), bit(new THREE.SphereGeometry(1.6, 14, 8, 0, 6.2832, 0, 1.6), '#4f8a86', 0, x + s * 4, 1, z), cyl(.06, .03, 2, x + s * 4, 2.5, z, '#d3a84c', 4, 6)); } for (let z = 40; z > -320; z -= 14) g.push(box(.14, 3, .14, 6.5 * Math.sin(z), -8.5, z, IRON, 4)); add(mergeGeometries(g), false); }
    { const m = add(hall()); m.position.set(0, -10.6, end - 1.5); this.hall = m; }
    add(mergeGeometries([box(70, .2, 440, -86, -10.4, -120, '#3e7c84'), ...Array.from({ length: 60 }, (_, i) => box(6 + i % 4, .06, .5, -56 - i * 17 % 48, -10.28, 40 - i * 6.3, '#8fc4c8'))]), false);
    this.sky(); this.track = { hold: P => this.holder?.(P) }; this.phase = 0;
  }
  /** the static shadows follow the runner along the course */
  follow(z) { const q = Math.round(z / 14) * 14 - 10; if (q !== this.shade.z) { this.shade.z = q; this.shadowDirty = true; } }
  setPhase(n, instant) { this.phase = n; this.target = .45; if (instant) { G.uPhase.value = .45; G.uCrack.value = 0; this.shadowDirty = true; } }
  resetTower() { this.follow(0); }
}
Roofs.prototype.sky = Kai.prototype.sky; Roofs.prototype.update = Kai.prototype.update;
