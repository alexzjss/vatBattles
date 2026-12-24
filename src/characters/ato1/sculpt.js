// A small sculptor for the creatures of Act I: round cones and ellipsoids bound to bones are melted together (a distance field), turned into one
// surface (surface nets) and skinned by nearness, so joints bend without seams. Crystals, teeth, claws and locks of fur are added on top, each tied to a bone.
import * as THREE from 'three';

export const cone = (bone, a, b, ra, rb = ra) => ({ bone, a, b, ra, rb, lo: a.map((v, i) => Math.min(v - ra, b[i] - rb)), hi: a.map((v, i) => Math.max(v + ra, b[i] + rb)) });
export const ell = (bone, c, r) => ({ bone, c, r, lo: c.map((v, i) => v - r[i]), hi: c.map((v, i) => v + r[i]) });

/** seeded, so a creature is the same every time it is built */
export const dice = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function dist(P, x, y, z) {
  if (P.c) { const [cx, cy, cz] = P.c, [rx, ry, rz] = P.r, dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz, k0 = Math.hypot(dx, dy, dz), k1 = Math.hypot(dx / rx, dy / ry, dz / rz); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }
  const [ax, ay, az] = P.a, bx = P.b[0] - ax, by = P.b[1] - ay, bz = P.b[2] - az, px = x - ax, py = y - ay, pz = z - az, l2 = bx * bx + by * by + bz * bz, t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (l2 || 1)));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (P.ra + (P.rb - P.ra) * t);
}

/** surface nets over the union of `prims`: indexed mesh with smooth normals */
function mesh(prims, cell, k) {
  const pad = k + cell * 2, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const P of prims) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], P.lo[i] - pad); hi[i] = Math.max(hi[i], P.hi[i] + pad); }
  const [nx, ny, nz] = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 1), F = new Float32Array(nx * ny * nz).fill(1e3), at = (i, j, l) => i + nx * (j + ny * l);
  for (const P of prims) {
    const a = P.lo.map((v, i) => Math.max(0, Math.floor((v - pad - lo[i]) / cell))), b = P.hi.map((v, i) => Math.min([nx, ny, nz][i] - 1, Math.ceil((v + pad - lo[i]) / cell)));
    for (let l = a[2]; l <= b[2]; l++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) { const n = at(i, j, l), d = dist(P, lo[0] + i * cell, lo[1] + j * cell, lo[2] + l * cell), f = F[n], h = Math.max(k - Math.abs(f - d), 0) / k; F[n] = Math.min(f, d) - h * h * k * .25; }
  }
  const V = [], id = new Int32Array(nx * ny * nz).fill(-1), C = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, c >> 1 & 1, c >> 2 & 1]), E = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) E.push([a, b]);
  const v = new Array(8);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0; for (let c = 0; c < 8; c++) { v[c] = F[at(i + C[c][0], j + C[c][1], l + C[c][2])]; if (v[c] < 0) neg++; } if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); x += C[a][0] + (C[b][0] - C[a][0]) * t; y += C[a][1] + (C[b][1] - C[a][1]) * t; z += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
    id[at(i, j, l)] = V.length / 3; V.push(lo[0] + (i + x / n) * cell, lo[1] + (j + y / n) * cell, lo[2] + (l + z / n) * cell);
  }
  const I = [], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[at(i, j, l)] < 0;
    if (s !== F[at(i + 1, j, l)] < 0) quad(id[at(i, j - 1, l - 1)], id[at(i, j, l - 1)], id[at(i, j, l)], id[at(i, j - 1, l)], !s);
    if (s !== F[at(i, j + 1, l)] < 0) quad(id[at(i - 1, j, l - 1)], id[at(i - 1, j, l)], id[at(i, j, l)], id[at(i, j, l - 1)], !s);
    if (s !== F[at(i, j, l + 1)] < 0) quad(id[at(i - 1, j - 1, l)], id[at(i, j - 1, l)], id[at(i, j, l)], id[at(i - 1, j, l)], !s);
  }
  const sample = (x, y, z) => { const fx = (x - lo[0]) / cell, fy = (y - lo[1]) / cell, fz = (z - lo[2]) / cell, i = Math.max(0, Math.min(nx - 2, fx | 0)), j = Math.max(0, Math.min(ny - 2, fy | 0)), l = Math.max(0, Math.min(nz - 2, fz | 0)), u = fx - i, w = fy - j, q = fz - l; let s = 0; for (const [a, b, c] of C) s += F[at(i + a, j + b, l + c)] * (a ? u : 1 - u) * (b ? w : 1 - w) * (c ? q : 1 - q); return s; };
  const N = new Float32Array(V.length), h = cell; for (let i = 0; i < V.length; i += 3) { const x = V[i], y = V[i + 1], z = V[i + 2], a = sample(x + h, y, z) - sample(x - h, y, z), b = sample(x, y + h, z) - sample(x, y - h, z), c = sample(x, y, z + h) - sample(x, y, z - h), m = Math.hypot(a, b, c) || 1; N[i] = a / m; N[i + 1] = b / m; N[i + 2] = c / m; }
  return { V, N, I };
}

const color = new THREE.Color();
/** gathers a creature: melted bodies and hard pieces, all in figure space at rest; bone(name) -> index in the skeleton */
export class Sculpt {
  constructor(bone) { this.bone = bone; this.d = { position: [], normal: [], aColor: [], aMat: [], skinIndex: [], skinWeight: [] }; this.skin = []; }
  push(p, n, c, m, idx, w) { const d = this.d; d.position.push(...p); d.normal.push(...n); color.set(c); d.aColor.push(color.r, color.g, color.b); d.aMat.push(m); d.skinIndex.push(...idx); d.skinWeight.push(...w); }
  /** a melted body. paint(p, n, bone) -> colour. k: how far shapes run into each other; blend: how soft the joints bend. Keeps its points in this.skin for fur() */
  body(prims, { cell, k, blend = k * .6, paint, mat = 5 }) {
    const { V, N, I } = mesh(prims, cell, k), bones = [...new Set(prims.map(p => p.bone))], W = [];
    for (let i = 0; i < V.length; i += 3) {
      const x = V[i], y = V[i + 1], z = V[i + 2], near = bones.map(b => [b, 1e3]), slot = Object.fromEntries(bones.map((b, q) => [b, q]));
      for (const P of prims) { if (x < P.lo[0] - .5 * k - blend * 6 || x > P.hi[0] + .5 * k + blend * 6 || y < P.lo[1] - blend * 6 || y > P.hi[1] + blend * 6 || z < P.lo[2] - blend * 6 || z > P.hi[2] + blend * 6) continue; const d = dist(P, x, y, z), s = near[slot[P.bone]]; if (d < s[1]) s[1] = d; }
      near.sort((a, b) => a[1] - b[1]); const top = [0, 1, 2, 3].map(q => near[q] ? [this.bone(near[q][0]), Math.exp(-(near[q][1] - near[0][1]) / blend)] : [0, 0]), sum = top.reduce((a, t) => a + t[1], 0);
      const p = [x, y, z], n = [N[i], N[i + 1], N[i + 2]]; W.push({ p, n, c: paint(p, n, near[0][0]), main: near[0][0], idx: top.map(t => t[0]), w: top.map(t => t[1] / sum) });
    }
    for (const q of I) { const v = W[q]; this.push(v.p, v.n, v.c, mat, v.idx, v.w); }
    this.skin.push(...W); return this;
  }
  /** a hard piece on one bone; `flat` keeps its facets (crystal, claw, tooth) */
  add(geo, col, mat, bone, flat = true) {
    let g = geo.index ? geo.toNonIndexed() : geo; if (flat || !g.attributes.normal) g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, b = this.bone(bone);
    for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)]; this.push(p, [N.getX(i), N.getY(i), N.getZ(i)], typeof col === 'function' ? col(p) : col, mat, [b, 0, 0, 0], [1, 0, 0, 0]); }
    return this;
  }
  /** a pointed piece from a to b, r thick at its root; sides 3..6, squash flattens it sideways */
  spike(col, a, b, r, bone, { mat = 5, sides = 5, squash = 1, belly = 0 } = {}) {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(); let g = new THREE.CylinderGeometry(belly ? r * belly : r * .001, r, belly ? L * .62 : L, sides, 1).translate(0, (belly ? L * .62 : L) / 2, 0).toNonIndexed();
    if (belly) { const tip = new THREE.CylinderGeometry(r * .001, r * belly, L * .38, sides, 1).translate(0, L * .81, 0).toNonIndexed(), m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute([...g.attributes.position.array, ...tip.attributes.position.array], 3)); g = m; }
    g.scale(squash, 1, 1); g.applyMatrix4(new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    return this.add(g, col, mat, bone);
  }
  /** locks of fur that leave the skin where `where(point)` says so. flow(p, n) -> direction it lies; len(p) its length; every: share of the points that grow one */
  fur({ where, flow, len, width, every = .25, seed = 7, tone = .0 }) {
    this.inked ??= this.d.aMat.length; // locks are added last and get no ink: a line round every hair turns the coat grey
    const R = dice(seed), v = new THREE.Vector3(), n = new THREE.Vector3(), s = new THREE.Vector3(), t = new THREE.Vector3(), up = new THREE.Vector3();
    for (const q of this.skin) {
      if (R() > every || !where(q.p, q.n, q.main)) continue; const L = len(q.p) * (.65 + R() * .7), w = width * (.7 + R() * .6);
      n.set(...q.n); v.set(...flow(q.p, q.n)).addScaledVector(n, .25).add(up.set(R() - .5, R() - .5, R() - .5).multiplyScalar(.45)).normalize();
      s.crossVectors(n, v).normalize(); t.crossVectors(v, s).normalize(); const p = new THREE.Vector3(...q.p).addScaledVector(n, -w * .35);
      const base = [p.clone().addScaledVector(s, w), p.clone().addScaledVector(t, w * .45), p.clone().addScaledVector(s, -w), p.clone().addScaledVector(t, -w * .2)], tip = p.clone().addScaledVector(v, L);
      color.set(q.c); if (tone) color.offsetHSL(0, 0, (R() - .5) * tone); const c = color.clone();
      for (let i = 0; i < 4; i++) for (const x of [base[i], tip, base[(i + 1) % 4]]) this.push([x.x, x.y, x.z], q.n, c, 5, q.idx, q.w); // the skin's normal, so a lock is lit like the hide under it
    }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), d = this.d, n = d.aMat.length, F = (k, s) => g.setAttribute(k, new THREE.Float32BufferAttribute(d[k], s));
    F('position', 3); F('normal', 3); F('aColor', 3); F('aMat', 1); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(d.skinIndex, 4)); F('skinWeight', 4);
    // the ink hull moves corners that share a place together
    const sum = new Map(), key = i => `${Math.round(d.position[i * 3] * 2e3)},${Math.round(d.position[i * 3 + 1] * 2e3)},${Math.round(d.position[i * 3 + 2] * 2e3)}`, keys = [], S = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const k = keys[i] = key(i); let s = sum.get(k); if (!s) sum.set(k, s = [0, 0, 0]); for (let q = 0; q < 3; q++) s[q] += d.normal[i * 3 + q]; }
    for (let i = 0; i < n; i++) { const s = sum.get(keys[i]), l = Math.hypot(...s) || 1; for (let q = 0; q < 3; q++) S[i * 3 + q] = s[q] / l; }
    g.setAttribute('aSN', new THREE.BufferAttribute(S, 3)); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    g.userData.inked = this.inked ?? n; return g;
  }
}
