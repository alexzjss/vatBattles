// Long waved hair tied high (the two swordsmen of the tutorial): thick S-shaped locks with curled ends, soft everywhere, nothing in spikes.
// vol pulls the whole mass in towards the head (1 = the full drawing).
import { THREE, V, smooth, lerp } from './tailor.js';
import { strandlock } from './hair.js';
import { settle } from './ato1.js';

/** the painter of waved locks: wave(points, half-width, opts) */
export function waver(b, { hair, red, vol = 1 }) {
  const c0 = new THREE.Color(), c1 = new THREE.Color(), cc = new THREE.Color(), pull = .4 + .6 * vol; let id = 0;
  /** beyond the line of the cheeks, behind the neck and above the crown, the drawing is drawn in */
  const fit = ([x, y, z]) => V(Math.abs(x) > .10 ? Math.sign(x) * (.10 + (Math.abs(x) - .10) * vol) : x, y > 1.80 ? 1.80 + (y - 1.80) * vol : y, z < -.10 ? -.10 + (z + .10) * vol : z);
  return (pts, w, { amp = .020, freq = 1.7, ph = (id % 3) * .45, curl = .030, from = hair, to = red, y0 = 1.52, y1 = 1.10, th = .34, hang = 1 } = {}) => {
    const base = new THREE.CatmullRomCurve3(pts.map(fit)), N = 22, path = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, q = base.getPoint(t), T = base.getTangent(t), out = V(q.x, 0, q.z).normalize(), S = V().crossVectors(T, out).normalize();
      if (S.x < 0) S.negate();
      q.addScaledVector(S, Math.sin(t * freq * 6.2832 + ph) * amp * pull * smooth(.08, .45, t));
      q.addScaledVector(out, Math.cos(t * freq * 6.2832 + ph) * amp * pull * .55 * smooth(.2, .6, t));
      const e = smooth(.76, 1, t); q.addScaledVector(out, curl * pull * e); q.y += curl * 1.1 * e * e; q.addScaledVector(S, curl * .6 * pull * e * e * (id % 2 ? 1 : -1));
      path.push(q);
    }
    const n0 = b.a.mat.length; strandlock(b, from, from, path, w * pull, { th, thTip: .55, seg: 36, belly: .52, root: .6, sharp: .78, puff: .85, ridge: .45, clean: 1, st: id++ });
    c0.set(from); c1.set(to); for (let v = n0; v < b.a.mat.length; v++) { cc.copy(c0).lerp(c1, smooth(y0, y1, b.a.pos[v * 3 + 1])); b.a.col[v * 3] = cc.r; b.a.col[v * 3 + 1] = cc.g; b.a.col[v * 3 + 2] = cc.b; }
    if (hang) settle(b, n0);
  };
}

/** the locks that fall from the parting and the cord: sides, nape, tail. ember: the brighter tip of some */
export function tied(wave, { red, ember }) {
  for (const s of [1, -1]) {
    // parted in the middle: a short wave off the parting that clears the eyes, and a long one outside the cheek
    wave([[s * .006, 1.756, .108], [s * .064, 1.764, .138], [s * .112, 1.718, .128], [s * .134, 1.660, .100], [s * .162, 1.610, .086]], .036, { amp: .008, freq: 1.3, curl: .022, hang: 0, th: .3, y0: 1.66, y1: 1.56 });
    wave([[s * .004, 1.770, .086], [s * .100, 1.772, .092], [s * .152, 1.690, .062], [s * .148, 1.570, .066], [s * .176, 1.450, .090], [s * .160, 1.350, .132]], .048, { amp: .018, freq: 1.6, curl: .032, hang: 0, th: .36, y0: 1.56, y1: 1.36 });
    wave([[s * .030, 1.790, .040], [s * .135, 1.750, .030], [s * .175, 1.630, .010], [s * .168, 1.500, .035], [s * .205, 1.380, .040], [s * .185, 1.270, .090]], .056, { amp: .022, freq: 1.7, curl: .038, y0: 1.54, y1: 1.28, to: s > 0 ? ember : red });
    wave([[s * .040, 1.795, -.030], [s * .150, 1.740, -.050], [s * .185, 1.600, -.060], [s * .180, 1.450, -.075], [s * .225, 1.320, -.070], [s * .210, 1.210, -.050]], .058, { amp: .026, freq: 1.8, curl: .042, y0: 1.52, y1: 1.22 });
    // under the tail, down to the back
    wave([[s * .050, 1.720, -.090], [s * .130, 1.580, -.140], [s * .120, 1.430, -.170], [s * .175, 1.300, -.170], [s * .160, 1.170, -.170]], .060, { amp: .028, freq: 1.8, curl: .040 });
  }
  wave([[0, 1.730, -.100], [.02, 1.580, -.160], [-.02, 1.430, -.185], [.02, 1.270, -.185], [0, 1.130, -.190]], .068, { amp: .022 });
  // the tail: thick locks out of the cord, rising, arching over and falling as one waved mass
  // [across, height of the arch, depth of the arch, end height, depth at the end, half-width]
  for (const [x, top, back, ey, ez, w, to] of [
    [-.050, 1.811, -.200, 1.30, -.230, .056], [.050, 1.813, -.205, 1.26, -.235, .056, ember],
    [-.030, 1.829, -.235, 1.08, -.280, .068], [.030, 1.831, -.240, 1.04, -.285, .070],
    [.000, 1.843, -.270, .92, -.300, .076, ember], [-.075, 1.813, -.270, .98, -.265, .064], [.078, 1.811, -.265, 1.02, -.260, .064],
    [-.020, 1.825, -.320, 1.14, -.330, .066], [.025, 1.823, -.325, 1.20, -.335, .062, ember],
    [-.110, 1.800, -.225, 1.14, -.215, .052, ember], [.112, 1.802, -.230, 1.10, -.220, .052],
    [.000, 1.849, -.210, 1.38, -.360, .054], [-.045, 1.800, -.330, 1.00, -.335, .056], [.048, 1.800, -.330, .96, -.340, .056],
  ]) wave([[x * .25, 1.790, -.100], [x * .9, top, back + .020], [x * 1.55, top - .12, back - .060], [x * 1.45, lerp(1.62, ey, .28), ez - .04], [x * 1.85, lerp(1.62, ey, .66), ez + .005], [x * 1.55, ey, ez - .02]], w, { amp: .026, freq: 1.8, curl: .045, to: to || red, y0: 1.48, y1: 1.04 });
  // the body of the tail, filling under the arch so no gap shows between it and the head
  for (const [x, ey, ez, to] of [[-.055, 1.22, -.215], [.000, 1.12, -.235, ember], [.055, 1.24, -.215], [-.100, 1.34, -.180], [.100, 1.32, -.180]])
    wave([[x * .2, 1.785, -.105], [x * .8, 1.770, -.195], [x * 1.3, 1.640, -.215], [x * 1.4, 1.500, ez + .010], [x * 1.6, 1.360, ez - .010], [x * 1.5, ey, ez]], .064, { amp: .024, freq: 1.7, curl: .040, to: to || red, y0: 1.46, y1: 1.14 });
  // the fringe: waves that leave the parting, cross the brow and curl away, and width at the cheeks
  for (const s of [1, -1]) {
    wave([[s * .002, 1.766, .112], [s * .030, 1.752, .152], [s * .058, 1.704, .160], [s * .092, 1.672, .146], [s * .122, 1.656, .120]], .028, { amp: .008, freq: 1.2, curl: .022, hang: 0, th: .26, y0: 1.70, y1: 1.62 });
    wave([[s * .080, 1.740, .060], [s * .175, 1.670, .040], [s * .190, 1.560, .040], [s * .225, 1.460, .045], [s * .215, 1.380, .075]], .044, { amp: .018, freq: 1.5, curl: .040, hang: 0, th: .34, y0: 1.54, y1: 1.40 });
  }
}
