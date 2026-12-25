import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { drape, shell, strandlock } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { WOMAN } from '../kit/norte.js';
import { dress } from '../kit/dress.js';
import { reach } from '../kit/l2b.js';
// 218, Hermione: wavy brown hair to the shoulders, a short cloak of stone grey closed by a ring, a laced travelling bodice over a wine-brown dress
// split for walking, dark leggings and soft boots. The helm she carries is a piece of its own (src/characters/l2b/parts.js).
export default () => {
  const A = avatar({ ...WOMAN, build: .24, headK: 1.02, wide: .002, slant: .02, browS: -.06, browH: 1.4, eye: [1.16, 1.22], lid: .80 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f2cdb4', hair = '#7a5236', sheen = '#c49a6e', root = '#46281a', cloak = '#5e574e', cloak2 = '#36312c', gown = '#4a2c28', gown2 = '#2a1816', leather = '#3a2820', linen = '#cbbca4', legs = '#22191a', iron = '#8a8c94';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .045)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny - .004 - y, wx - .055 - abs(x)))._relax(8).push(() => .010), { color: gown, inner: gown2, th: .006 });
  collar(b, 'neck', linen, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = 1 - abs(t); return [[S * .060, ny - .016 - .030 * f ** 4, C * .056 + .006], [S * .062, ny + .022 - .030 * f ** 4, C * .058 + .010]]; }, 30, .005, 0);
  // the laced bodice
  b.mesh(body.clip((x, y, z) => min(y - .98, 1.30 - y - .03 * smooth(.02, .10, abs(x)), .17 - abs(x), z > 0 ? abs(x) - .016 : 1))._relax(8).push(() => .020), { color: leather, th: .008, mat: 5 });
  for (let i = 0; i < 5; i++) { const y = 1.04 + i * .050; for (const s of [-1, 1]) b.geo(new THREE.BoxGeometry(.050, .0065, .006), y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine', linen, 0, T(0, y + .012, reach(A, 0, y) + .024, 0, 0, s * .52)); }
  b.mesh(trousers(A, { top: .975, bot: .10, k: prof([.10, .006], [.5, .012], [1.0, .008]) }), { color: legs, th: .003, mat: 0 });
  boots(b, A, { color: leather, sole: '#140c0a', top: .36, off: .013, cuff: '#5a4030' });
  // the skirt: split at the front, to below the knee
  const hips = (x, y) => { const k = smooth(.98, .60, y) * .65, t = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * t, thR: k * (1 - t) }; };
  sheet(b, (u, v) => { const a = lerp(20, 340, u) * DEG, r = lerp(.150, .275, v) * (1 + .030 * Math.sin(a * 11) * v); return [Math.sin(a) * r * 1.04, lerp(1.0, .46, v), Math.cos(a) * r * .88]; }, 44, 10, { color: gown, inner: gown2, bone: hips, th: .006 });
  b.mesh(waist(A, .958, 1.012, .036), { color: '#5a4030', th: .010, mat: 5 });
  const D = dress(b, A); D.bracer(leather, linen, { from: .45, to: .96, off: .012, at: [.1, .9] }); D.pouch('#5a4030', leather, { x: -.17, off: .10 });
  // the cloak: over both shoulders, down to the back of the knees, held by a ring at the breast
  sheet(b, (u, v) => { const a = lerp(.50, 5.783, u), S = Math.sin(a), C = Math.cos(a), t = min(1, v / .32), rx = lerp(.078, sx + .10, Math.sin(t * Math.PI / 2)) + .05 * smooth(.32, 1, v), rz = lerp(.085, .165, t) + .075 * smooth(.3, 1, v), fold = .014 * Math.sin(a * 9) * smooth(.3, .8, v);
    const front = max(0, C), y = ny + .034 - .15 * t * t * (1 - .35 * S * S) - (front > .2 ? .10 : .74) * smooth(.28, 1, v); return [S * (rx + fold), y, C * (rz + fold) - .012]; }, 40, 18, { color: cloak, inner: cloak2, bone: (x, y) => { const k = smooth(sx - .02, sx + .09, abs(x)) * smooth(1.25, 1.38, y) * .5, low = smooth(1.15, .9, y); return { chest: (1 - k) * (1 - low), [x > 0 ? 'upL' : 'upR']: k * (1 - low), hips: low }; }, th: .008 });
  { const z = reach(A, 0, ny - .09) + .078; b.geo(new THREE.TorusGeometry(.028, .0065, 8, 22), 'chest', iron, 4, T(0, ny - .095, z, -.25)); for (const s of [-1, 1]) b.geo(new THREE.CylinderGeometry(.0042, .0042, .075, 6), 'chest', leather, 0, T(s * .050, ny - .080, z - .010, 0, 0, s * 1.35)); }
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.075, brow: .66, side: -.3, nape: -.60 });
    // waves to the shoulders: each lock swings out and in twice on its way down
    for (let i = 0; i < 28; i++) { const q = i / 27, a = lerp(.95, 5.33, q), S = Math.sin(a), C = Math.cos(a), w = i % 2 ? 1 : -1, end = 1.475 + .022 * (i % 3), R = (r, y, t = 0) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r * .95);
      strandlock(b, hair, sheen, [R(.050, 1.802), R(.138, 1.748), R(.150, 1.680, w * .06), R(.128, 1.620, -w * .05), R(.166, 1.552, w * .09), R(.140, end, -w * .06)], .031, { th: .32, seg: 26, sharp: .6 }); }
    // parted a little to one side, two soft waves over the brow
    drape(b, hair, sheen, [[-58, 56, -.116, 1.560, .026, .048, -.02, .020], [-34, 66, -.092, 1.646, .034, .040, -.03, .014], [-12, 72, -.070, 1.708, .034, .030, -.03, .008], [12, 72, .052, 1.722, .036, .036, .03, -.008], [34, 66, .090, 1.668, .036, .040, .03, -.012], [58, 54, .116, 1.565, .026, .048, .02, -.020]]);
  });
  return { id: 'hermione', A, b, scale: .93, lift: .035, sho: sx + .01, weapon: null, face: { skin, blush: '#e29486', lash: '#2c180e', brow: '#5a3822', eye: { col: '#8a9a44', dark: '#38401a', light: '#e0e8a0' }, iris: .98, mouthW: 38, sheet: 1 }, cloth: [] };
};
