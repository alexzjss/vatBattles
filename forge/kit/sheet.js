// Hair and face copied from a character sheet: points are read off its front, side and back views, in pixels of the drawing,
// and turned into the canonical head (the space hairFit() and the face painter share: eyes at y 1.628, chin at 1.50).
import { HC, HR } from './tailor.js';
import * as THREE from 'three';
import { V, lerp, clamp, DEG, rng } from '../../src/core/math.js';

/** front: [u between the eyes, v of the eyes]   side (facing left): [u of the nose tip, v of the eyes]   back: u of the middle. k: metres per pixel */
export function views({ front: [fu, fv], side: [su, sv], back: bu, k, bk = k }) {
  return {
    /** a point of the front view, at a depth */
    f: (u, v, z = 0) => V((u - fu) * k, 1.628 - (v - fv) * k, z),
    /** a point of the side view, at a distance to the side */
    s: (u, v, x = 0) => V(x, 1.628 - (v - sv) * k, .144 - (u - su) * k),
    /** a point of the back view (her left is on the left of the drawing) */
    b: (u, v, z = -.12) => V(-(u - bu) * bk, 1.628 - (v - fv) * bk, z),
  };
}

const on = (d, r) => V(HC[0] + d.x * HR[0] * r, HC[1] + d.y * HR[1] * r, HC[2] + d.z * HR[2] * r), un = p => V((p.x - HC[0]) / HR[0], (p.y - HC[1]) / HR[1], (p.z - HC[2]) / HR[2]);
const at = (az, el, r) => on(V(Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.cos(az * DEG)), r);
export const CROWN = V(0, .93, -.37).normalize();

/** one lock of the outline: it leaves the skull on the crown side of its point, swells over it and ends exactly there */
export function spike(b, color, T, w, { back = .55, lift = 1.13, bend, crown = CROWN, th = .22, i = 0 } = {}) {
  const d = un(T).normalize(), root = d.clone().lerp(crown, back).normalize(), mid = d.clone().lerp(crown, back * .25).normalize(), m = on(mid, lift); if (bend) m.add(V(...bend));
  b.lock({ path: [on(root, .95), m, T], w: w * 1.14, color, tip: color, c: HC, th, thTip: .26, seg: 18, belly: .34, root: .85, sharp: .9, puff: .85, ridge: .15, clean: 1, st: i * 3.7 });
}
/** a wavy lock: it leaves the skull like spike(), but its end turns into a hook that flicks towards `flick` */
export function curl(b, color, T, w, { flick = [0, 0, 0], back = .6, lift = 1.2, crown = CROWN, i = 0 } = {}) {
  const d = un(T).normalize(), f = V(...flick), m1 = on(d.clone().lerp(crown, back * .55).normalize(), lift), m2 = T.clone().lerp(m1, .34).addScaledVector(f, -1.35).addScaledVector(d, .008);
  b.lock({ path: [on(d.clone().lerp(crown, back).normalize(), .96), m1, m2, T], w, color, tip: color, c: HC, th: .2, thTip: .26, seg: 22, belly: .38, root: .8, sharp: .85, puff: .85, ridge: .15, clean: 1, st: i * 3.7 });
}
/** a lock of the fringe: from high on the head, out over the forehead and down to its point. z: how far forward the point hangs */
export function bang(b, color, x, y, w, { z, az, el = 68, sway = 0, arch = 1.22, i = 0 } = {}) {
  const T = V(x, y, z ?? .142 - x * x * 3.4), a = az ?? Math.atan2(x * 1.25, .11) / DEG;
  b.lock({ path: [at(a * .55, el, .97), at(a * .85, el * .58, arch), V(x * 1.04 + sway, lerp(y, 1.77, .35), T.z + .016), T], w, color, tip: color, c: HC, th: .24, thTip: .34, seg: 22, belly: .42, root: .5, sharp: .95, puff: .5, ridge: .3, side: [Math.cos(a * DEG), 0, -Math.sin(a * DEG)], clean: 1, st: i * 2.3 });
}
/** short flat locks that cover the rest of the skull, lying the way the hair falls from the crown, only their points standing off.
 *  rows: [elevation, azimuths, length, half-width, how far the point stands, droop] */
export function cover(b, color, rows, { sweep = 0, skip, lengths = [1.08, .9, 1, .84] } = {}) {
  rows.forEach(([el, azs, L, w, up, droop = 0], row) => azs.forEach((az, i) => {
    if (skip?.(el, az)) return;
    const e = (el + (i % 2 ? 6 : -5)) * DEG, a = az * DEG, d = V(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), f = d.clone().sub(CROWN); f.addScaledVector(d, -f.dot(d)).add(V(sweep, el < 10 ? -.5 : 0, 0)).normalize();
    const len = L * lengths[i % lengths.length], p1 = on(d, 1.13), T = p1.clone().addScaledVector(f, len * .72).addScaledVector(d, len * up).add(V(0, -droop, 0));
    b.lock({ path: [on(d.clone().addScaledVector(f, -.75).normalize(), .96), p1, T], w: w * 1.1, color, tip: color, c: HC, th: .2, thTip: .28, seg: 14, belly: .36, root: .8, sharp: 1, puff: .75, ridge: .2, clean: 1, st: row * 5 + i });
  }));
}
/** a flat ribbon painted on top of the hair, seen from one view: points in pixels of that view. from: 'f' front, 's' her left side, 'b' back, 't' from above */
export function stroke(b, V_, from, pts, color, w = .0028, { lift = .0022, taper = 1 } = {}) {
  const a = b.a, I = []; for (let t = 0; t < a.idx.length; t += 3) if (a.mat[a.idx[t]] === 3) I.push(a.idx[t], a.idx[t + 1], a.idx[t + 2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3)); g.setIndex(I); const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster();
  const P = pts.map(p => p.isVector3 ? p : from === 't' ? V(p[0], 0, p[1]) : V_[from](...p)), line = new THREE.CatmullRomCurve3(P, false, 'centripetal'), n = 8 * pts.length;
  const dir = { f: V(0, 0, -1), s: V(-1, 0, 0), b: V(0, 0, 1), t: V(0, -1, 0) }[from], hits = [];
  for (let i = 0; i <= n; i++) { const p = line.getPoint(i / n); ray.set(p.clone().addScaledVector(dir, -p.dot(dir) - 3), dir); const h = ray.intersectObject(mesh)[0]; if (!h) continue; const nn = h.face.normal.clone(); if (nn.dot(dir) > 0) nn.negate(); hits.push({ p: h.point.clone().addScaledVector(dir, -lift), n: nn, t: i / n }); }
  g.dispose(); if (hits.length < 2) return 0;
  const pos = [], nor = [], idx = [];
  hits.forEach((h, i) => { const t = hits[Math.min(i + 1, hits.length - 1)].p.clone().sub(hits[Math.max(0, i - 1)].p).normalize(), side = V().crossVectors(dir, t).normalize(), r = w * (taper ? Math.pow(Math.sin(Math.PI * clamp(h.t * .92 + .04)), .7) : 1) + .0002; for (const s of [-1, 1]) { const q = h.p.clone().addScaledVector(side, s * r); pos.push(q.x, q.y, q.z); nor.push(h.n.x, h.n.y, h.n.z); } });
  for (let i = 0; i < hits.length - 1; i++) { if (hits[i].p.distanceTo(hits[i + 1].p) > .03) continue; const o = i * 2; /* one side only, facing the viewer: the ink hull would otherwise cover it */ const u = V(...pos.slice(o * 3 + 3, o * 3 + 6)).sub(V(...pos.slice(o * 3, o * 3 + 3))), v = V(...pos.slice(o * 3 + 6, o * 3 + 9)).sub(V(...pos.slice(o * 3, o * 3 + 3))), front = u.cross(v).dot(hits[i].n) > 0; idx.push(...(front ? [o, o + 1, o + 2, o + 1, o + 3, o + 2] : [o, o + 2, o + 1, o + 1, o + 2, o + 3])); }
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); s.setIndex(idx); const start = a.mat.length; b.geo(s, 'head', color, 3); for (let i = start; i < a.mat.length; i++) a.fo[i * 4 + 2] = .18;
  return hits.length;
}
/** the path of a lock that leaves a whorl at azimuth az (0 = towards the face), turns about it as it runs `far` degrees over the skull and lifts at the point */
export function arc(whorl, az, turn, far, { r = 1.07, up = 0, from = 3, n = 6 } = {}) {
  const W = V(...whorl).normalize(), F = V(0, 0, 1).addScaledVector(W, -W.z).normalize(), S = V().crossVectors(W, F);
  return Array.from({ length: n + 1 }, (_, q) => { const t = q / n, f = lerp(from, far, t) * DEG, a = (az + turn * t * t) * DEG; return on(W.clone().multiplyScalar(Math.cos(f)).addScaledVector(F, Math.sin(f) * Math.cos(a)).addScaledVector(S, Math.sin(f) * Math.sin(a)), r + .08 * Math.sin(Math.PI * t * .9) + up * t * t * t); });
}
/** locks that leave one whorl. rows: [polar angle of the points from the whorl, count, half-width, lift of the point, turn in degrees, first azimuth] */
export function swirl(b, color, whorl, rows, { seed = 3, skip } = {}) {
  const g = rng(seed);
  rows.forEach(([far, n, w, up, turn, a0 = 0], r) => { for (let i = 0; i < n; i++) if (!skip?.(far, ((a0 + i * 360 / n + turn) % 360 + 540) % 360 - 180)) b.lock({ path: arc(whorl, a0 + i * 360 / n + (g() - .5) * 12, turn, far * (i % 2 ? .86 : 1.08), { up }), w: w * (.9 + g() * .22), color, tip: color, c: HC, th: .2, thTip: .26, seg: 24, belly: .46, root: .3, sharp: .9, puff: .85, ridge: .15, clean: 1, st: r * 7 + i }); });
}
const hairMesh = b => { const a = b.a, I = []; for (let t = 0; t < a.idx.length; t += 3) if (a.mat[a.idx[t]] === 3) I.push(a.idx[t], a.idx[t + 1], a.idx[t + 2]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3)); g.setIndex(I); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); };
/** a curved blade of another colour, pointed at both ends, laid on whatever hair is under its path: each point is dropped onto the hair along the line to the middle of the head */
export function blade(b, color, path, w, { lift = .03, max = 1.45 } = {}) {
  const mesh = hairMesh(b), ray = new THREE.Raycaster(), line = new THREE.CatmullRomCurve3(path, false, 'centripetal'), n = 14, C = V(...HC);
  const D = Array.from({ length: n + 1 }, (_, i) => un(line.getPoint(i / n)).normalize()), R = D.map(d => { ray.set(on(d, 2.4), C.clone().sub(on(d, 2.4)).normalize()); const h = ray.intersectObjects([mesh]).find(h => un(h.point).length() < max); return h ? un(h.point).length() : 1.12; });
  mesh.geometry.dispose(); const at = i => R[Math.max(0, Math.min(n, i))], top = R.map((r, i) => Math.max(r, at(i - 1), at(i + 1))), P = D.map((d, i) => on(d, (top[Math.max(0, i - 1)] + 2 * top[i] + top[Math.min(n, i + 1)]) / 4 + lift));
  b.lock({ path: P, w, color, tip: color, c: HC, th: .2, thTip: .2, seg: 28, belly: .42, root: .1, sharp: .9, puff: .85, ridge: 0, clean: 1 });
}
/** marks every hair vertex added by fn as sheet hair: cel.js shades it flat, the way the drawing does */
export function sheetHair(b, fn) { const o = b.a.mat.length; fn(); for (let i = o; i < b.a.mat.length; i++) if (b.a.mat[i] === 3) b.a.fo[i * 4 + 3] = .75; }
