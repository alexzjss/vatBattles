// Pieces the Traje Original and the Uniforme da Akademia share: things laid on a cloth that is already cut (kanji, crest),
// wide sleeves, long skirts and shoes. Coordinates as in xmas.mjs.
import { clear, weights, THREE, M } from './lib.mjs';

const { PI, sin, cos, min, max, abs, hypot } = Math;
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** the front (side 1) or back (side -1) of a mesh seen along z: (x, y) -> { z, w } of the outermost cloth there */
export function face(m, side) {
  const T = []; for (let t = 0; t < m.I.length; t += 3) { const a = m.I[t], b = m.I[t + 1], c = m.I[t + 2]; if ([a, b, c].some(i => side * m.P[i * 3 + 2] > 0)) T.push([a, b, c]); }
  return (x, y) => {
    let best = null;
    for (const [a, b, c] of T) {
      const P = m.P, x1 = P[a * 3], y1 = P[a * 3 + 1], x2 = P[b * 3], y2 = P[b * 3 + 1], x3 = P[c * 3], y3 = P[c * 3 + 1], d = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3); if (abs(d) < 1e-12) continue;
      const u = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / d, v = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / d, w = 1 - u - v; if (u < -.001 || v < -.001 || w < -.001) continue;
      const z = u * P[a * 3 + 2] + v * P[b * 3 + 2] + w * P[c * 3 + 2]; if (!best || side * z > side * best.z) best = { z, w: Float32Array.from(m.W[a], (q, i) => u * q + v * m.W[b][i] + w * m.W[c][i]) };
    }
    return best;
  };
}
/** a flat shape pressed on that cloth: f(u, v) -> [x, y], u across and v along */
export function patch(on, side, nu, nv, f, lift = .0022) {
  const m = new M(); let last = null;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y] = f(i / nu, j / nv), q = on(x, y) || last; if (!q) throw new Error('patch off the cloth at ' + x.toFixed(3) + ' ' + y.toFixed(3)); last = q; m.P.push(x, y, q.z + side * lift); m.W.push(q.w); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; m.I.push(a, b, d, a, d, c); }
  // wind it so that it faces out
  const N = m.normals(); let s = 0; for (let i = 0; i < m.n; i++) s += N[i * 3 + 2]; if (s * side < 0) for (let t = 0; t < m.I.length; t += 3) [m.I[t + 1], m.I[t + 2]] = [m.I[t + 2], m.I[t + 1]];
  return m;
}
/** a brush stroke through [x, y] points, w(t) its half width */
export function stroke(on, side, pts, w, lift) {
  const C = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'catmullrom', .2);
  return patch(on, side, 3, 24, (u, v) => { const p = C.getPointAt(v), t = C.getTangentAt(v), k = (u - .5) * 2 * w(v); return [p.x - t.y * k, p.y + t.x * k]; }, lift);
}

/** a sleeve that stands away from the arm: from x0 to x1, radius r0 -> r1, hanging `sag` more under the arm */
export function sleeve(K, piece, s, x0, x1, r0, r1, sag, color, inner, wob = .004) {
  const { arm, sheet, pc, wAt } = K;
  /** never inside the arm: the thickest the flesh gets there, and a little more */
  const flesh = x => { x = max(x, K.A.sx + .045); const c = arm(s, x); let r = 0; for (let i = 0; i < K.B.n; i++) { const q = K.B.v(i); if (abs(q[0] - c[0]) > .02 || q[1] < 1.2) continue; const d = hypot(q[1] - c[1], q[2] - c[2]); if (d < .075) r = max(r, d); } return r; };
  const at = (u, v) => { const a = u * 2 * PI, x = lerp(x0, x1, v), c = arm(s, x), r = max(lerp(r0, r1, v ** 1.3), flesh(x) + .016) + wob * sin(a * 5 + v * 9) * v, down = max(0, -cos(a)); return [c[0], c[1] + cos(a) * r - sag * v * v * down * down, c[2] + sin(a) * r]; };
  pc(piece).mesh(sheet(32, 14, at, (x, y, z) => { const c = arm(s, abs(x)); return wAt(...c.map((v, k) => v + ([x, y, z][k] - v) * .45)); }, q => arm(s, abs(q[0])), true), { color, mat: 0, th: .004, inner });
}
/** the ring of a sleeve's mouth, for its edge */
export const mouth = (K, s, x, r, sag, k = 1) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * PI, c = K.arm(s, x), down = max(0, -cos(a)); return [c[0], c[1] + cos(a) * r * k - sag * down * down, c[2] + sin(a) * r * k]; });

/** weights of a long skirt on side s: the hips at the belt, the thigh, then the shin */
export const hang = s => (x, y) => { const n = s > 0 ? 'L' : 'R', t = .84 * smooth(1.0, .74, y), low = .75 * smooth(.62, .40, y); return t ? { hips: 1 - t, ['th' + n]: t * (1 - low) + 1e-4, ['sh' + n]: t * low + 1e-4 } : { hips: 1 }; };

/** closed shoes with a sole, `top` over the ankle */
export function shoes(K, color, sole, top = .14) {
  const { B, H, find, pc } = K;
  for (const s of [1, -1]) {
    pc('shoes').mesh(clear(B.clip((x, y) => min(top - y, y - .075, s * x, .25 - s * x))._relax(8).push(() => .012), find, .01), { color, mat: 5, th: .003, inner: color });
    pc('shoes').mesh(H.shoes.clip((x, y) => min(s * x, .16 - y)).push(() => .009), { color, mat: 5 });
    pc('shoes').mesh(H.shoes.clip((x, y) => min(s * x, .048 - y)).push(() => .015), { color: sole, mat: 5 });
  }
}
export { hypot };
/** a small round thing (stud, clasp) on the bones of `w`, a plain { bone: weight } */
export const stud = (K, piece, q, r, color, w) => K.pc(piece).geo(new THREE.IcosahedronGeometry(r, 2).translate(...q), w, color, 4);
