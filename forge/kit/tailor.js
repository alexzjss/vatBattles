// Pattern cutter: turns a recipe (forge/fighters/*.js) into garments, hair and props around the reshaped base body.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { BI, BONES as BN_ } from '../../src/characters/rig.js';
import { el as EL } from './sdf.js';
import { base, shaper, jointsFor, bodyMesh, faceMesh } from './base.js';
import { M, prof, total } from './meshkit.js';
import { V, rng, lerp, DEG, smooth, clamp } from '../../src/core/math.js';
export { THREE, Builder, BI, M, prof, total, V, rng, lerp, DEG, smooth, clamp };

export function pieceGeo(list) { const b = new Builder(); for (const [g, color, mat, m] of list) b.geo(g, 'hips', color, mat, m); return b.build(); }
export const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : V(...s));
export function bladeGeo(y0, y1, w, curve, tipL, back = 1, n = 14) { // diamond section blade, edge +z
  const pos = [], ring = i => { const t = i / n, y = lerp(y0, y1, t), k = clamp((y1 - y) / tipL), ww = w * (k < 1 ? Math.pow(k, .7) : 1), c = -curve * t * t; return [[0, y, c + ww], [.0075 * Math.min(1, k + .1), y, c], [0, y, c - ww * back], [-.0075 * Math.min(1, k + .1), y, c]]; };
  for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; pos.push(...a[q], ...a[r], ...b[r], ...a[q], ...b[r], ...b[q]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); 
  if (g.attributes.normal.getX(0) < 0) { for (let i = 0; i < pos.length; i += 9) for (let q = 0; q < 3; q++) [pos[i + 3 + q], pos[i + 6 + q]] = [pos[i + 6 + q], pos[i + 3 + q]]; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); } return g; }
export const WEAPONS = {
  katana: () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.05, 1.02, .0185, .07, .07, .8), '#dfe7f5', 4], [new THREE.CylinderGeometry(.0165, .0155, .27, 8), '#1c2036', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0165, .0035, 5, 8), '#5b8dff', 0, T(0, -.19 + i * .05, 0, Math.PI / 2 + .35)]), [new THREE.CylinderGeometry(.047, .047, .012, 6), '#d8b25a', 4, T(0, .05, 0)], [new THREE.CylinderGeometry(.02, .02, .02, 8), '#d8b25a', 4, T(0, -.225, 0)]]) }),
  odachi: () => ({ y0: .16, y1: 1.12, geo: pieceGeo([[bladeGeo(.05, 1.12, .0185, .085, .07, .8), '#dcecff', 4], [bladeGeo(.07, 1.08, .0035, .085, .05, 1), '#2b74a8', 7, T(0, 0, .0165, 0, 0, 0, [1.1, 1, 1])], [new THREE.CylinderGeometry(.0165, .0155, .3, 8), '#1d3350', 0, T(0, -.1, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => [1, -1].map(s => [new THREE.TorusGeometry(.0172, .0036, 5, 10), '#f0ece4', 0, T(0, -.225 + i * .041, 0, Math.PI / 2 + s * .5, 0, 0, [1, 1.3, 1])])), [new THREE.CylinderGeometry(.05, .05, .011, 24), '#c9a24e', 4, T(0, .05, 0, 0, 0, 0, [.8, 1, 1.3])], [new THREE.TorusGeometry(.05, .006, 6, 24), '#e3c67c', 4, T(0, .05, 0, Math.PI / 2, 0, 0, [.8, 1.3, 1])], [new THREE.CylinderGeometry(.021, .021, .03, 10), '#e3c67c', 4, T(0, .072, 0, 0, 0, 0, [.7, 1, 1.2])], [new THREE.CylinderGeometry(.02, .02, .024, 8), '#c9a24e', 4, T(0, -.255, 0, 0, 0, 0, [1, 1, 1.3])]]) }),
  spear: () => ({ y0: .75, y1: 1.52, geo: pieceGeo([[new THREE.CylinderGeometry(.0145, .0145, 1.95, 8), '#3a2a2c', 0, T(0, .2, 0)], [bladeGeo(1.1, 1.52, .042, 0, .24, 1), '#cfd8cc', 4], [bladeGeo(1.13, 1.42, .012, 0, .2, 1), '#5dff3a', 7, T(0, 0, 0, 0, 0, 0, [1.35, 1, 1])], [bladeGeo(1.1, 1.24, .085, 0, .13, .1), '#b9a25a', 4], [bladeGeo(1.1, 1.24, .085, 0, .13, .1), '#b9a25a', 4, T(0, 0, 0, 0, Math.PI)], [new THREE.CylinderGeometry(.03, .02, .07, 6), '#b9954a', 4, T(0, 1.08, 0)], [new THREE.TorusGeometry(.02, .008, 5, 10), '#b9954a', 4, T(0, .98, 0, Math.PI / 2)], [new THREE.ConeGeometry(.02, .1, 6), '#b9954a', 4, T(0, -.82, 0, Math.PI)], [new THREE.CylinderGeometry(.0175, .0175, .2, 8), '#7a8a4a', 0, T(0, 0, 0)], [new THREE.CylinderGeometry(.0175, .0175, .2, 8), '#7a8a4a', 0, T(0, .55, 0)]]) }),
  sword: () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.06, 1.04, .031, 0, .12, 1), '#e6efea', 4], [bladeGeo(.08, .8, .007, 0, .3, 1), '#7dffd8', 7, T(0, 0, 0, 0, 0, 0, [1.3, 1, 1])], [new THREE.CylinderGeometry(.0155, .0155, .2, 8), '#24463a', 0, T(0, -.05, 0)], [new THREE.BoxGeometry(.03, .026, .17), '#cfd4d8', 4, T(0, .055, 0)], [new THREE.ConeGeometry(.018, .06, 5), '#cfd4d8', 4, T(0, .075, .09, .6)], [new THREE.ConeGeometry(.018, .06, 5), '#cfd4d8', 4, T(0, .075, -.09, -.6)], [new THREE.OctahedronGeometry(.028), '#cfd4d8', 4, T(0, -.17, 0)]]) }),
};

export const both = f => { f(1, 'L'); f(-1, 'R'); };
/** Reshape the shared base into one fighter: body, face, joints. */
export function avatar(o) {
  const S = shaper(o), J = jointsFor(S); const fm = faceMesh(S); fm.k = o.headK; const ey = o.eye || [1.1, 1.36], e = S.pt('head', [.0425, 1.603, .09]);
  const br = new Set(fm.G.FaceBrow), by = [0, 0]; for (const i of br) { by[0] += fm.P[i * 3 + 1]; by[1]++; } const bm = by[0] / by[1];
  for (let i = 0; i < fm.n; i++) if (fm.P[i * 3 + 2] > .03) { const P = fm.P, s = Math.sign(P[i * 3]) || 1; if (br.has(i)) { const ax = Math.abs(P[i * 3]); P[i * 3 + 1] = bm + (P[i * 3 + 1] - bm) * (o.browH || 2) + (ax - .045) * (o.browS ?? .16) + (o.browY ?? .001); P[i * 3 + 2] += .003; continue; } const dx = Math.abs(P[i * 3]) - e[0], dy = P[i * 3 + 1] - e[1], g = Math.exp(-((dx / .055) ** 4) - ((dy / .036) ** 4)); P[i * 3] = s * (e[0] + dx * lerp(1, ey[0], g)); P[i * 3 + 1] = e[1] + dy * lerp(1, ey[1], g) + dx * (o.slant ?? .06) * g; }
  if (o.jaw) { const [len, w] = o.jaw, y1 = e[1] - .03; for (let i = 0; i < fm.n; i++) { const y = fm.P[i * 3 + 1], z = fm.P[i * 3 + 2]; if (y < y1 && z > -.02) { const t = min((y1 - y) / .09, 1) * smooth(-.02, .05, z); fm.P[i * 3 + 1] -= len * t; fm.P[i * 3] *= lerp(1, w, t); } } }
  let body = bodyMesh(S, J).loop(); if (o.muscle) body = body.push(o.muscle); const pants = bodyMesh(S, J, 'pants').loop(), shoes = bodyMesh(S, J, 'shoes').loop(); return { S, J, fm, body, pants, shoes, sx: J.upL.x, ex: J.foL.x, wx: J.haL.x, ny: J.neck.y };
}
export const HERO = { headK: 1, neckK: 1.08, arm: prof([0, 1.3], [.22, 1.34], [.46, 1.06], [.62, 1.26], [.85, 1.0], [1, .96]), leg: prof([0, 1.2], [.3, 1.16], [.5, 1.0], [.66, 1.16], [1, .98]), hand: 1.04, footK: 1.02, armL: 1.1, X: prof([1.0, 1.06], [1.16, 1.03], [1.34, 1.26], [1.5, 1.14]), Z: () => 1.1, wide: .042 };
/** The two body moulds. YOUNG: a trained teenager, about 7 heads tall, slim waist and arms. ADULT: a grown fighter, 7.5 heads, broad shoulders and chest. Recipes only change what makes the character different. */
export const YOUNG = { ...HERO, headK: 1.0, neckK: 1.0, wide: .022, armL: 1.16, hand: 1.0, footK: 1.0, arm: prof([0, 1.16], [.22, 1.2], [.46, .98], [.62, 1.12], [.85, .94], [1, .92]), leg: prof([0, 1.12], [.3, 1.08], [.5, .96], [.66, 1.08], [1, .96]), X: prof([1.0, 1.0], [1.14, 1.08], [1.32, 1.18], [1.5, 1.08]), Z: prof([1.0, 1.04], [1.15, .98], [1.32, 1.08], [1.5, 1.04]) };
export const ADULT = { ...HERO, headK: .93, neckK: 1.2, wide: .052, armL: 1.13, hand: 1.06, footK: 1.06, arm: prof([0, 1.46], [.24, 1.5], [.47, 1.2], [.62, 1.42], [.85, 1.1], [1, 1.04]), leg: prof([0, 1.22], [.3, 1.18], [.5, 1.02], [.68, 1.2], [1, 1.0]), X: prof([1.0, 1.08], [1.15, 1.16], [1.32, 1.36], [1.5, 1.18]), Z: prof([1.0, 1.1], [1.15, 1.06], [1.32, 1.22], [1.5, 1.1]) };
export const min = Math.min, max = Math.max, abs = Math.abs;
/** wrinkles that ring a limb: u along the limb, a around it */
export const ring = (u, a, f, amp, seed = 0) => { const n = Math.floor(u * f + Math.sin(a + seed) * .35), k = .5 + .5 * Math.sin(a + n * 2.4 + seed), p = u * f + Math.sin(a + seed) * .35, q = p - Math.floor(p), h = q < .35 ? q / .35 : 1 - (q - .35) / .65; return [amp * (h * h * (3 - 2 * h)) * (.45 + .55 * k), 0]; };
export const legA = (x, z) => Math.atan2(z, abs(x) - .092);
export const keepSide = m => { for (let i = 0; i < m.n; i++) if (m.P[i * 3 + 1] < .85) { const w = m.W[i], l = total(w, ['thL', 'shL', 'ftL']), r = total(w, ['thR', 'shR', 'ftR']); if (l > .6) m.P[i * 3] = max(m.P[i * 3], .004); else if (r > .6) m.P[i * 3] = min(m.P[i * 3], -.004); } return m; };
/** band that hugs whatever the body does at that height */
export const waist = (A, y0, y1, d) => A.body.clip((x, y) => min(y - y0, y1 - y, .3 - abs(x))).push(() => d);
export const sole = (b, A, { h = .024, color, out = .006, heel = 0 }) => { const m = A.shoes.clip((x, y) => h + .012 - y).push((x, y, z, i, nx, ny, nz) => [0, 0, [nx * out, ny < -.5 ? 0 : 0, nz * out]]); b.mesh(m, { color, mat: 5 }); };
export function rolled(b, bone, x0, x1, J, s, prof_, color, n = 26) { // lathe around a T-pose arm; prof_: [t, r][]
  const y = J.y, z = J.z, rows = []; const pos = [], idx = [], K = prof_.length; for (let i = 0; i <= n; i++) { const a = i / n * 6.28318; for (const [t, r] of prof_) { const q = r * (1 + .012 * Math.sin(a * 2 + t * 4)); pos.push(s * lerp(x0, x1, t), y + Math.sin(a) * q, z + Math.cos(a) * q); } } for (let i = 0; i < n; i++) for (let k = 0; k < K - 1; k++) { const p = i * K + k, q = p + K; s > 0 ? idx.push(p, q, p + 1, p + 1, q, q + 1) : idx.push(p, p + 1, q, p + 1, q + 1, q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); b.geo(g, b.on ? near4(b.on, y, z) : bone, color, 0); }
/** skin weights of the arm right under a point: a cuff bends and twists with it instead of riding on one bone */
export const near4 = (m, cy, cz) => (x, y, z) => { let l = Math.hypot(y - cy, z - cz) || 1, py = cy + (y - cy) / l * .045, pz = cz + (z - cz) / l * .045; const best = []; for (let i = 0; i < m.n; i++) { const X = m.P[i * 3]; if (abs(X - x) > .04) continue; const d = (X - x) ** 2 + (m.P[i * 3 + 1] - py) ** 2 + (m.P[i * 3 + 2] - pz) ** 2; if (best.length < 5 || d < best[4][0]) { best.push([d, i]); best.sort((a, c) => a[0] - c[0]); best.length = min(best.length, 5); } } const w = {}; for (const [d, i] of best) m.W[i].forEach((v, k) => { if (v > .01) w[BN_[k]] = (w[BN_[k]] || 0) + v / (d + 1e-4); }); return w; };
/** curved stand / popped collar from a profile function: f(a in -1..1) -> [[inner xyz],[outer xyz]] */
export const collar = (b, bone, color, f, n = 26, th = .006, mat = 0) => b.strip(Array.from({ length: n + 1 }, (_, i) => f(i / n * 2 - 1)), bone, color, mat, th);

/* ---------- hair ---------- */
export const HC = [0, 1.685, .002], HR = [.112, .112, .122];
export const scalp = (az, el, k = .9) => { const a = az * DEG, e = el * DEG, N = V(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)); return { N, p: V(HC[0] + N.x * HR[0] * k, HC[1] + N.y * HR[1] * k, HC[2] + N.z * HR[2] * k) }; };
/** build hair around the canonical head, then fit it to this fighter's head size */
export function hairFit(b, k, fn) { const o = b.a.mat.length; fn(); const P = b.a.pos, s = k / 1.13; for (let i = o; i < b.a.mat.length; i++) { P[i * 3] *= s; P[i * 3 + 1] = 1.461 + (P[i * 3 + 1] - 1.461) * s; P[i * 3 + 2] *= s; } }
export function cap(b, color, line = 1.735) { b.part({ prims: [{ ...EL('head', HC, HR) }], clip: (x, y, z) => z > -.0 ? min(z * .9 + .0 - .012 - max(0, (y - line)) * 3.2, .2) : -.05 - y + 1.62, color, mat: 3, res: .011 }); }
/** [rootAz, rootEl, tipX, tipY, width, bulge] in face space; tips land just in front of the face */
export function bangs(b, R, color, tip, list, zf = .15) { for (const [az, e, tx, ty, w, bu = .03, cx = 0] of list) { const { p, N } = scalp(az * .8, min(82, e + 16), .98); const z = zf - tx * tx * 3.8 - max(0, 1.62 - ty) * .15; const T = V(tx, ty, z), m1 = p.clone().addScaledVector(N, bu + .012), m2 = T.clone().add(V((p.x - tx) * .25 + cx, (p.y - ty) * .45, .018)); b.lock({ path: [p, m1, m2, T], w: w * 1.25, color, tip: color, c: HC, th: .24, seg: 14, belly: .42, sharp: .8, puff: .9 }); } }
/** donor VRoid hair, refitted to this head */
export function donorHair(b, A, color, o = {}) { const D = base(), m = D.hairB, jb = D.jointsB.head, jh = { y: 1.5617, z: .0071 }, k = 1.13 * (o.k || 1.02), W = new Float32Array(BN); W[BI.head] = 1; const P = [], Ws = []; for (let i = 0; i < m.n; i++) { P.push((m.P[i * 3] - jb[0]) * k * (o.kx || 1), jh.y + (m.P[i * 3 + 1] - jb[1]) * k + (o.dy || 0), jh.z + (m.P[i * 3 + 2] - jb[2]) * k + (o.dz || 0)); Ws.push(W); } const q = new M(); q.P = P; q.W = Ws; q.I = Array.from(m.G.hair); const N = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) { const n = V(m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]).normalize(), s = V(P[i * 3] - HC[0], P[i * 3 + 1] - HC[1], P[i * 3 + 2] - HC[2]).normalize(); n.lerp(s, .45).normalize(); N.set([n.x, n.y, n.z], i * 3); } const o0 = b.a.mat.length; b.mesh(q, { color, mat: 3, N, colorFn: o.colorFn }); for (let i = 0; i < m.n; i++) { b.a.fo[(o0 + i) * 4] = m.T[i * 2] * 3; b.a.fo[(o0 + i) * 4 + 1] = clamp((1.80 - P[i * 3 + 1]) / .2); } }
const BN = Object.keys(BI).length;
/** skull and neck that remain visible; everything under clothes is removed */
export const skinPart = (A, f) => A.body.clip(f); export const neckF = (A, w = .12) => (x, y) => min(y - (A.ny - .03), (y < A.ny + .035 ? w : .12) - abs(x)); export const armF = (x0) => (x, y) => min(abs(x) - x0, y - 1.2);
export const hk = A => A.fm.k / 1.13; export const skull = (b, A, hair, skin, w) => b.mesh(A.body.clip(neckF(A, w)), { color: skin, mat: 1, colorFn: (x, y, z, c) => (y - 1.461) / hk(A) > .199 - max(0, -z - .02) * .55 && z < .06 ? c.set(hair) : c });

/** 1 at a height, fading to 0 over w: used to pin waistbands and cuffs */
export const near = (y, at, w) => clamp(1 - abs(y - at) / w);
/** trousers cut from the bare legs, eased outwards by k(y); the sewing step makes them hang and gather */
export const trousers = (A, { top, bot, k }) => keepSide(A.body.clip((x, y) => min(top - y, y - bot, .32 - abs(x)))._relax(14).push((x, y, z, i, nx) => k(y) * (y < .86 && nx * Math.sign(x) < -.2 ? .6 : 1)));
export function buckle(b, y, z, metal_, inner) { b.geo(new THREE.BoxGeometry(.062, .052, .012), 'hips', metal_, 4, T(0, y, z)); b.geo(new THREE.BoxGeometry(.04, .031, .014), 'hips', inner, 5, T(0, y, z + .001)); b.geo(new THREE.BoxGeometry(.034, .006, .008), 'hips', metal_, 4, T(.006, y, z + .008)); }
export function loop(b, A, x, y, c = '#2f2d39') { const z = Math.sqrt(max(0, 1 - (x / .168) ** 2)) * .14; b.geo(new THREE.BoxGeometry(.012, .056, .01), 'hips', c, 0, T(x, y, z, 0, Math.atan2(x * .8, z), 0)); }
/** shoe last from the base plus a fitted shaft, straps and a separate sole */
export function boots(b, A, { color, sole: sc, top, off, strap, cuff, low }) {
  b.mesh(A.shoes.clip((x, y) => y - .012).push(() => .004), { color, mat: 5 }); sole(b, A, { color: sc, h: .02, out: .011 });
  b.mesh(A.body.clip((x, y, z) => min(top + (z > 0 ? .012 : -.004) - y, y - .055, .095 + (y < .1 ? 0 : .1) - z)).push((x, y, z) => { const a = legA(x, z), m = low ? 0 : smooth(.2, .13, y), [d, k] = ring(y, a, 14, .004 * m, 1); return [off + d + .008 * smooth(top - .06, top, y), k * m]; }), { color, th: .006, mat: 5, inner: '#17131a' });
  if (cuff) { b.mesh(A.body.clip((x, y) => min(top + .008 - y, y - top + .062)).push(() => off + .012), { color: cuff, th: .008, mat: 5 }); }
  if (strap) for (const [y, h] of [[.13, .01]]) b.mesh(A.body.clip((x, Y, z) => min(h - abs(Y - y + (z - .0) * .1), .12 - z)).push(() => off + .008), { color: strap, th: .006, mat: 5 });
}
