// Shared pieces of the Prologue B and C cast (battles and chapters come later): panels that swing, loose sleeves, a sheet through rows of points.
import { THREE, V, lerp, DEG, smooth, T, both, min, max, abs } from './tailor.js';

/** furthest z of the bare body around (x, y): dir 1 = front, -1 = back */
export function surf(A, x, y, dir = 1) { const P = A.body.P; let q = 0; for (let i = 0; i < A.body.n; i++) if (abs(P[i * 3] - x) < .024 && abs(P[i * 3 + 1] - y) < .024) q = max(q, P[i * 3 + 2] * dir); return (q || .11) * dir; }

/** a panel of cloth hanging round the hips or shoulders that swings in the game. a: degrees round the body (0 = front, +90 = his left), w: width at the top, y: height of the seam, len, r: distance from the axis */
export const panel = (name, a, { w = .15, y = 1.0, len = .5, r = .16, spread = .07, color, inner = color, bone = 'hips', trim, cols = 5, rows = 9, grav = 8, wind = .9, legScale = 1.4, ragged = 0, body = 1.1 } = {}) => {
  const S = Math.sin(a * DEG), C = Math.cos(a * DEG);
  return { name, bone, cols, rows, flat: 1, colorOut: color, colorIn: inner, ...(trim && { trim }), grav, wind, body, th: .006, legScale, rest: (u, v) => { const k = (u - .5) * w * (1 + .3 * v), cut = ragged * v * v * (.5 + .5 * Math.sin(u * 17 + a)); return V(S * (r + spread * v) + C * k, y - len * v * (1 - cut), C * (r + spread * v) - S * k); } };
};

/** a sheet through rows of points, both faces, skinned by `weights(x, y, z)` */
export function strip(b, rows, weights, color, { inner = color, th = .004, mat = 5 } = {}) {
  const n = rows.length, m = rows[0].length;
  for (const f of [0, 1]) {
    const Q = [], I = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const [x, y, z] = rows[j][i]; const l = Math.hypot(x, z) || 1; Q.push(x - f * th * x / l, y, z - f * th * z / l); }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < m - 1; i++) { const p = j * m + i, q = p + m; f ? I.push(p, p + 1, q, p + 1, q + 1, q) : I.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, weights, f ? inner : color, mat);
  }
}

/** a sleeve that hangs open, from a share of shoulder -> elbow to `to` (share of elbow -> wrist) */
export function looseSleeve(b, A, { color, inner = color, trim, from = .05, to = .55, r0 = .066, r1 = .090, drop = .05 }) {
  const { J } = A;
  both((s, n) => { const h = J['ha' + n], u = abs(J['up' + n].x), e = abs(J['fo' + n].x), w = abs(h.x), x0 = lerp(u, e, from), x1 = lerp(e, w, to), m = 24, L = 12;
    for (const f of [0, 1]) for (const [p, q, c] of [[0, .9, color], [.9, 1, trim || color]]) { const Q = [], I = [];
      for (let j = 0; j <= L; j++) { const v = lerp(p, q, j / L), x = lerp(x0, x1, v), r = lerp(r0, r1, v) - f * .006; for (let i = 0; i <= m; i++) { const a = i / m * 6.2832, dn = max(0, -Math.sin(a)); Q.push(s * x, h.y + Math.sin(a) * r - dn * drop * v * v, h.z + Math.cos(a) * r * .88); } }
      for (let j = 0; j < L; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, c2 = a + m + 1; (s > 0) === !f ? I.push(a, a + 1, c2, a + 1, c2 + 1, c2) : I.push(a, c2, a + 1, a + 1, c2, c2 + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals();
      b.geo(g, x => { const k = smooth(e - .05, e + .05, abs(x)); return { ['up' + n]: 1 - k, ['fo' + n]: k }; }, f ? inner : c, 5); } });
}

/** a tube of cloth wound round the neck, `turns` times, loose and uneven */
export function wound(b, A, color, dark, { y = 0, r = .085, thick = .030, turns = 2, seed = 1 } = {}) {
  const ny = A.ny + y, pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80, a = t * turns * 6.2832 + seed, k = r + .012 * Math.sin(a * 2.3 + seed) + .016 * t; pts.push(V(Math.sin(a) * k * 1.02, ny - .02 - .050 * t + .016 * Math.sin(a * 1.7) - .030 * max(0, Math.cos(a)), Math.cos(a) * k + .004)); }
  const path = new THREE.CatmullRomCurve3(pts);
  b.geo(new THREE.TubeGeometry(path, 160, thick, 8), (x, py) => py > A.ny - .01 ? { neck: .5, chest: .5 } : { chest: 1 }, color, 5);
  b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.clone().setY(p.y - thick * .9).multiply(V(1.03, 1, 1.03)))), 160, thick * .55, 6), () => ({ chest: 1 }), dark, 5);
}
export { T };
