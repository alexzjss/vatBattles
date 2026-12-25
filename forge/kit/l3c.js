// Shared pieces of the dojo and funeral-house cast (316 to 323): what covers the body (bodice, sleeves, legs, hands),
// pointed and fox ears, a hat turned on a profile. Each recipe still draws its own costume out of these.
import { THREE, V, T, lerp, smooth, both, min, max, abs, hairFit, armF, skinPart, trousers, prof } from './tailor.js';

/** a close layer on the trunk, from y0 up to the throat. cut(x, y, z): extra condition for a neckline or a bare midriff */
export function bodice(b, A, color, { y0 = .97, y1 = A.ny + .006, wide = .02, off = .012, inner = color, mat = 0, cut } = {}) {
  b.mesh(A.body.clip((x, y, z) => min(y - y0, y1 - y, A.sx + wide - abs(x), cut ? cut(x, y, z) : 1))._relax(9).push(() => off), { color, inner, th: .006, mat });
}
/** close sleeves of one colour between two distances from the middle. side: 'L', 'R' or both */
export function armCloth(b, A, color, { from = A.sx - .02, to = A.wx - .005, off = .006, side, mat = 0, th = .003 } = {}) {
  both((s, n) => { if (side && n !== side) return; b.mesh(A.body.clip((x, y) => min(x * s - from, to - x * s, y - 1.0)).push(() => off), { color, th, mat }); });
}
/** bare hands (and whatever of the arm past x0) */
export const hands = (b, A, skin, x0 = A.wx - .06) => b.mesh(skinPart(A, armF(x0)), { color: skin, mat: 1 });
/** what covers the legs, close: from the waist to y0 */
export function legsClose(b, A, color, { y0 = .08, y1 = 1.0, off = .004, mat = 0 } = {}) { b.mesh(A.body.clip((x, y) => min(y1 - y, y - y0, .3 - abs(x))).push(() => off), { color, th: .003, mat }); }
/** loose trousers gathered at the bottom. k: [[height, ease], ...] */
export function legsLoose(b, A, color, { top = 1.0, bot = .34, k = [[.34, .012], [.5, .045], [.8, .040], [1.0, .014]], mat = 0 } = {}) { b.mesh(trousers(A, { top, bot, k: prof(...k) }), { color, th: .006, mat }); }
/** long pointed ears; build inside hairFit */
export function pointedEars(b, skin, inner, { len = .105, lift = .50 } = {}) {
  for (const s of [-1, 1]) {
    const d = V(s * .84, lift, -.28).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), p = V(s * .100, 1.612, .006);
    for (const [g, c, z] of [[new THREE.ConeGeometry(.023, len, 9), skin, 0], [new THREE.ConeGeometry(.012, len * .72, 7), inner, .010]]) { g.scale(1, 1, .42); g.applyQuaternion(q); g.translate(p.x + d.x * len * .45, p.y + d.y * len * .45, p.z + d.z * len * .45 + z); b.geo(g, 'head', c, 1); }
  }
}
/** the ears of a fox standing on the crown; build inside hairFit */
export function foxEars(b, fur, inner, tip, { x = .078, y = 1.785, h = .135, r = .050, lean = .42 } = {}) {
  for (const s of [-1, 1]) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12, s * .25, -s * lean)), put = (g, lx, ly, lz, c) => { g.applyQuaternion(q); const o = V(lx, ly, lz).applyQuaternion(q); g.translate(s * x + o.x, y + o.y, -.012 + o.z); b.geo(g, 'head', c, 3); };
    const outer = new THREE.ConeGeometry(r, h, 10); outer.scale(1, 1, .46); put(outer, 0, h * .42, 0, fur);
    const dark = new THREE.ConeGeometry(r * .56, h * .66, 8); dark.scale(1, 1, .30); put(dark, 0, h * .34, r * .34, inner);
    const top = new THREE.ConeGeometry(r * .30, h * .28, 10); top.scale(1, 1, .50); put(top, 0, h * .80, 0, tip);
  }
}
/** a hat turned on a profile [[radius, height], ...], its own centre at (0, y, z), leaning back by `tilt`; build inside hairFit */
export function turned(b, profile, color, { y = 1.775, z = -.006, tilt = -.10, roll = 0, mat = 0, bone = 'head' } = {}) {
  const g = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 40); g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, roll))); g.translate(0, y, z); b.geo(g.toNonIndexed(), bone, color, mat);
}
/** a flat five-petalled flower facing +z of its own, placed at p and turned by (rx, ry) */
export function blossom(b, bone, p, color, heart, { r = .022, rx = 0, ry = 0 } = {}) {
  const m = T(p[0], p[1], p[2], rx, ry, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, g = new THREE.SphereGeometry(r * .62, 9, 7); g.scale(1, .82, .30); g.rotateZ(a); g.translate(Math.cos(a) * r * .62, Math.sin(a) * r * .62, 0); g.applyMatrix4(m); b.geo(g, bone, color, 5); }
  const c = new THREE.SphereGeometry(r * .30, 8, 6); c.translate(0, 0, r * .18); c.applyMatrix4(m); b.geo(c, bone, heart, 5);
}
export { hairFit, lerp, smooth, max };
