// Verlet cloth panels rendered as closed two-sided shells so the ink hull works on them.
import * as THREE from 'three';
import { V, clamp } from '../core/math.js';
import { celChar, outlineChar } from '../render/cel.js';
const _v = V(), _w = V();
export class Cloth {
  /** rest(u,v)->V3 in rest space (u,v in 0..1); pin(u)->bone name; opts */
  constructor(rig, u, { cols = 15, rows = 12, rest, bone, colorOut, colorIn, th = .007, mat = 0, stiff = 1, drag = .985, grav = 7, wind = 1, pinRows = 1, body = 1, shape = .0, trim }) {
    Object.assign(this, { rig, cols, rows, drag, grav, wind, pinRows, body, shape });
    const n = cols * rows; this.n = n; this.rest = []; this.bone = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const uu = i / (cols - 1), vv = j / (rows - 1); this.rest.push(rest(uu, vv)); this.bone.push(bone(uu, vv)); }
    this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); const S = rig.scale; this.c = [];
    const link = (a, b, k) => this.c.push([a, b, this.rest[a].distanceTo(this.rest[b]) * S, k]); const id = (i, j) => j * cols + i;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (j) link(id(i, j - 1), id(i, j), 1); if (i) link(id(i - 1, j), id(i, j), .9); if (i && j) { link(id(i - 1, j - 1), id(i, j), .5); link(id(i, j - 1), id(i - 1, j), .5); } if (i > 1) link(id(i - 2, j), id(i, j), .35 * stiff); if (j > 1) link(id(i, j - 2), id(i, j), .3 * stiff); }
    const g = this.g = new THREE.BufferGeometry(); this.P = new Float32Array(n * 6); this.N = new Float32Array(n * 6); const col = new Float32Array(n * 6), ma = new Float32Array(n * 2).fill(mat), idx = []; this.th = th;
    this.trimCol = trim; const c1 = new THREE.Color(colorOut), c2 = new THREE.Color(colorIn), ct = trim && new THREE.Color(trim); for (let i = 0; i < n * 2; i++) { let c = i < n ? c1 : c2; const cx = (i % n) % cols; col.set([c.r, c.g, c.b], i * 3); }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = id(i, j), b = a + 1, c = a + cols, d = c + 1; if ((i + j) & 1) { idx.push(a, c, b, b, c, d, a + n, b + n, c + n, b + n, d + n, c + n); } else { idx.push(a, c, d, a, d, b, a + n, d + n, c + n, a + n, b + n, d + n); } }
    const rim = (a, b) => idx.push(a, b, a + n, b, b + n, a + n); for (let i = 0; i < cols - 1; i++) { rim(id(i + 1, 0), id(i, 0)); rim(id(i, rows - 1), id(i + 1, rows - 1)); } for (let j = 0; j < rows - 1; j++) { rim(id(0, j), id(0, j + 1)); rim(id(cols - 1, j + 1), id(cols - 1, j)); }
    this.tri = []; const A = (k, a, s) => { const t = new THREE.BufferAttribute(a, s); g.setAttribute(k, t); return t; }; this.aP = A('position', this.P, 3); this.aN = A('normal', this.N, 3); this.aS = A('aSN', this.N, 3); A('aColor', col, 3); A('aMat', ma, 1); A('aArm', new Float32Array(n * 4), 2); { const fo = new Float32Array(n * 8), w = this.rest[0].distanceTo(this.rest[cols - 1]) * 2; for (let i = 0; i < n * 2; i++) { const k = i % n; fo.set([(k % cols) / (cols - 1) * Math.max(1, Math.round(cols / 3.6)) + 3, Math.floor(k / cols) / (rows - 1) * Math.max(1, rows / 9) + (i < n ? 0 : 40), trim ? 2 : 1, trim ? .45 * (trim.side > 0 ? k % cols : cols - 1 - k % cols) / (cols - 1) : 0], i * 4); } A('aFold', fo, 4); } g.setIndex(idx); this.aP.usage = this.aN.usage = this.aS.usage = THREE.DynamicDrawUsage;
    this.mesh = new THREE.Mesh(g, celChar(u)); this.hull = new THREE.Mesh(g, outlineChar(u)); for (const m of [this.mesh, this.hull]) m.frustumCulled = false; this.mesh.layers.enable(2); this.ready = false; this.acc = 0; this.t = Math.random() * 9;
  }
  reset() { for (let i = 0; i < this.n; i++) { this.rig.carry(this.bone[i], this.rest[i], _v); this.p.set([_v.x, _v.y, _v.z], i * 3); this.o.set([_v.x, _v.y, _v.z], i * 3); } this.ready = true; }
  step(h, caps) {
    const { p, o, n, cols, c } = this, dr = this.drag, wx = Math.sin(this.t * .7) * .5 + .9, S = this.rig.scale; this.t += h;
    for (let i = 0; i < n; i++) {
      const k = i * 3; if (i < cols * this.pinRows) { this.rig.carry(this.bone[i], this.rest[i], _v); p[k] = _v.x; p[k + 1] = _v.y; p[k + 2] = _v.z; o[k] = _v.x; o[k + 1] = _v.y; o[k + 2] = _v.z; continue; }
      const gust = (Math.sin(this.t * 3.1 + p[k] * 2.3 + p[k + 1] * 1.7) + Math.sin(this.t * 5.3 + p[k + 2] * 3.1)) * .9 * this.wind; const a = [wx * this.wind * 1.1 + gust * .8, -this.grav + gust * .5, -.5 * this.wind + gust];
      for (let q = 0; q < 3; q++) { let v = (p[k + q] - o[k + q]) * dr; v = clamp(v, -.16, .16); o[k + q] = p[k + q]; p[k + q] += v + a[q] * h * h; }
      if (this.shape > 0) { this.rig.carry(this.bone[i], this.rest[i], _v); const s = this.shape; p[k] += (_v.x - p[k]) * s; p[k + 1] += (_v.y - p[k + 1]) * s; p[k + 2] += (_v.z - p[k + 2]) * s; }
    }
    const pin = cols * this.pinRows;
    for (let it = 0; it < 5; it++) {
      for (let q = 0; q < c.length; q++) { const [a, b, L, s] = c[q], i = a * 3, j = b * 3; const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; let f = (d - L) / d * s; const wa = a < pin ? 0 : 1, wb = b < pin ? 0 : 1, w = wa + wb; if (!w) continue; f /= w; if (wa) { p[i] += dx * f; p[i + 1] += dy * f; p[i + 2] += dz * f; } if (wb) { p[j] -= dx * f; p[j + 1] -= dy * f; p[j + 2] -= dz * f; } }
      if (it % 2 === 0) for (let i = pin; i < n; i++) { const k = i * 3; if (p[k + 1] < .025) { p[k + 1] = .025; o[k] += (p[k] - o[k]) * .5; o[k + 2] += (p[k + 2] - o[k + 2]) * .5; }
        for (const C of caps) { const ax = C.a.x, ay = C.a.y, az = C.a.z, bx = C.b.x - ax, by = C.b.y - ay, bz = C.b.z - az; const px = p[k] - ax, py = p[k + 1] - ay, pz = p[k + 2] - az; const t = clamp((px * bx + py * by + pz * bz) / C.l2); const ex = px - bx * t, ey = py - by * t, ez = pz - bz * t, d2 = ex * ex + ey * ey + ez * ez, r = C.r * S * this.body; if (d2 < r * r && d2 > 1e-9) { const m = r / Math.sqrt(d2) - 1; p[k] += ex * m; p[k + 1] += ey * m; p[k + 2] += ez * m; } } }
    }
  }
  update(dt, caps) {
    if (!this.ready) this.reset(); _w.copy(this.rig.pos); if (this.last && this.last.distanceTo(_w) > 1.6) { const d = _w.clone().sub(this.last); for (let i = 0; i < this.n; i++) { const k = i * 3; this.p[k] += d.x; this.p[k + 1] += d.y; this.p[k + 2] += d.z; this.o[k] += d.x; this.o[k + 1] += d.y; this.o[k + 2] += d.z; } } this.last = _w.clone();
    this.acc = Math.min(this.acc + dt, .05); const h = 1 / 60; while (this.acc >= h) { this.step(h, caps); this.acc -= h; }
    // even when no step ran, keep pins glued
    for (let i = 0; i < this.cols * this.pinRows; i++) { this.rig.carry(this.bone[i], this.rest[i], _v); this.p.set([_v.x, _v.y, _v.z], i * 3); }
    const { p, P, N, n, cols, rows, th } = this, T = th * this.rig.scale;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = (j * cols + i) * 3, l = (j * cols + Math.max(0, i - 1)) * 3, r = (j * cols + Math.min(cols - 1, i + 1)) * 3, u = (Math.max(0, j - 1) * cols + i) * 3, d = (Math.min(rows - 1, j + 1) * cols + i) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]; let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; const L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L; const m = k + n * 3;
      N[k] = x; N[k + 1] = y; N[k + 2] = z; N[m] = -x; N[m + 1] = -y; N[m + 2] = -z; for (let q = 0; q < 3; q++) { const nn = [x, y, z][q] * T; P[k + q] = p[k + q] + nn; P[m + q] = p[k + q] - nn; } }
    this.aP.needsUpdate = this.aN.needsUpdate = this.aS.needsUpdate = true;
  }
}
