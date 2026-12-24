// Shared by the equipment forge: a hero's reshaped body (the same one his clothes were cut on), mesh tools,
// contact shadow without Blender, and the writer of fighters/<id>/gear/<name>.glb. Nothing here touches model.glb.
import { readFileSync, mkdirSync, statSync } from 'fs';
import { initBase } from '../kit/base.js';
import { Builder, THREE } from '../kit/tailor.js';
import { M, NB } from '../kit/meshkit.js';
import { io, writeModel } from '../kit/glb.js';
import { BONES, BI, liftY } from '../../src/characters/rig.js';

export const root = new URL('../../', import.meta.url).pathname;
initBase(readFileSync(root + 'forge/base/base.bin'));

/** what each hero's own recipe paints on the head */
export const LOOK = {
  shinkai: { skin: '#f2c3a4', scalp: '#131624', accent: '#3b66c8', cloth: '#232838' },
  thomas: { skin: '#f7d5bf', scalp: '#837ba8', accent: '#2a8a50', cloth: '#22302a' },
  mikhail: { skin: '#efb68e', scalp: '#141319', accent: '#7a52c4', cloth: '#2a2534' },
};

export async function hero(id) {
  const F = (await import(`../fighters/${id}.js`)).default(), A = F.A, lift = F.lift || 0;
  const body = A.body.compact(), shoes = A.shoes.compact();
  const J = {}; for (const b of BONES) { const j = A.J[b]; J[b] = [j.x, liftY(j.y, lift), j.z]; }
  return { id, A, F, body, shoes, form: A.form.compact(), lift, J, look: LOOK[id] };
}

/* ---------- meshes ---------- */
/** dense skin weights from a plain {bone: weight} */
export const weights = o => { const w = new Float32Array(NB); let s = 0; for (const k in o) s += o[k]; for (const k in o) w[BI[k]] = o[k] / s; return w; };
/** every vertex takes the weights f(x, y, z, own) returns; a rigid plate returns the same object everywhere */
export const reweigh = (m, f) => { const o = m.clone(); o.W = Array.from({ length: m.n }, (_, i) => { const r = f(...m.v(i), m.W[i]); return r instanceof Float32Array ? r : weights(r); }); o.K = m.K; return o; };

/** nearest point of a mesh, by a grid of its vertices */
export function nearest(src, cell = .03) {
  const G = new Map(), P = src.P, N = src.normals(), key = (x, y, z) => x + ',' + y + ',' + z;
  for (let i = 0; i < src.n; i++) { const k = key(Math.floor(P[i * 3] / cell), Math.floor(P[i * 3 + 1] / cell), Math.floor(P[i * 3 + 2] / cell)); (G.get(k) || G.set(k, []).get(k)).push(i); }
  return (x, y, z) => { let best = -1, bd = 9e9; const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell); for (let r = 1; r <= 4 && best < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const i of G.get(key(cx + a, cy + b, cz + c)) || []) { const d = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2 + (P[i * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = i; } } return best < 0 ? null : { i: best, d: Math.sqrt(bd), n: [N[best * 3], N[best * 3 + 1], N[best * 3 + 2]], h: (x - P[best * 3]) * N[best * 3] + (y - P[best * 3 + 1]) * N[best * 3 + 1] + (z - P[best * 3 + 2]) * N[best * 3 + 2] }; };
}
/** nothing may sink into what is underneath: every vertex ends at least `gap` above it */
export function clear(m, near, gap) { const o = m.clone(); o.K = m.K; for (let i = 0; i < o.n; i++) { const q = near(...o.v(i)); if (q && q.h < gap && q.h > -.06 && q.d < .07) for (let k = 0; k < 3; k++) o.P[i * 3 + k] += q.n[k] * (gap - q.h); } return o; }

/* ---------- contact shadow: short rays against every triangle around ---------- */
function bvh(P, I) {
  const n = I.length / 3, C = new Float32Array(n * 3), ids = Array.from({ length: n }, (_, i) => i); for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) C[t * 3 + k] = (P[I[t * 3] * 3 + k] + P[I[t * 3 + 1] * 3 + k] + P[I[t * 3 + 2] * 3 + k]) / 3;
  const build = list => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const t of list) for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) { const v = P[I[t * 3 + e] * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } if (list.length <= 6) return { lo, hi, list }; const a = [0, 1, 2].reduce((m, k) => hi[k] - lo[k] > hi[m] - lo[m] ? k : m, 0); list.sort((x, y) => C[x * 3 + a] - C[y * 3 + a]); const h = list.length >> 1; return { lo, hi, a: build(list.slice(0, h)), b: build(list.slice(h)) }; };
  const top = build(ids);
  const tri = (t, o, d, far) => { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3; const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2]; const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) return false; const tx = o[0] - P[a], ty = o[1] - P[a + 1], tz = o[2] - P[a + 2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) return false; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) return false; const s = (e2x * qx + e2y * qy + e2z * qz) / det; return s > 0 && s < far; };
  const box = (q, o, inv, far) => { let t0 = 0, t1 = far; for (let k = 0; k < 3; k++) { let a = (q.lo[k] - o[k]) * inv[k], b = (q.hi[k] - o[k]) * inv[k]; if (a > b) { const s = a; a = b; b = s; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) return false; } return true; };
  return (o, d, far) => { const inv = d.map(x => 1 / (x || 1e-9)), st = [top]; while (st.length) { const q = st.pop(); if (!box(q, o, inv, far)) continue; if (q.list) { for (const t of q.list) if (tri(t, o, d, far)) return true; } else st.push(q.a, q.b); } return false; };
}
const RAYS = Array.from({ length: 28 }, (_, i) => { const r = Math.sqrt((i + .5) / 28), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(Math.max(0, 1 - r * r))]; });
function occlusion(P, N, I, extra, dist = .10) {
  const aP = P.concat(extra?.P || []), n0 = P.length / 3, aI = I.concat(extra ? extra.I.map(i => i + n0) : []), hit = bvh(aP, aI), n = n0, O = new Float32Array(n);
  for (let i = 0; i < n; i++) { const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2], ax = Math.abs(nx) < .9 ? [1, 0, 0] : [0, 1, 0]; let tx = ny * ax[2] - nz * ax[1], ty = nz * ax[0] - nx * ax[2], tz = nx * ax[1] - ny * ax[0]; const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, o = [P[i * 3] + nx * .0015, P[i * 3 + 1] + ny * .0015, P[i * 3 + 2] + nz * .0015]; let h = 0; for (const [u, v, w] of RAYS) if (hit(o, [tx * u + bx * v + nx * w, ty * u + by * v + ny * w, tz * u + bz * v + nz * w], dist)) h++; O[i] = 1 - h / RAYS.length; }
  const sum = Float32Array.from(O), cnt = new Float32Array(n).fill(1); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; sum[a] += O[b]; cnt[a]++; sum[b] += O[a]; cnt[b]++; }
  return O.map((v, i) => sum[i] / cnt[i]);
}

/* ---------- the finished hero's own meshes, to shade against and to copy from ---------- */
export async function fighterBody(id) {
  const doc = await (await io()).read(`${root}fighters/${id}/model.glb`), node = doc.getRoot().listNodes().find(n => n.getName() === 'body'), p = node.getMesh().listPrimitives()[0], skin = node.getSkin();
  const m = new THREE.Matrix4().fromArray(skin.listJoints()[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(skin.getInverseBindMatrices().getElement(0, []))), pos = p.getAttribute('POSITION'), n = pos.getCount(), P = [], v = new THREE.Vector3(), e = [];
  for (let i = 0; i < n; i++) { v.fromArray(pos.getElement(i, e)).applyMatrix4(m); P.push(v.x, v.y, v.z); }
  const read = name => { const a = p.getAttribute(name); return a && Array.from({ length: n }, (_, i) => a.getElement(i, []).slice()); };
  return { n, P, I: Array.from(p.getIndices().getArray()), M: read('_MAT').map(q => q[0]), C: read('COLOR_0'), N: read('NORMAL'), S: read('_HULL'), F: read('_FOLD'), J: read('JOINTS_0'), W: read('WEIGHTS_0') };
}
/** triangles of the finished model that pass `keep`, as {P, I} plus the source vertex of each */
export function part(D, keep) { const re = new Map(), P = [], I = [], src = []; for (let t = 0; t < D.I.length; t += 3) { const q = [D.I[t], D.I[t + 1], D.I[t + 2]]; if (!q.every(keep)) continue; for (const i of q) { if (!re.has(i)) { re.set(i, src.length); src.push(i); P.push(D.P[i * 3], D.P[i * 3 + 1], D.P[i * 3 + 2]); } I.push(re.get(i)); } } return { P, I, src }; }

/* ---------- writing ---------- */
export const builder = () => new Builder();
/** pieces: { name: Builder }. Lifts to the finished hero's proportions, shades the contacts and writes one file. raw: copied meshes, already lifted and shaded */
export async function write(H, name, pieces, raw = [], extras = {}) {
  const D = await fighterBody(H.id), hair = part(D, i => Math.abs(D.M[i] - 3) < .5);
  const list = Object.entries(pieces).map(([k, b]) => ({ name: k, a: b.a })).filter(q => q.a.mat.length);
  const P = [], N = [], I = []; for (const q of list) { q.base = P.length / 3; const L = q.a.pos.slice(); if (H.lift) for (let i = 1; i < L.length; i += 3) L[i] = liftY(L[i], H.lift); q.P = L; for (const v of L) P.push(v); for (const v of q.a.nor) N.push(v); for (const i of q.a.idx) I.push(i + q.base); }
  const O = occlusion(P, N, I, hair);
  const meshes = list.map(({ name: k, a, base, P: L }) => { const n = a.mat.length, F = new Float32Array(n * 4); for (let i = 0; i < n; i++) { F[i * 4 + 2] = Math.max(-1, a.fo[i * 4 + 2] - (1 - O[base + i]) * .9); F[i * 4 + 3] = a.fo[i * 4 + 3]; }
    return { name: k, P: Float32Array.from(L), N: Float32Array.from(a.nor), S: Float32Array.from(a.sn), C: Float32Array.from(a.col), M: Uint8Array.from(a.mat), F, si: Uint8Array.from(a.si), sw: Float32Array.from(a.sw), I: Uint32Array.from(a.idx) }; });
  meshes.push(...raw);
  const dir = `${root}fighters/${H.id}/gear`, file = `${dir}/${name}.glb`; mkdirSync(dir, { recursive: true }); await writeModel(file, { J: H.J, meshes, extras: { format: 'vat-gear/1', ...extras } });
  console.log(H.id, name, (statSync(file).size / 1e6).toFixed(2) + ' MB', meshes.reduce((s, m) => s + m.I.length / 3, 0) + ' triangles');
}
export { THREE, M };
