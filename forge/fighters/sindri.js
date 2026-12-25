import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { drape, shell, strandlock } from '../kit/hair.js';
import { sheet, capelet } from '../kit/l1.js';
import { WOMAN } from '../kit/norte.js';
import { dress } from '../kit/dress.js';
import { reach } from '../kit/l2b.js';
// 219, Sindri, the smith who changes shape. Human form: wavy copper hair to the shoulders, a monocle over the left eye on a fine chain, a long dark-blue cape
// over a brown laced coat, a white high collar wrapped at the throat. The dwarf form (sindrianao) wears the same things on a short, broad body.
export const COLORS = { skin: '#f4d2bc', hair: '#b23a1c', sheen: '#f07a40', root: '#6a1a0c', cape: '#1d2340', cape2: '#10142a', coat: '#4a3428', coat2: '#2a1c16', linen: '#e4ddd0', leather: '#2e2018', brass: '#c2a052', legs: '#1c181c' };
/** monocle before the left eye, with its chain down to the collar */
export function monocle(b, A, brass = COLORS.brass, x = .047) {
  hairFit(b, A.fm.k, () => { const y = 1.662, z = .146; b.geo(new THREE.TorusGeometry(.030, .0042, 8, 26), 'head', brass, 4, T(x, y, z, 0, Math.sign(x) * .26)); b.geo(new THREE.TorusGeometry(.020, .0016, 5, 20, 1.4), 'head', '#eef8ff', 7, T(x, y, z + .001, 0, Math.sign(x) * .26, 1.2)); for (let i = 1; i <= 9; i++) { const t = i / 9; b.geo(new THREE.SphereGeometry(.0034, 6, 4), 'head', brass, 4, T(x + Math.sign(x) * (.028 + .030 * t), y - .012 - .115 * t * t, z - .012 - .055 * t)); } });
}
export function cape(b, A, len, out = .115, C = COLORS) {
  const sx = A.sx, ny = A.ny;
  sheet(b, (u, v) => { const a = lerp(.42, 5.863, u), S = Math.sin(a), Cs = Math.cos(a), t = min(1, v / .28), rx = lerp(.082, sx + out, Math.sin(t * Math.PI / 2)) + .075 * smooth(.3, 1, v), rz = lerp(.090, .170, t) + .085 * smooth(.3, 1, v), fold = .016 * Math.sin(a * 8) * smooth(.3, .8, v);
    const front = Cs > .3, y = ny + .040 - .16 * t * t * (1 - .35 * S * S) - (front ? len * .62 : len) * smooth(.26, 1, v); return [S * (rx + fold), y, Cs * (rz + fold) - .012]; }, 40, 18, { color: C.cape, inner: C.cape2, bone: (x, y) => { const k = smooth(sx - .02, sx + .09, abs(x)) * smooth(1.25, 1.38, y) * .5, low = smooth(1.15, .9, y); return { chest: (1 - k) * (1 - low), [x > 0 ? 'upL' : 'upR']: k * (1 - low), hips: low }; }, th: .008 });
}
export function hairdo(b, A, C = COLORS) {
  hairFit(b, A.fm.k, () => {
    shell(b, C.root, { k: 1.075, brow: .66, side: -.3, nape: -.60 });
    for (let i = 0; i < 24; i++) { const q = i / 23, a = lerp(1.0, 5.28, q), w = i % 2 ? 1 : -1, end = 1.480 + .026 * (i % 3), R = (r, y, t = 0) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r * .95);
      strandlock(b, C.hair, C.sheen, [R(.050, 1.802), R(.140, 1.746), R(.148, 1.676, w * .08), R(.126, 1.615, -w * .04), R(.160, 1.550, w * .08), R(.172, end, w * .12)], .033, { th: .32, seg: 26, sharp: .7 }); }
    drape(b, C.hair, C.sheen, [[-50, 60, -.118, 1.580, .030, .052, -.02, .018], [-22, 70, -.096, 1.680, .038, .040, -.03, .012], [8, 74, -.050, 1.718, .034, .032, -.02, .006], [30, 70, .090, 1.700, .038, .044, .04, -.010], [56, 56, .120, 1.580, .030, .056, .02, -.022]]);
  });
}
export default () => {
  const C = COLORS, A = avatar({ ...YOUNG, build: .35, headK: 1.02, neckK: .94, wide: .008, hand: 1.0, slant: .08, browS: .08, eye: [1.14, 1.14], lid: .72, arm: prof([0, 1.06], [.3, 1.02], [.6, 1.0], [1, .94]), X: prof([1.0, 1.0], [1.14, 1.0], [1.32, 1.12], [1.5, 1.02]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  skull(b, A, C.root, C.skin); b.mesh(skinPart(A, armF(wx - .045)), { color: C.skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .006 - y, wx - .055 - abs(x)))._relax(8).push(() => .012), { color: C.coat, inner: C.coat2, th: .006, mat: 5 });
  for (let i = 0; i < 3; i++) b.geo(new THREE.TorusGeometry(.060 + i * .005, .014, 8, 26), 'neck', C.linen, 0, T(0, ny + .040 - i * .022, .002, Math.PI / 2 + .08 * (i - 1), .05 * (1 - i), 0, [1, 1.05, 1]));
  for (let i = 0; i < 6; i++) { const y = 1.03 + i * .052, z = reach(A, 0, y) + .018, bn = y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine'; b.geo(new THREE.BoxGeometry(.084, .010, .008), bn, C.leather, 5, T(0, y, z)); for (const s of [-1, 1]) b.geo(new THREE.SphereGeometry(.0062, 8, 6), bn, C.brass, 4, T(s * .040, y, z + .004)); }
  b.mesh(trousers(A, { top: .975, bot: .30, k: prof([.30, .012], [.5, .026], [.8, .018], [1.0, .010]) }), { color: C.legs, th: .004, mat: 0 });
  boots(b, A, { color: C.leather, sole: '#100a08', top: .34, off: .014, cuff: C.coat });
  b.mesh(waist(A, .955, 1.015, .036), { color: C.leather, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.054, .046, .012), 'hips', C.brass, 4, T(0, .985, reach(A, 0, .985) + .046));
  const D = dress(b, A); D.bracer(C.leather, C.brass, { from: .55, to: .96, off: .014, at: [.9] }); D.pouch(C.coat2, C.leather, { x: .16, off: .075 });
  capelet(b, A, { color: C.cape, inner: C.cape2, drop: .17, rag: 0, out: .09 });
  cape(b, A, .80); monocle(b, A); hairdo(b, A);
  { const y = ny - .085, z = reach(A, 0, y) + .080; b.geo(new THREE.CylinderGeometry(.022, .022, .010, 6), 'chest', C.brass, 4, T(0, y, z, Math.PI / 2 - .2)); }
  return { id: 'sindri', A, b, scale: .945, lift: .035, sho: sx + .01, weapon: null, face: { skin: C.skin, blush: '#e2988a', lash: '#3a140a', brow: '#8a2c14', eye: { col: '#d8a030', dark: '#3a2a5a', light: '#ffe8a0' }, iris: .90, mouthW: 38, sheet: 1 }, cloth: [] };
};
