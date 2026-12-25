// Ato III, criaturas grandes: um escultor pequeno. Cápsulas e elipsoides fundidos (campo de distância) viram uma malha contínua,
// já presa ao esqueleto, para a criatura dobrar nas juntas sem emendas; pelos, escamas e placas nascem da própria superfície.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Creature } from '../hunts/creature.js'; import { celChar, outlineChar } from '../../render/cel.js'; import { V, clamp, rng } from '../../core/math.js';

const col = new THREE.Color();
/** material of a creature's skin: lit and cut like cloth, without the folds drawn on clothes */
export const HIDE = 14;
/** part: { b: bone, a, c (end; omitted = a ball), r, r1, s: [sx,sy,sz] squash about the middle, color, m, k: blend, cut: true to carve } */
function dist(p, x, y, z) {
  if (p.s) { x = p.mx + (x - p.mx) / p.s[0]; y = p.my + (y - p.my) / p.s[1]; z = p.mz + (z - p.mz) / p.s[2]; }
  const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.c[0] - ax, by = p.c[1] - ay, bz = p.c[2] - az, L = bx * bx + by * by + bz * bz;
  const h = L ? clamp(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / L, 0, 1) : 0;
  return (Math.hypot(x - ax - bx * h, y - ay - by * h, z - az - bz * h) - (p.r + (p.r1 - p.r) * h)) * p.min;
}
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };
function ready(parts, k) {
  return parts.map(q => { const p = { ...q, c: q.c || q.a, r1: q.r1 ?? q.r, k: q.k ?? k, m: q.m ?? HIDE }; p.mx = (p.a[0] + p.c[0]) / 2; p.my = (p.a[1] + p.c[1]) / 2; p.mz = (p.a[2] + p.c[2]) / 2; p.min = p.s ? Math.min(...p.s) : 1; return p; });
}
/** surface nets over the union of the parts */
function mesh(parts, cell) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], box = p => [0, 1, 2].map(i => { const m = [p.mx, p.my, p.mz][i], s = p.s ? p.s[i] : 1, R = Math.max(p.r, p.r1) * s, e = Math.abs(p.c[i] - p.a[i]) / 2 * s; return [m - e - R, m + e + R]; });
  for (const p of parts) if (!p.cut) box(p).forEach(([a, b], i) => { lo[i] = Math.min(lo[i], a); hi[i] = Math.max(hi[i], b); });
  for (let i = 0; i < 3; i++) { lo[i] -= cell * 3; hi[i] += cell * 3; }
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), [nx, ny, nz] = N, F = new Float32Array(nx * ny * nz).fill(1e9);
  for (const p of [...parts.filter(q => !q.cut), ...parts.filter(q => q.cut)]) {
    const B = box(p).map(([a, b], i) => { const pad = p.k + cell * 3; return [Math.max(0, Math.floor((a - pad - lo[i]) / cell)), Math.min(N[i] - 1, Math.ceil((b + pad - lo[i]) / cell))]; });
    for (let z = B[2][0]; z <= B[2][1]; z++) for (let y = B[1][0]; y <= B[1][1]; y++) for (let x = B[0][0]; x <= B[0][1]; x++) {
      const i = x + nx * (y + ny * z), d = dist(p, lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
      F[i] = p.cut ? -smin(-F[i], d, p.k) : F[i] > 1e8 ? d : smin(F[i], d, p.k);
    }
  }
  const at = (x, y, z) => Math.min(F[x + nx * (y + ny * z)], cell * 8), P = [], Nn = [], I = [], id = new Int32Array(nx * ny * nz).fill(-1);
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let mask = 0; for (let c = 0; c < 8; c++) { v[c] = at(x + C[c][0], y + C[c][1], z + C[c][2]); if (v[c] < 0) mask |= 1 << c; }
    if (!mask || mask === 255) continue;
    let px = 0, py = 0, pz = 0, n = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); px += C[a][0] + (C[b][0] - C[a][0]) * t; py += C[a][1] + (C[b][1] - C[a][1]) * t; pz += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
    px /= n; py /= n; pz /= n; id[x + nx * (y + ny * z)] = P.length / 3; P.push(lo[0] + (x + px) * cell, lo[1] + (y + py) * cell, lo[2] + (z + pz) * cell);
    const L = (i, j, k) => v[i + 2 * j + 4 * k], m = (a, b, t) => a + (b - a) * t;
    const gx = m(m(L(1, 0, 0) - L(0, 0, 0), L(1, 1, 0) - L(0, 1, 0), py), m(L(1, 0, 1) - L(0, 0, 1), L(1, 1, 1) - L(0, 1, 1), py), pz), gy = m(m(L(0, 1, 0) - L(0, 0, 0), L(1, 1, 0) - L(1, 0, 0), px), m(L(0, 1, 1) - L(0, 0, 1), L(1, 1, 1) - L(1, 0, 1), px), pz), gz = m(m(L(0, 0, 1) - L(0, 0, 0), L(1, 0, 1) - L(1, 0, 0), px), m(L(0, 1, 1) - L(0, 1, 0), L(1, 1, 1) - L(1, 1, 0), px), py), g = Math.hypot(gx, gy, gz) || 1;
    Nn.push(gx / g, gy / g, gz / g);
  }
  const vert = (x, y, z) => id[x + nx * (y + ny * z)];
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = at(x, y, z) < 0;
    for (const [dx, dy, dz, u, w] of [[1, 0, 0, [0, 1, 0], [0, 0, 1]], [0, 1, 0, [0, 0, 1], [1, 0, 0]], [0, 0, 1, [1, 0, 0], [0, 1, 0]]]) {
      if ((at(x + dx, y + dy, z + dz) < 0) === s) continue;
      const q = [vert(x - u[0] - w[0], y - u[1] - w[1], z - u[2] - w[2]), vert(x - w[0], y - w[1], z - w[2]), vert(x, y, z), vert(x - u[0], y - u[1], z - u[2])];
      if (q.includes(-1)) continue; if (!s) q.reverse(); I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
  }
  return { P, N: Nn, I };
}
/** colour, material and bone weights of each vertex, from the parts it lies closest to */
function dress(geo, parts, boneIndex, soft, paint) {
  const n = geo.P.length / 3, C = new Float32Array(n * 3), M = new Float32Array(n), S = new Uint16Array(n * 4), W = new Float32Array(n * 4), solid = parts.filter(p => !p.cut), d = new Float32Array(solid.length), P = V(), Nr = V();
  for (let i = 0; i < n; i++) {
    const x = geo.P[i * 3], y = geo.P[i * 3 + 1], z = geo.P[i * 3 + 2]; let best = 0; for (let j = 0; j < solid.length; j++) { d[j] = dist(solid[j], x, y, z); if (d[j] < d[best]) best = j; }
    const bw = new Map(); let r = 0, g = 0, b = 0, t = 0;
    for (let j = 0; j < solid.length; j++) { const e = d[j] - d[best]; if (e > soft * 6) continue; const p = solid[j], w = Math.exp(-e / soft), wc = Math.exp(-e / (soft * .3)); bw.set(p.b, Math.max(bw.get(p.b) || 0, w)); col.set(p.color); r += col.r * wc; g += col.g * wc; b += col.b * wc; t += wc; }
    col.setRGB(r / t, g / t, b / t); let m = solid[best].m;
    for (const q of parts) if (q.cut && q.color && Math.abs(dist(q, x, y, z)) < soft * .7) { col.set(q.color); m = q.m; }
    if (paint) m = paint(P.set(x, y, z), Nr.fromArray(geo.N, i * 3), col, m) ?? m;
    C.set([col.r, col.g, col.b], i * 3); M[i] = m;
    const top = [...bw].sort((a, c) => c[1] - a[1]).slice(0, 4), sum = top.reduce((a, q) => a + q[1], 0); top.forEach(([b2, w], k) => { S[i * 4 + k] = boneIndex[b2]; W[i * 4 + k] = w / sum; });
  }
  return { C, M, S, W };
}
function buffer({ P, N, C, M, S, W, I }) {
  const g = new THREE.BufferGeometry(), f = (name, a, k) => g.setAttribute(name, new THREE.BufferAttribute(a instanceof Float32Array || a instanceof Uint16Array ? a : new Float32Array(a), k));
  f('position', P, 3); f('normal', N, 3); f('aSN', N, 3); f('aColor', C, 3); f('aMat', M, 1); f('skinIndex', S, 4); f('skinWeight', W, 4); f('aFold', new Float32Array(P.length / 3 * 4), 4); g.setIndex(I); return g;
}
/**
 * bones: [[name, parent | null, [x,y,z] where the joint is at rest]]. groups: [{ parts, cell, soft, paint }] each meshed on its own (a jaw must not melt into the skull).
 * Returns { geometry, bones: {name: Bone}, list, roots }
 */
export function sculpt(boneList, groups) {
  const bones = {}, list = [], at = {}, index = {}, roots = [];
  for (const [name, parent, p] of boneList) { const o = new THREE.Bone(); o.name = name; index[name] = list.length; list.push(o); bones[name] = o; at[name] = p; if (parent) { o.position.set(p[0] - at[parent][0], p[1] - at[parent][1], p[2] - at[parent][2]); bones[parent].add(o); } else { o.position.set(...p); roots.push(o); } }
  const geos = groups.map(({ parts, cell = .025, soft, k, paint }) => { const q = ready(parts, k ?? cell * 3), m = mesh(q, cell), d = dress(m, q, index, soft ?? cell * 2.2, paint); return { ...m, ...d, cell }; });
  return { geos, bones, list, index, rest: at };
}
/** flat blades grown from the surface: fur, feathers, rags, scales. rule(p, n, R) -> null | { dir: Vector3, len, w, lift, color } ; `every` = roughly one blade each so many vertices */
export function blades(g, rule, { every = 4, seed = 5 } = {}) {
  const R = rng(seed), P = [], N = [], C = [], M = [], S = [], W = [], I = [], p = V(), n = V(), side = V(), d = V(), a = V(), cn = V(), count = g.P.length / 3;
  for (let i = 0; i < count; i++) {
    if (R() > 1 / every) continue; p.fromArray(g.P, i * 3); n.fromArray(g.N, i * 3); const o = rule(p, n, R); if (!o) continue;
    d.copy(o.dir).addScaledVector(n, -o.dir.dot(n)).normalize().addScaledVector(n, o.lift ?? .3).normalize(); side.crossVectors(n, d).normalize();
    const c = o.color ? col.set(o.color) : col.fromArray(g.C, i * 3), base = P.length / 3, shade = .9 + R() * .2;
    cn.copy(n).addScaledVector(d, .25).normalize();
    for (const [u, w, h] of [[0, -1, 0], [0, 1, 0], [.55, -.6, .18], [.55, .6, .18], [1, 0, .05]]) {
      a.copy(p).addScaledVector(n, -o.w * .25 + h * o.len * .25).addScaledVector(d, (u - .12) * o.len).addScaledVector(side, w * o.w);
      P.push(a.x, a.y, a.z); N.push(cn.x, cn.y, cn.z); C.push(c.r * shade, c.g * shade, c.b * shade); M.push(o.m ?? g.M[i]); for (let k = 0; k < 4; k++) { S.push(g.S[i * 4 + k]); W.push(g.W[i * 4 + k]); }
    }
    for (const t of [[0, 1, 3], [0, 3, 2], [2, 3, 4]]) { I.push(...t.map(v => base + v)); I.push(base + t[0], base + t[2], base + t[1]); }
  }
  return { P, N, C: new Float32Array(C), M: new Float32Array(M), S: new Uint16Array(S), W: new Float32Array(W), I };
}
/** a creature whose skin is one sculpted, skinned mesh */
export class Sculpted extends Creature {
  constructor({ out = .006, gloss = .14, rim = .22 } = {}) {
    super({ out }); Object.assign(this.u, { uGloss: { value: gloss }, uRimK: { value: rim }, uRim2K: { value: rim * .4 } }); this.mat = celChar(this.u); this.ink = outlineChar({ ...this.u, uOut: { value: out } });
  }
  /** builds the skin. fur: [(geo of group i) -> blade geo]. material/edge replace the drawn ones */
  skin(boneList, groups, { fur = [], material, edge } = {}) {
    const s = sculpt(boneList, groups), parts = s.geos.map(buffer);
    for (const [i, rule, opt] of fur) parts.push(buffer(blades(s.geos[i], rule, opt)));
    const geo = mergeGeometries(parts), bare = fur.length ? mergeGeometries(parts.slice(0, s.geos.length)) : geo; this.bones = s.bones; this.rest = s.rest; this.geos = s.geos;
    this.body.add(s.list[0]); this.body.updateMatrixWorld(true); this.skeleton = new THREE.Skeleton(s.list);
    const mk = (m, geo_) => { const o = new THREE.SkinnedMesh(geo_, m); o.frustumCulled = false; this.body.add(o); o.bind(this.skeleton, new THREE.Matrix4()); o.bindMode = 'attached'; return o; };
    this.hide = mk(material || this.mat, geo); this.hide.layers.enable(2); if (edge !== null) mk(edge || this.ink, bare).layers.enable(2); // the pen goes round the body, never round each hair
    return s;
  }
  /** a point that rides a bone, given where it is at rest */
  pin(name, bone, x, y, z) { const r = this.rest[bone]; return this.point(name, this.bones[bone], x - r[0], y - r[1], z - r[2]); }
  /** rigid pieces (teeth, claws, eyes) given in rest coordinates, hung on a bone */
  on(bone, list) { const r = this.rest[bone]; return this.part(list.map(g => g.translate(-r[0], -r[1], -r[2])), this.bones[bone]); }
  dispose() { this.group.removeFromParent(); this.body.traverse(o => o.geometry?.dispose()); this.mat.dispose(); this.ink.dispose(); }
}
