// Living cloth for everything that is worn: a light net of points hangs, lags and collides, and the vertex shader moves the sewn clothes with it.
// The net comes from forge/kit/cage.mjs. Where a garment fits tightly its points are fixed, so it stays on the body.
import { blow } from '../vfx/gust.js';
import * as THREE from 'three';
import { BONES, BI } from './rig.js'; import { clamp } from '../core/math.js'; import { TUNE } from '../combat/tuning.js';
const CAPS = [['hips', 'mid', .13], ['mid', 'neck', .14], ['upL', 'upR', .10], ['thL', 'thR', .11], ...['L', 'R'].flatMap(s => [['up' + s, 'fo' + s, .075], ['fo' + s, 'ha' + s, .06], ['th' + s, 'sh' + s, .115], ['sh' + s, 'ft' + s, .085]])];
const DOWN = BONES.map(b => { const s = b.endsWith('L') ? 1 : -1, a = 51 * Math.PI / 180; return /^(up|ut|fo|fw|ha)/.test(b) ? [-s * Math.sin(a), -Math.cos(a), 0] : [0, -1, 0]; }); // which way the cloth already hung when it was sewn, in each bone's rest frame
export class Soft {
  constructor(rig, { P, W, S, links, N, gap }) {
    const n = this.n = S.length; Object.assign(this, { rig, links, S, N, gap }); this.V = new Float32Array(n * 3); this.R = Float32Array.from(P); this.bi = new Uint8Array(n * 4); this.bw = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) { this.bi[i] = W[i * 2]; this.bw[i] = W[i * 2 + 1] / 255; }
    this.T = new Float32Array(n * 3); this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.D = new Float32Array(n * 3); this.len = new Float32Array(links.length / 2);
    this.data = new Float32Array(n * 2 * 4); this.tex = new THREE.DataTexture(this.data, n, 2, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    // each point keeps the distance it was sewn at from every limb it could sink into
    const J = rig.J; this.caps = CAPS.map(([a, b, r]) => ({ a: BI[a], b: BI[b], r, A: new Float32Array(3), B: new Float32Array(3), l2: 1 })); this.near = []; for (let i = 0; i < n; i++) if (S[i] > .02) CAPS.forEach(([a, b, r], c) => { const A = J[a], B = J[b], k = i * 3, x = P[k] - A.x, y = P[k + 1] - A.y, z = P[k + 2] - A.z, ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, t = clamp((x * ux + y * uy + z * uz) / (ux * ux + uy * uy + uz * uz)), d = Math.hypot(x - ux * t, y - uy * t, z - uz * t); if (d < r + .30) this.near.push(i, c, Math.min(r, d * .96)); });
    const nb = this.nb = Array.from({ length: n }, () => []); for (let q = 0; q < links.length; q += 2) { nb[links[q]].push(links[q + 1]); nb[links[q + 1]].push(links[q]); }
    this.last = null; this.acc = 0; this.t = Math.random() * 9; this.M = BONES.map(() => new Float32Array(12));
  }
  /** where the plain skeleton would put every point, and how gravity differs from the pose the cloth was sewn in */
  target() {
    const { rig, R, T, D, V, N, bi, bw, n, M } = this; for (let b = 0; b < BONES.length; b++) { const e = rig.bones[b].matrixWorld.elements, j = rig.J[BONES[b]], m = M[b], d = DOWN[b], s = 1 / rig.scale; m[0] = e[0]; m[1] = e[1]; m[2] = e[2]; m[3] = e[4]; m[4] = e[5]; m[5] = e[6]; m[6] = e[8]; m[7] = e[9]; m[8] = e[10]; for (let q = 0; q < 3; q++) m[9 + q] = e[12 + q] - (e[q] * j.x + e[4 + q] * j.y + e[8 + q] * j.z); (this.dn ||= BONES.map(() => [0, 0, 0]))[b] = [0, 1, 2].map(q => (e[q] * d[0] + e[4 + q] * d[1] + e[8 + q] * d[2]) * s); }
    for (let i = 0; i < n; i++) { const k = i * 3, x = R[k], y = R[k + 1], z = R[k + 2]; const nx = N[k], ny = N[k + 1], nz = N[k + 2]; let a = 0, b = 0, c = 0, u = 0, v = 0, w = 0, f = 0, l = 0, r = 0; for (let q = 0; q < 4; q++) { const g = bw[i * 4 + q]; if (!g) continue; const e = bi[i * 4 + q], m = M[e], d = this.dn[e]; a += g * (m[0] * x + m[3] * y + m[6] * z + m[9]); b += g * (m[1] * x + m[4] * y + m[7] * z + m[10]); c += g * (m[2] * x + m[5] * y + m[8] * z + m[11]); u += g * d[0]; v += g * d[1]; w += g * d[2]; f += g * (m[0] * nx + m[3] * ny + m[6] * nz); l += g * (m[1] * nx + m[4] * ny + m[7] * nz); r += g * (m[2] * nx + m[5] * ny + m[8] * nz); } const L = Math.hypot(f, l, r) || 1; V[k] = f / L; V[k + 1] = l / L; V[k + 2] = r / L; T[k] = a; T[k + 1] = b; T[k + 2] = c; D[k] = -u; D[k + 1] = -1 - v; D[k + 2] = -w; }
  }
  /** cloth may leave the body but never sink into it: only as deep as the air there was under it, less the farther it slid round the curve */
  outside() { const { n, S, T, V, p, gap } = this; for (let i = 0; i < n; i++) { if (S[i] < .02) continue; const k = i * 3, x = p[k] - T[k], y = p[k + 1] - T[k + 1], z = p[k + 2] - T[k + 2], d = x * V[k] + y * V[k + 1] + z * V[k + 2], m = Math.min(.06, (x * x + y * y + z * z - d * d) * 3) - gap[i]; if (d < m) { p[k] += V[k] * (m - d); p[k + 1] += V[k + 1] * (m - d); p[k + 2] += V[k + 2] * (m - d); } } }
  step(h) {
    const { n, S, T, p, o, D, links, len, near, caps } = this, C = TUNE.cloth; this.t += h; const wx = (Math.sin(this.t * 1.3) * .5 + .5) * C.wind, G = C.weight * h * h;
    const B = blow(this.last?.x || 0, this.last?.z || 0), bx = B[0] * h * h * .55, by = B[1] * h * h * .55, bz = B[2] * h * h * .55; for (let i = 0; i < n; i++) { const k = i * 3, s = S[i]; if (s < .02) { for (let q = 0; q < 3; q++) p[k + q] = o[k + q] = T[k + q]; continue; } const pull = .42 + (C.hold - .42) * Math.sqrt(s), g = Math.sin(this.t * 4.1 + T[k] * 6 + T[k + 1] * 4) * wx * h * h * s; for (let q = 0; q < 3; q++) { const e = k + q, v = clamp((p[e] - o[e]) * C.drag, -.12, .12); o[e] = p[e]; p[e] += v + D[e] * G * s + (q !== 1 ? g : 0) + (q ? q > 1 ? bz : by : bx) * s; p[e] += (T[e] - p[e]) * pull; } }
    for (let it = 0; it < 3; it++) {
      for (let q = 0, l = 0; q < links.length; q += 2, l++) { const a = links[q], b = links[q + 1], i = a * 3, j = b * 3, wa = S[a] < .02 ? 0 : 1, wb = S[b] < .02 ? 0 : 1; if (!(wa + wb)) continue; const x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (d - len[l]) / d * (d > len[l] ? .9 : .30) / (wa + wb); if (wa) { p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f; } if (wb) { p[j] -= x * f; p[j + 1] -= y * f; p[j + 2] -= z * f; } }
      if (it !== 1) for (let q = 0; q < near.length; q += 3) { const k = near[q] * 3, c = caps[near[q + 1]], A = c.A, B = c.B, x = p[k] - A[0], y = p[k + 1] - A[1], z = p[k + 2] - A[2], t = clamp((x * B[0] + y * B[1] + z * B[2]) / c.l2), X = x - B[0] * t, Y = y - B[1] * t, Z = z - B[2] * t, d2 = X * X + Y * Y + Z * Z, r = near[q + 2] * this.rig.scale; if (d2 < r * r && d2 > 1e-9) { const m = r / Math.sqrt(d2) - 1; p[k] += X * m; p[k + 1] += Y * m; p[k + 2] += Z * m; } }
      this.outside();
    }
    for (let i = 0; i < n; i++) { const k = i * 3, r = C.reach * S[i], x = p[k] - T[k], y = p[k + 1] - T[k + 1], z = p[k + 2] - T[k + 2], d = Math.hypot(x, y, z); if (d > r) { const f = r / (d || 1); p[k] = T[k] + x * f; p[k + 1] = T[k + 1] + y * f; p[k + 2] = T[k + 2] + z * f; } if (p[k + 1] < .02 && !this.rig.adrift) p[k + 1] = .02; }
  }
  /** the net never tears: no thread past its limit, no point past its reach from where the body holds it */
  leash() {
    const { n, S, T, p, o, links, len } = this, C = TUNE.cloth;
    for (let it = 0; it < 4; it++) for (let q = 0, l = 0; q < links.length; q += 2, l++) { const a = links[q], b = links[q + 1], wa = S[a] < .02 ? 0 : 1, wb = S[b] < .02 ? 0 : 1; if (!(wa + wb)) continue; const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.hypot(x, y, z), max = len[l] * C.stretch; if (d <= max) continue; const f = (d - max) / d / (wa + wb); if (wa) { p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f; } if (wb) { p[j] -= x * f; p[j + 1] -= y * f; p[j + 2] -= z * f; } }
    for (let i = 0; i < n; i++) { if (S[i] < .02) continue; const k = i * 3, r = C.reach * S[i] * this.rig.scale, x = p[k] - T[k], y = p[k + 1] - T[k + 1], z = p[k + 2] - T[k + 2], d = Math.hypot(x, y, z); if (d <= r) continue; const f = (d - r) / d; p[k] -= x * f; p[k + 1] -= y * f; p[k + 2] -= z * f; o[k] -= x * f * .7; o[k + 1] -= y * f * .7; o[k + 2] -= z * f * .7; }
  }
  reset() { this.last = null; }
  update(dt) {
    const { n, T, p, o, rig, links, len, caps, nb, data } = this; this.target(); const pos = rig.pos, yaw = rig.yaw || 0;
    if (!this.last || Math.hypot(pos.x - this.last.x, pos.y - this.last.y, pos.z - this.last.z) > 1.2) { p.set(T); o.set(T); }
    else { const l = this.last, C = TUNE.cloth, a = Math.atan2(Math.sin(yaw - l.w), Math.cos(yaw - l.w)) * C.follow, c = Math.cos(a), s = Math.sin(a), dx = (pos.x - l.x) * C.follow, dy = (pos.y - l.y) * C.follow, dz = (pos.z - l.z) * C.follow; if (a || dx || dy || dz) for (const v of [p, o]) for (let k = 0; k < v.length; k += 3) { const x = v[k] - l.x, z = v[k + 2] - l.z; v[k] = l.x + x * c + z * s + dx; v[k + 1] += dy; v[k + 2] = l.z - x * s + z * c + dz; } }
    this.last = { x: pos.x, y: pos.y, z: pos.z, w: yaw };
    for (let q = 0, l = 0; q < links.length; q += 2, l++) { const i = links[q] * 3, j = links[q + 1] * 3; len[l] = Math.hypot(T[j] - T[i], T[j + 1] - T[i + 1], T[j + 2] - T[i + 2]); }
    for (const c of caps) { const a = rig.bones[c.a].matrixWorld.elements, b = rig.bones[c.b].matrixWorld.elements; for (let q = 0; q < 3; q++) { c.A[q] = a[12 + q]; c.B[q] = b[12 + q] - a[12 + q]; } c.l2 = c.B[0] ** 2 + c.B[1] ** 2 + c.B[2] ** 2 || 1e-6; }
    this.acc = Math.min(this.acc + dt, .05); const h = 1 / 60; while (this.acc >= h) { this.step(h); this.acc -= h; }
    this.leash();
    // offset of every point, and how its surface tilted, for the shader
    for (let i = 0; i < n; i++) { const k = i * 3, d = i * 4, e = (n + i) * 4, fix = this.S[i] < .02, l = nb[i]; for (let q = 0; q < 3; q++) data[d + q] = fix ? 0 : p[k + q] - T[k + q]; let ax = 0, ay = 0, az = 0; if (!fix && l.length > 1) { for (const j of l) { const m = j * 3; for (let q = 0; q < 1; q++) { const tx = T[m] - T[k], ty = T[m + 1] - T[k + 1], tz = T[m + 2] - T[k + 2], ox = (p[m] - T[m]) - (p[k] - T[k]), oy = (p[m + 1] - T[m + 1]) - (p[k + 1] - T[k + 1]), oz = (p[m + 2] - T[m + 2]) - (p[k + 2] - T[k + 2]), L = tx * tx + ty * ty + tz * tz || 1; ax += (ty * oz - tz * oy) / L; ay += (tz * ox - tx * oz) / L; az += (tx * oy - ty * ox) / L; } } const f = 1.6 / l.length; ax *= f; ay *= f; az *= f; } data[e] = ax; data[e + 1] = ay; data[e + 2] = az; }
    this.tex.needsUpdate = true;
  }
}
