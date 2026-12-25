import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, collar, skinPart, hairFit, trousers, DEG } from '../kit/tailor.js';
import { sheet, strips, hood, capelet, claws } from '../kit/l1.js';
import { wrapArm, wrapShin, panel } from '../kit/ato1.js';
import { noFace } from '../kit/prologo.js';
import { tear, grime } from '../kit/l2a.js';
// The Renegade of the Shadows (202, number sixty-one of the glossary): tall and far too thin, a black cloak torn into tongues, a deep hood with
// nothing in it but two pale points, long black hands. From the knees and the hem the body comes apart into smoke (characters/l2a/smoke.js).
export default () => {
  const A = avatar({ ...ADULT, build: .12, muscle: null, headK: .88, neckK: 1.05, wide: .012, armL: 1.30, hand: 1.30, footK: .90, arm: prof([0, .92], [.3, .78], [.5, .72], [.7, .82], [1, .66]), leg: prof([0, .86], [.3, .72], [.5, .64], [.68, .60], [1, .42]), X: prof([1.0, .80], [1.15, .72], [1.32, 1.02], [1.5, .98]), Z: prof([1.0, .80], [1.2, .76], [1.4, .90]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A); A.fm.Mo = {};
  const black = '#0e0c13', black2 = '#07060a', cloak = '#221d2e', cloak2 = '#0e0c14', wrap = '#332d42', pale = '#cfe4ff';
  // the body is shadow: wound tight in black, the hands bare and darker
  b.mesh(body.clip((x, y) => min(y - .10, ny + .06 - y))._relax(4), { color: black, mat: 0, colorFn: (x, y, z, c) => (grime(x, y * 2, z) > .42 ? c.set(wrap) : c) });
  claws(b, A, black2, .085, .009);
  wrapArm(b, A, 'L', ex + .03, wx - .03, wrap, .007); wrapArm(b, A, 'R', ex + .09, wx - .02, wrap, .007);
  // the cloak: a short cape over the shoulders, long tongues behind and to the sides, open in front
  capelet(b, A, { color: cloak, inner: cloak2, drop: .30, rag: .085, out: .11 });
  const w = (x, y) => { const k = smooth(1.0, .45, y) * .55, s = smooth(-.10, .10, x), up = smooth(.98, 1.35, y); return up > 0 ? { hips: (1 - up) * .5, chest: up, mid: (1 - up) * .5 } : { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
  for (let i = 0; i < 11; i++) { const a0 = lerp(62, 298, i / 10) * DEG, back = max(0, -Math.cos(a0)), end = .55 - .34 * back + .12 * ((i * 7) % 4) / 3;
    sheet(b, (u, v) => { const y = lerp(1.38, end, v), r = lerp(.115, .235, Math.pow(v, .6)) + .02 * Math.sin(v * 7 + i), wd = .20 * (v < .66 ? 1 : lerp(1, .05, (v - .66) / .34)), a = a0 + (u - .5) * 2 * wd + .06 * Math.sin(v * 5 + i * 2); return [Math.sin(a) * r * 1.12, y, Math.cos(a) * r * .90 - .02 * smooth(1.0, 1.3, y)]; }, 5, 14, { color: cloak, inner: cloak2, bone: w }); }
  strips(b, { color: cloak, inner: cloak2, n: 7, r0: .135, r1: .200, y0: .98, y1: .42, seed: 12, wide: .34 });
  b.mesh(waist(A, .955, 1.02, .022), { color: wrap, th: .008, mat: 0 });
  hood(b, A, { color: cloak, inner: '#030206', r: .170, reach: .180, cy: 1.680 });
  hairFit(b, A.fm.k, () => {
    b.geo(new THREE.SphereGeometry(1, 24, 18), 'head', black2, 0, T(0, 1.650, -.004, 0, 0, 0, [.092, .122, .098]));
    for (const s of [1, -1]) b.geo(new THREE.SphereGeometry(1, 12, 8), 'head', pale, 7, T(s * .030, 1.662, .093, 0, s * .3, s * .22, [.014, .0052, .005]));
  });
  return { id: 'renegado', A, b, scale: 1.09, lift: .06, sho: sx + .01, capScale: 1.15, weapon: null, face: { skin: black, lash: black, brow: black, eye: { col: black, dark: black, light: black }, iris: .4 }, cloth: [panel('tail', { a: 180, w: .22, y: 1.18, len: .80, r: .19, color: cloak, inner: cloak2, taper: -.55, bone: 'mid', grav: 5 })] };
};
