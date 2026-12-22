// Hair: locks placed by hand or measured on the character sheet.
import { HC, scalp } from './tailor.js';
import { V, lerp, clamp, DEG } from '../../src/core/math.js';
const HR = [.112, .112, .122], C0 = V(...HC);
const onSkull = (N, r) => V(HC[0] + N.x * HR[0] * r, HC[1] + N.y * HR[1] * r, HC[2] + N.z * HR[2] * r);
/** Fringe locks by hand. [rootAz, rootEl, tipX, tipY, width, bulge, sway] */
export function fringe(b, color, list, zf = .152) {
  for (const [az, el, tx, ty, w, bu = .045, cx = 0] of list) { const { p, N } = scalp(az * .8, Math.min(84, el + 14), .97), z = zf - tx * tx * 4.2 - Math.max(0, 1.62 - ty) * .15, E = V(tx, ty, z), m1 = p.clone().addScaledVector(N, bu + .008), m2 = E.clone().add(V((p.x - tx) * .3 + cx, (p.y - ty) * .42, .02)); b.lock({ path: [p, m1, m2, E], w: w * 1.2, color, tip: color, c: HC, th: .22, seg: 18, belly: .46, sharp: .72, puff: .9 }); }
}
/** One free lock through given points. */
export const strandlock = (b, color, tip, path, w, o = {}) => b.lock({ path, w, color, tip, c: HC, th: .36, seg: 18, belly: .45, puff: .6, sharp: .8, ...o });
/** Hair measured on the character sheet. left/right: silhouette tips [x%, y%, width?] read off the front drawing; k: metres per pixel; at: [centre x%, eye line y%]; size: drawing in px.
 *  The same profile is swept round the head so every camera angle keeps the drawn silhouette. */
export function traced(b, R, color, tip, { left, right, at, size, k, w = .056, back = [128, 166], front = [48], grow = 1.52, th = .8 }) {
  const P = l => l.map(([x, y, q = 1]) => ({ r: Math.abs(x - at[0]) / 100 * size[0] * k, y: 1.627 + (at[1] - y) / 100 * size[1] * k, q })), Lp = P(left), Rp = P(right);
  const lay = (pr, az, j, wk) => pr.forEach((o, i) => {
    const a = (az + (j ? (R() - .5) * 16 : 0)) * DEG, f = j ? .93 + R() * .1 : 1, C = V(HC[0], HC[1], HC[2]), T = V(Math.sin(a) * o.r * f, o.y + (j ? (R() - .5) * .02 : 0), Math.cos(a) * o.r * f * 1.05 + HC[2]).sub(C).multiplyScalar(grow).add(C);
    const D = T.clone().sub(C), N = V(D.x / HR[0], D.y / HR[1], D.z / HR[2]).normalize(), up = Math.acos(clamp(N.y, -1, 1)), h = V(N.x, 0, N.z).normalize(), at_ = (t, r) => onSkull(V(h.x * Math.sin(t), Math.cos(t), h.z * Math.sin(t)), r);
    const lean = Math.min(up, 1.0), p0 = at_(up - lean * .95 - .12, .98), p1 = at_(up - lean * .5 - .16, 1.13), p2 = at_(up - .16, 1.1 + .24 * (D.length() / .13 - 1)); const side = V().crossVectors(V(0, 1, 0).addScaledVector(h, .01), h); if (up < .5) side.set(0, 0, 1);
    b.lock({ path: [p0, p1, p2, T], w: w * 1.16 * o.q * wk * (.94 + R() * .12), color, tip, c: HC, th: .3, thTip: th, side: side.toArray(), seg: 22, belly: .44, root: .5, sharp: .92, puff: .95 });
  });
  const mid = (A, B) => A.slice(0, -1).map((o, i) => { const q = A[i + 1]; return { r: (o.r + q.r) / 2 * .97, y: (o.y + q.y) / 2, q: (o.q + q.q) / 2 }; });
  lay(Lp, -90, 0, 1); lay(Rp, 90, 0, 1);
  back.forEach((z, i) => { lay(i % 2 ? Lp : mid(Lp), -z, 1, 1.12); lay(i % 2 ? Rp : mid(Rp), z, 1, 1.12); });
  front.forEach(z => { const hi = l => l.filter(o => o.y > 1.735); lay(hi(mid(Lp)), -z, 1, 1.05); lay(hi(mid(Rp)), z, 1, 1.05); });
}
