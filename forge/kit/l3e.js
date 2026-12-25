// Shared pieces of the Act III mountain and interlude cast (l3-e: 330, 331, 332, 335, 337, P06, P08).
import { THREE, V, rng, lerp, T, both, min, max, abs, smooth } from './tailor.js';
import { reach, boneAt } from './l2b.js';

/** a heavy fur mantle: rows of hanging tufts over the shoulders and round the back, open at the front */
export function fur(b, A, { colors, y = A.ny + .012, rows = 4, seed = 9, drop = .056, n = 40, L = .085, w = .026, open = .62, shoulder = A.sx + .07 }) {
  const R = rng(seed);
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
    const a = lerp(open, 6.2832 - open, (i + (r % 2) * .5 + (R() - .5) * .5) / n), S = Math.sin(a), C = Math.cos(a), t = r / max(1, rows - 1), rx = lerp(.092, shoulder + .012 * r, Math.pow((r + .3) / rows, .7)), rz = lerp(.095, .175 + .012 * r, t);
    const yy = y - r * drop * (.55 + .45 * abs(C)) - .02 * t * abs(S), p = V(S * rx, yy, C * rz - .012), d = V(S * .55, -.75 - .2 * t, C * .5 - (C < 0 ? .12 : 0)).normalize(), len = L * (.75 + R() * .6) * (1 + .3 * t);
    const q = p.clone().addScaledVector(d, len), m = p.clone().addScaledVector(d, len * .5).add(V(S * .026, .008, C * .022));
    b.lock({ path: [p, m, q], w: w * (.8 + R() * .5), th: .55, color: colors[i % colors.length], tip: colors[(i + r + 1) % colors.length], c: [0, y - .2, -.02], bone: yy > 1.40 && abs(p.x) > .13 ? (p.x > 0 ? 'clavL' : 'clavR') : 'chest', mat: 5, seg: 7, puff: .7, ridge: .5, st: R() * 9 });
  }
}
/** a plain sword hanging sheathed at his left hip: scabbard, guard, grip and pommel */
export function hipSword(b, { x = .215, y = .99, z = .03, len = .78, tilt = .34, color, metal, grip, wrap }) {
  const M = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationX(tilt)).multiply(new THREE.Matrix4().makeRotationZ(.07));
  const P = (g, c, m, mt) => b.geo(g, 'hips', c, mt, M.clone().multiply(m));
  const s = new THREE.CylinderGeometry(.027, .020, len, 10); s.scale(.55, 1, 1.25); P(s, color, T(0, -len / 2, 0), 5);
  for (const [t, h] of [[.02, .03], [.34, .018], [.97, .05]]) { const g = new THREE.CylinderGeometry(.031, .031, h, 10); g.scale(.6, 1, 1.28); P(g, metal, T(0, -len * t, 0), 4); }
  P(new THREE.BoxGeometry(.030, .022, .17), metal, T(0, .018, 0), 4); for (const e of [-1, 1]) P(new THREE.SphereGeometry(.015, 8, 6), metal, T(0, .018, e * .088), 4);
  P(new THREE.CylinderGeometry(.0165, .0165, .16, 8), grip, T(0, .108, 0), 0); for (let i = 0; i < 4; i++) P(new THREE.TorusGeometry(.017, .0035, 5, 8), wrap, T(0, .05 + i * .038, 0, Math.PI / 2 + .3), 0);
  P(new THREE.CylinderGeometry(.027, .027, .022, 14), metal, T(0, .208, 0, 0, 0, Math.PI / 2), 4);
}
/** a row of small things along a diagonal strap across the chest: f(x, y, z, angle) places each one */
export function bandolier(A, { n = 6, dir = 1, y = 1.20, from = -.12, to = .11, off = .05 }, f) {
  for (let i = 0; i < n; i++) { const x = lerp(from, to, i / max(1, n - 1)), py = y + x * dir * 1.12; f(x, py, reach(A, x, py) + off, Math.atan(dir * 1.12), boneAt(py), i); }
}
