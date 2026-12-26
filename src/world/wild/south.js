// The south of the open world, down the other side of the mountain: the sorcerer's tower, the hunters' wood and its old tree, the blue stone, the torn ground with its one bridge, the water, and the wall of violet air. The lie of it is in land.js.
import * as THREE from 'three'; import { G, NOISE } from '../../render/cel.js'; import { V, rng, lerp, TAU } from '../../core/math.js'; import { PLACE, ground, road, along, RAVINES, BRIDGE, RIVER, LAKES, WATER, BARRIER, SCAR, beyond, ravine } from './land.js';
import { Site, M4, box, bit, cyl, ball, cone, bar, tube, turn, arch, dial, home, hearth, tent, banner, crag, column, grave, cart, well, scarecrow, IRON, PALE, WOOD } from './parts.js';
const around = (P, ry, a, b) => [P.x + Math.cos(ry) * a + Math.sin(ry) * b, P.z - Math.sin(ry) * a + Math.cos(ry) * b];
/** which way the doors of the tower and the cut of the tree look */
export const TOWER_RY = 1.25, OAK_RY = -2.03;
export const AT = {
  shop: V(...(([x, z]) => [x, 0, z])(around(PLACE.tower, TOWER_RY, 4.6, 15.2))), door: V(...(([x, z]) => [x, 0, z])(around(PLACE.tower, TOWER_RY, 0, 13.4))),
  stone: V(PLACE.shrine.x, 0, PLACE.shrine.z), cut: V(...(([x, z]) => [x, 0, z])(around(PLACE.oak, OAK_RY, 0, 10.4))), wall: V(-249, 0, 1105),
};
export const HUNTS_AT = [[20, 648], [-96, 800], [130, 742]];
const VIOLET = '#9a46ff', BLUE = '#48b8ff';

export function sorcerer(T) {
  const P = PLACE.tower, S = new Site(T, P), R = rng(81), C = '#8a8274', C2 = '#6c6660', DARK = '#2b2736';
  // the shaft, in four drums, each narrower than the one under it
  const g = [cyl(12.5, 11.4, 2.2, 0, 0, 0, C2, 0, 8), cyl(9.4, 8.2, 24, 0, 2, 0, C, 0, 8), cyl(9.3, 9.3, 1.4, 0, 25.4, 0, C2, 0, 8), cyl(7.6, 6.6, 22, 0, 26.6, 0, C, 0, 8), cyl(8, 8, 1.3, 0, 48, 0, C2, 0, 8), cyl(5.8, 5.2, 18, 0, 49, 0, C, 0, 8), cyl(7.4, 6.2, 3, 0, 66, 0, C2, 0, 8), cone(6.4, 14, 0, 74, 0, DARK, 2, 8)];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, x = Math.sin(a), z = Math.cos(a); g.push(box(2, 22, 3.4, x * 9.6, 11, z * 9.6, C2, 0, a), cone(1.5, 4, x * 9.8, 22, z * 9.8, C2, 0, 4), box(.9, 12, 1.4, x * 7.3, 33, z * 7.3, C2, 0, a), cone(.8, 3.4, x * 6.6, 69, z * 6.6, DARK, 2, 4)); }
  for (const [y, r, n] of [[13, 9.0, 8], [35, 7.2, 8], [56, 5.6, 8]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; if (!i && y < 20) continue; g.push(box(1.1, 3.2, .5, Math.sin(a) * r, y + (i % 2) * 2.4, Math.cos(a) * r, i % 3 ? '#c48a3a' : VIOLET, 7, a)); }
  // the stair to the door, and the door
  g.push(arch(4.2, 4.4, 1.8, 0, 0, 9.4, 0, C2, 0, 1.3), box(4.2, 6.6, .5, 0, 3.3, 9, '#2a1a3a', 2), box(.14, 6.4, .2, 0, 3.2, 9.3, '#c49a48', 4), dial(1.2, 1.45, .2, 0, TAU - .01, '#c49a48', 4, 0, 5.2, 9.32));
  for (let i = 0; i < 4; i++) g.push(box(7 - i * .7, .3, 1.2, 0, .15, 13.4 - i * 1.1, PALE, 0));
  // the lantern at the top, where something violet is kept
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; g.push(bar(V(Math.sin(a) * 4, 87, Math.cos(a) * 4), V(Math.sin(a) * .5, 96, Math.cos(a) * .5), .35, .12, DARK, 2, 5)); }
  g.push(bit(new THREE.OctahedronGeometry(2.6), VIOLET, 7, 0, 91, 0, 0, 0, 0, 1, 1.7, 1), bit(new THREE.TorusGeometry(5.6, .16, 5, 40), '#c49a48', 4, 0, 84, 0, 0, Math.PI / 2 - .2), bit(new THREE.TorusGeometry(4.4, .12, 5, 36), '#8a5cd0', 7, 0, 92, 0, 0, Math.PI / 2 + .4));
  S.put(g, 0, 0, TOWER_RY).post(0, 0, 11.6, 90);
  // the garden wall round it, open to the road, and lamps of blue fire
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = Math.sin(a) * 27, z = Math.cos(a) * 27; if (road(P.x + x, P.z + z).d < 9 || Math.abs(Math.atan2(Math.sin(a - TOWER_RY), Math.cos(a - TOWER_RY))) < .42) continue; S.put([box(6.2, 1.4, .9, 0, .7, 0, C2, 0), box(1.3, 2.6, 1.3, 3.2, 1.3, 0, C, 0), ball(.4, 3.2, 3, 0, i % 2 ? BLUE : VIOLET, 7, 8)], x, z, a, [3.2, .5, 2]); }
  for (let i = 0; i < 34; i++) { const a = R() * TAU, d = 16 + R() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(Math.atan2(Math.sin(a - TOWER_RY), Math.cos(a - TOWER_RY))) < .7) continue; const h = .6 + R() * 2; S.put([bar(V(0, -.1, 0), V((R() - .5), h, (R() - .5)), .22, .02, i % 2 ? '#6ad8ff' : '#9a6aff', i % 3 ? 2 : 7, 5)], x, z); }
  // the keeper, under an awning, with what is for sale
  const stall = [box(3.4, 1.0, 1.1, 0, .5, 1.1, '#6a5444', 2), box(3.6, .14, 1.3, 0, 1.05, 1.1, '#8a6e56', 2), ...[-1.9, 1.9].flatMap(x => [box(.16, 3.2, .16, x, 1.6, 1.6, WOOD, 2), box(.16, 3.6, .16, x, 1.8, -.9, WOOD, 2)]), box(4.4, .12, 3.3, 0, 3.4, .35, '#4a2a6a', 2, 0, 0, .14),
    cone(.62, 1.7, 0, 0, -.1, '#3a2456', 2, 9), ball(.27, 0, 1.78, -.1, '#c8a488', 2, 9), cone(.5, .7, 0, 1.94, -.1, '#2a1a44', 2, 9), bit(new THREE.CylinderGeometry(.55, .55, .06, 12), '#2a1a44', 2, 0, 1.94, -.1), bar(V(.75, 0, .1), V(.75, 2.3, .1), .05, .05, WOOD, 2), ball(.14, .75, 2.42, .1, BLUE, 7, 8),
    box(.1, 1.0, .06, -1.1, 1.17, 1.1, '#c8d0dc', 4, 1.2), ball(.17, -.35, 1.28, 1.1, '#d84a5a', 7, 8), ball(.14, .1, 1.24, 1.2, '#4ad88a', 7, 8), box(.5, .32, .4, .9, 1.28, 1.05, '#c49a48', 4), box(.9, .7, .8, 2.6, .35, .2, '#75604e', 2, .4), box(.7, .55, .7, -2.5, .28, .5, '#6a5444', 2, -.3)];
  { const [x, z] = around(P, TOWER_RY, 4.6, 13); S.put(stall, x - P.x, z - P.z, TOWER_RY, [2, 1.3, 3]); }
  return S;
}

export function oak(T) {
  const P = PLACE.oak, S = new Site(T, P), R = rng(404), BARK = '#4e3a2e', BARK2 = '#3e2e26', LEAF = ['#2e4a2a', '#3a5a30', '#27402a', '#48642e'], g = [];
  g.push(cyl(9, 6.2, 9, 0, -1, 0, BARK, 2, 11), cyl(6.2, 5.2, 14, 0, 8, 0, BARK, 2, 11), cyl(5.2, 3.6, 12, 0, 22, 0, BARK2, 2, 9));
  for (let i = 0; i < 26; i++) { const a = R() * TAU, h = 3 + R() * 18, r = h < 9 ? 8.6 - h * .28 : 6 - (h - 9) * .06; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .5 && h < 16) continue; g.push(bar(V(Math.sin(a) * (r + .7), -.5, Math.cos(a) * (r + .7)), V(Math.sin(a + .15) * r * .86, h, Math.cos(a + .15) * r * .86), .7, .25, i % 2 ? BARK2 : '#5a4434', 2, 5)); }
  for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * TAU + (R() - .5) * .3; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .4) continue; const d = 14 + R() * 8, p = q => V(Math.sin(a + (q > 6 ? .2 : 0)) * q, 0, Math.cos(a + (q > 6 ? .2 : 0)) * q); g.push(tube([p(5).setY(5), p(8).setY(1.6), p(d * .75).setY(.8), p(d).setY(-.6)], t => 2.1 - 1.9 * t, BARK, 2, 24, 7)); }
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + R() * .3, y = 25 + R() * 12, d = 13 + R() * 13, e = V(Math.sin(a) * d, y + 6 + R() * 8, Math.cos(a) * d); g.push(tube([V(Math.sin(a) * 2, y - 6, Math.cos(a) * 2), V(Math.sin(a) * d * .5, y + 2, Math.cos(a) * d * .5), e], t => 1.7 - 1.4 * t, BARK2, 2, 16, 6)); for (let k = 0; k < 3; k++) g.push(bit(new THREE.IcosahedronGeometry(1, 1), LEAF[(i + k) % 4], 9, e.x + (R() - .5) * 8, e.y + (R() - .5) * 4, e.z + (R() - .5) * 8, R() * 3, R(), 0, 6 + R() * 3, 3.6 + R() * 2, 6 + R() * 3)); }
  for (let i = 0; i < 9; i++) g.push(bit(new THREE.IcosahedronGeometry(1, 1), LEAF[i % 4], 9, (R() - .5) * 20, 42 + R() * 12, (R() - .5) * 20, R() * 3, R(), 0, 8 + R() * 4, 5 + R() * 2, 8 + R() * 4));
  // the cut: one stroke, high on the left to low on the right, pale wood under the bark
  const cut = (w, h, z, c, m, y = 0, x = 0) => box(w, h, .5, x, 4.6 + y, z, c, m, 0, -.6);
  g.push(cut(8.4, 1.25, 7.85, '#c8a476', 2), cut(8.0, .62, 7.98, '#e2c392', 2, -.05), cut(8.6, .34, 8.1, '#2a1a12', 2), cut(8.8, .2, 7.95, BARK2, 2, .76, .5), cut(8.8, .2, 7.95, BARK2, 2, -.76, -.5));
  for (let i = 0; i < 9; i++) g.push(box(.25, .9 + R() * .8, .2, -3.2 + i * .8 + R() * .3, 4.6 + 2.2 - i * .55, 8.12, '#d8b684', 2, 0, -.6 + (R() - .5)));
  S.put(g, 0, 0, OAK_RY).post(0, 0, 8.4, 34);
  // old ropes and paper round its foot, left by those who came to look
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .31, x = Math.sin(a) * 19, z = Math.cos(a) * 19; if (Math.abs(Math.atan2(Math.sin(a - OAK_RY), Math.cos(a - OAK_RY))) < .5) continue; S.put([box(.3, 1.3, .3, 0, .65, 0, '#6a6670', 0), ball(.25, 0, 1.5, 0, '#e8b860', 7, 8)], x, z).post(x, z, .35, 2); }
  return S;
}

export function stone(T) {
  const P = PLACE.shrine, S = new Site(T, P), R = rng(52), C = '#77747e', C2 = '#57545f';
  const g = [bit(new THREE.RingGeometry(9, 10.2, 48), C, 0, 0, .14, 0, 0, -Math.PI / 2), bit(new THREE.RingGeometry(5.2, 6, 40), '#2a5c8a', 7, 0, .12, 0, 0, -Math.PI / 2), bit(new THREE.CircleGeometry(5.2, 40), '#6a6874', 0, 0, .09, 0, 0, -Math.PI / 2), cyl(3.2, 2.9, .55, 0, 0, 0, C, 0, 14), cyl(2.2, 1.9, .6, 0, .55, 0, PALE, 0, 12), cyl(.9, 1.25, 2.2, 0, 1.15, 0, C2, 0, 8), cyl(1.5, 1.1, .4, 0, 3.35, 0, PALE, 0, 8)];
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.push(box(.25, .06, 3, Math.sin(a) * 7.6, .14, Math.cos(a) * 7.6, i % 2 ? '#3a78b0' : C2, i % 2 ? 7 : 0, a)); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 3.0, x = Math.sin(a) * 5.6, z = Math.cos(a) * 5.6; g.push(bit(new THREE.CylinderGeometry(.22, .6, 4.6, 4), C2, 0, x, 2.3, z, a), ball(.26, x, 4.8, z, '#1a6ae0', 7, 8)); }
  S.put(g, 0, 0).post(0, 0, 3.0, 5); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 3.0; S.post(Math.sin(a) * 5.6, Math.cos(a) * 5.6, .6, 5); }
  // the ring of rocks round it
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + (R() - .5) * .1, d = 18 + (i % 3) * 4.5 + R() * 2, x = Math.sin(a) * d, z = Math.cos(a) * d; if (road(P.x + x, P.z + z).d < 6) continue; const h = 1 + R() * (i % 3 === 2 ? 4.5 : 2), r = .8 + R() * 1.3; S.put([crag(i + 60, R() < .5 ? '#5a5864' : '#4a4854').applyMatrix4(M4(0, -.5, 0, R() * 6, (R() - .5) * .18, (R() - .5) * .18, r, h, r))], x, z).post(x, z, r * .85, h); }
  return S;
}

export function hunters(T) {
  const S = new Site(T, { x: 0, z: 0, h: 0 }), R = rng(19), at = (list, x, z, ry = 0, solid, post) => { const h = ground(x, z); S.put(list, x, z, ry, null, h); if (solid) S.wall(x, z, solid[0], solid[1], ry, h + solid[2]); if (post) S.post(x, z, post, h + 6); };
  const hide = () => [box(.14, 2.2, .14, -1.3, 1.1, 0, WOOD, 2), box(.14, 2.2, .14, 1.3, 1.1, 0, WOOD, 2), box(2.9, .12, .12, 0, 2.15, 0, WOOD, 2), box(1.0, 1.5, .08, -.55, 1.3, 0, '#8a6a4a', 2, 0, .06), box(.8, 1.2, .08, .62, 1.45, 0, '#6e5a48', 2, 0, -.08)];
  const butt = () => [cyl(.12, .12, 1.4, 0, 0, -.2, WOOD, 2, 6), bit(new THREE.CylinderGeometry(.9, .9, .3, 14), '#b89a5a', 2, 0, 1.6, 0, 0, Math.PI / 2), bit(new THREE.CircleGeometry(.56, 14), '#a8402a', 2, 0, 1.6, .16), bit(new THREE.CircleGeometry(.24, 12), '#e8e0d0', 2, 0, 1.6, .17), bar(V(.2, 1.8, .15), V(.34, 1.95, 1), .03, .03, '#4a3a2a', 2, 5)];
  const stand = () => [...[-1.4, 1.4].flatMap(x => [-1.4, 1.4].map(z => bar(V(x * 1.3, 0, z * 1.3), V(x, 6, z), .18, .14, WOOD, 2, 6))), box(3.6, .25, 3.6, 0, 6.1, 0, '#6d5a50', 2), ...[-1, 1].flatMap(s => [box(3.6, .12, .12, 0, 7.1, s * 1.75, WOOD, 2), box(.12, .12, 3.6, s * 1.75, 7.1, 0, WOOD, 2)]), cone(3, 2, 0, 8.6, 0, '#4a5a36', 2, 4), box(.14, 2.4, .14, 0, 7.4, -1.6, WOOD, 2), ...Array.from({ length: 11 }, (_, i) => box(.9, .1, .1, 0, .5 + i * .52, 2.0 - i * .05, WOOD, 2))];
  HUNTS_AT.forEach(([x, z], k) => { at(hearth(), x + 6, z - 5, 0, null, .95); at(tent('#4a5238'), x + 9.5, z - 1, -1.4 + k, [1.5, 1.7, 2]); at(tent('#5a4a36'), x + 2, z - 10, .4 + k, [1.5, 1.7, 2]); at(hide(), x - 7, z - 5, .7 + k, [1.5, .3, 2]); at(butt(), x - 9, z + 5, 2.2 + k, null, .6); at(butt(), x - 6.5, z + 8, 2.6 + k, null, .6); at(stand(), x + 8, z + 10, k * 2.1, [1.8, 1.8, 7]); at([bit(new THREE.CylinderGeometry(.3, .3, 2.4, 9), '#4e3e38', 2, 0, .3, 0, 0, 0, Math.PI / 2)], x + 6, z - 1.5, .2, [1.2, .35, .7]); });
  // snares and marked posts along the paths of the wood
  for (let i = 0; i < 60; i++) { const x = -20 + (R() - .5) * 420, z = 700 + (R() - .5) * 260, rd = road(x, z); if (rd.d < 5 || Math.hypot(x - PLACE.oak.x, z - PLACE.oak.z) < 50) continue; if (i % 3) at([box(.18, 1.6, .18, 0, .8, 0, WOOD, 2), box(.6, .3, .05, 0, 1.3, .1, '#b8402a', 2)], x, z, R() * 6); else at([dial(.55, .7, .08, 0, TAU - .01, IRON, 4, 0, .06, 0, 0, -Math.PI / 2), ...Array.from({ length: 8 }, (_, q) => cone(.07, .3, Math.sin(q * .785) * .55, .05, Math.cos(q * .785) * .55, IRON, 4, 4))], x, z); }
  return S;
}

/** the torn ground, the bridge, the old places of the plain */
export function wilds(T) {
  const S = new Site(T, { x: 0, z: 0, h: 0 }), R = rng(66), at = (list, x, z, ry = 0, y) => { S.put(list, x, z, ry, null, y ?? ground(x, z) - .1); };
  // columns of rock that stand along the walls of the cracks
  for (const P of RAVINES) for (let i = 1; i < P.length; i++) { const [ax, az, aw] = P[i - 1], [bx, bz, bw] = P[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; for (let d = 0; d < l; d += 3.4) for (const s of [-1, 1]) { const t = d / l, w = lerp(aw, bw, t) + R() * 3 - .5, x = ax + (bx - ax) * t - uz * w * s, z = az + (bz - az) * t + ux * w * s; if (along(BRIDGE, x, z).d < 11 || road(x, z).d < 6) continue; const rim = Math.min(ground(x - uz * s * 9, z + ux * s * 9), 34), h = 16 + R() * 18, r = 2 + R() * 3; S.put([crag(i * 7 + (d | 0), R() < .5 ? '#6a5e56' : '#554c4a').applyMatrix4(M4(0, rim - h + R() * 2.6 - 1.2, 0, R() * 6, 0, 0, r, h, r))], x, z); } }
  { const [[ax, az], [bx, bz]] = BRIDGE, l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, ry = Math.atan2(ux, uz); for (let d = 8; d < l - 6; d += 4) for (const s of [-1, 1]) { const x = ax + ux * d - uz * s * 5.2, z = az + uz * d + ux * s * 5.2, h = ground(x, z); S.put([box(.8, 1.4, .8, 0, .5, 0, '#8a8478', 0), box(.3, .25, 4.2, 0, .9, 2, '#6a645a', 0)], x, z, ry, null, h); S.wall(x + ux * 2, z + uz * 2, .4, 2.2, ry, h + 1.6); } }
  // a village nobody came back to
  for (const [x, z, w, d, ry] of [[-64, 1108, 8, 7, 1.2], [-46, 1128, 7, 6, -2.2], [-78, 1130, 9, 7, 2.6], [-60, 1086, 7, 6, .2]]) { at(home(w, d, 3.6, x + 300, { ruin: .8, wall: '#7a7268', roof: '#4a3a38' }), x, z, ry); S.wall(x, z, w / 2 + .2, d / 2 + .2, ry, ground(x, z) + 7); }
  // the mill and its field of wheat
  { const x = 96, z = 1246, h = ground(x, z); at([cyl(3.4, 2.5, 9, 0, 0, 0, '#8a7a66', 0, 10), cone(3.2, 3.6, 0, 9, 0, '#5a3a32', 2, 10), box(1.4, 2.4, .4, 0, 1.2, 3.2, '#3a2a26', 2), ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 + .5; return [box(.2, 7, .12, Math.sin(a) * 3.5, 8 + Math.cos(a) * 3.5, 3.6, WOOD, 2, 0, -a), box(1.2, 5, .06, Math.sin(a) * 4.3 + Math.cos(a) * .6, 8 + Math.cos(a) * 4.3 - Math.sin(a) * .6, 3.55, '#c8b898', 2, 0, -a)]; })], x, z, -.3); S.post(x, z, 3.6, h + 14); for (let i = -9; i <= 9; i++) for (let j = -7; j <= 7; j++) { const u = x + i * 1.9 + R(), v = z + j * 2.1 + R(); if (Math.hypot(u - x, v - z) < 6 || road(u, v).d < 4) continue; at([bar(V(0, 0, 0), V(R() - .5, 1 + R() * .4, R() - .5), .16, .02, R() < .5 ? '#c8a048' : '#b08c3a', 2, 4)], u, v); } }
  // rings of standing stones; the one at the bottom keeps a pool
  for (const [cx, cz, r, n, tall] of [[246, 1132, 13, 14, 3], [262, 1285, 18, 12, 6.5]]) for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (road(x, z).d < 5) continue; const h = tall * (.7 + R() * .6), y = ground(x, z); at([box(1.6, h, .9, 0, h / 2, 0, '#6e6a70', 0, 0, (R() - .5) * .12), box(.3, .8, .1, 0, h * .6, .5, BLUE, 7)], x, z, a); S.post(x, z, .9, y + h); }
  at([cyl(1, .8, 7, 0, 0, 0, '#6e6a70', 0, 6), cone(.9, 2, 0, 7, 0, '#57545f', 0, 6)], 246, 1132); S.post(246, 1132, 1.2, ground(246, 1132) + 9);
  // what else the plain keeps
  for (const [x, z, k] of [[150, 850, 0], [-70, 920, 1], [60, 1070, 0], [-150, 1000, 1], [300, 970, 1], [350, 1180, 0], [-10, 1220, 1], [180, 960, 0]]) { if (k) { at([arch(3.4, 4.2, 1.3, 0, 0, 0, 0, '#8d877c', 0, 1), box(1, 3, 1.3, 4, 1.2, .3, '#7b7670', 0, .1, .3)], x, z, R() * 6); } else for (let i = 0; i < 4; i++) { const u = x + (R() - .5) * 9, v = z + (R() - .5) * 9, n = 1.4 + R() * 3; at(column(n), u, v); S.post(u, v, .8, ground(u, v) + n); } }
  // past the scar: crags of grey rock, to be looked at only
  for (let i = 0; i < 520; i++) { const x = -470 + R() * 540, z = 880 + R() * 500, b = beyond(x, z); if (b < 12 || b > 130) continue; if (i % 3) { const h = 4 + R() * 16 * Math.min(1, b / 40), r = 1.4 + R() * 3; at([crag(i, R() < .5 ? '#66625e' : '#4f4c4b').applyMatrix4(M4(0, -1, 0, R() * 6, (R() - .5) * .25, (R() - .5) * .25, r, h, r))], x, z); } }
  return S;
}

/** the wall of violet air: a curtain that moves over the sea, and a solid line nobody crosses; the scar of the south west is closed by a line that is not seen */
export function barrier(T, L) {
  for (let i = 1; i < SCAR.length; i++) { const [ax, az] = SCAR[i - 1], [bx, bz] = SCAR[i], l = Math.hypot(bx - ax, bz - az); T.solid('land', { x: (ax + bx) / 2, z: (az + bz) / 2, hw: l / 2 + .5, hd: 1.4, c: (bx - ax) / l, s: -(bz - az) / l, top: 500 }); }
  const P = [], U = [], I = [], n = 12; let run = 0, k = 0;
  for (let i = 1; i < BARRIER.length; i++) { const [ax, az] = BARRIER[i - 1], [bx, bz] = BARRIER[i], l = Math.hypot(bx - ax, bz - az); for (let j = i > 1 ? 1 : 0; j <= n; j++) { const t = j / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = WATER; P.push(x, y - 4, z, x, y + 120, z); U.push(run + l * t, 0, run + l * t, 1); if (k) I.push(k - 2, k, k - 1, k - 1, k, k + 1); k += 2; } run += l; T.solid('land', { x: (ax + bx) / 2, z: (az + bz) / 2, hw: l / 2 + .5, hd: 1.4, c: (bx - ax) / l, s: -(bz - az) / l, top: 500 }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uTime: G.uTime }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uTime;${NOISE}
  void main(){vec2 q=vec2(v.x*.06,v.y*3.);float n=fbm(q-vec2(0.,uTime*.22)),m=fbm(q*2.3+vec2(uTime*.13,n*2.));float body=(.16+.30*smoothstep(.45,.75,m))*smoothstep(1.,.25,v.y);
  float bolt=0.;for(int i=0;i<3;i++){float f=float(i),y=.10+f*.17+(fbm(vec2(v.x*.045+f*9.,uTime*.55+f))-.5)*.34+(vn(vec2(v.x*.5+f*3.,uTime*4.))-.5)*.035;bolt+=smoothstep(.014,0.,abs(v.y-y))*(.55+.45*step(.4,vn(vec2(v.x*.03-uTime*.8,f))));}
  float foot=smoothstep(.09,.04,v.y);vec3 c=vec3(.30,.06,.66)*(body+foot*.5)*.85+vec3(.62,.34,.95)*bolt*smoothstep(.9,.3,v.y)*.6;gl_FragColor=vec4(c,0.);}` })); m.frustumCulled = false; m.renderOrder = 4; L.add(m); return m;
}

/** river, lakes and the pool: one flat sheet each; the ground is carved under them (land.js) */
export function water(L) {
  const P = [], I = []; let k = 0;
  for (let i = 1; i < RIVER.length; i++) { const [ax, az, aw] = RIVER[i - 1], [bx, bz, bw] = RIVER[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, e = 3; for (const [x, z, w] of [[ax - ux * e, az - uz * e, aw], [bx + ux * e, bz + uz * e, bw]]) P.push(x - uz * (w + 6), WATER, z + ux * (w + 6), x + uz * (w + 6), WATER, z - ux * (w + 6)); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); k += 4; }
  for (const [x, z, r] of LAKES) { const n = 30; P.push(x, WATER + .02, z); for (let i = 0; i <= n; i++) { const a = i / n * TAU; P.push(x + Math.sin(a) * (r + 7), WATER + .02, z + Math.cos(a) * (r + 7)); if (i) I.push(k, k + i, k + i + 1); } k += n + 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uFogCol: G.uFogCol, uFog: G.uFog, uSunCol: G.uSunCol, uSunDir: G.uSunDir, uShade: G.uShade }, vertexShader: 'varying vec3 w;void main(){vec4 o=modelMatrix*vec4(position,1.);w=o.xyz;gl_Position=projectionMatrix*viewMatrix*o;}', fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 uFogCol,uFog,uSunCol,uSunDir,uShade;${NOISE}
  float waves(vec2 p){ float t=uTime; return vn(p*.55+vec2(t*.35,t*.21))*.55+vn(p*1.35-vec2(t*.42,-t*.30))*.3+vn(p*3.3+vec2(-t*.6,t*.7))*.15; }
  void main(){ vec3 to=cameraPosition-w; float d=length(to); vec3 V=to/d; float e=.12,h=waves(w.xz); vec3 N=normalize(vec3((h-waves(w.xz+vec2(e,0.)))/e*.2,1.,(h-waves(w.xz+vec2(0.,e)))/e*.2)); N=normalize(mix(N,vec3(0.,1.,0.),smoothstep(20.,90.,d)));
    vec3 R=reflect(-V,N); R.y=abs(R.y); float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
    vec3 sky=mix(uFogCol,vec3(.16,.30,.55)*(.4+uSunCol*.7),smoothstep(0.,.55,R.y)); float cloud=smoothstep(.45,.75,vn(R.xz/(R.y+.25)*1.7+uTime*.02)); sky=mix(sky,uFogCol*1.35,cloud*.3);
    vec3 deep=vec3(.012,.045,.042)*(uShade+uSunCol*.7); vec3 c=mix(deep,sky,clamp(fr*1.25+.06,0.,1.)); c+=uSunCol*(pow(max(dot(R,uSunDir),0.),260.)*3.+pow(max(dot(R,uSunDir),0.),24.)*.12);
    float a=clamp(.55+fr+smoothstep(2.,14.,d)*.18,0.,.96); c=mix(c,uFogCol,smoothstep(uFog.x,uFog.y,d)*uFog.z); gl_FragColor=vec4(c,a);}` })); m.frustumCulled = false; m.renderOrder = 1; L.add(m); return m;
}
