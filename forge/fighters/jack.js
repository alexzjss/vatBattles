import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, rolled } from '../kit/tailor.js';
import { sheet, hood, capelet, strips } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { reach } from '../kit/l2b.js';
// 215, Jack of Whitechapel: a deep hood, a cloth over mouth and nose, eyes that are the only thing to see, layers of soot-dark leather and torn cloth,
// two blades crossed on his back (src/characters/l2b/parts.js). His own marks, to tell him from the other who shares his picture:
// a long dried-blood scarf and a stopped brass watch hanging on its chain.
export default () => {
  const A = avatar({ ...ADULT, build: .72, headK: .95, slant: .16, browS: .32, eye: [1.06, .92], lid: .66, wide: .034 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#2c2428', coat = '#24232a', coat2 = '#111015', leather = '#2e2a2e', leather2 = '#1b181c', cloth = '#1c1b20', scarf = '#561418', scarf2 = '#30090c', brass = '#b4924e', iron = '#62646e';
  skull(b, A, '#0c0a0e', skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx + .070 - abs(x))).push(() => .006), { color: cloth, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - 1.00, ny - .006 - y, wx - .09 - abs(x)))._relax(10).push((x, y) => .022), { color: coat, inner: coat2, th: .007, sim: { grow: (x, y) => .010 + .018 * smooth(1.2, 1.03, y), pin: (x, y) => max(smooth(1.34, 1.42, y) * (abs(x) < sx + .03), .30, smooth(wx - .12, wx - .09, abs(x))), drop: .2 } });
  b.mesh(trousers(A, { top: .975, bot: .30, k: prof([.30, .014], [.44, .036], [.62, .030], [.85, .022], [1.0, .010]) }), { color: cloth, th: .005, sim: { grow: (x, y) => .010 + .022 * near(y, .46, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.33, .31, y), .16), drop: .2 } });
  boots(b, A, { color: leather2, sole: '#08070a', top: .34, off: .016, cuff: leather });
  strips(b, { color: coat, inner: coat2, n: 13, r0: .170, r1: .255, y0: 1.02, y1: .42, seed: 15, wide: .60 });
  // the mask: from the bridge of the nose down into the collar
  hairFit(b, A.fm.k, () => { b.geo(new THREE.CylinderGeometry(.134, .074, .112, 26, 3, true, -1.75, 3.5), 'head', leather2, 5, T(0, 1.556, .008, 0, 0, 0, [1, 1, 1.05])); for (const y of [1.585, 1.560, 1.535]) b.geo(new THREE.TorusGeometry(.079 + (y - 1.50) * .52, .0030, 4, 26, 2.6), 'head', leather, 5, T(0, y, .010, Math.PI / 2 + .06, 0, Math.PI / 2 - 1.3, [1, 1.05, 1])); });
  hood(b, A, { color: coat, inner: coat2, r: .178, reach: .19 });
  capelet(b, A, { color: coat, inner: coat2, drop: .24, rag: .07, out: .10 });
  // the scarf: wound round the throat, one end down the front and one down the back
  for (let i = 0; i < 3; i++) b.geo(new THREE.TorusGeometry(.088 + i * .006, .020, 8, 28), 'neck', i % 2 ? scarf2 : scarf, 0, T(0, ny + .030 - i * .028, -.004 + i * .006, Math.PI / 2 + .10 * (i - 1), .06 * (i - 1), 0, [1, 1.08, 1]));
  for (const [x0, w, len, z, d] of [[.055, .060, .52, 1, 0], [-.045, .080, .72, -1, .02]]) sheet(b, (u, v) => { const y = ny - .02 - len * v, xx = x0 + (u - .5) * w * (1 - .15 * v) + .018 * Math.sin(v * 4 + x0 * 30), zz = z > 0 ? max(reach(A, x0, y), .11) + .070 + .012 * Math.sin(v * 7) : min(reach(A, x0, y, true), -.11) - .105 - d * v; return [xx, y - (v === 1 ? .04 * abs(Math.sin(u * 9)) : 0), zz]; }, 5, 14, { color: scarf, inner: scarf2, bone: (x, y) => y > 1.24 ? 'chest' : y > 1.08 ? 'mid' : y > 1.0 ? 'spine' : 'hips' });
  const D = dress(b, A);
  for (const d of [1, -1]) D.strap(leather, { dir: d, y: 1.17, off: .040, buckle: iron });
  D.belt(leather, { y: .985, h: .050, off: .050, round: .028, metal: iron }); D.pouch(leather, leather2, { x: -.17, off: .075 }); D.pouch(leather2, leather, { x: .19, off: .068, w: .060 });
  D.bracer(leather2, iron, { from: .30, to: .97, off: .012, at: [.12, .5, .9] });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .020), wx + .056 - x * s, y - 1)).push(() => .005), { color: leather2, mat: 5 }); D.shin(null, leather, { side: n, y0: .14, y1: .34, off: .026, at: [.2, .8] }); });
  // the watch: stopped, its lid open
  { const x = .115, y = .84, z = reach(A, x, .90) + .100, g = (q, c, m, t) => b.geo(q, 'hips', c, m, t);
    for (let i = 0; i <= 12; i++) { const t = i / 12; g(new THREE.TorusGeometry(.0085, .0024, 5, 10), brass, 4, T(lerp(.02, x, t), lerp(.975, y + .040, t) - .045 * Math.sin(t * Math.PI), lerp(reach(A, .02, .975) + .085, z, t), i % 2 ? 1.2 : 0, i % 2 ? 0 : .7, 0)); }
    g(new THREE.CylinderGeometry(.036, .036, .014, 22), brass, 4, T(x, y, z, Math.PI / 2)); g(new THREE.CylinderGeometry(.029, .029, .004, 22), '#e8e2d0', 5, T(x, y, z + .008, Math.PI / 2)); g(new THREE.TorusGeometry(.036, .005, 6, 24), brass, 4, T(x, y, z + .008));
    g(new THREE.BoxGeometry(.004, .022, .003), '#14101a', 0, T(x, y + .009, z + .012)); g(new THREE.BoxGeometry(.016, .004, .003), '#14101a', 0, T(x + .007, y, z + .012));
    g(new THREE.CylinderGeometry(.034, .034, .005, 22), brass, 4, T(x + .056, y + .016, z - .008, Math.PI / 2, 0, .5)); g(new THREE.TorusGeometry(.009, .0032, 6, 14), brass, 4, T(x, y + .046, z)); }
  return { id: 'jack', A, b, scale: 1.0, lift: .05, sho: sx + .01, weapon: null, legScale: 1.3, face: { skin, blush: '#261e22', lash: '#08060a', brow: '#14101a', eye: { col: '#d8c0ff', dark: '#8a5ac8', light: '#ffffff' }, iris: .66, sheet: 1 }, cloth: [] };
};
