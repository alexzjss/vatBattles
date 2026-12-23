// The square of a city that belongs to one man: a platform with his banners, his statue, the bell tower, a restaurant that hides people, and streets that lead nowhere else.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box } from './arena.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, wrap, TAU } from '../core/math.js'; import { emblem } from '../characters/emblem.js'; import { palace, airship } from './vista.js'; import { beam } from './kit.js';
const A = '#9a9690', D = '#6c6a72', L = '#bdb7aa', DK = '#3c3c48', RED = '#b01c2a', IRON = '#2c2e38', LAMP = '#f2b45a', GLASS = '#2b3448', BRICK = '#8a5a4c', STAT = '#8e9298', GOLD = '#c79a45';
const cyl = (r0, r1, h, x, y, z, c, m = 0, n = 14) => prep(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
const place = (geo, c, m, ...at) => prep((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(M4(...at)), c, m);
const mark = (r, d, c, m, ...at) => place(emblem(r, d), c, m, ...at);
/** where the civilians are safe, and the point in front of it they run to first */
export const DOOR = V(-18.4, 0, 3.2), STEP = V(-13.4, 0, 3.2);
/** what a dive can crash into, seen from the middle of the square: angle and half width */
export const MONUMENTS = [{ id: 'statue', a: Math.PI, w: .42 }, { id: 'tower', a: Math.atan2(17.6, -20.5), w: .20 }];
/** mouths of the streets the guards come from */
export const STREETS = [V(19, 0, 15), V(-17, 0, -17), V(-13, 0, 20), V(21, 0, -3)];
const LAMPS = [[-9.5, -14.6], [9.5, -14.6], [15.7, 6.8], [-15.6, 9.6], [6.5, 16.2], [-6.5, 16.2]];
/** letters out of blocks, five by seven */
const FONT = { R: 'XXXX.X...XX...XXXXX.X.X..X..X.X...X', E: 'XXXXXX....X....XXXX.X....X....XXXXX', S: '.XXXXX....X.....XXX.....X....XXXXX.', T: 'XXXXX..X....X....X....X....X....X..', A: '.XXX.X...XX...XXXXXXX...XX...XX...X', U: 'X...XX...XX...XX...XX...XX...X.XXX.', N: 'X...XXX..XX.X.XX..XXX...XX...XX...X' };
function sign(text, s, c, m, d = .12) { const g = []; [...text].forEach((ch, i) => { const f = FONT[ch]; for (let k = 0; k < 35; k++) if (f[k] === 'X') g.push(prep(new THREE.BoxGeometry(s * 1.02, s * 1.02, d).toNonIndexed().translate((i * 6 + k % 5 - text.length * 3 + .5) * s, (3 - Math.floor(k / 5)) * s, 0), c, m)); }); return g; }
/** a block of flats, w wide and h high, its front on the local plane z = 0 facing +z */
export function flats(w, h, d, R, { c = A, floors = 4, shop = 0, banner = 0, lit = .16 } = {}) {
  const g = [], bx = (W, H, DD, x, y, z, k, m = 0) => g.push(box(W, H, DD, x, y, z, k, m)), fh = (h - 1.2) / floors, n = Math.max(2, Math.round(w / 2.7)), bw = w / n;
  bx(w, h, d, 0, h / 2, -d / 2, c); bx(w + .3, 1, d + .2, 0, .5, -d / 2 + .05, D); bx(w + .7, .5, d + .5, 0, h + .1, -d / 2 + .1, L); bx(w + .2, .9, d, 0, h + .7, -d / 2, D); bx(w + .25, .28, .5, 0, fh + .75, .05, L);
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const x = (i + .5) * bw - w / 2, y = 1.2 + f * fh + fh * .5; if (shop && f === 0) continue; if (banner && i === Math.floor(n / 2) && f > 0 && n % 2) continue; const on = R() < lit; bx(1.32, fh * .66, .16, x, y, .02, L); bx(1.02, fh * .56, .20, x, y, .04, on ? LAMP : GLASS, on ? 7 : 2); bx(.07, fh * .56, .24, x, y, .05, DK, 2); bx(1.02, .07, .24, x, y + fh * .08, .05, DK, 2); bx(1.6, .14, .44, x, y - fh * .35, .12, L); if (R() < .10) { bx(1.9, .12, .95, x, y - fh * .36, .5, D); for (let k = 0; k < 6; k++) bx(.05, .8, .05, x - .8 + k * .32, y - fh * .36 + .45, .92, IRON, 4); bx(1.8, .07, .07, x, y - fh * .36 + .86, .92, IRON, 4); } }
  if (banner) g.push(...flag(2.3, h * .60, 0, h * .93, .34));
  return g;
}
/** a red banner that hangs from y, with the mark on it */
export const flag = (w, h, x, y, z) => { const g = [box(w, h, .07, x, y - h / 2, z, RED, 5), box(w + .5, .14, .14, x, y + .02, z, GOLD, 4)]; for (const s of [-1, 1]) g.push(box(.10, h, .09, x + s * w * .43, y - h / 2, z + .01, '#7c101c', 5)); g.push(place(new THREE.CircleGeometry(w * .36, 26), '#e8e0d0', 5, x, y - h * .40, z + .05), mark(w * .25, .05, RED, 5, x, y - h * .40, z + .06)); return g; };
const turn = (list, x, z, ry) => { const m = M4(x, 0, z, ry); for (const g of list) g.applyMatrix4(m); return list; };
/** the great master: a long coat, one arm on his heart, the other raised over the square */
function master(x, z) {
  const g = [], arm = [], man = [], add = (geo, c = STAT, m = 5, to = man) => to.push(prep(geo.index ? geo.toNonIndexed() : geo, c, m)), y0 = 6.2;
  g.push(box(8.6, 1, 8, 0, .5, 0, D), box(7.2, 1, 6.8, 0, 1.5, 0, A), box(5.4, 4, 5, 0, 4, 0, A), box(6, .5, 5.6, 0, 6, 0, L), box(3.8, 1.8, .1, 0, 4.2, 2.52, DK, 2), mark(.62, .16, GOLD, 4, 0, 4.2, 2.58)); for (const s of [-1, 1]) g.push(box(.8, 4, .5, s * 2.6, 4, 2.45, L));
  const lathe = (P, sx, sz, n = 18) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n).scale(sx, 1, sz);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(.95, .6, 1.8).translate(s * .75, y0 + .3, .35)); add(new THREE.CylinderGeometry(.52, .46, 2.4, 12).translate(s * .72, y0 + 1.6, 0)); }
  add(lathe([[1.95, 1.5], [1.85, 1.5], [1.50, 3.4], [1.22, 5.0], [1.28, 5.4], [1.62, 7.0], [1.70, 7.9], [1.35, 8.5], [.55, 8.8], [.02, 8.85]], 1, .68).translate(0, y0, 0)); add(new THREE.BoxGeometry(.22, 6.2, .2).translate(0, y0 + 4.8, 1.12)); add(new THREE.TorusGeometry(1.20, .16, 8, 26).rotateX(Math.PI / 2).scale(1.05, 1, .74).translate(0, y0 + 5.1, 0), D); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(new THREE.SphereGeometry(.13, 8, 6).translate(s * .46, y0 + 5.7 + i * .62, 1.10 - (i > 2 ? .10 : 0)), D);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(.78, 1.5, .16).rotateZ(s * .42).rotateX(-.10).translate(s * .56, y0 + 7.75, 1.10), D); // lapels
  const limb = (a, b, r0, r1, to) => { const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); add(new THREE.CylinderGeometry(r1, r0, l, 12).applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, .5).add(V(0, y0, 0)), q, V(1, 1, 1))), STAT, 5, to); add(new THREE.SphereGeometry(r1 * 1.05, 12, 8).translate(b.x, b.y + y0, b.z), STAT, 5, to); };
  limb(V(1.35, 7.95, 0), V(2.1, 9.7, 1.1), .58, .46, arm); limb(V(2.1, 9.7, 1.1), V(2.5, 11.6, 2.5), .46, .34, arm); add(new THREE.BoxGeometry(.30, .95, .62).rotateX(.45).translate(2.56, y0 + 12.1, 2.85), STAT, 5, arm); limb(V(-1.35, 7.95, 0), V(-2.05, 6.3, .5), .58, .46); limb(V(-2.05, 6.3, .5), V(-.55, 6.9, 1.45), .46, .34); add(new THREE.BoxGeometry(.75, .55, .3).translate(-.35, y0 + 7.0, 1.5));
  add(new THREE.CylinderGeometry(.46, .55, .8, 12).translate(0, y0 + 9.0, 0)); add(new THREE.SphereGeometry(.86, 18, 14).scale(.88, 1.12, .98).translate(0, y0 + 10.0, .06)); add(new THREE.BoxGeometry(.9, .55, .8).translate(0, y0 + 9.42, .30)); add(new THREE.BoxGeometry(.20, .46, .34).rotateX(-.2).translate(0, y0 + 9.95, .90)); add(new THREE.BoxGeometry(.66, .15, .16).translate(0, y0 + 9.68, .82), D); add(new THREE.BoxGeometry(1.2, .16, .22).translate(0, y0 + 10.28, .78), D);
  add(new THREE.CylinderGeometry(1.06, .88, .55, 20).translate(0, y0 + 10.95, 0)); add(new THREE.CylinderGeometry(1.0, 1.0, .12, 20, 1, false, -1.1, 2.2).translate(0, y0 + 10.66, .42), D); man.push(mark(.26, .1, GOLD, 4, 0, y0 + 10.95, 1.02));
  return [turn(g, x, z, 0), turn(arm, x, z, 0), turn(man, x, z, 0)];
}
/** the platform he speaks from */
function platform(z) {
  const g = [box(15, 1.7, 5.4, 0, .85, z, A), box(15.6, .3, 6, 0, 1.75, z, L), box(15.2, .5, 5.7, 0, .25, z, D)]; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.push(box(3, .36, .5, s * 5.6, .16 + i * .34, z + 2.95 + (4 - i) * .45, L)); for (let i = 0; i < 9; i++) g.push(box(.5, 1.1, .12, (i - 4) * .92, .95, z + 2.76, i % 2 ? D : L));
  g.push(box(5.6, 1.15, .1, 0, .98, z + 2.86, RED, 5), mark(.42, .06, GOLD, 4, 0, .98, z + 2.92)); // lectern with microphones
  g.push(box(1.5, 1.25, .9, 0, 2.5, z + 1.4, '#5a3a2c'), box(1.8, .14, 1.15, 0, 3.18, z + 1.4, '#3f281e', 0, 0, 0, .16), mark(.34, .05, GOLD, 4, 0, 2.52, z + 1.87)); for (const s of [-.4, 0, .4]) g.push(cyl(.022, .022, .5, s, 3.2, z + 1.5, IRON, 4, 6), place(new THREE.SphereGeometry(.075, 8, 6), IRON, 4, s, 3.74, z + 1.5));
  for (const x of [-6.6, -3.7, 3.7, 6.6]) { g.push(cyl(.08, .06, 8.4, x, 1.9, z - 1.9, IRON, 4, 8), place(new THREE.OctahedronGeometry(.24), GOLD, 4, x, 10.5, z - 1.9)); g.push(...flag(1.9, 5.2, x, 9.9, z - 1.72)); } return g;
}
/** the bell tower; the bell itself swings, so it is a mesh of its own */
const BELL = V(17.6, 24.2, -20.5);
function tower() {
  const g = [], top = [], [x, , z] = BELL.toArray(), w = 6; g.push(box(w + 1, 2.2, w + 1, x, 1.1, z, D), box(w, 20, w, x, 11, z, BRICK), box(w + .7, .6, w + .7, x, 21, z, L)); for (const y of [7.5, 14]) g.push(box(w + .4, .4, w + .4, x, y, z, L)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(box(.9, 20, .9, x + sx * (w / 2 - .1), 11, z + sz * (w / 2 - .1), '#a06c5a'), box(1.2, 6.2, 1.2, x + sx * (w / 2 - .6), 24.2, z + sz * (w / 2 - .6), BRICK));
  for (const [dx, dz, r] of [[0, 1, 0], [-1, 0, -Math.PI / 2]]) { const at = (geo, c, m, y, o) => g.push(place(geo, c, m, x + dx * (w / 2 + o), y, z + dz * (w / 2 + o), r)); at(new THREE.CylinderGeometry(1.9, 1.9, .3, 30).rotateX(Math.PI / 2), L, 0, 17.4, .1); at(new THREE.CircleGeometry(1.6, 30), '#efe6d2', 5, 17.4, .28); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; at(new THREE.BoxGeometry(.10, i % 3 ? .22 : .42, .05).translate(0, 1.3, 0).rotateZ(a), IRON, 2, 17.4, .30); } at(new THREE.BoxGeometry(.13, 1.2, .05).translate(0, .5, 0).rotateZ(.35), IRON, 2, 17.4, .34); at(new THREE.BoxGeometry(.16, .8, .05).translate(0, .32, 0).rotateZ(-1.2), IRON, 2, 17.4, .34); at(new THREE.BoxGeometry(1.2, 2.6, .2), GLASS, 2, 10.6, .0); at(new THREE.BoxGeometry(1.7, 3.4, .1), DK, 2, 3.6, .02); }
  top.push(box(w + .9, .8, w + .9, x, 27.6, z, L), place(new THREE.ConeGeometry(5, 6, 4).rotateY(Math.PI / 4), '#4c5a5e', 0, x, 31, z), cyl(.09, .04, 2.6, x, 33.8, z, GOLD, 4, 6), mark(.62, .12, GOLD, 4, x, 36.8, z)); g.push(box(w - .8, .3, .4, x, 26.7, z, '#4a3a30')); return [g, top];
}
function bell() { const g = [place(new THREE.LatheGeometry([[.02, 0], [.45, -.03], [.72, -.25], [.86, -.8], [.98, -1.5], [1.32, -2.05], [1.42, -2.2], [1.22, -2.2]].map(p => new THREE.Vector2(...p)), 26), '#b98c3c', 4, 0, 0, 0), place(new THREE.TorusGeometry(1.24, .07, 6, 26).rotateX(Math.PI / 2), '#8a6426', 4, 0, -1.92, 0), place(new THREE.SphereGeometry(.28, 10, 8), IRON, 4, 0, -2.25, 0), place(new THREE.BoxGeometry(.3, .7, .5), IRON, 4, 0, .3, 0)]; return mergeGeometries(g.map(q => (q.index ? q.toNonIndexed() : q))); }
/** west side: the owner keeps the door open. Local front faces +z, the door is at x = 0 */
function restaurant() {
  const R = rng(5), g = flats(13, 9.6, 8, R, { c: '#a88a6c', floors: 2, shop: 1, lit: .7 }), bx = (...a) => g.push(box(...a)); bx(12.4, 3.9, .3, 0, 2.45, .06, '#4e2f26');
  for (const x of [-3.9, 3.9]) { bx(3.9, 2.5, .2, x, 2.35, .18, '#e8a850', 7); for (const k of [-1, 0, 1]) bx(.12, 2.5, .3, x + k * 1.3, 2.35, .2, '#3a211a', 2); bx(4.2, .22, .5, x, 1.02, .25, '#6e4434'); } // lit windows
  bx(2.5, 3.5, .1, 0, 1.75, .18, '#f0b45c', 7); for (const s of [-1, 1]) { bx(.2, 3.5, .4, s * 1.28, 1.75, .3, '#6e4434'); g.push(place(new THREE.BoxGeometry(1.1, 3.2, .12).translate(s * -.55, 0, 0), '#7a4a38', 0, s * 1.75, 1.65, .75, s * 1.15)); } bx(2.9, .25, .5, 0, 3.6, .3, '#6e4434');
  for (let i = 0; i < 12; i++) { bx(1.04, .1, 2.0, -5.72 + i * 1.04, 4.15, 1.15, i % 2 ? '#e8dfcc' : '#a8323a', 5, 0, 0, .34); bx(1.04, .38, .05, -5.72 + i * 1.04, 3.66, 2.10, i % 2 ? '#e8dfcc' : '#a8323a', 5); }
  bx(11, 1.45, .18, 0, 5.4, .22, '#3a211a'); for (const q of sign('RESTAURANT', .135, '#ffd070', 7)) g.push(q.translate(0, 5.4, .36));
  for (const [x, z] of [[-4.6, 2.9], [4.7, 2.8]]) { g.push(cyl(.05, .05, .74, x, 0, z, IRON, 4, 6), cyl(.62, .62, .06, x, .74, z, '#e8dfcc', 5, 18), cyl(.32, .32, .04, x, 0, z, IRON, 4, 12)); for (const s of [-1, 1]) g.push(box(.44, .06, .44, x + s * .95, .46, z, '#7a4a38'), box(.06, .5, .44, x + s * 1.16, .74, z, '#7a4a38'), ...[-.17, .17].flatMap(a => [-.17, .17].map(b => box(.05, .46, .05, x + s * .95 + a, .23, z + b, '#5a3428')))); }
  return turn(g, DOOR.x + .3, DOOR.z, Math.PI / 2);
}
function street(R) {
  const g = [], ring = 16.1; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = Math.sin(a) * ring, z = Math.cos(a) * ring; g.push(box(ring * TAU / 40 * .985, .16, .5, x, .04, z, i % 2 ? L : A, 0, a)); } // the kerb round the square
  for (const [x, z] of LAMPS) { g.push(cyl(.24, .16, .5, x, 0, z, IRON, 4, 8), cyl(.075, .055, 4.6, x, .4, z, IRON, 4, 8), box(1.5, .07, .07, x, 4.7, z, IRON, 4)); for (const s of [-1, 1]) g.push(cyl(.09, .19, .34, x + s * .72, 4.18, z, LAMP, 7, 8), place(new THREE.ConeGeometry(.24, .2, 8), IRON, 4, x + s * .72, 4.62, z)); }
  for (const [x, z, r] of [[14.8, -9.6, -.9], [-15.2, -6.8, .9]]) { g.push(cyl(.09, .07, 6.4, x, 0, z, IRON, 4, 8)); for (const s of [-.6, .6]) g.push(place(new THREE.CylinderGeometry(.52, .12, .8, 12).rotateX(Math.PI / 2).translate(0, 0, .4), '#5a5f6c', 4, x, 6.2 + s * .1, z, r + s)); } // his voice, everywhere
  for (const [x, z, r] of [[17.2, 10.6, .7], [18.4, 9.0, .2], [-15.8, -13.4, .4], [12.5, 17.6, 1.2], [-9.6, 17.6, .3]]) for (const k of [0, 1, 2]) g.push(box(.22, 2.3, .22, x, .85, z, '#5a4a42', 4, r + k * 2.09, .92)); // tank traps in the street mouths
  for (const [x, z, r] of [[12.9, 12.7, .8], [-15.2, 13.6, -.8]]) { for (let k = 0; k < 7; k++) g.push(box(.88, .32, .46, x + Math.cos(r) * (k % 4 - 1.5 + (k > 3 ? .5 : 0)) * .92, .2 + (k > 3 ? .32 : 0), z - Math.sin(r) * (k % 4 - 1.5 + (k > 3 ? .5 : 0)) * .92, k % 2 ? '#8d8468' : '#9c9274', 0, r)); }
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 6 + R() * 11; g.push(box(.30, .012, .21, Math.sin(a) * d, .012 + R() * .01, Math.cos(a) * d, i % 3 ? '#d9d2c2' : RED, 5, R() * 6)); } // leaflets
  return g;
}
export class City extends Arena {
  build(scene) {
    this.R = 14.4; this.bare = 1; this.camR = 16.8; const mat = this.mat = celEnv(), R = rng(64), add = (m, sh = true) => { if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(95, 60).toNonIndexed().rotateX(-Math.PI / 2), '#98948e', 8), mat)); const g = [];
    const [plinth, arm, man] = master(0, -29), [tow, top] = tower(); g.push(...platform(-19.4), ...plinth, ...restaurant(), ...street(R));
    // the ministry behind the statue: columns, steps and two banners as tall as the building
    { const z = -43, W = 44, H = 21; g.push(box(W, H, 10, 0, H / 2, z - 5, A), box(W + 2, 2, 13, 0, 1, z - 3.6, D), box(W + 1.6, 1.6, 12, 0, H + .4, z - 4.4, L), box(20, 3.4, 9, 0, H + 2.6, z - 5, A), box(21, .6, 10, 0, H + 4.4, z - 5, L), mark(2.4, .5, GOLD, 4, 0, H + 7.6, z - 2)); for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 3.55; g.push(cyl(.86, .72, 15.6, x, 2, z + 1.2, L, 0, 12), box(2.1, .8, 2.1, x, 18, z + 1.2, L)); if (i % 11) g.push(box(1.4, 9, .2, x + 1.77, 10, z + .05, GLASS, 2)); } for (const x of [-12.4, 12.4]) g.push(...flag(5.4, 15.5, x, 18.6, z + 2.3)); }
    // houses round the square: [x, z, turn, width, height, storeys, colour, banner]
    for (const [x, z, ry, w, h, f, c, b] of [[-19.6, -10.6, 1.25, 10, 13, 4, '#9c8f84', 1], [-20.4, 15.6, 2.0, 11, 12, 4, '#8f8a90', 0], [22.4, 3.6, -1.62, 13.5, 14.5, 4, '#a39a8c', 1], [24.5, -9.6, -1.25, 10, 11, 3, '#8c8790', 0], [18.6, 19.6, -2.42, 9, 13, 4, '#968c80', 0], [3.8, 21.4, Math.PI, 14, 13.5, 4, '#9c958e', 1], [-7.6, 27, 2.85, 9, 12, 4, '#8f8a90', 0], [27, 14.6, -1.9, 10, 15, 5, '#8c8790', 0], [-27, -21, .85, 14, 15, 5, '#8c8790', 0], [-29, 4, 1.57, 14, 17, 5, '#857f86', 0], [31, -20, -.8, 14, 16, 5, '#857f86', 0]]) g.push(...turn(flats(w, h, 8, R, { c, floors: f, banner: b, lit: .34 }), x, z, ry));
    g.push(...tow); add(new THREE.Mesh(mergeGeometries(g), mat)); const part = (l, c) => { const q = mergeGeometries(l.map(o => { o.translate(-c.x, -c.y, -c.z); return o; })), m = add(new THREE.Mesh(q, mat)); m.position.copy(c); m.userData.at = c.clone(); return m; }; this.parts = { statue: part(arm, V(1.6, 15.2, -28.2)), tower: part(top, V(BELL.x, 28.5, BELL.z)), master: part(man, V(0, 6.2, -28.2)) }; this.falls = []; this.bell = add(new THREE.Mesh(bell(), mat), false); this.bell.position.copy(BELL).add(V(0, 2.4, 0)); this.toll = 0; this.bt = 0;
    { const q = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + R() * .1, d = 58 + R() * 20, h = 13 + R() * 20, w = 7 + R() * 8, x = Math.sin(a) * d, z = Math.cos(a) * d; q.push(box(w, h, 7, x, h / 2, z, '#2b3048', 2, a)); if (i % 5 === 0) q.push(cyl(1.4, .9, h * 1.5, x + 4, 0, z, '#262a40', 2, 9)); } add(new THREE.Mesh(mergeGeometries(q), mat), false); }
    add(new THREE.Mesh(mergeGeometries(palace()), mat), false); this.aloft(scene, mat);
    this.rub = []; this.sky(); this.smoke(); { const b = this.scene.children[this.scene.children.length - 1].geometry.attributes.b; for (let i = 0; i < b.count; i++) b.setY(i, b.getY(i) * .5); } this.embers(); this.em.fragmentShader = this.em.fragmentShader.replace('vC*vA', 'mix(vec3(.45,.44,.42),vec3(2.4,.35,.2),step(2.,vC.r)*0.)*vA'); this.phase = 0; this.floatK = 0; this.t = 0; this.debris = []; this.tw = [];
    // light on the ground under every lamp, and a spill from the restaurant
    { const l = []; for (const [x, z, r] of [...LAMPS.map(p => [...p, 3.6]), [-14.6, DOOR.z, 5.4]]) l.push(new THREE.CircleGeometry(r, 30).rotateX(-Math.PI / 2).translate(x, .035, z)); const o = new THREE.Mesh(mergeGeometries(l), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float r=length(v)*2.;float a=smoothstep(1.,.96,r)*.30+smoothstep(.66,.62,r)*.32+smoothstep(.32,.28,r)*.25;gl_FragColor=vec4(vec3(.40,.25,.10)*a,1.);}' })); o.renderOrder = 2; scene.add(o); }
    // a warm glow in the doorway: that is where people are safe
    this.door = new THREE.Mesh(new THREE.CircleGeometry(1.7, 30).rotateX(-Math.PI / 2).translate(STEP.x - 1.7, .05, STEP.z), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uTime,k;void main(){float r=length(v)*2.;float e=smoothstep(.80,.86,r)*smoothstep(1.,.96,r),p=fract(uTime*.6);float q=smoothstep(.06,.0,abs(r-(1.-p)))*(p)*.7;gl_FragColor=vec4(vec3(1.,.72,.30)*(e*.9+q+(1.-r)*.16)*k,1.);}' })); this.door.renderOrder = 3; scene.add(this.door);
  }
  /** the eyes of the party: searchlights on the palace and a ship that never lands */
  aloft(scene, mat) { this.ship = new THREE.Mesh(mergeGeometries(airship()), mat); this.ship.frustumCulled = false; this.ship.layers.enable(1); scene.add(this.ship); this.eyes_ = [[-24, 18, -74, 0], [24, 18, -74, 2.1], [-9, 42, -78, 4.4]].map(([x, y, z, o]) => { const m = beam(V(x, y, z), V(x, y + 90, z), .5, 7, [.10, .115, .15]); m.userData.o = o; scene.add(m); return m; }); }
  /** they move while anybody looks */
  watch() { const t = this.t; if (!this.ship) return; const a = t * .035 + .5; this.ship.position.set(Math.sin(a) * 46, 39 + Math.sin(t * .3) * .8, -52 + Math.cos(a) * 15); this.ship.rotation.y = Math.atan2(Math.cos(a) * 46, -Math.sin(a) * 15); for (const m of this.eyes_) { const o = m.userData.o, u = V(Math.sin(t * .21 + o) * .8, 1, .25 + Math.sin(t * .16 + o * 2) * .42).normalize(); m.quaternion.setFromUnitVectors(V(0, -1, 0), u); } }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uFlashS: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase,uFlashS;${NOISE}
      void main(){ vec3 n=normalize(d); float y=n.y,p1=clamp(uPhase,0.,1.),p2=clamp(uPhase-1.,0.,1.); float b=floor((y+.05*fbm(n.xz*3.))*16.)/16.; // night: a deep blue in broad steps, warmer over the roofs
        vec3 lo=mix(mix(vec3(.115,.150,.290),vec3(.27,.075,.115),p1),vec3(.34,.035,.055),p2),hi=mix(mix(vec3(.012,.020,.065),vec3(.035,.010,.035),p1),vec3(.025,.004,.012),p2); vec3 col=mix(lo,hi,smoothstep(-.05,.50,b));
        vec2 s=vec2(atan(n.x,n.z)*22.,asin(clamp(y,-1.,1.))*22.),i=floor(s),f=fract(s)-.5; float h=h21(i); vec2 o=(h22(i+3.)-.5)*.7; float tw=.6+.4*sin(uTime*(1.+h*3.)+h*40.); col+=smoothstep(.07,.02,length(f-o))*step(.82,h)*step(.05,y)*tw*vec3(1.1,1.2,1.4)*(1.-.7*p1);
        vec2 q=n.xz/(max(y,0.)+.30); float c=fbm(q*1.1+vec2(uTime*.010,uTime*.004)),m=c*.62+fbm(q*2.7-vec2(uTime*.016,0.)+c*2.)*.38,cl=smoothstep(.50,.515,m)*smoothstep(-.02,.10,y),c2=smoothstep(.57,.585,m); vec3 ca=mix(mix(vec3(.150,.185,.315),vec3(.34,.10,.13),p1),vec3(.42,.05,.06),p2),cb=mix(mix(vec3(.060,.080,.170),vec3(.13,.035,.065),p1),vec3(.14,.012,.025),p2); col=mix(col,mix(ca,cb,c2),cl*.85);
        vec3 e=normalize(vec3(-.42,.46,-.78)); float r=acos(clamp(dot(n,e),-1.,1.)); vec3 mc=mix(vec3(1.0,1.03,1.05),vec3(1.5,.42,.32),max(p1*.8,p2)); col+=exp(-max(r-.075,0.)*8.)*mc*.24; float mo=smoothstep(.078,.074,r); vec3 u=normalize(cross(vec3(0.,1.,0.),e)); col=mix(col,mc*(.82+.22*step(.5,fbm(vec2(dot(n,u),y)*26.))),mo*(1.-cl*.55));
        col+=uFlashS*vec3(.9,.3,.25); gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** what stands at the end of a line that leaves the square at this angle */
  monument(a) { return MONUMENTS.find(m => Math.abs(wrap(a - m.a)) < m.w); }
  /** somebody went through it: the raised arm of the statue, or the roof of the bell tower, comes down */
  props() { return Object.values(this.parts); }
  topple(id) { const m = this.parts[id]; if (!m || this.falls.some(f => f.m === m)) return false; this.falls.push({ m, t: 0, v: V(id === 'tower' ? -2.4 : 1.2, 2, 3.2), w: id === 'tower' ? V(.5, .1, .55) : V(1.6, .4, -.9), low: id === 'tower' ? 2.4 : .9, d: id === 'tower' ? .5 : .1 }); return true; }
  /** the great master leaves his plinth, face first */
  fell() { this.topple('statue'); this.tip ||= { a: 0, w: .10 }; }
  resetTower() { this.falls = []; this.tip = null; for (const k in this.parts) { const m = this.parts[k]; m.position.copy(m.userData.at); m.rotation.set(0, 0, 0); } this.toll = 0; this.bt = 0; this.door && (this.door.visible = true); }
  /** the bell rings: k = how hard it swings */
  ring(k = 1) { this.toll = k; }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = n; G.uCrack.value = 0; this.shadowDirty = true; } else lights.flash(V(0, 6, -12), '#ff3040', 36, 1.1, 1.6); }
  update(dt) {
    this.t += dt; this.watch(); const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.1, dt), p1 = clamp(k), p2 = clamp(k - 1), Lp = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2))); G.uCrack.value = damp(G.uCrack.value, 0, 2, dt);
    Lp(G.uSunCol, [.62, .70, .96], [.86, .60, .72], [.92, .48, .50]); Lp(G.uShade, [.27, .30, .47], [.30, .22, .35], [.31, .16, .25]); Lp(G.uDeep, [.12, .14, .27], [.14, .09, .19], [.15, .06, .11]); Lp(G.uRimCol, [.9, 1.05, 1.5], [1.6, .6, .7], [1.8, .35, .3]); Lp(G.uFogCol, [.075, .100, .205], [.17, .06, .10], [.25, .04, .07]); G.uCrackA.value.setRGB(3.2, .35, .3); G.uCrackB.value.setRGB(5, 1.6, .9);
    if (this.tip && !this.tip.rest) { const q = this.tip, m = this.parts.master; q.w += (.25 + 1.9 * Math.sin(q.a)) * dt; q.a += q.w * dt; if (q.a > 1.62) { q.a = 1.62; q.rest = 1; this.shadowDirty = true; for (const z of [-24, -21, -18]) this.onCrash?.(V(0, 1.5, z)); } m.rotation.x = q.a; }
    for (const f of this.falls) { if (f.rest || (f.t += dt) < f.d) continue; f.v.y -= 14 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.w.x * dt; f.m.rotation.y += f.w.y * dt; f.m.rotation.z += f.w.z * dt; if (f.m.position.y < f.low) { f.m.position.y = f.low; if (f.v.y < -4) { this.onCrash?.(f.m.position); f.v.multiplyScalar(.25); f.v.y = 2; f.w.multiplyScalar(.4); } else { f.rest = 1; this.shadowDirty = true; } } }
    this.skyM.uniforms.uFlashS.value = damp(this.skyM.uniforms.uFlashS.value, 0, 7, dt); this.toll = damp(this.toll, 0, .35, dt); this.bt += dt; this.bell.rotation.z = Math.sin(this.bt * 2.6) * .62 * this.toll;
  }
}
