// Signed-distance sculpting -> surface nets mesh, with skin weights derived from the primitives themselves.
import { clamp, lerp } from '../../src/core/math.js';
const len = Math.hypot;
/** round cone / capsule from a to b */
export const rc = (bone, a, b, ra, rb = ra, k = .03) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9; const r = Math.max(ra, rb);
  return { bone, k, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R: Math.sqrt(L2) / 2 + r, f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2]; const t = clamp((px * d[0] + py * d[1] + pz * d[2]) / L2); return len(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - lerp(ra, rb, t); } }; };
export const el = (bone, c, r, k = .03, rotX = 0) => { const m = Math.min(...r), cs = Math.cos(rotX), sn = Math.sin(rotX); return { bone, k, c, R: Math.max(...r), f: (x, y, z) => { const px = (x - c[0]), y0 = y - c[1], z0 = z - c[2]; const py = (y0 * cs + z0 * sn), pz = (-y0 * sn + z0 * cs); const k0 = len(px / r[0], py / r[1], pz / r[2]), k1 = len(px / r[0] ** 2, py / r[1] ** 2, pz / r[2] ** 2); return k1 < 1e-6 ? -m : k0 * (k0 - 1) / k1; } }; };
/** rounded box, optional yaw/roll */
export const bx = (bone, c, h, r = .01, k = .01, rz = 0, rx = 0) => { const cz = Math.cos(rz), sz = Math.sin(rz), cx = Math.cos(rx), sx = Math.sin(rx); return { bone, k, c, R: len(...h), f: (x, y, z) => { let px = x - c[0], py = y - c[1], pz = z - c[2]; [px, py] = [px * cz + py * sz, -px * sz + py * cz]; [py, pz] = [py * cx + pz * sx, -py * sx + pz * cx]; const qx = Math.abs(px) - h[0] + r, qy = Math.abs(py) - h[1] + r, qz = Math.abs(pz) - h[2] + r; return len(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; } }; };
/** tapered elliptical tube along y: from (y0: rx,rz,cz) to (y1: ...) */
export const tube = (bone, y0, y1, a, b, k = .03, cx = 0) => { const R = Math.max(a[0], a[1], b[0], b[1]) + Math.abs(y1 - y0) / 2; return { bone, k, c: [cx, (y0 + y1) / 2, ((a[2] || 0) + (b[2] || 0)) / 2], R: R + .05, f: (x, y, z) => { const t = clamp((y - y0) / (y1 - y0)); const rx = lerp(a[0], b[0], t), rz = lerp(a[1], b[1], t), cz = lerp(a[2] || 0, b[2] || 0, t); const q = len((x - cx) / rx, (z - cz) / rz); const d = (q - 1) * Math.min(rx, rz), dy = Math.max(y0 - y, y - y1); return Math.max(d, dy); } }; };
export const mirror = (list) => list; // kept explicit: parts call `both`
export const both = fn => [...fn(1, 'L'), ...fn(-1, 'R')];

export function sculpt(part) {
  const { prims, subs = [], res = .016, disp } = part; const n = prims.length;
  const ev = (x, y, z) => { let d = 1e9; for (let i = 0; i < n; i++) { const p = prims[i], e = p.f(x, y, z), k = p.k; const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } if (disp && d < .06) d += disp(x, y, z); for (const s of subs) d = Math.max(d, -s.f(x, y, z)); if (part.clip) d = Math.max(d, part.clip(x, y, z)); return d; };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.c[i] - p.R); hi[i] = Math.max(hi[i], p.c[i] + p.R); }
  const B = 6, dim = lo.map((l, i) => Math.ceil((hi[i] - l + res * 6) / res / B) * B + 1); for (let i = 0; i < 3; i++) lo[i] -= res * 3;
  const [nx, ny, nz] = dim, g = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => i + nx * (j + ny * k);
  const hd = B * res * .87 * 1.45 + .012;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = ev(lo[0] + (i + B / 2) * res, lo[1] + (j + B / 2) * res, lo[2] + (k + B / 2) * res), skip = Math.abs(c) > hd;
    for (let c2 = k; c2 < Math.min(k + B, nz); c2++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) g[at(a, b, c2)] = skip ? c : ev(lo[0] + a * res, lo[1] + b * res, lo[2] + c2 * res);
  }
  const pos = [], idx = [], vid = new Int32Array(g.length).fill(-1);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { v[q] = g[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); c++; }
    vid[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / c) * res, lo[1] + (j + y / c) * res, lo[2] + (k + z / c) * res);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = g[at(i, j, k)] < 0; const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
    if (s !== g[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], s);
    if (s !== g[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], s);
    if (s !== g[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], s);
  }
  // project onto surface, take analytic normals, weights
  const nor = new Float32Array(pos.length), e = res * .55, W = [], names = part.weightFn ? null : 1;
  for (let i = 0; i < pos.length; i += 3) {
    for (let it = 0; it < 2; it++) {
      const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]]; let a = ev(x + e, y, z) - ev(x - e, y, z), b = ev(x, y + e, z) - ev(x, y - e, z), c = ev(x, y, z + e) - ev(x, y, z - e); const l = len(a, b, c) || 1; a /= l; b /= l; c /= l;
      if (!it) { const d = clamp(ev(x, y, z), -res * .5, res * .5) * .8; pos[i] -= a * d; pos[i + 1] -= b * d; pos[i + 2] -= c * d; } else { nor[i] = a; nor[i + 1] = b; nor[i + 2] = c; }
    }
    if (part.weightFn) { W.push(part.weightFn(pos[i], pos[i + 1], pos[i + 2])); continue; }
    const m = {}; let mn = 1e9; const ds = prims.map(p => { const d = p.f(pos[i], pos[i + 1], pos[i + 2]); if (d < mn) mn = d; return d; });
    prims.forEach((p, q) => { const w = Math.exp(-(ds[q] - mn) / (part.soft || .022)); if (w > .02) m[p.bone] = Math.max(m[p.bone] || 0, w); }); W.push(m);
  }
  return { pos, nor, idx, W };
}
