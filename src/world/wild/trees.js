// Trees and bushes of the open world: real trunks and limbs, with boughs and leaves cut from photographs (render/tex.js).
// One geometry per tree: the wood has uv.x < 0 and takes the bark, the rest are cards of the sheet.
import * as THREE from 'three'; import { V, rng, lerp, TAU } from '../../core/math.js'; import { CARD } from '../../render/tex.js';
const C = h => new THREE.Color(h), WOOD = C('#6a5646'), UP = V(0, 1, 0), BARE = [-1, -1];
/** triangles with their own normals, colours (a tint over the photograph) and uv */
function mesher() {
  const P = [], N = [], K = [], M = [], U = [];
  const put = (p, n, c, m, u) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); K.push(c.r, c.g, c.b); M.push(m); U.push(u[0], u[1]); };
  const tri = (a, b, c, na, nb, nc, ca, cb, cc, m, ua = BARE, ub = BARE, uc = BARE) => { put(a, na, ca, m, ua); put(b, nb, cb, m, ub); put(c, nc, cc, m, uc); };
  const tube = (a, b, r0, r1, sides, c = WOOD) => { const d = b.clone().sub(a).normalize(), x = V(d.y, -d.x, 0); if (x.lengthSq() < .01) x.set(0, -d.z, d.y); x.normalize(); const z = d.clone().cross(x), ring = (q, r, i) => { const t = i / sides * TAU, n = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(z, Math.sin(t)); return [q.clone().addScaledVector(n, r), n]; };
    for (let i = 0; i < sides; i++) { const [p, n] = ring(a, r0, i), [q, o] = ring(a, r0, i + 1), [s, u] = ring(b, r1, i), [t, v] = ring(b, r1, i + 1); tri(p, q, s, n, o, u, c, c, c, 22); tri(q, t, s, o, v, u, c, c, c, 22); } };
  /** a square of leaves: centre, two half edges */
  const card = (p, x, y, n, c, r, m = 23) => { const q = [p.clone().sub(x).sub(y), p.clone().add(x).sub(y), p.clone().add(x).add(y), p.clone().sub(x).add(y)], u = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]; for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) tri(q[i], q[j], q[k], n, n, n, c, c, c, m, u[i], u[j], u[k]); };
  const done = () => { const g = new THREE.BufferGeometry(), a = (n, v, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, s)); a('position', P, 3); a('normal', N, 3); a('aSN', N, 3); a('aColor', K, 3); a('aMat', M, 1); a('uv', U, 2); return g; };
  return { tri, tube, card, done };
}
const out = (p, c, up = .6) => V(p.x - c.x, (p.y - c.y) + up, p.z - c.z).normalize();
const dir = R => V(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize();
/** a tall pine: whorls of boughs that sag and lift again at the tips */
export function pineS(seed, far, snow) {
  const R = rng(seed), H = 10 + R() * 3.5, M = mesher(), r = CARD.pine, um = (r[1] + r[3]) / 2;
  M.tube(V(0, -.4, 0), V(0, H * .5, 0), .30, .17, far ? 5 : 8); M.tube(V(0, H * .5, 0), V(0, H * .94, 0), .17, .03, far ? 4 : 6);
  const rows = far ? 8 : 17, per = far ? 4 : 6, segs = far ? 1 : 2;
  for (let i = 0; i < rows; i++) { const t = i / (rows - 1);
    for (let j = 0; j < per; j++) { const a = i * 1.9 + j / per * TAU + R() * .5, L = lerp(3.5, .75, t ** .85) * (.78 + R() * .4), y = H * (.14 + .78 * t) + (R() - .5) * .45, d = V(Math.sin(a), 0, Math.cos(a)), side = V(d.z, 0, -d.x), half = L * (far ? .42 : .34), tint = C(snow ? '#b9c6dc' : '#ffffff').multiplyScalar((.62 + .55 * t) * (.85 + R() * .3));
      const at = (s, w) => d.clone().multiplyScalar(L * s).addScaledVector(side, w * half * (1 - s * .35)).setY(y - L * .40 * s + L * .22 * s ** 3 - Math.abs(w) * half * .34);
      const uv = (s, w) => [lerp(r[0], r[2], s), w < 0 ? lerp(um, r[1], -w) : lerp(um, r[3], w)];
      for (let q = 0; q < segs; q++) for (const w of [-1, 1]) { const s0 = q / segs, s1 = (q + 1) / segs, A = at(s0, 0), B = at(s1, 0), E = at(s1, w), F = at(s0, w), n = p => out(p, V(0, y - 1.2, 0), 1.1); M.tri(A, B, E, n(A), n(B), n(E), tint, tint, tint, 23, uv(s0, 0), uv(s1, 0), uv(s1, w)); M.tri(A, E, F, n(A), n(E), n(F), tint, tint, tint, 23, uv(s0, 0), uv(s1, w), uv(s0, w)); } } }
  for (let j = 0; j < 4; j++) { const a = j / 4 * TAU, x = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(.5), c = C(snow ? '#d5def0' : '#e8efd8'), p = V(0, H * .95, 0).addScaledVector(x, .4), u = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], q = [V(0, H * .84, 0).sub(x), V(0, H * 1.05, 0).sub(x.clone().multiplyScalar(.15)), V(0, H * 1.05, 0).add(x.clone().multiplyScalar(.15)), V(0, H * .84, 0).add(x)], n = out(p, V(0, H * .8, 0), .8);
    M.tri(q[0], q[1], q[2], n, n, n, c, c, c, 23, u[0], u[1], u[2]); M.tri(q[0], q[2], q[3], n, n, n, c, c, c, 23, u[0], u[2], u[3]); }
  return M.done();
}
/** a broad tree of golden leaves: a forked trunk, limbs, and clumps of leaves at their ends */
export function broadS(seed, far) {
  const R = rng(seed), M = mesher(), crown = V(0, 5.9, 0), fork = V((R() - .5) * .5, 2.9 + R() * .7, (R() - .5) * .5);
  M.tube(V(0, -.4, 0), fork, .44, .27, far ? 5 : 10);
  const clumps = [V(0, 7.7, 0)], ring = 10;
  for (let i = 0; i < ring; i++) { const a = i * 2.39996 + R() * .5, d = 1.1 + Math.sqrt((i + 1) / ring) * 2.1 + R() * .3; clumps.push(V(Math.sin(a) * d, 7.0 - d * .45 + (R() - .5) * 1.1, Math.cos(a) * d)); }
  for (const c of clumps) { const elbow = fork.clone().lerp(c, .5); elbow.y += .55; M.tube(fork, elbow, .17, .09, far ? 3 : 6); if (!far) { M.tube(elbow, c, .09, .03, 4); M.tube(elbow, c.clone().add(dir(R).multiplyScalar(.9)), .05, .015, 3); } }
  for (const c of clumps) { const n = far ? 9 : 40;
    for (let i = 0; i < n; i++) { const v = dir(R).multiplyScalar(.35 + R() * 1.05); v.y *= .65; const p = c.clone().add(v), s = (far ? .9 : .46) * (.8 + R() * .45), x = dir(R).multiplyScalar(s), y = x.clone().cross(dir(R)).normalize().multiplyScalar(s), tone = Math.max(.28, Math.min(1.2, .7 + (p.y - 6) * .14 + (p.y - c.y) * .28 + (v.length() - .9) * .3));
      M.card(p, x, y, out(p, c, .4).lerp(out(p, crown, .4), .5).normalize(), C('#ffffff').multiplyScalar(tone), CARD.gold); } }
  return M.done();
}
/** a clump of bamboo: jointed canes that bow at the top, and small leaves in sprays along their upper half */
export function bambooS(seed, far) {
  const R = rng(seed), M = mesher(), n = far ? 5 : 11;
  for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt(i / n) * 1.9, H = 9 + R() * 4.5, b = R() * TAU, bow = 1 + R() * 1.6, c = C(i % 3 ? '#7c9448' : '#97a352').multiplyScalar(.8 + R() * .4), at = t => V(Math.sin(a) * d + Math.sin(b) * bow * t ** 3, H * t - .3, Math.cos(a) * d + Math.cos(b) * bow * t ** 3), S = far ? 3 : 7;
    for (let k = 0; k < S; k++) { const p = at(k / S), q = at((k + 1) / S), r = .10 * (1 - k / S * .7); M.tube(p, q, r, r * .93, far ? 3 : 6, c); if (!far && k) M.tube(p.clone().add(V(0, -.04, 0)), p.clone().add(V(0, .04, 0)), r * 1.28, r * 1.28, 6, C('#c0bd84')); }
    for (let k = 0, m = far ? 6 : 17; k < m; k++) { const t = .42 + .58 * k / m, p = at(t), e = R() * TAU, l = (.5 + R() * .7) * (far ? 1.7 : 1), o = V(Math.sin(e), -.25 - R() * .4, Math.cos(e)); p.addScaledVector(o, l * .7); const x = o.clone().multiplyScalar(l * .95), y = V(-Math.cos(e), .25, Math.sin(e)).multiplyScalar(l * .5); M.card(p, x, y, out(p, at(t), .8), C('#c6e27c').multiplyScalar(.55 + t * .55), CARD.green); } }
  return M.done();
}
/** a low bush; tint and region of the sheet say which kind */
export function bushS(seed, tint, region) {
  const R = rng(seed), M = mesher(), mid = V(0, .15, 0);
  for (let i = 0; i < 22; i++) { const a = i * 2.39996, d = Math.sqrt(i / 22) * .75, p = V(Math.sin(a) * d, .22 + R() * .42 * (1 - d * .5), Math.cos(a) * d), s = .34 + R() * .18, x = V(R() - .5, (R() - .5) * .6, R() - .5).normalize().multiplyScalar(s), y = x.clone().cross(dir(R)).normalize().multiplyScalar(s);
    M.card(p, x, y, out(p, mid, .7), C(tint).multiplyScalar(.7 + p.y * .8), CARD[region]); }
  return M.done();
}
/** a weathered stone: a ball pushed about by a few octaves of noise, flattened underneath */
export function rockS(seed) {
  const R = rng(seed), g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, o = [R() * 9, R() * 9, R() * 9], K = [];
  const bump = (v, f) => Math.sin(v.x * f + o[0]) * Math.sin(v.y * f * 1.13 + o[1]) * Math.sin(v.z * f * .91 + o[2]), cuts = Array.from({ length: 7 }, () => [dir(R), .72 + R() * .25]), v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let k = 1 + .34 * bump(v, 2.1) + .17 * bump(v, 4.7) + .07 * bump(v, 11); for (const [n, d] of cuts) { const h = v.dot(n) * k; if (h > d) k *= 1 - (1 - d / h) * .8; } /* broken faces */ v.multiplyScalar(k); p.setXYZ(i, v.x, v.y < -.2 ? -.2 + (v.y + .2) * .3 : v.y * .82, v.z); K.push(1, 1, 1); }
  g.computeVertexNormals(); g.deleteAttribute('uv'); for (let i = 0; i < K.length; i += 3) K.splice(i, 3, .11, .11, .115); g.setAttribute('aSN', g.attributes.normal.clone()); g.setAttribute('aColor', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(new Float32Array(p.count).fill(24), 1));
  return g;
}
/** a dead tree: crooked tapering limbs in bark */
export function bareS(seed, far) {
  const R = rng(seed), M = mesher(), c = C('#5e5650');
  const grow = (a, d, l, r, k) => { const mid = a.clone().addScaledVector(d, l * .5).add(dir(R).multiplyScalar(l * .09)), b = a.clone().addScaledVector(d, l), r1 = r * .64, n = far ? 4 : k > 1 ? 9 : 5; M.tube(a, mid, r, (r + r1) / 2, n, c); M.tube(mid, b, (r + r1) / 2, r1, n, c); if (!k) return;
    const m = 2 + (R() < .6 ? 1 : 0); for (let i = 0; i < m; i++) { const t = R() * TAU; grow(b, d.clone().multiplyScalar(.7).add(V(Math.cos(t) * .8, .25 + R() * .4, Math.sin(t) * .8)).normalize(), l * (.6 + R() * .2), r * .6, k - 1); } };
  grow(V(0, -.3, 0), V((R() - .5) * .3, 1, (R() - .5) * .3).normalize(), 2.6 + R(), .34, far ? 1 : 3);
  if (!far) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R(); M.tube(V(Math.sin(a) * .8, -.3, Math.cos(a) * .8), V(0, .7, 0), .05, .16, 5, c); } // roots at its foot
  return M.done();
}
