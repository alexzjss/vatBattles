// Loads the CC0 VRoid base avatar (tools/pack_base.py) and reshapes it into each fighter's proportions.
import * as THREE from 'three';
import binUrl from '../../assets/base/base.bin?inline'; import faceUrl from '../../assets/base/face.webp';
import { BONES, BI } from './rig.js'; import { M, NB, prof } from './meshkit.js'; import { V, clamp, lerp, smooth } from '../core/math.js';
let D = null, atlasImg = null;
export async function loadBase() {
  if (D) return D; const s = atob(binUrl.slice(binUrl.indexOf(',') + 1)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const n = new DataView(u.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), o0 = 4 + n; const T = { float32: Float32Array, int8: Int8Array, uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array };
  const get = a => a && new T[a[2]](u.buffer.slice(o0 + a[0], o0 + a[0] + a[1] * T[a[2]].BYTES_PER_ELEMENT)); D = { H, get, joints: H.joints, jointsB: H.jointsB }; for (const [k, m] of Object.entries(H.meshes)) D[k] = { n: m.n, P: get(m.P), N: get(m.N), T: get(m.T), J: get(m.J), W: get(m.W), G: Object.fromEntries(Object.entries(m.G).map(([g, a]) => [g, get(a)])), Mo: m.M && Object.fromEntries(Object.entries(m.M).map(([g, [i, d, sc]]) => [g, { i: get(i), d: get(d), sc }])) };
  atlasImg = new Image(); atlasImg.src = faceUrl; await atlasImg.decode(); D.atlas = atlasImg; return D;
}
export const base = () => D;
const F = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'], S3 = ['Proximal', 'Intermediate', 'Distal'];
const MAP = { hips: 'hips', spine: 'spine', chest: 'mid', upperChest: 'chest', neck: 'neck', head: 'head', leftEye: 'head', rightEye: 'head' };
for (const [l, s] of [['left', 'L'], ['right', 'R']]) { Object.assign(MAP, { [l + 'Shoulder']: 'clav' + s, [l + 'UpperArm']: 'up' + s, [l + 'LowerArm']: 'fo' + s, [l + 'Hand']: 'ha' + s, [l + 'UpperLeg']: 'th' + s, [l + 'LowerLeg']: 'sh' + s, [l + 'Foot']: 'ft' + s, [l + 'Toes']: 'to' + s }); F.forEach((f, i) => S3.forEach((q, j) => MAP[l + f + q] = `f${i}${j}${s}`)); }
export { MAP };
const CLS = {}; for (const b of BONES) { CLS[b] = /^(up|ut)/.test(b) ? 'arm' : /^(fo|fw)/.test(b) ? 'arm' : /^(ha|f\d)/.test(b) ? 'hand' : /^(th|sh)/.test(b) ? 'leg' : /^(ft|to)/.test(b) ? 'foot' : b === 'head' ? 'head' : b === 'neck' ? 'neck' : 'torso'; }
/** spec: {X,Z: torso profiles(y), arm(t 0..1), leg(y), hand, wide, armL, headK, neckK, footK} -> function (p, classWeights) */
export function shaper(o) {
  const j = D.joints, sh = j.leftUpperArm, wr = j.leftHand, hip = j.leftUpperLeg, ank = j.leftFoot, nk = j.neck; const Yp = y => y < hip[1] ? y * .954 : y < nk[1] ? .92 + (y - hip[1]) * 1.10 : .92 + (nk[1] - hip[1]) * 1.10 + (y - nk[1]); const wx = o.wide || 0, AL = o.armL || 1.08; const X = o.X || (() => 1.1), Z = o.Z || (() => 1.08), nkY = Yp(nk[1]);
  const f = {
    torso: (x, y, z) => { const k = smooth(.04, .15, Math.abs(x)) * smooth(1.05, 1.3, y); return [x * X(y) + Math.sign(x) * wx * k, Yp(y), z * Z(y)]; },
    arm: (x, y, z) => { const s = Math.sign(x), t = (Math.abs(x) - sh[0]) / (wr[0] - sh[0]), r = o.arm(clamp(t)); const y0 = lerp(sh[1], wr[1], clamp(t)), z0 = lerp(sh[2], wr[2], clamp(t)); return [s * (sh[0] * X(sh[1]) + wx + (Math.abs(x) - sh[0]) * AL), Yp(sh[1]) + (y0 - sh[1]) + (y - y0) * r, z0 + (z - z0) * r]; },
    hand: (x, y, z) => { const s = Math.sign(x), w = f.arm(s * wr[0], wr[1], wr[2]), k = o.hand || 1.1; return [w[0] + (x - s * wr[0]) * k, w[1] + (y - wr[1]) * k, w[2] + (z - wr[2]) * k]; },
    leg: (x, y, z) => { const s = Math.sign(x) || 1, t = clamp((hip[1] - y) / (hip[1] - ank[1])), cx = s * lerp(hip[0], ank[0], t), cz = lerp(hip[2], ank[2], t), r = o.leg(t); return [cx * 1.12 + (x - cx) * r, Yp(y), cz + (z - cz) * r]; },
    foot: (x, y, z) => { const s = Math.sign(x) || 1, k = o.footK || 1.06; return [s * ank[0] * 1.12 + (x - s * ank[0]) * k, y * .954, ank[2] + (z - ank[2]) * k]; },
    head: (x, y, z) => { const k = o.headK || 1.0; return [x * k * (o.headX || 1), nkY + .0 + (y - nk[1]) * k, z * k]; }, neck: (x, y, z) => { const k = o.neckK || 1.05; return [x * k, Yp(y), z * k]; },
  };
  const names = Object.keys(f);
  return { pt: (cls, p) => f[cls](...p), v: (p, w) => { const c = {}; for (let i = 0; i < NB; i++) if (w[i] > 0) c[CLS[BONES[i]]] = (c[CLS[BONES[i]]] || 0) + w[i]; const r = [0, 0, 0]; for (const k in c) { const q = f[k](...p); for (let a = 0; a < 3; a++) r[a] += q[a] * c[k]; } return r; } };
}
export function jointsFor(S) {
  const J = {}, j = D.joints; for (const [k, b] of Object.entries(MAP)) if (j[k] && !/Eye/.test(k)) J[b] = V(...S.pt(CLS[b], j[k])); for (const b of ['hips', 'spine', 'mid', 'chest', 'neck', 'head']) J[b].x = 0;
  for (const s of ['L', 'R']) { J['ut' + s] = J['up' + s].clone().lerp(J['fo' + s], .5); J['fw' + s] = J['fo' + s].clone().lerp(J['ha' + s], .55); } return J;
}
const _smooth = (a, b, x) => smooth(a, b, x);
/** dense weights for a packed mesh, splitting twist bones */
function dense(m, S, J, P0) { const W = []; for (let i = 0; i < m.n; i++) { const w = new Float32Array(NB); let s = 0; for (let q = 0; q < 4; q++) { const k = m.W[i * 4 + q]; if (k) { w[BI[MAP[D.H.bones[m.J[i * 4 + q]]]]] += k; s += k; } } for (let q = 0; q < NB; q++) w[q] /= s || 1; W.push(w); } return W; }
function twist(m, J) { for (const s of ['L', 'R']) { const a = Math.abs(J['up' + s].x), b = Math.abs(J['fo' + s].x), c = Math.abs(J['ha' + s].x); for (let i = 0; i < m.n; i++) { const w = m.W[i], x = Math.abs(m.P[i * 3]); const u = w[BI['up' + s]], f = w[BI['fo' + s]]; if (u) { const k = smooth(.2, .85, (x - a) / (b - a)); w[BI['ut' + s]] = u * k; w[BI['up' + s]] = u * (1 - k); } if (f) { const k = smooth(.3, 1, (x - b) / (c - b)); w[BI['fw' + s]] = f * k; w[BI['fo' + s]] = f * (1 - k); } } } return m; }
export function bodyMesh(S, J, group = 'skin') { const m = D.body, W = dense(m), P = new Float32Array(m.P.length); for (let i = 0; i < m.n; i++) P.set(S.v([m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]], W[i]), i * 3); return twist(M.weld(P, W, m.G[group]), J); }
/** face keeps its UVs and vertex order for expressions */
export function faceMesh(S) { const m = D.face, W = dense(m), P = new Float32Array(m.P.length); for (let i = 0; i < m.n; i++) P.set(S.v([m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]], W[i]), i * 3); return { ...m, P, Wd: W }; }
