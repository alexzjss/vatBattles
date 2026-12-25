// Pieces shared by the cast of Leva 2 (Act II, codes 212-221): laced lamellar, hanging armour plates, runes and helpers.
import { THREE, V, T, lerp, DEG, smooth, both, min, max, abs, waist, pieceGeo, bladeGeo } from './tailor.js';

/** how far the bare body reaches forward (or back) near (x, y) */
export const reach = (A, x, y, back) => { let z = null; for (let i = 0; i < A.body.n; i++) { const p = A.body.v(i); if (abs(p[0] - x) < .03 && abs(p[1] - y) < .03 && (z === null || (back ? p[2] < z : p[2] > z))) z = p[2]; } return z ?? 0; };
export const boneAt = y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : y > 1.0 ? 'spine' : 'hips';

/** the torso's half width and front and back depth at a height (arms left out) */
export function girth(A, y, wide = .20) { let x = 0, f = -9, k = 9; for (let i = 0; i < A.body.n; i++) { const p = A.body.v(i); if (!(abs(p[1] - y) < .022 && abs(p[0]) < wide && p[2] === p[2])) continue; x = max(x, abs(p[0])); f = max(f, p[2]); k = min(k, p[2]); } return [x, f, k]; }
/** a smooth rigid plate that goes all round the torso from y0 to y1 (cuirass, lame, belt of armour). from, to: angles, 0 is the front */
export function hoop(b, A, y0, y1, { off = .02, color, mat = 5, th = .008, from = -Math.PI, to = Math.PI, wide = .19, flare = 0, dip = 0, n = 44, m = 3 }) {
  const rows = []; for (let j = 0; j <= m; j++) { const y = lerp(y0, y1, j / m), [x, f, k] = girth(A, y, wide); rows.push([y, x + off, (f - k) / 2 + off, (f + k) / 2]); }
  for (const inner of [0, 1]) {
    const P = [], I = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = lerp(from, to, i / n), S = Math.sin(a), C = Math.cos(a), [y, rx, rz, cz] = rows[j], q = (v) => Math.sign(v) * Math.pow(abs(v), .82), d = inner ? th : 0, fl = flare * (1 - j / m); P.push(q(S) * (rx + fl - d), y - dip * max(0, C) ** 8 * (1 - j / m), cz + q(C) * (rz + fl - d)); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; inner ? I.push(p, o, p + 1, p + 1, o, o + 1) : I.push(p, p + 1, o, p + 1, o + 1, o); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, (x, y) => ({ [boneAt(y)]: .7, [boneAt(y + .05)]: .3 }), color, mat);
  }
}
/** armour in rows: each lame stands a little over the one below, laced with a row of cords */
export function lames(b, A, { y0, y1, n, color, edge, cord, off = .030, th = .008, mat = 5, studs = 9, wide }) {
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const lo = y0 + i * h, o = off + (n - i) * .0015;
    hoop(b, A, lo, lo + h * 1.10, { off: o, color, mat, th, flare: .006, wide });
    if (edge) hoop(b, A, lo - .002, lo + .008, { off: o + .008, color: edge, mat, th: .005, wide, m: 1 });
    if (cord) for (let k = 0; k < studs; k++) { const x = lerp(-.12, .12, k / (studs - 1)); for (const back of [false, true]) { const [w, f, bk] = girth(A, lo + h * .6, wide), rx = w + o, t = Math.sqrt(max(0, 1 - Math.pow(abs(x) / rx, 2.4))), z = (f + bk) / 2 + (back ? -1 : 1) * (((f - bk) / 2 + o) * t + .006); b.geo(new THREE.BoxGeometry(.007, h * .34, .006), boneAt(lo), cord, 0, T(x, lo + h * .6, z, 0, x * (back ? -3 : 3))); } }
  }
}
/** hanging plates of an armour skirt (kusazuri, tassets): n panels round the hips, `rows` lames each. open: angle left free at the front */
export function skirtPlates(b, { n = 7, rows = 4, top = .97, len = .34, r0 = .175, r1 = .235, color, edge, cord, wide = .80, a0 = 0, mat = 5, skip = () => false }) {
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * 6.2832; if (skip(a)) continue;
    const S = Math.sin(a), C = Math.cos(a), M = new THREE.Matrix4().makeRotationY(a), bone = { hips: .5, [S > .15 ? 'thL' : S < -.15 ? 'thR' : C > 0 ? 'thL' : 'thR']: .5 }, w = 6.2832 / n * r0 * wide, h = len / rows;
    for (let k = 0; k < rows; k++) {
      const y = top - h * (k + .5), r = lerp(r0, r1, (k + .5) / rows) + k * .002, ww = w * (1 + .14 * k / rows), tilt = -Math.atan((r1 - r0) / len);
      const P = (g, c, m, mt) => b.geo(g, bone, c, mt, M.clone().multiply(m));
      P(new THREE.BoxGeometry(ww, h * 1.12, .016), color, T(0, y, r, tilt), mat);
      if (edge) P(new THREE.BoxGeometry(ww * 1.02, .010, .020), edge, T(0, y - h * .52, r + .003, tilt), mat);
      if (cord) for (const q of [-.3, 0, .3]) P(new THREE.BoxGeometry(.009, h * .5, .006), cord, T(q * ww, y + h * .24, r + .010, tilt), 0);
    }
  }
}
/** a shoulder guard of flat laced lames (sode) hanging over the upper arm */
export function sode(b, A, { color, edge, cord, rows = 4, w = .14, side }) {
  both((s, n) => {
    if (side && n !== side) return; const u = A.J['up' + n];
    for (let i = 0; i < rows; i++) {
      const x = u.x + s * (.012 + i * .040), y = u.y + .072 - i * .012, q = (g, c, t, mt = 5) => b.geo(g, i ? 'up' + n : { ['up' + n]: .6, chest: .4 }, c, mt, t);
      q(new THREE.BoxGeometry(.048, .018, w * (1 + i * .06)), color, T(x, y, u.z, 0, 0, -s * .20));
      q(new THREE.BoxGeometry(.050, .008, w * (1 + i * .06) + .004), edge, T(x, y - .010, u.z, 0, 0, -s * .20), 4);
      for (const z of [-.3, .3]) q(new THREE.BoxGeometry(.030, .008, .008), cord, T(x, y + .012, u.z + z * w, 0, 0, -s * .20), 0);
    }
  });
}
/** angular runes drawn as thin strokes lying on a surface point; they light themselves faintly (mat 7) */
const RUNES = [[[0, -1, 0, 1], [0, 1, .7, .4], [0, .2, .7, -.4]], [[-.5, -1, -.5, 1], [-.5, 1, .5, .3], [.5, .3, -.5, -.3]], [[0, -1, 0, 1], [-.6, .3, 0, 1], [.6, .3, 0, 1]], [[-.5, -1, .5, 1], [.5, -1, -.5, 1]], [[-.5, -1, -.5, 1], [.5, -1, .5, 1], [-.5, .5, .5, -.5]]];
export function rune(b, bone, color, at, k, i, ry = 0, mat = 7) {
  const M = new THREE.Matrix4().makeRotationY(ry).setPosition(...at);
  for (const [x0, y0, x1, y1] of RUNES[i % RUNES.length]) { const dx = (x1 - x0) * k * .6, dy = (y1 - y0) * k, g = new THREE.BoxGeometry(Math.hypot(dx, dy), k * .16, k * .14); b.geo(g, bone, color, mat, M.clone().multiply(T((x0 + x1) / 2 * k * .6, (y0 + y1) / 2 * k, 0, 0, 0, Math.atan2(dy, dx)))); }
}
/** a lance: long shaft, a head built by the caller above y = 1.0, butt spike */
export const shaft = (color, wraps, len = [-.80, 1.02]) => [[new THREE.CylinderGeometry(.0165, .0165, len[1] - len[0], 10), color, 0, T(0, (len[0] + len[1]) / 2, 0)], ...[-.62, -.12, .12, .80].map(y => [new THREE.CylinderGeometry(.0205, .0205, .040, 10), wraps, 4, T(0, y, 0)])];
export { pieceGeo, bladeGeo };
