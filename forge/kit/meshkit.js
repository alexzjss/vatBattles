// Small modelling kit: welded meshes with dense skin weights, Loop subdivision, exact clipping, garment shells.
import { BONES, BI } from '../../src/characters/rig.js';
import { clamp, lerp, smooth } from '../../src/core/math.js';
export const NB = BONES.length;
export class M {
  constructor() { this.P = []; this.W = []; this.I = []; this.K = null; } // P: flat xyz, W: Float32Array(NB) per vertex, I: indices, K: crease per vertex
  get n() { return this.P.length / 3; }
  v(i) { return [this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]]; }
  clone() { const m = new M(); m.P = this.P.slice(); m.W = this.W.slice(); m.I = this.I.slice(); return m; }
  static weld(P, W, I, eps = 2e4) { const m = new M(), map = new Map(), re = []; const n = P.length / 3; for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * eps) + '_' + Math.round(P[i * 3 + 1] * eps) + '_' + Math.round(P[i * 3 + 2] * eps); let j = map.get(k); if (j === undefined) { j = m.n; map.set(k, j); m.P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); m.W.push(W[i]); } re.push(j); } for (let t = 0; t < I.length; t += 3) { const a = re[I[t]], b = re[I[t + 1]], c = re[I[t + 2]]; if (a !== b && b !== c && a !== c) m.I.push(a, b, c); } return m; }
  normals() { const N = new Float32Array(this.P.length), P = this.P, I = this.I; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
  /** normals relaxed over the surface: cel shadows become large clean shapes instead of following every bump */
  snormals(it = 6) { let N = this.normals(); const I = this.I, n = this.n; for (let r = 0; r < it; r++) { const Q = Float32Array.from(N); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e] * 3, b = I[t + (e + 1) % 3] * 3; for (let q = 0; q < 3; q++) { Q[a + q] += N[b + q] * .5; Q[b + q] += N[a + q] * .5; } } for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]) || 1; Q[i] /= l; Q[i + 1] /= l; Q[i + 2] /= l; } N = Q; } return N; }
  compact() { const re = new Int32Array(this.n).fill(-1), o = new M(); const K = this.K ? [] : null; o.I = this.I.map(i => { if (re[i] < 0) { re[i] = o.n; o.P.push(...this.v(i)); o.W.push(this.W[i]); K?.push(this.K[i]); } return re[i]; }); o.K = K; return o; }
  filter(fn) { const o = this.clone(); o.I = []; for (let t = 0; t < this.I.length; t += 3) { const a = this.I[t], b = this.I[t + 1], c = this.I[t + 2]; if (fn(a, b, c)) o.I.push(a, b, c); } return o.compact(); }
  /** Loop subdivision */
  loop() {
    const o = new M(), I = this.I, P = this.P, n = this.n, E = new Map(); const key = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a; for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3], c = I[t + (e + 2) % 3], k = key(a, b); const x = E.get(k); if (x) { x.o.push(c); } else E.set(k, { a, b, o: [c], i: -1 }); }
    const nb = Array.from({ length: n }, () => []), bd = Array.from({ length: n }, () => []); for (const e of E.values()) { nb[e.a].push(e.b); nb[e.b].push(e.a); if (e.o.length !== 2) { bd[e.a].push(e.b); bd[e.b].push(e.a); } }
    for (let i = 0; i < n; i++) { const v = this.v(i), B = bd[i], N = nb[i]; let r; if (B.length) { r = B.length === 2 ? [0, 1, 2].map(q => .75 * v[q] + .125 * (P[B[0] * 3 + q] + P[B[1] * 3 + q])) : v; } else { const k = N.length, be = k === 3 ? 3 / 16 : 3 / (8 * k); r = [0, 1, 2].map(q => { let s = 0; for (const j of N) s += P[j * 3 + q]; return (1 - k * be) * v[q] + be * s; }); } o.P.push(...r); o.W.push(this.W[i]); }
    for (const e of E.values()) { const a = e.a * 3, b = e.b * 3; e.i = o.n; if (e.o.length === 2) { const c = e.o[0] * 3, d = e.o[1] * 3; for (let q = 0; q < 3; q++) o.P.push(.375 * (P[a + q] + P[b + q]) + .125 * (P[c + q] + P[d + q])); } else for (let q = 0; q < 3; q++) o.P.push(.5 * (P[a + q] + P[b + q])); const w = new Float32Array(NB), A = this.W[e.a], B = this.W[e.b]; for (let q = 0; q < NB; q++) w[q] = .5 * (A[q] + B[q]); o.W.push(w); }
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], x = E.get(key(a, b)).i, y = E.get(key(b, c)).i, z = E.get(key(c, a)).i; o.I.push(a, x, z, x, b, y, z, y, c, x, y, z); } return o;
  }
  /** keep f>=0, cutting triangles exactly along the zero contour */
  clip(f) {
    const F = Array.from({ length: this.n }, (_, i) => { const v = f(...this.v(i), i); return Math.abs(v) < 1e-5 ? 1e-5 : v; }), o = this.clone(); o.I = []; const cut = new Map(); const mid = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let j = cut.get(k); if (j !== undefined) return j; const t = F[a] / (F[a] - F[b]); j = o.n; for (let q = 0; q < 3; q++) o.P.push(lerp(this.P[a * 3 + q], this.P[b * 3 + q], t)); const w = new Float32Array(NB); for (let q = 0; q < NB; q++) w[q] = lerp(this.W[a][q], this.W[b][q], t); o.W.push(w); cut.set(k, j); return j; };
    for (let t = 0; t < this.I.length; t += 3) { let v = [this.I[t], this.I[t + 1], this.I[t + 2]]; const s = v.map(i => F[i] > 0), c = s[0] + s[1] + s[2]; if (c === 3) { o.I.push(...v); continue; } if (!c) continue; const lone = c === 1 ? s.indexOf(true) : s.indexOf(false); v = [v[lone], v[(lone + 1) % 3], v[(lone + 2) % 3]]; const x = mid(v[0], v[1]), y = mid(v[0], v[2]); if (c === 1) o.I.push(v[0], x, y); else o.I.push(x, v[1], v[2], x, v[2], y); } return o.compact();
  }
  /** move along normals: fn(x,y,z,i,nx,ny,nz) -> distance or [d, crease] */
  push(fn) { const N = this.normals(), o = this.clone(); o.K = new Array(this.n).fill(0); for (let i = 0; i < this.n; i++) { const p = this.v(i), a = i * 3; let d = fn(...p, i, N[a], N[a + 1], N[a + 2]); if (Array.isArray(d)) { o.K[i] = d[1]; if (d[2]) for (let q = 0; q < 3; q++) o.P[a + q] += d[2][q]; d = d[0]; } for (let q = 0; q < 3; q++) o.P[a + q] += N[a + q] * d; } return o; }
  smooth(it = 1, k = .5) { const nb = Array.from({ length: this.n }, () => new Set()), bd = this.bset(); for (let t = 0; t < this.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = this.I[t + e], b = this.I[t + (e + 1) % 3]; nb[a].add(b); nb[b].add(a); } for (let r = 0; r < it; r++) { const Q = this.P.slice(); for (let i = 0; i < this.n; i++) { if (bd.has(i)) continue; const s = [0, 0, 0]; for (const j of nb[i]) for (let q = 0; q < 3; q++) s[q] += this.P[j * 3 + q]; const c = nb[i].size || 1; for (let q = 0; q < 3; q++) Q[i * 3 + q] = lerp(this.P[i * 3 + q], s[q] / c, k); } this.P = Q; } return this; }
  /** smoothing by neighbours, chainable */
  _relax(it) { return this.smooth(it, .5); }
  bedges() { const E = new Map(); for (let t = 0; t < this.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = this.I[t + e], b = this.I[t + (e + 1) % 3]; const r = b * 1e6 + a; if (E.has(r)) E.delete(r); else E.set(a * 1e6 + b, [a, b]); } return [...E.values()]; }
  bset() { const s = new Set(); for (const [a, b] of this.bedges()) { s.add(a); s.add(b); } return s; }
  loops() { const nx = new Map(this.bedges()), L = []; while (nx.size) { const [s] = nx.keys(); let c = s; const l = []; while (nx.has(c)) { l.push(c); const d = nx.get(c); nx.delete(c); c = d; } L.push({ v: l, closed: c === s }); } return L; }
}
export const total = (w, names) => names.reduce((s, n) => s + w[BI[n]], 0);
/** piecewise linear profile */
export const prof = (...k) => x => { if (x <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const t = (x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], t * t * (3 - 2 * t)); } return k[k.length - 1][1]; };
/** sharp asymmetrical fold: returns [height, creaseInk] for phase u */
export const fold = (u, sharp = .3) => { const f = u - Math.floor(u); const h = f < sharp ? f / sharp : 1 - (f - sharp) / (1 - sharp); const d = Math.min(f, 1 - f); return [h * h * (3 - 2 * h), clamp(1 - d * 9)]; };
