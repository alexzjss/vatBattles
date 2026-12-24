// Mamon's city: a frontier town left to rot. A wide street of mud between dark timber houses, a pale tall house closing it,
// a great iron wheel broken beside the gate. For now the gate is chained: it can only be seen through the bars and over the stakes.
import * as THREE from 'three'; import { V, rng, TAU } from '../../core/math.js'; import { PLACE } from './land.js';
import { Site, box, bit, cyl, ball, cone, bar, dial, home, cart, IRON, WOOD } from './parts.js';
/** true while the city is not to be entered: no one is taken at the gate and its story does not begin */
export const CITY_LOCKED = true;
const WALLS = ['#4c4038', '#574b40', '#433a36', '#5e5044', '#48403c'], ROOF = ['#2c2a2c', '#353032', '#282628'], RUST = '#4e3b33';

/** porch, balcony and false front, in the house's own frame (its door looks to +z) */
function front(w, d, h, R) {
  const g = [], z = d / 2, out = 2.1, two = h > 6;
  for (let i = 0; i < w / .55; i++) g.push(box(.5, .14, out + R() * .25, -w / 2 + .3 + i * .55, .22, z + out / 2, R() < .5 ? '#5a4c40' : '#4a3e36', 2));
  for (const x of [-w / 2 + .15, -w / 6, w / 6, w / 2 - .15]) g.push(box(.17, 2.9, .17, x, 1.6, z + out - .15, WOOD, 2, 0, (R() - .5) * .08));
  g.push(box(w + .3, .14, out + .35, 0, 3.15, z + out / 2 + .1, '#2f2a2a', 2, 0, (R() - .5) * .04, .09));
  if (two) { // the gallery over the porch, its rail half gone
    for (let i = 0; i <= w / .45; i++) if (R() < .78) g.push(box(.07, .8, .07, -w / 2 + i * .45, 3.65, z + out - .1, '#5c4e42', 2, 0, (R() - .5) * .12));
    g.push(box(w * .62, .1, .12, -w * .19, 4.08, z + out - .1, '#66564a', 2), box(w * .3, .1, .12, w * .33, 3.9, z + out - .1, '#66564a', 2, 0, -.2));
    if (R() < .5) { for (const x of [-w / 2 + .15, w / 2 - .15]) g.push(box(.15, 2.5, .15, x, 4.6, z + out - .15, WOOD, 2)); g.push(box(w + .3, .12, out + .3, 0, 5.95, z + out / 2 + .1, '#332c2a', 2, 0, 0, .14)); }
  }
  if (R() < .55) g.push(box(w * (.7 + R() * .25), 2 + R(), .28, 0, h + .9, z + .06, WALLS[R() * 5 | 0], 2), box(w * .9, .22, .46, 0, h + 2.15, z + .06, '#2e2826', 2, 0, (R() - .5) * .1));
  return g;
}

/** the wheel that no longer turns: two iron rims with pieces missing, spokes, and the legs that still hold it */
function wheel(r, R) {
  const g = [], hub = V(0, r * .92, 0);
  for (const z of [-.8, .8]) {
    for (let i = 0; i < 16; i++) { if (z > 0 && [2, 3, 4, 11].includes(i) || z < 0 && [3, 12].includes(i)) continue; const a = i / 16 * TAU; g.push(dial(r - .42, r, .28, a, a + TAU / 16 + .02, RUST, 4, 0, hub.y, z - .14), dial(r * .62, r * .62 + .2, .16, a, a + TAU / 16 + .02, '#3e332f', 4, 0, hub.y, z - .08)); }
    for (let i = 0; i < 16; i++) { if ([3, 12].includes(i) || z > 0 && i % 7 === 2) continue; const a = (i + .5) / 16 * TAU, l = i === 4 || i === 11 ? r * .55 : r - .3; g.push(bar(V(0, hub.y, z), V(Math.cos(a) * l, hub.y + Math.sin(a) * l, z), .14, .09, i % 3 ? RUST : '#5a4238', 4, 5)); }
  }
  for (let i = 0; i < 16; i += 2) { if (i === 2 || i === 4) continue; const a = i / 16 * TAU, x = Math.cos(a) * (r - .2), y = hub.y + Math.sin(a) * (r - .2); g.push(bar(V(x, y, -.8), V(x, y, .8), .1, .1, IRON, 4, 5)); }
  g.push(bar(V(0, hub.y, -1.7), V(0, hub.y, 1.7), .55, .55, IRON, 4, 10));
  for (const z of [-1.55, 1.55]) for (const s of [-1, 1]) g.push(bar(V(s * r * .55, 0, z), V(0, hub.y, z), .34, .24, '#3b332f', 4, 7));
  for (let i = 0; i < 5; i++) g.push(box(3 + R() * 3, .2, .3, r * .5 + R() * 4 - 2, .15 + i * .12, 2 + R() * 2.4 - 1, RUST, 4, R() * 3, (R() - .5) * .3)); // what fell off it
  return g;
}

export function town(T) {
  const S = new Site(T, PLACE.city), R = rng(90), RW = 72;
  // ---- the stakes round it, and the gate ----
  const GAP = .095, n = 52;
  for (let i = 0; i < n; i++) {
    const a = GAP + (i + .5) / n * (TAU - GAP * 2), x = Math.sin(a) * RW, z = Math.cos(a) * RW, L = (TAU - GAP * 2) * RW / n + .2, g = [box(L, .3, .3, 0, 1.6, -.45, '#2e2724', 2), box(L, .3, .3, 0, 4.2, -.45, '#2e2724', 2)];
    for (let k = 0, m = Math.ceil(L / .82); k < m; k++) { const u = -L / 2 + (k + .5) * L / m, h = 5 + R() * 1.6; g.push(cyl(.44, .38, h, u, 0, (R() - .5) * .16, WALLS[R() * 5 | 0], 2, 7), cone(.4, .9, u, h, 0, '#35302c', 2, 7)); }
    S.put(g, x, z, a, [L / 2, .8, 13]);
    if (i % 9 === 4) { const t = []; for (const sx of [-1.4, 1.4]) for (const sz of [-1.4, 1.4]) t.push(box(.3, 10, .3, sx, 5, sz, WOOD, 2)); t.push(box(3.8, .25, 3.8, 0, 8.2, 0, '#4a3e36', 2), box(3.8, .9, .12, 0, 8.8, 1.85, '#40362f', 2), box(3.8, .9, .12, 0, 8.8, -1.85, '#40362f', 2), cone(3.4, 2.4, 0, 10, 0, '#2c282a', 2, 4)); S.put(t, Math.sin(a) * (RW - 2), Math.cos(a) * (RW - 2), a); }
  }
  for (const s of [-1, 1]) S.put([cyl(.75, .62, 10, 0, 0, 0, '#3c322c', 2, 9), cone(.8, 1.1, 0, 10, 0, '#2c2624', 2, 9)], s * 7, RW).post(s * 7, RW, 1, 13);
  S.put([box(15.4, .7, .8, 0, 9.1, 0, '#342c28', 2), box(5.6, 1.5, .22, 0, 7.95, 0, '#5c4c3e', 2, 0, .06), box(.06, .9, .06, -2.4, 8.8, 0, IRON, 4), box(.06, .9, .06, 2.4, 8.8, 0, IRON, 4)], 0, RW);
  if (CITY_LOCKED) S.put([box(13.4, .42, .2, 0, 2.6, 0, '#6a5646', 2, 0, .17), box(13.4, .42, .2, 0, 2.9, .06, '#5c4a3e', 2, 0, -.2), ...Array.from({ length: 17 }, (_, i) => bit(new THREE.TorusGeometry(.19, .055, 5, 9), '#77706c', 4, (i - 8) * .29, 2.7 + Math.abs(i - 8) * .035, .24, i % 2 ? Math.PI / 2 : 0)), box(.55, .65, .22, 0, 2.3, .26, '#8a6a30', 4)], 0, RW - .45);
  // ---- the street: mud, ruts, standing water ----
  for (let i = 0; i < 520; i++) { const z = -36 + R() * 118, x = (R() - .5) * (19 + R() * 4); S.put([cyl(.6 + R() * 1.8, .5 + R() * 1.6, .02 + R() * .05, 0, 0, 0, ['#4a3c30', '#53442f', '#3e342c', '#5a4a38'][R() * 4 | 0], 9, 7)], x, z, R() * TAU); }
  for (let i = 0; i < 70; i++) { const z = -34 + i * 1.6, w = Math.sin(z * .07) * 1.6; for (const x of [-3.4, -1.6, 2, 3.8]) if (R() < .72) S.put([box(.34, .05, 1.9, 0, .09, 0, '#2c251f', 9)], x + w + (R() - .5) * .5, z, Math.cos(z * .07) * .11); }
  for (let i = 0; i < 26; i++) S.put([cyl(.5 + R(), .5 + R(), .012, 0, .085, 0, '#56605c', 4, 9)], (R() - .5) * 15, -30 + R() * 100, R() * 3);
  // ---- houses: a crowded left side, a thinner right one ----
  const house = (x, z, ry, i, porch, big) => { const w = 7 + R() * 2.6, d = 6.4 + R() * 1.6, floors = big || (R() < .62 ? 2 : R() < .7 ? 1 : 3), h = floors * 3.1 + R(); const g = home(w, d, h, i + 130, { wall: WALLS[R() * 5 | 0], roof: ROOF[R() * 3 | 0], trim: '#2f2825', floors, pitch: .75 + R() * .5, ruin: R() < .34 ? .35 + R() * .4 : 0 }); if (porch) g.push(...front(w, d, h, R)); S.put(g, x, z, ry, [w / 2 + .15, d / 2 + .15, h + 5]); };
  let i = 0;
  for (let z = 61; z > -30; z -= 10.4) house(-15.5 - R() * 1.2, z, Math.PI / 2 + (R() - .5) * .08, i++, 1);
  for (let z = 57; z > -34; z -= 12.5) house(-29 - R() * 3, z, Math.PI / 2 + (R() - .5) * .3, i++, 0);
  for (const z of [62, 25, 13.5, 2, -10, -23]) house(16 + R() * 2, z, -Math.PI / 2 + (R() - .5) * .1, i++, 1);
  for (let z = 30; z > -36; z -= 13) house(31 + R() * 4, z, -Math.PI / 2 + (R() - .5) * .4, i++, 0);
  for (let z = -48; z <= 52; z += 13) for (let x = -55; x <= 55; x += 13) { const q = Math.hypot(x, z); if (q > 62 || Math.abs(x) < (z < -28 ? 16 : 39) || x > 20 && z > 30 && x < 32 || R() < .2) continue; house(x + R() * 3 - 1.5, z + R() * 3 - 1.5, (R() * 4 | 0) * Math.PI / 2 + (R() - .5) * .3, i++, 0); }
  // ---- the pale house at the end of the street ----
  { const P = '#c2bdaa', g = home(17, 11, 22, 7, { wall: P, roof: '#4a4648', trim: '#8a8476', floors: 6, pitch: .34, stone: 1 });
    for (let f = 1; f <= 6; f++) g.push(box(17.9, .3, 11.9, 0, f * 3.67, 0, '#d4cfbc', 0));
    for (let k = 0; k < 6; k++) g.push(cyl(.22, .2, 3.3, -7.5 + k * 3, 0, 8, '#d4cfbc', 0, 8)); g.push(box(17.4, .3, 3, 0, 3.5, 7, '#9a9482', 0), box(17, .9, .3, 0, 4.1, 8.4, '#aaa492', 0));
    g.push(box(7, 8, 6, 0, 26, 0, P, 0), box(8, .4, 7, 0, 30.1, 0, '#d4cfbc', 0), cone(5.2, 4.6, 0, 30.3, 0, '#3e3a3e', 2, 4), box(.14, 3, .14, 0, 35.8, 0, IRON, 4), ...[-1.8, 0, 1.8].map(x => box(.9, 1.8, .2, x, 27.6, 3.05, '#171719', 2))); S.put(g, 0, -46, 0, [8.8, 5.8, 40]); }
  // ---- the wheel ----
  S.put(wheel(9.5, R), 17.5, 44, -.42, [10, 2.2, 20]);
  // ---- what nobody picked up ----
  for (let k = 0; k < 170; k++) { const side = R() < .5 ? -1 : 1, x = side * (3 + R() * R() * 9), z = -32 + R() * 100, l = .8 + R() * 2.6; S.put([box(l, .07 + R() * .09, .18 + R() * .18, 0, .14 + R() * .12, 0, R() < .5 ? '#5e5042' : '#6e604e', 2, 0, (R() - .5) * .3)], x, z, R() * TAU); }
  for (const [x, z] of [[-9, 56], [-10, 33], [9, 20], [-8.5, 8], [10, -6], [-9.5, -20], [8, 58]]) { S.put([cyl(.5, .5, 1.1, 0, 0, 0, '#5a4636', 2, 10), cyl(.53, .53, .08, 0, .25, 0, IRON, 4, 10), cyl(.53, .53, .08, 0, .8, 0, IRON, 4, 10), box(1, .9, 1, 1.15, .45, .3, '#6a5844', 2, .4)], x, z, R() * 3).post(x, z, .7, 1.1); }
  for (const [x, z, ry] of [[-6.5, 43, .4], [6, 9, -.7], [-4, -26, 2.2]]) S.put(cart(), x, z, ry, [.9, 1.6, 1.5]);
  for (const [x, z, t] of [[-11, 48, .1], [11.5, 32, -.16], [-11.2, 16, -.06], [11, -2, .09], [-10.8, -14, .2], [11.4, -28, -.05]]) S.put([cyl(.17, .12, 9, 0, 0, 0, '#3a302a', 2, 7), box(2.4, .12, .12, 0, 8.3, 0, '#3a302a', 2), box(1.7, .12, .12, 0, 7.6, 0, '#3a302a', 2)].map(q => q.applyMatrix4(new THREE.Matrix4().makeRotationZ(t))), x, z).post(x, z, .3, 9);
  for (let z = 66; z > 34; z -= 2.6) { const x = 10.4 + Math.sin(z) * .2; S.put([box(.16, 1.3, .16, 0, .6, 0, '#4c4036', 2, 0, (R() - .5) * .3), ...(R() < .8 ? [box(.09, .12, 2.7, 0, .95, -1.3, '#66564a', 2, 0, (R() - .5) * .1)] : []), ...(R() < .6 ? [box(.09, .12, 2.7, 0, .5, -1.3, '#66564a', 2)] : [])], x, z); }
  for (let k = 0; k < 320; k++) { const x = (R() < .5 ? -1 : 1) * (7 + R() * R() * 8), z = -34 + R() * 104, t = []; for (let q = 0; q < 5; q++) t.push(cone(.05, .3 + R() * .5, (R() - .5) * .5, 0, (R() - .5) * .5, R() < .5 ? '#6e6c46' : '#585a3a', 2, 3)); S.put(t, x, z); }
  // somebody stands in the middle of the street, and does not move
  if (CITY_LOCKED) S.put([cyl(.4, .2, 1.35, 0, .05, 0, '#17151a', 2, 8), ball(.2, 0, 1.56, 0, '#1c1a1e', 2, 8), cone(.27, .3, 0, 1.6, 0, '#141216', 2, 8)], 1.2, -14);
  if (!CITY_LOCKED) { S.put([cyl(1.7, 1.7, .3, 0, 0, 0, '#3c3a42', 4, 14), ...Array.from({ length: 12 }, (_, k) => cyl(.06, .06, 3, Math.sin(k / 12 * TAU) * 1.5, .3, Math.cos(k / 12 * TAU) * 1.5, '#4c4a54', 4, 5)), cone(1.8, 1, 0, 3.2, 0, '#3c3a42', 4, 12)], -8, -13).post(-8, -13, 1.8, 3); } // where the one who is taken waits (SPOTS.cage)
  return S;
}
