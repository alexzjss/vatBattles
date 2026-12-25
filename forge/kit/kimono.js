// The pieces a kimono is made of: the crossed top, the wide hakama, white tabi on straw sandals. Each recipe still picks its own colours, trims and ornaments.
import { THREE, V, lerp, DEG, smooth, T, both, prof, min, max, abs, waist, collar, trousers, near, sole } from './tailor.js';

/** how far the collar opens at height y */
export const vee = (y, low = 1.14) => .004 + .100 * smooth(low, 1.47, y);
/** the top, crossed left over right, with a band along each edge of the neckline and an under-collar showing inside it */
export function kimonoTop(b, D, A, { color, inner, band, under, low = 1.14 }) {
  const { body, sx, ny } = A;
  b.mesh(body.clip((x, y) => min(y - .96, ny + .03 - y, sx - .01 - abs(x))).push(() => .005), { color: under, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .95, ny - .006 - y, sx + .09 - abs(x), z > 0 && abs(x) < .2 ? abs(x + (y < low ? (low - y) * .3 : 0)) - vee(y, low) + (y < low ? 1 : 0) : 1))._relax(10).push((x, y) => .017 + .006 * smooth(1.12, .97, y) + .004 * smooth(sx, sx + .1, abs(x))), { color, inner, th: .006, mat: 0 });
  for (const [s, o] of [[1, .005], [-1, 0]]) b.strip(Array.from({ length: 16 }, (_, i) => { const t = i / 15, y = lerp(1.462, .99, t), x = y > low ? s * (vee(y, low) + .008) : lerp(s * .012, -s * .07, smooth(low, .99, y)), z = D.surf(x, y) + .022 + o; return [[x - .017, y, z - .002], [x + .017, y, z]]; }), y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine', band, 5, .004);
  collar(b, 'neck', band, t => { const a = (180 - 166 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .068, ny - .022, C * .066 + .006], [S * .066, ny + .020, C * .064 + .008]]; }, 30, .010, 0);
}
/** the hakama: full trousers to the ankle, pleats pressed into them, that swing with the legs */
export function hakama(b, A, { color, inner, fold }) {
  const c0 = new THREE.Color(color), c1 = new THREE.Color(fold);
  b.mesh(trousers(A, { top: 1.005, bot: .115, k: prof([.11, .098], [.25, .108], [.45, .098], [.62, .076], [.80, .048], [.92, .026], [1.0, .010]) }), { color, inner, th: .005, sim: { grow: (x, y) => .022 + .085 * smooth(.95, .25, y), pin: (x, y) => max(smooth(.90, .96, y), .10), soft: (x, y) => .3 * smooth(.6, .2, y), drop: .25 }, colorFn: (x, y, z, c) => { const k = (Math.atan2(z, abs(x) - .092) * 2.6 + 40) % 1; return c.copy(y < .93 && k < .16 ? c1 : c0); } });
}
/** split-toe socks on straw sandals */
export function tabi(b, A, { sock = '#e6e0d4', straw = '#9a7a48', thong }) {
  b.mesh(A.shoes.clip((x, y) => y - .010).push(() => .002), { color: sock, mat: 0 });
  b.mesh(A.body.clip((x, y) => min(.14 - y, y - .05, .3 - abs(x))).push(() => .008), { color: sock, th: .004, mat: 0 });
  sole(b, A, { color: straw, h: .026, out: .016 });
  both((s, n) => { const a = A.J['ft' + n], t = A.J['to' + n]; for (const o of [1, -1]) b.geo(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(t.x, .074, t.z + .02), V((a.x + t.x) / 2 + o * .022, .100, (a.z + t.z) / 2 + .02), V(a.x + o * .050, .052, a.z + .035)), 10, .0055, 6), 'ft' + n, thong, 5); });
}
/** a sash wound twice with a cord over it, knotted in front with two ends */
export function obi(b, D, A, { color, cord, knot = .055, ends = true }) {
  b.mesh(waist(A, .955, 1.065, .034), { color, th: .012, mat: 0 });
  for (const y of [1.002, 1.016]) b.mesh(waist(A, y, y + .009, .050), { color: cord, th: .004, mat: 5 });
  const z = D.surf(0, 1.01) + .058; b.geo(new THREE.SphereGeometry(.020, 12, 10), 'hips', cord, 5, T(knot, 1.010, z, 0, 0, 0, [1.3, .9, .6]));
  if (ends) for (const [dx, l] of [[-.020, .17], [.018, .21]]) b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(knot, 1.0, z), V(knot + dx, .94, z + .014), V(knot + dx * 1.6, 1.0 - l, z + .02)]), 14, .0075, 6), 'hips', cord, 5);
}
