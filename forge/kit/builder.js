// Accumulates sculpted parts, spikes and hard-surface pieces into one skinned mesh + outline hull.
import * as THREE from 'three';
import { BI } from '../../src/characters/rig.js';
import { sculpt } from './sdf.js';
import { BONES } from '../../src/characters/rig.js';
import { V, lerp, clamp } from '../../src/core/math.js';
const SMEAR = BONES.map(b => { const k = /^(ha|f\d)/.test(b) ? 1 : /^f[ow]/.test(b) ? .55 : 0; return b.endsWith('L') ? [k, 0] : b.endsWith('R') ? [0, k] : [0, 0]; });
export class Builder {
  /** set by avatar(): the detail of the recipe being cut */
  static fine = 1;
  /** cloth pieces that the sewing step simulates before they join the rest */
  sew = [];
  constructor() { this.a = { pos: [], nor: [], sn: [], col: [], mat: [], si: [], sw: [], arm: [], fo: [], idx: [] }; }
  vert(p, n, sn, c, mat, w) {
    const a = this.a; a.pos.push(...p); a.nor.push(...n); a.sn.push(...sn); a.col.push(c.r, c.g, c.b); a.mat.push(mat);
    const e = Object.entries(w).sort((x, y) => y[1] - x[1]).slice(0, 4), s = e.reduce((q, x) => q + x[1], 0) || 1; let l = 0, r = 0;
    for (let i = 0; i < 4; i++) { const x = e[i]; a.si.push(x ? BI[x[0]] : 0); a.sw.push(x ? x[1] / s : 0); if (x) { const W = x[1] / s; if (/^(ha|f\d..?)/.test(x[0]) && x[0].endsWith('L')) l += W; if (/^f[ow]L/.test(x[0])) l += W * .55; if (/^(ha|f\d..?)/.test(x[0]) && x[0].endsWith('R')) r += W; if (/^f[ow]R/.test(x[0])) r += W * .55; } }
    a.arm.push(l, r); a.fo.push(0, 0, 0, 0); return a.mat.length - 1;
  }
  part(p) { const m = sculpt(Builder.fine > 1 && p.res ? { ...p, res: p.res / Math.sqrt(Builder.fine) } : p), c = new THREE.Color(p.color), o = this.a.mat.length; const cf = p.colorFn; for (let i = 0; i < m.W.length; i++) { const q = m.pos.slice(i * 3, i * 3 + 3), n = m.nor.slice(i * 3, i * 3 + 3); this.vert(q, n, n, cf ? cf(...q, c) : c, p.mat || 0, m.W[i]); } for (const i of m.idx) this.a.idx.push(i + o); return this; }
  /** dense-weighted mesh from meshkit. th>0 gives the sheet real thickness and an inner lining. */
  mesh(m, { color, mat = 0, th = 0, inner, colorFn, N, sim }) {
    if (sim) { this.sew.push({ m, color, inner: inner || color, th, colorFn, sim }); return this; }
    const a = this.a, o = a.mat.length, c = new THREE.Color(color), ci = new THREE.Color(inner || color); N = N || m.snormals((mat === 0 || mat > 16 ? 14 : mat === 1 || mat === 2 ? 4 : 2) * (Builder.fine > 1 ? 3 : 1)); const n = m.n, t = c.clone();
    const put = (i, sg, col) => { const k = i * 3, w = m.W[i]; a.pos.push(m.P[k] - (sg < 0 ? N[k] * th : 0), m.P[k + 1] - (sg < 0 ? N[k + 1] * th : 0), m.P[k + 2] - (sg < 0 ? N[k + 2] * th : 0)); a.nor.push(N[k] * sg, N[k + 1] * sg, N[k + 2] * sg); a.sn.push(N[k] * sg, N[k + 1] * sg, N[k + 2] * sg); if (colorFn && sg > 0) col = colorFn(m.P[k], m.P[k + 1], m.P[k + 2], t.copy(c)); a.col.push(col.r, col.g, col.b); a.mat.push(mat); const b = [0, 0, 0, 0], v = [0, 0, 0, 0]; for (let q = 0; q < w.length; q++) { const x = w[q]; if (x > v[3]) { let j = 3; while (j && x > v[j - 1]) { v[j] = v[j - 1]; b[j] = b[j - 1]; j--; } v[j] = x; b[j] = q; } } const s = v[0] + v[1] + v[2] + v[3] || 1; a.si.push(...b); a.sw.push(...v.map(x => x / s)); let L = 0, R = 0; for (let j = 0; j < 4; j++) { const [l, r] = SMEAR[b[j]]; L += l * v[j]; R += r * v[j]; } a.arm.push(L, R); a.fo.push(0, 0, 0, sg > 0 && m.K ? m.K[i] : 0); };
    for (let i = 0; i < n; i++) put(i, 1, c); for (const i of m.I) a.idx.push(i + o);
    if (th) { for (let i = 0; i < n; i++) put(i, -1, ci); for (let q = 0; q < m.I.length; q += 3) a.idx.push(o + n + m.I[q], o + n + m.I[q + 2], o + n + m.I[q + 1]); for (const [x, y] of m.bedges()) a.idx.push(o + y, o + x, o + n + x, o + y, o + n + x, o + n + y); } return this;
  }
  geo(g, bone, color, mat = 0, m4) {
    g = g.index ? g : g; if (m4) g.applyMatrix4(m4); if (!g.attributes.normal) g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, c = new THREE.Color(color), o = this.a.mat.length;
    // smooth normals for the outline hull
    const key = i => [P.getX(i), P.getY(i), P.getZ(i)].map(x => Math.round(x * 2000)).join(), acc = {}; for (let i = 0; i < P.count; i++) (acc[key(i)] ||= V()).add(V().fromBufferAttribute(N, i));
    const w = typeof bone === 'string' ? { [bone]: 1 } : typeof bone === 'object' ? bone : null;
    for (let i = 0; i < P.count; i++) { const s = acc[key(i)].clone().normalize(); const q = [P.getX(i), P.getY(i), P.getZ(i)]; this.vert(q, [N.getX(i), N.getY(i), N.getZ(i)], s.toArray(), c, mat, w || bone(...q)); }
    const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.a.idx.push(I.getX(i) + o); else for (let i = 0; i < P.count; i++) this.a.idx.push(i + o); return this;
  }
  /** Hair / fur clump: lens section swept along a cubic, shaded as part of one big rounded mass around `c`. */
  lock({ path, w, th = .42, color, tip, c = [0, 1.68, 0], bone = 'head', mat = 3, seg = 9, belly = .28, puff = .55, root = .75, up, twist = 0, st = Math.random() * 9, lift = 0, sharp = .9, side, thTip, ridge = mat === 3 ? 1 : 0, clean = 0 }) {
    const P = path.map(q => q.isVector3 ? q : V(...q)), curve = P.length === 4 ? new THREE.CubicBezierCurve3(...P) : P.length === 3 ? new THREE.QuadraticBezierCurve3(...P) : new THREE.CatmullRomCurve3(P), C = V(...c), c0 = new THREE.Color(color), c1 = new THREE.Color(tip || color), cc = new THREE.Color(), K = 8, o = this.a.mat.length, roll = clean && side && V(...side), bw = typeof bone === 'string' ? { [bone]: 1 } : bone;
    for (let i = 0; i <= seg; i++) { const t = i / seg, q = curve.getPoint(t), T = curve.getTangent(Math.min(t, .999)), U = up ? V(...up) : q.clone().sub(C).normalize(); const S = roll ? roll.addScaledVector(T, -roll.dot(T)).normalize().clone() /* carried along the lock, so a hook never twists it */ : side ? V(...side).addScaledVector(T, -V(...side).dot(T)).normalize() : V().crossVectors(T, U).normalize(), O = V().crossVectors(S, T).normalize(), tk = thTip === undefined ? th : lerp(th, thTip, clamp((t - belly * .75) / .3)); if (twist) { S.applyAxisAngle(T, twist * t); O.applyAxisAngle(T, twist * t); } const r = w * (t < belly ? lerp(root, 1, Math.sin(t / belly * 1.5708)) : Math.pow(Math.max(0, 1 - (t - belly) / (1 - belly)), sharp)), sph = q.clone().sub(C).normalize(); cc.copy(c0).lerp(c1, t * t);
      for (let k = 0; k < K; k++) { const a = k / K * 6.28318, x = Math.cos(a), y = Math.sin(a), y2 = lerp(Math.sign(y) * Math.pow(Math.abs(y), 1.35), y > .01 ? (1 - Math.pow(Math.abs(x), 1.3)) * 1.12 : y * .6, ridge); const off = S.clone().multiplyScalar(x * r).addScaledVector(O, y2 * r * tk + lift * r * (1 - x * x) * .5); const n = S.clone().multiplyScalar(x * .8).addScaledVector(O, y).normalize(); if (ridge) n.copy(O).multiplyScalar(y >= -.01 ? 1 : -1).addScaledVector(S, Math.sign(Math.abs(x) < .01 ? 0 : x) * (.85 - .1 * Math.abs(y))).normalize(); const sn = S.clone().multiplyScalar(x).addScaledVector(O, y).addScaledVector(T, i === seg ? 1.2 : 0).normalize(); n.lerp(sph, puff * Math.max(0, y * .5 + .6)).normalize(); this.vert(q.clone().add(off).toArray(), n.toArray(), sn.toArray(), cc, mat, bw); const F = this.a.fo; F[F.length - 4] = clean ? Math.floor(st) % 16 + .5 + x * .46 : st + x * .5 * w * 22; if (clean) F[F.length - 1] = 1; /* the shader reads: whole part = which lock, fraction = where across it */ F[F.length - 3] = t; } }
    for (let i = 0; i < seg; i++) for (let k = 0; k < K; k++) { const a = o + i * K + k, b = o + i * K + (k + 1) % K; this.a.idx.push(a, a + K, b, b, a + K, b + K); } return this;
  }
  /** Tapered, curved, diamond-section blade: hair locks, fur tufts. */
  spike({ p, d, l, w, th = .45, bend = [0, 0, 0], up, bone = 'head', color, mat = 3, seg = 5, tip = .0, belly = .3 }) {
    const c = new THREE.Color(color), D = V(...d).normalize(), U = V(...(up || [0, 1, 0])); const base = V(...p), pts = []; for (let i = 0; i <= seg; i++) { const t = i / seg; pts.push(base.clone().addScaledVector(D, l * t).add(V(...bend).multiplyScalar(l * t * t))); }
    const rings = pts.map((q, i) => { const t = i / seg, T = V().subVectors(pts[Math.min(i + 1, seg)], pts[Math.max(i - 1, 0)]).normalize(); const S = V().crossVectors(T, U).normalize(), O = V().crossVectors(S, T); const r = w * Math.max(tip, t < belly ? lerp(.8, 1, t / belly) : Math.pow(1 - (t - belly) / (1 - belly), .8)); return { q, S, O, r, T }; });
    const cor = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let f = 0; f < 4; f++) {
      const o = this.a.mat.length; rings.forEach(R => { const A = cor[f], B = cor[(f + 1) % 4]; const nn = R.S.clone().multiplyScalar((A[0] + B[0]) * th).addScaledVector(R.O, A[1] + B[1]).normalize(); for (const K of [A, B]) { const off = R.S.clone().multiplyScalar(K[0]).addScaledVector(R.O, K[1] * th); const n2 = nn.clone().addScaledVector(off, .6).normalize(); this.vert(R.q.clone().addScaledVector(off, R.r).toArray(), n2.toArray(), off.clone().normalize().toArray(), c, mat, typeof bone === 'string' ? { [bone]: 1 } : bone); } });
      for (let i = 0; i < seg; i++) { const a = o + i * 2; this.a.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    return this;
  }
  /** closed ribbon following a polyline with half-width axis; used for collars, belts, trims */
  strip(rows, bone, color, mat = 0, th = .006) { // rows: [[ptA, ptB], ...]
    const pos = [], idx = [], n = rows.length; const N = rows.map((r, i) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(n - 1, i + 1)]; const T = V(...b[0]).sub(V(...a[0])).add(V(...b[1]).sub(V(...a[1]))), S = V(...r[1]).sub(V(...r[0])); return V().crossVectors(T, S).normalize(); });
    rows.forEach((r, i) => { for (const s of [1, -1]) for (const q of r) pos.push(...V(...q).addScaledVector(N[i], s * th).toArray()); });
    for (let i = 0; i < n - 1; i++) { const a = i * 4, b = a + 4; const q = (w, x, y, z) => idx.push(w, x, y, w, y, z); q(a, a + 1, b + 1, b); q(a + 2, b + 2, b + 3, a + 3); q(a, b, b + 2, a + 2); q(a + 1, a + 3, b + 3, b + 1); }
    idx.push(0, 2, 3, 0, 3, 1); const e = (n - 1) * 4; idx.push(e, e + 1, e + 3, e, e + 3, e + 2);
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx.flatMap((_, i) => i % 3 ? [] : [idx[i], idx[i + 2], idx[i + 1]])); g = g.toNonIndexed(); g.computeVertexNormals(); return this.geo(g, bone, color, mat);
  }
  build() {
    const a = this.a, g = new THREE.BufferGeometry(), F = (n, k, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(k, s));
    F('position', a.pos, 3); F('normal', a.nor, 3); F('aSN', a.sn, 3); F('aColor', a.col, 3); F('aMat', a.mat, 1); F('skinWeight', a.sw, 4); F('aArm', a.arm, 2); F('aFold', a.fo, 4); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(a.si, 4)); g.setIndex(a.idx); return g;
  }
}
/** Lathe-like elliptical band around the body. */
export function band(b, y, rx, rz, h, color, bone, { cz = 0, from = 0, to = Math.PI * 2, th = .008, mat = 0, dy = () => 0, flare = 0, n = 36 } = {}) {
  const rows = []; for (let i = 0; i <= n; i++) { const a = lerp(from, to, i / n), s = Math.sin(a), c = Math.cos(a), o = dy(a); rows.push([[s * rx, y + o, c * rz + cz], [s * (rx + flare), y + h + o, c * (rz + flare) + cz]]); } b.strip(rows, bone, color, mat, th);
}
