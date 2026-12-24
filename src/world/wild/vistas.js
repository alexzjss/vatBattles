// The great works that stand on the edges of the land, to be seen from the other end of it: a broken aqueduct behind the tree, keeps on pillars of rock in the northern mountains, lone towers.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { V, rng, TAU } from '../../core/math.js'; import { ground, road } from './land.js'; import { M4, box, cyl, cone, arch, crag, tower, turn, PALE, STONE } from './parts.js';
const OLD = '#8d8676', DIM = '#6e695f', ROOF = '#3c4a5c', MOSS = '#566b34';
export function vistas(track, mat) {
  const R = rng(311), out = [], put = list => { const m = new THREE.Mesh(mergeGeometries(list), mat); out.push(m); return m; };
  // ---- the aqueduct ----
  for (const [from, to, z] of [[-250, -52, -322], [52, 250, -316]]) {
    const g = [], step = 22, deck = 62;
    for (let x = from; x <= to; x += step) {
      const y = ground(x, z) - 3, h = deck - y, broken = R() < .16; if (road(x, z).d < 7) continue;
      g.push(box(5, broken ? h * (.35 + R() * .4) : h, 7, x, y + (broken ? h * .25 : h / 2), z, OLD, 0), box(6.4, 3, 8.4, x, y + 3, z, DIM, 0)); track.solid('land', { x, z, hw: 3, hd: 4, c: 1, s: 0, top: deck });
      if (broken || x + step > to) continue;
      g.push(arch(step - 5, 3, 6, x + step / 2, deck - step / 2 - 1.2, z, 0, OLD, 0, 2.5), box(step, 2.4, 7.6, x + step / 2, deck + 1.4, z, PALE, 0), box(step, 1.2, .6, x + step / 2, deck + 3.2, z + 3.5, DIM, 0), box(2.6, 1.4, 8, x + step / 2, deck + 3, z, DIM, 0));
      if (R() < .55) { const small = []; for (let i = 0; i < 3; i++) small.push(arch(4.6, 3, 4, x + 5 + i * 6, deck + 3.6, z, 0, DIM, 0, .9)); small.push(box(step * .86, 1, 5, x + step / 2, deck + 10.6, z, OLD, 0)); g.push(...small); }
    }
    g.push(...turn(tower(7, 52, OLD, ROOF, { n: 9, spire: .45 }), from - 8, z, 0, ground(from - 8, z) - 4), ...turn(tower(6, 66, OLD, ROOF, { n: 9, flat: true }), to + 8, z, 0, ground(to + 8, z) - 4));
    put(g);
  }
  // ---- keeps on pillars of rock ----
  for (const [x, z, h, w, s] of [[188, -402, 104, 36, 1], [-190, -418, 138, 30, .85], [424, -130, 86, 26, .65]]) {
    const y = ground(x, z) - 8, top = y + h, g = [crag(x + 500 | 0, '#57534f').applyMatrix4(M4(x - w * .25, y, z, R() * 6, 0, 0, w, h, w))];
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .5; g.push(crag(i + 40, '#4d4a48').applyMatrix4(M4(x + Math.sin(a) * w * .7, y, z + Math.cos(a) * w * .7, a, 0, 0, w * .42, h * (.45 + R() * .35), w * .42))); }
    g.push(cyl(17 * s, 16 * s, 9, x, top - 7, z, DIM, 0, 10), box(19 * s, 17 * s, 15 * s, x, top + 9 * s, z, OLD, 0), cone(14 * s, 15 * s, x, top + 17 * s, z, ROOF, 2, 4));
    for (const [dx, dz, r, th] of [[-13, 7, 3.6, 30], [12, 9, 3, 24], [10, -10, 4.4, 42], [-9, -11, 2.6, 20], [1, 1, 3.4, 52]]) g.push(...turn(tower(r * s, th * s, OLD, ROOF, { n: 8, spire: .9 }), x + dx * s, z + dz * s, 0, top + 1));
    put(g);
  }
  // ---- lone towers, broken at the top ----
  for (const [x, z, r, h] of [[-128, -228, 4.2, 38], [158, -68, 3.6, 30], [-196, 62, 3.2, 26], [128, -296, 5, 54]]) {
    if (road(x, z).d < r + 4) continue; const y = ground(x, z) - 2, g = turn(tower(r, h, OLD, ROOF, { n: 9, flat: true }), x, z, R() * 6, y);
    for (let i = 0; i < 7; i++) { const a = R() * TAU, d = r + 1 + R() * 5; g.push(box(1 + R() * 2, .6 + R(), 1 + R() * 2, x + Math.sin(a) * d, ground(x + Math.sin(a) * d, z + Math.cos(a) * d) + .3, z + Math.cos(a) * d, i % 3 ? STONE : MOSS, 0, R() * 3)); }
    put(g); track.solid('land', { x, z, r: r * 1.15, top: y + h + 4 });
  }
  return out;
}
