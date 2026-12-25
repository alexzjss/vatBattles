// Pieces shared by the scene cast of Leva 1 (Act I): deep hoods, ragged strips, ribbons of cloth, the race of blue skin and black face.
import { THREE, V, rng, lerp, DEG, smooth, T, both, min, max, abs, hairFit } from './tailor.js';

/** a lathed or swept sheet from rows of points; bone is a name or a function(x, y, z). Two faces: outside in `color`, inside in `inner` */
export function sheet(b, f, n, m, { color, inner = color, bone = 'chest', mat = 0, th = .006 }) {
  for (const k of [0, 1]) {
    const Q = [], I = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = f(i / n, j / m); const q = V(...p); if (k) q.addScaledVector(q.clone().setY(0).normalize(), -th); Q.push(q.x, q.y, q.z); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; k ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, bone, k ? inner : color, mat);
  }
}
/** a deep hood open at the front, its point falling behind. r: size, reach: how far the lip stands ahead */
export function hood(b, A, { color, inner, r = .172, reach = .17, cy = 1.690 }) {
  hairFit(b, A.fm.k, () => {
    const n = 34, L = 18;
    // a dome that closes behind the head in one round curve, its point hanging a little below the crown
    sheet(b, (u, v) => { const a = (u * 2 - 1) * lerp(2.45, 2.9, v), top = Math.cos(a), R = r * (1 + .022 * Math.sin(a * 7) * (1 - v)), t = max(0, (v - .30) / .70), k = Math.sqrt(max(.0004, 1 - t * t)) * (1 + .06 * Math.sin(Math.PI * min(1, v * 1.4))), z = lerp(reach * (.62 + .38 * Math.max(0, top)), -.175, Math.pow(v, .85)) + .030 * top * (1 - v) * (1 - v);
      return [Math.sin(a) * R * .90 * k, cy + (top > 0 ? top * 1.10 : top * 1.25) * R * k - .060 * t * t + .012, z]; }, n, L, { color, inner, bone: 'head', th: .010 });
  });
  // the dark that closes the throat
  b.geo(new THREE.CylinderGeometry(.072, .105, .15, 20, 1, true), 'neck', inner, 0, T(0, A.ny + .030, -.012));
}
/** the cloth over the shoulders that the hood falls into. drop: how far down, rag: depth of the torn points */
export function capelet(b, A, { color, inner, drop = .22, rag = .05, out = .115, y = A.ny + .02 }) {
  const n = 48;
  sheet(b, (u, v) => { const a = u * 6.283, S = Math.sin(a), C = Math.cos(a), i = Math.round(u * n), rx = lerp(.085, A.sx + out, Math.pow(v, .8)), rz = lerp(.090, .185, Math.pow(v, .7)), t = v === 1 ? (i % 4 === 0 ? -rag : i % 4 === 2 ? rag * .25 : -rag * .25) : 0; return [S * rx, y - .09 * v - (drop - .09) * v * v * (1 - .35 * abs(S)) + t, C * rz - .010]; }, n, 7, { color, inner, bone: (x) => { const k = smooth(A.sx - .03, A.sx + .08, abs(x)) * .6; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; } });
}
/** wide sleeves hanging from the shoulder to the wrist. r0, r1: radius at each end; hang: how far the underside drops */
export function sleeves(b, A, { color, inner, r0 = .072, r1 = .12, hang = .06, from = A.sx + .02, to = A.wx - .05, rag = 0, trim, side }) {
  both((s, n) => {
    if (side && n !== side) return; const h = A.J['ha' + n], e = abs(A.J['fo' + n].x), w = x => { const k = smooth(e - .05, e + .05, abs(x)); return { ['up' + n]: 1 - k, ['fo' + n]: k }; }, m = 26, L = 10;
    for (const [v0, v1, c] of trim ? [[0, .86, color], [.86, 1, trim]] : [[0, 1, color]]) sheet(b, (u, vv) => { const v = lerp(v0, v1, vv), a = (s > 0 ? u : 1 - u) * 6.283, x = lerp(from, to, v) + (v === 1 && rag ? (Math.round(u * m) % 3 === 0 ? rag : -rag * .8) : 0), r = lerp(r0, r1, Math.pow(v, 1.5)), dn = max(0, -Math.sin(a)); return [s * x, h.y + Math.sin(a) * r - dn * hang * v * v, h.z + Math.cos(a) * r * .8]; }, m, L, { color: c, inner: inner || c, bone: w });
  });
}
/** strips hanging from the belt, each ending in a point */
export function strips(b, { color, inner, n = 11, r0 = .16, r1 = .27, y0 = 1.0, y1 = .25, off = 0, seed = 3, wide = .56, mat = 0 }) {
  const R = rng(seed), w = (x, y) => { const k = smooth(.98, .5, y) * .62, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
  for (let i = 0; i < n; i++) {
    const a0 = (i + off) / n * 6.283, da = 6.283 / n * wide, end = y1 + R() * .18, tw = (R() - .5) * .16;
    sheet(b, (u, v) => { const y = lerp(y0, end, v), r = lerp(r0, r1, Math.pow(v, .85)), wd = da * (v < .72 ? 1 : lerp(1, .06, (v - .72) / .28)), a = a0 + tw * v + (u - .5) * 2 * wd; return [Math.sin(a) * r * 1.06, y, Math.cos(a) * r * .96]; }, 4, 9, { color, inner, bone: w, mat });
  }
}
/** a head that is not a man's: a black mask of a face, two slanted eyes that light themselves, ridges over the brow. grin: a row of small pale teeth.
 *  The face of the base model is folded away inside the neck (call noFace too) */
export function abyssHead(b, A, { skin = '#0b0b14', eye = '#62ff7a', grin = 0, ridge = '#1c2c6a' } = {}) {
  hairFit(b, A.fm.k, () => {
    const H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    const s = new THREE.SphereGeometry(1, 30, 22); s.scale(.112, .140, .112); H(s, skin, 0, 0, 1.660, .012);
    const jaw = new THREE.ConeGeometry(.075, .085, 20).rotateX(Math.PI); jaw.scale(1, 1, .8); H(jaw, skin, 0, 0, 1.545, .045);
    for (const k of [-1, 1]) {
      const e = new THREE.SphereGeometry(1, 18, 10); e.scale(.030, .0145, .010); H(e, eye, 7, k * .042, 1.668, .120, 0, k * .28, k * .36);
      const p = new THREE.SphereGeometry(1, 10, 8); p.scale(.006, .012, .004); H(p, '#08200e', 0, k * .040, 1.666, .130, 0, k * .28, k * .36);
      const br = new THREE.CylinderGeometry(.006, .014, .080, 6); H(br, ridge, 0, k * .046, 1.695, .112, -.15, 0, k * 1.93);
      for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(.0018, .0036, .060, 5); H(g, ridge, 0, k * (.074 + i * .008), 1.628 - i * .016, .098 - i * .010, 0, 0, k * (1.1 + i * .1)); }
    }
    if (grin) for (let i = -5; i <= 5; i++) { const x = i * .0100, y = 1.592 + .0009 * i * i; H(new THREE.ConeGeometry(.0058, .020 - abs(i) * .0012, 4), '#e8f2ff', 5, x, y, .118 - .0006 * i * i, Math.PI); if (abs(i) < 5) H(new THREE.ConeGeometry(.0048, .012, 4), '#e8f2ff', 5, x + .005, y - .020, .113 - .0006 * i * i); }
  });
}
/** claws on the fingertips of both hands (rest pose: arms along x) */
export function claws(b, A, color, len = .05, r = .0075) {
  both((s, n) => { for (let f = 0; f < 5; f++) { const a = A.J[`f${f}1${n}`], c = A.J[`f${f}2${n}`]; if (!a || !c) continue; const d = c.clone().sub(a).normalize(), tip = c.clone().addScaledVector(d, c.distanceTo(a) * .7), g = new THREE.ConeGeometry(r, len, 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); g.translate(...tip.addScaledVector(d, len * .3).toArray()); b.geo(g, `f${f}2${n}`, color, 5); } });
}
/** two horns from the brow, curved by `bend` [out, up, back] */
export function horns(b, A, color, tip, { x = .055, y = 1.755, z = .065, len = .10, w = .022, bend = [.03, .06, -.05] } = {}) {
  hairFit(b, A.fm.k, () => { for (const s of [-1, 1]) b.lock({ path: [V(s * x, y - .015, z), V(s * (x + bend[0] * .5), y + len * .45, z + .012), V(s * (x + bend[0]), y + len * .5 + bend[1] * .5, z + bend[2] * .5), V(s * (x + bend[0] * 1.2), y + len * .4 + bend[1], z + bend[2])], w, color, tip, c: [0, 1.68, 0], mat: 5, th: .95, seg: 10, belly: .1, root: 1, puff: 0, ridge: 0 }); });
}
