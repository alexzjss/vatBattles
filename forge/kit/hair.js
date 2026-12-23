// Hair: locks placed by hand or measured on the character sheet.
import { HC, scalp, rng } from './tailor.js';
import * as THREE from 'three';
import { V, lerp, clamp, smooth, DEG } from '../../src/core/math.js';
const HR = [.112, .112, .122], C0 = V(...HC);
const onSkull = (N, r) => V(HC[0] + N.x * HR[0] * r, HC[1] + N.y * HR[1] * r, HC[2] + N.z * HR[2] * r);
/** Fringe locks by hand. [rootAz, rootEl, tipX, tipY, width, bulge, sway] */
export function fringe(b, color, list, zf = .152) {
  for (const [az, el, tx, ty, w, bu = .045, cx = 0] of list) { const { p, N } = scalp(az * .8, Math.min(84, el + 14), .97), z = zf - tx * tx * 4.2 - Math.max(0, 1.62 - ty) * .15, E = V(tx, ty, z), m1 = p.clone().addScaledVector(N, bu + .008), m2 = E.clone().add(V((p.x - tx) * .3 + cx, (p.y - ty) * .42, .02)); b.lock({ path: [p, m1, m2, E], w: w * 1.32, color, tip: color, c: HC, th: .2, seg: 20, belly: .5, sharp: .78, puff: .62 }); }
}
/** One free lock through given points. */
export const strandlock = (b, color, tip, path, w, o = {}) => b.lock({ path, w, color, tip, c: HC, th: .36, seg: 18, belly: .45, puff: .45, sharp: .8, ...o });
/** One big clump: a ridged blade with a smaller lock splitting off near the end, the way ink artists fork a tip. */
export function clump(b, R, path, w, color, tip, { fork = 1, th = .34, thTip = .8, belly = .42, side, puff = .5 } = {}) {
  const [p, a, c, e] = path, o = { color, tip, c: HC, th, thTip, side, seg: 22, belly, root: .55, sharp: .86, puff }; b.lock({ path, w, ...o });
  if (fork) { const d = e.clone().sub(c), s = V().crossVectors(d, e.clone().sub(V(...HC))).normalize().multiplyScalar(w * (R() < .5 ? -1 : 1)), q = .62 + R() * .16; b.lock({ path: [p.clone().addScaledVector(s, .35), a.clone().addScaledVector(s, .55), c.clone().addScaledVector(s, .95), c.clone().addScaledVector(d, q).addScaledVector(s, 1.25)], w: w * .6, ...o }); }
}
/** Hair measured on the character sheet. left/right: silhouette tips [x%, y%, width?] read off the front drawing; k: metres per pixel; at: [centre x%, eye line y%]; size: drawing in px.
 *  Few, large clumps leave a whorl at the crown and sweep back (sweep: degrees); the drawn silhouette holds from every side because its profile is carried round the head. */
export function traced(b, R, color, tip, { left, right, at, size, k, w = .056, back = [132, 180], front = [46], grow = 1.52, th = .8, sweep = 16, puff = .5 }) {
  const P = l => l.map(([x, y, q = 1]) => ({ r: Math.abs(x - at[0]) / 100 * size[0] * k, y: 1.627 + (at[1] - y) / 100 * size[1] * k, q })), Lp = P(left), Rp = P(right), C = V(...HC);
  const at_ = (h, t, r) => onSkull(V(h.x * Math.sin(t), Math.cos(t), h.z * Math.sin(t)), r), dir = a => V(Math.sin(a * DEG), 0, Math.cos(a * DEG));
  const lay = (pr, az, wk, free, len = 1) => pr.forEach((o, i) => {
    const sg = Math.sign(az) || 1, turn = sweep * (.4 + .6 * clamp((o.y - 1.6) / .2)) * (free ? 1 : .7), a0 = az - sg * turn * (free ? .6 : 1.1) + (free ? (R() - .5) * 14 : 0), a1 = az + sg * turn * .8, f = free ? [1.06, .84, .97, .9][i % 4] * len : 1;
    const h1 = dir(a1), T = V(h1.x * o.r * f, o.y, h1.z * o.r * f * 1.05 + HC[2]).sub(C).multiplyScalar(grow).add(C), D = T.clone().sub(C), N = V(D.x / HR[0], D.y / HR[1], D.z / HR[2]).normalize(), up = Math.acos(clamp(N.y, -1, 1)), h0 = dir(a0), hm = dir((a0 + a1) / 2), lean = Math.min(up, free ? 1.8 : 1.15), ex = Math.max(0, lean - 1.15);
    const p0 = at_(h0, up - lean * .95 - .14, .96), p1 = at_(h0, up - lean * .5 - .16, 1.15 + ex * .45), p2 = at_(hm, up - .13, 1.12 + ex * .2 + .3 * (D.length() / .13 - 1)), side = V().crossVectors(V(0, 1, 0).addScaledVector(h1, .01), h1); if (up < .5) side.set(0, 0, 1);
    clump(b, R, [p0, p1, p2, T], w * o.q * wk * (.92 + R() * .2), color, tip, { side: side.toArray(), thTip: th, puff, fork: free || i % 2 });
  });
  const thin = l => l.filter((_, i) => i % 2 === 1).map((o, i, a) => ({ ...o, q: o.q * (i ? 1.1 : 1) }));
  lay(Lp, -90, 1.3, 0); lay(Rp, 90, 1.3, 0);
  back.forEach(z => { if (z >= 178) lay(thin(Lp).map((o, i) => ({ ...o, r: (o.r + (Rp[i * 2 + 1] || Rp[Rp.length - 1]).r) / 2 })), 180, 2.0, 1); else { lay(thin(Lp), -z, 1.75, 1); lay(thin(Rp), z, 1.75, 1, .95); } });
  front.forEach(z => { const hi = l => thin(l.filter(o => o.y > 1.72)); lay(hi(Lp), -z, 1.55, 1, .95); lay(hi(Rp), z, 1.55, 1); });
}

/** Long locks that all leave one whorl at the crown, run over the skull and lift off near the end.
 *  rows: [polar angle of the tip from the crown, count, reach (skull radii), width, lift, from azimuth, to azimuth]. Azimuth 0 = face, 180 = nape. */
export function whorl(b, R, color, tip, rows, { tilt = 30, swirl = 14, zz = 0 } = {}) {
  const t0 = tilt * DEG, P = V(0, Math.cos(t0), -Math.sin(t0)), F = V(0, Math.sin(t0), Math.cos(t0)), C = V(...HC), dir = (phi, az) => P.clone().multiplyScalar(Math.cos(phi)).addScaledVector(F, Math.sin(phi) * Math.cos(az)).add(V(Math.sin(phi) * Math.sin(az), 0, 0));
  for (const [phi, n, reach, w, up, a0 = -180, a1 = 180] of rows) for (let i = 0; i < n; i++) {
    const full = a1 - a0 >= 360, az = (lerp(a0, a1, full ? (i + .5) / n : n < 2 ? .5 : i / (n - 1)) + (R() - .5) * 200 / n * .35) * DEG, ph = (phi + (R() - .5) * 9) * DEG, k = [1, .86, 1.12, .93, 1.05][i % 5], sw = swirl * DEG * (i % 2 ? 1 : -.5), T = onSkull(dir(ph, az), reach * k).add(V(0, up, 0)), path = [];
    for (let q = 0; q <= 7; q++) { const t = q / 7, f = lerp(.16, ph, Math.pow(t, .85)), s = Math.pow(smooth(.25, 1, t), 1.35), p = onSkull(dir(f, az + sw * (1 - t)), 1.0 + .13 * Math.sin(Math.PI * Math.min(1, t * 1.25))); path.push(p.lerp(T, s)); }
    b.lock({ path, w: w * (.9 + R() * .25), color, tip, c: HC, th: .34, thTip: .6, seg: 28, belly: .40, root: .4, sharp: 1.12, puff: .3, st: R() * 9 });
    if (i % 2) { const s = V().crossVectors(P, dir(ph, az)).normalize().multiplyScalar(w * (R() < .5 ? -1 : 1)); b.lock({ path: path.map((p, q) => p.clone().addScaledVector(s, .2 + q * .13)).map((p, q, a) => q === 7 ? a[6].clone().lerp(p, .55) : p), w: w * .55, color, tip, c: HC, th: .34, thTip: .6, seg: 26, belly: .42, root: .4, sharp: 1.12, puff: .3, st: R() * 9 }); }
  }
}
/** Broad front locks: [root x, root y, tip x, tip y, width, bulge, bend]; they start behind the hairline and hang in front of the face. */
export function curtain(b, color, tip, list, z0 = .15) {
  for (const [rx, ry, tx, ty, w, bu = .03, cx = 0, dz = 0] of list) { const N = V((rx - HC[0]) / HR[0], (ry - HC[1]) / HR[1], 0); N.z = Math.sqrt(Math.max(.02, 1 - N.x * N.x - N.y * N.y)); const back = onSkull(V(N.x * .8, N.y + .35, N.z * .35).normalize(), 1.02), p = onSkull(N.normalize(), 1.08), e = V(tx, ty, z0 + dz - tx * tx * 4.4); const m = p.clone().lerp(e, .45).add(V(cx, .012, bu));
    b.lock({ path: [back, p.add(V(0, .012, .012)), m, e], w, color, tip, c: HC, th: .2, thTip: .3, seg: 26, belly: .52, root: .5, sharp: .95, puff: .3 }); }
}
/** One mass of hair with a jagged edge: a full shell, then short wide wedges lying on it. rows: [elevation, azimuths, length, half-width, lift, up, back]; azimuth 0 = front; [az] = one side only. */
export function mane(b, color, tip, rows, { seed = 5, k = 1.13 } = {}) {
  const g = rng(seed), j = () => g() - .5; const s = new THREE.SphereGeometry(1, 28, 20); s.scale(HR[0] * k, HR[1] * k * 1.02, HR[2] * k * .97); s.translate(HC[0], HC[1] + .006, HC[2] - .012); const P = s.attributes.position, I = s.index.array, keep = []; for (let i = 0; i < I.length; i += 3) { let ok = 1; for (let q = 0; q < 3; q++) { const x = P.getX(I[i + q]), y = P.getY(I[i + q]) - HC[1], z = P.getZ(I[i + q]) - HC[2]; if (z > .02 && y < .062 || y < -.085 || z > -.035 && y < -.01) ok = 0; } if (ok) keep.push(I[i], I[i + 1], I[i + 2]); } s.setIndex(keep); b.geo(s, 'head', color, 3);
  rows.forEach(([el, azs, L, w, lift, up, bk], r) => { for (const a0 of azs) for (const sd of Array.isArray(a0) || a0 % 180 === 0 ? [1] : [1, -1]) {
    const az = (+a0 * sd + j() * 10) * DEG, e = (el + j() * 8) * DEG, d = V(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)), len = L * (1 + j() * .4);
    const flow = V(d.x * .35, up + j() * .25, -bk + d.z * .25), tan = flow.addScaledVector(d, -flow.dot(d)).normalize(), root = d.clone().addScaledVector(tan, -.75).normalize(), p0 = onSkull(root, k * .96), p1 = onSkull(d.clone().addScaledVector(tan, -.2).normalize(), k * 1.05), p2 = onSkull(d.clone().addScaledVector(tan, .35).normalize(), k * 1.1).addScaledVector(d, len * lift * .4), p3 = p2.clone().addScaledVector(tan, len).addScaledVector(d, len * lift);
    b.lock({ path: [p0, p1, p2, p3], w: w * (.9 + g() * .25), color, tip, c: HC, th: .26, thTip: .45, seg: 22, belly: .5, root: .8, sharp: .92, puff: 1, ridge: .25, st: r * 3 + g() * 9 });
  } });
}
/** A round crown of flame-shaped locks, the same jagged outline from every side: each lock lies on its neighbours, then its end turns out and flicks up.
 *  rows: [elevation, from azimuth, to azimuth, count, length, half-width, rise, flick, up, back]. Azimuth 0 = face, 180 = nape; to > 180 goes round the back.
 *  rise: how far the end leaves the head (0 lies flat, 1 stands). up, back: which way the row flows. */
export function halo(b, color, tip, rows, { seed = 5, k = 1.16 } = {}) {
  const g = rng(seed), j = () => g() * 2 - 1, s = new THREE.SphereGeometry(1, 28, 20), P = s.attributes.position, I = s.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) { let ok = 1; for (let q = 0; q < 3; q++) { const x = P.getX(I[i + q]), y = P.getY(I[i + q]), z = P.getZ(I[i + q]); if (z > .12 ? y < .62 : z > -.3 ? y < .12 : y < -.55) ok = 0; } if (ok) keep.push(I[i], I[i + 1], I[i + 2]); }
  s.setIndex(keep); s.scale(HR[0] * k, HR[1] * k, HR[2] * k); s.translate(...HC); b.geo(s, 'head', color, 3);
  rows.forEach(([el, a0, a1, n, L, w, rise, flick, uy, bk], r) => { for (let i = 0; i < n; i++) {
    const az = (lerp(a0, a1, n < 2 ? .5 : i / (n - 1)) + j() * (a1 - a0) / n * .2) * DEG, e = (el + j() * 6) * DEG, d = V(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)), len = L * (1 + j() * .16) * (i % 2 ? .86 : 1.08);
    const flow = V(d.x * .8 + j() * .18, uy + j() * .15, d.z * .3 - bk), tan = flow.addScaledVector(d, -flow.dot(d)).normalize(), at = (t, q) => onSkull(d.clone().addScaledVector(tan, t).normalize(), q);
    const p0 = at(-.85, k * .95), p1 = at(-.2, k * 1.10), p2 = at(.32, k * 1.13).addScaledVector(d, len * rise * .22), p3 = p2.clone().addScaledVector(tan, len * (1 - rise * .4)).addScaledVector(d, len * rise).add(V(0, flick, 0));
    b.lock({ path: [p0, p1, p2, p3], w: w * (.9 + g() * .24), color, tip, c: HC, th: .36, thTip: .55, seg: 24, belly: .5, root: .7, sharp: .95, puff: .75, ridge: .35, st: r * 3 + g() * 9 });
  } });
}
/** Front volume: big tufts that rise off the hairline, arch forward clear of the forehead and drop in a point. list: [root azimuth, tip x, tip y, half-width, arch, sway] */
export function forelock(b, color, tip, list, { z = .172 } = {}) {
  for (const [az, tx, ty, w, arch = .06, sw = 0] of list) {
    const a = az * DEG, d = (e, r) => onSkull(V(Math.sin(a) * Math.cos(e * DEG), Math.sin(e * DEG), Math.cos(a) * Math.cos(e * DEG)), r);
    const e = V(tx, ty, z - tx * tx * 5), p0 = d(82, 1.0), p1 = d(62, 1.12 + arch * 4), p2 = V(lerp(p1.x, tx, .55) + sw, lerp(p1.y, ty, .42), Math.max(p1.z, e.z) + arch * .55);
    b.lock({ path: [p0, p1, p2, e], w, color, tip, c: HC, th: .42, thTip: .5, seg: 24, belly: .5, root: .7, sharp: .9, puff: .55, ridge: .5, st: az });
  }
}
/** Hair that lies on the head: locks leave one pole and run over the skull like roof tiles, only their points lift off.
 *  Pole at the crown (tilt ~25) gives a natural mop; pole at the hairline (tilt ~-60) gives hair combed straight back.
 *  rows: [start angle from the pole, count, run in degrees, half-width, lift of the point, flick up(+)/down(-)]. brow: lowest front height a lock may reach. */
export function lay(b, color, tip, rows, { seed = 5, tilt = 25, swirl = 18, k = 1.09, brow = .42, side = -.12, nape = -.72, sharp = 1.05 } = {}) {
  const g = rng(seed), j = () => g() * 2 - 1, t0 = tilt * DEG, P = V(0, Math.cos(t0), -Math.sin(t0)), F = V(0, Math.sin(t0), Math.cos(t0)), dir = (f, a) => P.clone().multiplyScalar(Math.cos(f)).addScaledVector(F, Math.sin(f) * Math.cos(a)).add(V(Math.sin(f) * Math.sin(a), 0, 0));
  const bad = n => n.z > .3 ? n.y < brow + Math.abs(n.x) * -.25 : n.z > -.25 ? n.y < side : n.y < nape;
  { const s = new THREE.SphereGeometry(1, 28, 20), Q = s.attributes.position, I = s.index.array, keep = []; for (let i = 0; i < I.length; i += 3) { let ok = 1; for (let q = 0; q < 3; q++) { const n = V(Q.getX(I[i + q]), Q.getY(I[i + q]), Q.getZ(I[i + q])); if (n.z > .3 ? n.y < brow + .06 : n.z > -.25 ? n.y < side + .1 : n.y < nape + .1) ok = 0; } if (ok) keep.push(I[i], I[i + 1], I[i + 2]); } s.setIndex(keep); s.scale(HR[0] * k * .99, HR[1] * k * .99, HR[2] * k * .99); s.translate(...HC); b.geo(s, 'head', color, 3); }
  rows.forEach(([f0, n, run, w, lift, flick], r) => { for (let i = 0; i < n; i++) {
    const a = ((i + .5 * (r % 2)) / n * 360 + j() * 90 / n) * DEG, s0 = (f0 + j() * 4) * DEG; let L = run * (1 + j() * .18) * DEG; const sw = swirl * DEG * (.7 + g() * .6), at = t => dir(s0 + L * t, a + sw * t);
    let q = 0; while (bad(at(1)) && q++ < 14) L *= .9; if (bad(at(1)) || L < 14 * DEG) continue; const m = L / (run * DEG), path = []; for (let e = 0; e <= 5; e++) { const t = e / 5, z = Math.pow(t, 2.2); path.push(onSkull(at(t), k * (.97 + .09 * Math.sin(Math.PI * Math.min(1, t * 1.15))) + lift * m * z).add(V(0, flick * m * z * t, 0))); }
    b.lock({ path, w: w * (.88 + g() * .28), color, tip, c: HC, th: .24, thTip: .4, seg: 18, belly: .5, root: .6, sharp, puff: .9, ridge: .3, st: r * 3 + g() * 9 });
  } });
}
/** Fringe that lies on the forehead with a small gap: [root azimuth, tip x, tip y, half-width, arch, sway] */
export function fall(b, color, tip, list, { z = .152, k = 1.09 } = {}) {
  for (const [az, tx, ty, w, arch = .012, sw = 0, up = 74] of list) {
    const a = az * DEG, d = (e, r) => onSkull(V(Math.sin(a) * Math.cos(e * DEG), Math.sin(e * DEG), Math.cos(a) * Math.cos(e * DEG)), r), e = V(tx, ty, z - tx * tx * 4.6), p0 = d(up, k * .98), p1 = d(up - 24, k * 1.08 + arch * 3), p2 = V(lerp(p1.x, tx, .55) + sw, lerp(p1.y, ty, .5), Math.max(p1.z, e.z) * .5 + e.z * .5 + arch);
    b.lock({ path: [p0, p1, p2, e], w, color, tip, c: HC, th: .3, thTip: .4, seg: 22, belly: .5, root: .7, sharp: .85, puff: .6, ridge: .4, st: az });
  }
}
/** Keep the hair and its volume, only bring down how high the points reach: everything above y0 is pressed by k (1 = untouched). Call it after the locks. */
export function lower(b, k, y0 = 1.77) { const { pos, mat } = b.a; for (let i = 0; i < mat.length; i++) if (mat[i] === 3 && pos[i * 3 + 1] > y0) pos[i * 3 + 1] = y0 + (pos[i * 3 + 1] - y0) * k; }
/** Hair in big curved locks, the heroes' style. Every lock leaves the skull, follows one flow over it, lifts off and bends into a hook, so neighbours run together and no root line shows.
 *  rows: { el, az: [from, to], n, L: length, w: half-width, rise: how far it leaves the head, dir: [side, up, forward] it flows to, curl: [side, up, forward] added towards the point, fan: how much it spreads sideways, out: how far over the skull it passes, more than 1.07 to lie on a fringe }
 *  Azimuth 0 = face, 180 = nape, over 180 goes round. The first rows are covered by the later ones. */
export function flames(b, color, tip, rows, { seed = 5, k = 1.10 } = {}) {
  const g = rng(seed), j = () => g() * 2 - 1, C = V(...HC), un = p => V((p.x - HC[0]) / HR[0], (p.y - HC[1]) / HR[1], (p.z - HC[2]) / HR[2]); let id = Math.floor(g() * 9);
  for (const { el, az: [a0, a1], n, L, w, rise = .5, dir, curl = [0, 0, 0], fan = .6, out = 1.07, c = color, t: ct = tip } of rows) for (let i = 0; i < n; i++) {
    const a = (lerp(a0, a1, n < 2 ? .5 : i / (n - 1)) + (n > 1 ? j() * (a1 - a0) / n * .16 : 0)) * DEG, e = (el + j() * 4) * DEG, d0 = V(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), len = L * (1 + j() * .12) * (i % 2 ? .88 : 1.08), S = 9, up = 1 + j() * .15;
    let p = onSkull(d0, k * .90); const path = [p.clone()]; let side = null, head = null;
    for (let s = 1; s <= S; s++) {
      const t = s / S, u = un(p), d = u.clone().normalize(), f = V(dir[0] + d.x * fan, dir[1] * up, dir[2] + d.z * fan * .5), tan = f.addScaledVector(d, -f.dot(d)); if (head) tan.add(head.addScaledVector(d, -head.dot(d)).multiplyScalar(1.1)); /* it keeps its heading where the flow runs straight into the head */ head = tan.normalize().clone(); const lift = rise * smooth(.18, .85, t), v = tan.multiplyScalar(1 - lift * .55).addScaledVector(d, lift).add(V(...curl).multiplyScalar(t * t)).normalize();
      side ||= V().crossVectors(v, d).normalize(); p = p.clone().addScaledVector(v, len / S); const q = un(p), r = q.length(), floor = k * lerp(.98, out, Math.min(1, t * 2.5)); if (r < floor) p = onSkull(q.divideScalar(r), floor); path.push(p);
    }
    b.lock({ path, w: w * (.92 + g() * .18), color: c, tip: ct, c: HC, th: .34, thTip: .5, seg: 20, belly: .38, root: .4, sharp: 1, puff: .72, ridge: .25, side: side.toArray(), st: id++, clean: 1 });
  }
}
/** The fringe that goes with flames(): locks that start high under the crown and fall in one curve. list: [root azimuth, root height in degrees, tip x, tip y, half-width, arch, bend sideways, hook at the point] */
export function drape(b, color, tip, list, { z = .150, k = 1.08 } = {}) {
  list.forEach(([az, el, tx, ty, w, arch = .03, sw = 0, hook = 0], i) => {
    const a = az * DEG, d = (e, r) => onSkull(V(Math.sin(a) * Math.cos(e * DEG), Math.sin(e * DEG), Math.cos(a) * Math.cos(e * DEG)), r), e = V(tx, ty, z - tx * tx * 5), p0 = d(el, k * .92), p1 = d(el - 13, k * 1.01 + arch * .6), p2 = d(el - 28, k * 1.03 + arch * 1.5), m = V(lerp(p2.x, tx, .55) + sw, lerp(p2.y, ty, .52), lerp(p2.z, e.z, .5) + arch * .5), n = V(lerp(p2.x, tx, .86) + sw * .55 - hook * .4, lerp(p2.y, ty, .86), e.z + arch * .12);
    b.lock({ path: [p0, p1, p2, m, n, e.add(V(hook * .5, 0, 0))], w, color, tip, c: HC, th: .24, thTip: .4, seg: 24, belly: .46, root: .12, sharp: 1.02, puff: .55, ridge: .3, side: [Math.cos(a), 0, -Math.sin(a)], st: 20 + i * 3, clean: 1 });
  });
}
/** A close layer under the locks that hides the skin. brow: lowest height it reaches at the front, on a unit skull */
export function shell(b, color, { k = 1.05, brow = .60, side = .02, nape = -.66 } = {}) {
  const s = new THREE.SphereGeometry(1, 28, 20), P = s.attributes.position, I = s.index.array, keep = []; for (let i = 0; i < I.length; i += 3) { let ok = 1; for (let q = 0; q < 3; q++) { const x = P.getX(I[i + q]), y = P.getY(I[i + q]), z = P.getZ(I[i + q]); if (z > .25 ? y < brow : z > -.25 ? y < side : y < nape) ok = 0; } if (ok) keep.push(I[i], I[i + 1], I[i + 2]); }
  s.setIndex(keep); s.scale(HR[0] * k, HR[1] * k, HR[2] * k); s.translate(...HC); b.geo(s, 'head', color, 3);
}
