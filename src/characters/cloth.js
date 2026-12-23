// Verlet cloth panels rendered as closed two-sided shells so the ink hull works on them.
import * as THREE from 'three';
import { V, clamp } from '../core/math.js';
import { BONES } from './rig.js';
import { celChar, outlineChar } from '../render/cel.js';
const _v = V(), _w = V(), _c0 = V(0, 1.3, 0), _c1 = V(0, 1.3, .3);
export class Cloth {
  /** fine: draped rest grid (nu x nv) from the forge. The solver runs on a coarse cols x rows cage; the drape rides on it, pleats and all. */
  constructor(rig, u, { cols, rows, nu, nv, fine, bone, colorOut, colorIn, trim, trimSide = 0, th = .006, stiff = 1, drag = .985, grav = 7, wind = 1, pinRows = 1, body = 1, shape = .0, drawn = 0, skin }) {
    Object.assign(this, { rig, cols, rows, drag, grav, wind, pinRows, body, shape, nu, nv, th }); const n = this.n = cols * rows, N = this.N_ = nu * nv; this.cage = nu !== cols || nv !== rows;
    this.rest = []; const at = (i, j, o = V()) => { const k = (j * nu + i) * 3; return o.set(fine[k], fine[k + 1], fine[k + 2]); }, su = (nu - 1) / (cols - 1), sv = (nv - 1) / (rows - 1), wd = Math.floor(su / 2);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = V(), c = Math.round(i * su), b = Math.round(j * sv), w = Math.min(wd, c, nu - 1 - c); for (let q = -w; q <= w; q++) a.add(at(c + q, b, _v)); this.rest.push(a.divideScalar(w * 2 + 1)); } this.bone = this.rest.map(() => bone); this.hold = skin ? this.follow(skin, cols * pinRows) : [];
    this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); const S = rig.scale; this.c = []; const link = (a, b, k) => this.c.push([a, b, this.rest[a].distanceTo(this.rest[b]) * S, k]), id = (i, j) => j * cols + i;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (j) link(id(i, j - 1), id(i, j), 1); if (i) link(id(i - 1, j), id(i, j), .9); if (i && j) { link(id(i - 1, j - 1), id(i, j), .5); link(id(i, j - 1), id(i - 1, j), .5); } if (i > 1) link(id(i - 2, j), id(i, j), .35 * stiff); if (j > 1) link(id(i, j - 2), id(i, j), .3 * stiff); }
    if (this.cage) { // Catmull-Rom weights of every fine vertex on the cage, and its offset in the cage's local frame
      const cr = t => [((-t + 2) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((-3 * t + 4) * t + 1) * t / 2, (t - 1) * t * t / 2], ax = (k, m, c) => { const x = k / (m - 1) * (c - 1), i = Math.min(c - 2, Math.floor(x)), w = cr(x - i), o = [0, 1, 2, 3].map(q => [i + q - 1, w[q]]); const r = new Map(); const add = (a, v) => r.set(a, (r.get(a) || 0) + v); for (const [a, v] of o) if (a < 0) { add(0, 2 * v); add(1, -v); } else if (a > c - 1) { add(c - 1, 2 * v); add(c - 2, -v); } else add(a, v); const e = [...r]; while (e.length < 4) e.push([i, 0]); return e; };
      this.ci = new Uint16Array(N * 16); this.cw = new Float32Array(N * 16); this.off = new Float32Array(N * 3); this.Fr = new Float32Array(n * 9); this.fp = new Float32Array(N * 3); const U = Array.from({ length: nu }, (_, i) => ax(i, nu, cols)), Vv = Array.from({ length: nv }, (_, j) => ax(j, nv, rows)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 16; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { this.ci[k + a * 4 + b] = Vv[j][a][0] * cols + U[i][b][0]; this.cw[k + a * 4 + b] = Vv[j][a][1] * U[i][b][1]; } }
      const R = new Float32Array(n * 3); this.rest.forEach((q, i) => R.set([q.x, q.y, q.z], i * 3)); this.frames(R); this.spread(R, 0); for (let i = 0; i < N; i++) { const k = i * 3, d = [0, 1, 2].map(q => fine[k + q] - this.fp[k + q]), f = this.frameAt(i); for (let e = 0; e < 3; e++) this.off[k + e] = (d[0] * f[e * 3] + d[1] * f[e * 3 + 1] + d[2] * f[e * 3 + 2]) / Math.max(.45, f[e * 3] ** 2 + f[e * 3 + 1] ** 2 + f[e * 3 + 2] ** 2 || 1); }
    } else this.fp = this.p;
    const g = this.g = new THREE.BufferGeometry(); this.P = new Float32Array(N * 6); this.N = new Float32Array(N * 6); const col = new Float32Array(N * 6), idx = [], fo = new Float32Array(N * 8); // colours arrive linear
    for (let i = 0; i < N * 2; i++) { const x = i % nu, edge = trim && (trimSide > 0 ? x < 3 : x > nu - 4) && i < N; col.set(edge ? trim : i < N ? colorOut : colorIn, i * 3); fo[i * 4] = x / (nu - 1) / 16; fo[i * 4 + 1] = Math.floor(i % N / nu) / (nv - 1); fo[i * 4 + 2] = i < N ? 0 : -.35; }
    const fid = (i, j) => j * nu + i, rim = (a, b) => idx.push(a, b, a + N, b, b + N, a + N); for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = fid(i, j), b = a + 1, c = a + nu, d = c + 1; if ((i + j) & 1) idx.push(a, c, b, b, c, d, a + N, b + N, c + N, b + N, d + N, c + N); else idx.push(a, c, d, a, d, b, a + N, d + N, c + N, a + N, b + N, d + N); }
    for (let i = 0; i < nu - 1; i++) { rim(fid(i + 1, 0), fid(i, 0)); rim(fid(i, nv - 1), fid(i + 1, nv - 1)); } for (let j = 0; j < nv - 1; j++) { rim(fid(0, j), fid(0, j + 1)); rim(fid(nu - 1, j + 1), fid(nu - 1, j)); }
    const A = (k, a, s) => { const t = new THREE.BufferAttribute(a, s); g.setAttribute(k, t); return t; }; this.aP = A('position', this.P, 3); this.aN = A('normal', this.N, 3); g.setAttribute('aSN', this.aN); A('aColor', col, 3); A('aMat', new Float32Array(N * 2).fill(10).fill(drawn ? 13 : 10, 0, N), 1); A('aArm', new Float32Array(N * 4), 2); A('aFold', fo, 4); g.setIndex(idx); this.aP.usage = this.aN.usage = THREE.DynamicDrawUsage;
    this.mesh = new THREE.Mesh(g, celChar(u)); this.hull = new THREE.Mesh(g, outlineChar(u)); for (const m of [this.mesh, this.hull]) m.frustumCulled = false; this.mesh.layers.enable(2); this.ready = false; this.acc = 0; this.t = Math.random() * 9;
  }
  /** Pinned points move with the same skin weights as the coat right under them, so a cape never slides off or lifts away from the shoulders. */
  follow(g, n) {
    const P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, out = []; for (let q = 0; q < n; q++) { const r = this.rest[q], best = []; for (let i = 0; i < P.count; i += 2) { const d = (P.getX(i) - r.x) ** 2 + (P.getY(i) - r.y) ** 2 + (P.getZ(i) - r.z) ** 2; if (best.length < 6 || d < best[5][0]) { best.push([d, i]); best.sort((a, b) => a[0] - b[0]); best.length = Math.min(best.length, 6); } }
      const w = {}; let s = 0; for (const [d, i] of best) { const k = 1 / (d + 1e-4); for (let e = 0; e < 4; e++) { const b = BONES[I.getComponent(i, e)], v = W.getComponent(i, e) * k; if (v <= 0 || /^(head|fo|fw|ha|f\d)/.test(b)) continue; w[b] = (w[b] || 0) + v; s += v; } } const l = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), t = l.reduce((a, x) => a + x[1], 0); out.push(t ? l.map(([b, v]) => [b, v / t]) : [[this.bone[q], 1]]); } return out;
  }
  at(i, o) { const h = this.hold[i]; if (!h) return this.rig.carry(this.bone[i], this.rest[i], o); if (h.length === 1) return this.rig.carry(h[0][0], this.rest[i], o); let x = 0, y = 0, z = 0; for (const [b, w] of h) { this.rig.carry(b, this.rest[i], o); x += o.x * w; y += o.y * w; z += o.z * w; } return o.set(x, y, z); }
  /** orthonormal frame (along u, along v, normal) at every cage point */
  frames(p) {
    const { cols, rows, Fr } = this; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = (j * cols + i), l = (j * cols + Math.max(0, i - 1)) * 3, r = (j * cols + Math.min(cols - 1, i + 1)) * 3, u = (Math.max(0, j - 1) * cols + i) * 3, d = (Math.min(rows - 1, j + 1) * cols + i) * 3; let ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2]; const bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]; let L = Math.hypot(ax, ay, az) || 1; ax /= L; ay /= L; az /= L; let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L; const f = k * 9; Fr[f] = ax; Fr[f + 1] = ay; Fr[f + 2] = az; Fr[f + 3] = y * az - z * ay; Fr[f + 4] = z * ax - x * az; Fr[f + 5] = x * ay - y * ax; Fr[f + 6] = x; Fr[f + 7] = y; Fr[f + 8] = z; }
  }
  frameAt(i) { const f = new Float32Array(9); for (let q = 5; q < 11; q++) { if (q === 7 || q === 8) continue; const c = this.ci[i * 16 + q] * 9, w = this.cw[i * 16 + q]; for (let e = 0; e < 9; e++) f[e] += this.Fr[c + e] * w; } return f; }
  spread(p, s) {
    const { ci, cw, off, Fr, fp } = this, N = this.N_; for (let i = 0; i < N; i++) { const k = i * 16, o = i * 3; let x = 0, y = 0, z = 0; for (let q = 0; q < 16; q++) { const w = cw[k + q]; if (!w) continue; const c = ci[k + q] * 3; x += p[c] * w; y += p[c + 1] * w; z += p[c + 2] * w; } if (s) for (let q = 5; q < 11; q++) { if (q === 7 || q === 8) continue; const w = cw[k + q] * s, f = ci[k + q] * 9; if (!w) continue; const a = off[o] * w, b = off[o + 1] * w, c = off[o + 2] * w; x += Fr[f] * a + Fr[f + 3] * b + Fr[f + 6] * c; y += Fr[f + 1] * a + Fr[f + 4] * b + Fr[f + 7] * c; z += Fr[f + 2] * a + Fr[f + 5] * b + Fr[f + 8] * c; } fp[o] = x; fp[o + 1] = y; fp[o + 2] = z; }
  }
  reset() { this.fx = undefined; for (let i = 0; i < this.n; i++) { this.at(i, _v); this.p.set([_v.x, _v.y, _v.z], i * 3); this.o.set([_v.x, _v.y, _v.z], i * 3); } this.ready = true; }
  /** where the carrying bone is and which way it faces, on the ground plane */
  facing() { const a = this.rig.carry(this.bone[0], _c0, this.fo ||= V()), b = this.rig.carry(this.bone[0], _c1, _v); let x = b.x - a.x, z = b.z - a.z; const l = Math.hypot(x, z) || 1; this.fx = x / l; this.fz = z / l; }
  /** turn with the body: cloth left behind by a quick spin would end up on the wrong side of it */
  turn() { const w = this.fx, z = this.fz; this.facing(); if (this.last && w !== undefined) { const s0 = Math.atan2(this.fx, this.fz) - Math.atan2(w, z), d = Math.atan2(Math.sin(s0), Math.cos(s0)) * .85; if (Math.abs(d) > 1e-4) { const c = Math.cos(d), s = Math.sin(d), X = this.fo.x, Z = this.fo.z; for (const a of [this.p, this.o]) for (let k = 0; k < a.length; k += 3) { const x = a[k] - X, y = a[k + 2] - Z; a[k] = X + x * c + y * s; a[k + 2] = Z - x * s + y * c; } } } }
  /** a cape swings freely behind the shoulders but never wraps round to the chest */
  behind() { const { p, o, rest, fx, fz, fo } = this, S = this.rig.scale; for (let i = this.cols * this.pinRows; i < this.n; i++) { const k = i * 3, x = p[k] - fo.x, z = p[k + 2] - fo.z, f = x * fx + z * fz - rest[i].z * S - .07, r = x * fz - z * fx - rest[i].x * S, e = r - clamp(r, -.24, .24), g = f > 0 ? f * .35 : 0, q = e * .35; if (!g && !q) continue; const dx = g * fx + q * fz, dz = g * fz - q * fx; p[k] -= dx; p[k + 2] -= dz; o[k] -= dx * .8; o[k + 2] -= dz * .8; } }
  step(h, caps) {
    const { p, o, n, cols, c } = this, dr = this.drag, wx = Math.sin(this.t * .7) * .5 + .9, S = this.rig.scale; this.t += h;
    for (let i = 0; i < n; i++) {
      const k = i * 3; if (i < cols * this.pinRows) { this.at(i, _v); p[k] = _v.x; p[k + 1] = _v.y; p[k + 2] = _v.z; o[k] = _v.x; o[k + 1] = _v.y; o[k + 2] = _v.z; continue; }
      const gust = (Math.sin(this.t * 3.1 + p[k] * 2.3 + p[k + 1] * 1.7) + Math.sin(this.t * 5.3 + p[k + 2] * 3.1)) * .9 * this.wind; const a = [wx * this.wind * 1.1 + gust * .8, -this.grav + gust * .5, -.5 * this.wind + gust];
      for (let q = 0; q < 3; q++) { let v = (p[k + q] - o[k + q]) * dr; v = clamp(v, -.16, .16); o[k + q] = p[k + q]; p[k + q] += v + a[q] * h * h; }
      if (this.shape > 0) { this.at(i, _v); const s = this.shape; p[k] += (_v.x - p[k]) * s; p[k + 1] += (_v.y - p[k + 1]) * s; p[k + 2] += (_v.z - p[k + 2]) * s; }
    }
    const pin = cols * this.pinRows; this.at(Math.floor(cols / 2), _v); const top = _v.y - .02; // nothing hanging from the shoulders may fly above them
    if (this.bone[0] === 'chest') this.behind();
    for (let it = 0; it < 5; it++) {
      for (let q = 0; q < c.length; q++) { const [a, b, L, s] = c[q], i = a * 3, j = b * 3; const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; let f = (d - L) / d * s; const wa = a < pin ? 0 : 1, wb = b < pin ? 0 : 1, w = wa + wb; if (!w) continue; f /= w; if (wa) { p[i] += dx * f; p[i + 1] += dy * f; p[i + 2] += dz * f; } if (wb) { p[j] -= dx * f; p[j + 1] -= dy * f; p[j + 2] -= dz * f; } }
      if (it % 2 === 0) for (let i = pin; i < n; i++) { const k = i * 3; if (p[k + 1] > top) { p[k + 1] += (top - p[k + 1]) * .6; o[k + 1] += (p[k + 1] - o[k + 1]) * .5; } if (p[k + 1] < .025) { p[k + 1] = .025; o[k] += (p[k] - o[k]) * .5; o[k + 2] += (p[k + 2] - o[k + 2]) * .5; }
        for (const C of caps) { const ax = C.a.x, ay = C.a.y, az = C.a.z, bx = C.b.x - ax, by = C.b.y - ay, bz = C.b.z - az; const px = p[k] - ax, py = p[k + 1] - ay, pz = p[k + 2] - az; const t = clamp((px * bx + py * by + pz * bz) / C.l2); const ex = px - bx * t, ey = py - by * t, ez = pz - bz * t, d2 = ex * ex + ey * ey + ez * ez, r = C.r * (1 + C.g * t) * S * this.body; if (d2 < r * r && d2 > 1e-9) { const m = r / Math.sqrt(d2) - 1; p[k] += ex * m; p[k + 1] += ey * m; p[k + 2] += ez * m; } } }
    }
  }
  update(dt, caps) {
    if (!this.ready) this.reset(); _w.copy(this.rig.pos); if (this.last) { const d = _w.clone().sub(this.last), k = d.length() > 1.2 ? 1 : .72; for (let i = 0; i < this.n; i++) { const e = i * 3; for (let q = 0; q < 3; q++) { const m = d.getComponent(q) * k; this.p[e + q] += m; this.o[e + q] += m; } } } // the cloth travels with the body; only the rest is left to drag
    this.turn(); this.last = _w.clone();
    this.acc = Math.min(this.acc + dt, .05); const h = 1 / 60; while (this.acc >= h) { this.step(h, caps); this.acc -= h; }
    // even when no step ran, keep pins glued
    for (let i = 0; i < this.cols * this.pinRows; i++) { this.at(i, _v); this.p.set([_v.x, _v.y, _v.z], i * 3); }
    if (this.cage) { this.frames(this.p); this.spread(this.p, this.rig.scale); } const { fp: p, P, N, N_: n, nu: cols, nv: rows, th } = this, T = th * this.rig.scale;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = (j * cols + i) * 3, l = (j * cols + Math.max(0, i - 1)) * 3, r = (j * cols + Math.min(cols - 1, i + 1)) * 3, u = (Math.max(0, j - 1) * cols + i) * 3, d = (Math.min(rows - 1, j + 1) * cols + i) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]; let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; const L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L; const m = k + n * 3;
      N[k] = x; N[k + 1] = y; N[k + 2] = z; N[m] = -x; N[m + 1] = -y; N[m + 2] = -z; for (let q = 0; q < 3; q++) { const nn = [x, y, z][q] * T; P[k + q] = p[k + q] + nn; P[m + q] = p[k + q] - nn; } }
    this.aP.needsUpdate = this.aN.needsUpdate = true;
  }
}
