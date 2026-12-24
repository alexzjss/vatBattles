import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, skull, armF, skinPart, rolled, trousers, near } from '../kit/tailor.js';
import { lay, strandlock, shell } from '../kit/hair.js';
import { stubble } from '../kit/norte.js';
// Oren Winchester: a tall man who keeps a bar. Chin-length brown hair pushed back, a week of beard, a charcoal plaid shirt worn open with the sleeves shoved up, a dark tee, worn jeans, work boots, a watch.
export default () => {
  const A = avatar({ ...ADULT, build: .95, headK: .92, wide: .048, neckK: 1.14, jaw: [.012, 1.02], browS: .10, browH: 1.5, eye: [1.06, 1.02], arm: prof([0, 1.30], [.24, 1.32], [.45, 1.14], [.57, 1.26], [.72, 1.16], [.88, 1.0], [1, 1.02]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d6a285', hair = '#4a2d1e', tip = '#7a4e30', deep = '#2a1810', base = '#35343c', band = '#6a6870', light = '#b9b6bd', red = '#5c2a2e', tee = '#17161b', jeans = '#2c3850', leather = '#4a3222';
  skull(b, A, deep, skin, .078); b.mesh(skinPart(A, armF(sx + .15)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .030 - y + .05 * smooth(.04, .09, abs(x)) , .20 - abs(x), z - .03)).push(() => .003), { color: tee, mat: 0 });
  // the flannel: a plaid woven from broad and thin bands; open down the middle, sleeves pushed to the middle of the forearm
  const cB = new THREE.Color(band), cL = new THREE.Color(light), cR = new THREE.Color(red), c0 = new THREE.Color(base), cuff = ex + (wx - ex) * .42, open = prof([.93, .030], [1.10, .038], [1.28, .052], [1.46, .082]);
  const plaid = (x, y, z, c) => { const arm = abs(x) > sx + .02, p = arm ? abs(x) : y, q = arm ? Math.atan2(z - J.upL.z, y - J.upL.y) * .058 : x + z * .35, m = v => ((v % 1) + 1) % 1, a = m(p / .082), d = m(q / .082), thin = m(p / .082 + .62) < .075 || m(q / .082 + .62) < .075, red_ = m(p / .082 + .30) < .07 || m(q / .082 + .30) < .07; const k = (a < .34 ? 1 : 0) + (d < .34 ? 1 : 0); return thin ? c.copy(cL) : red_ && !k ? c.copy(cR) : k === 2 ? c.copy(cB).lerp(cL, .25) : k ? c.copy(cB) : c.copy(c0); };
  b.mesh(body.clip((x, y, z) => min(y - .935, cuff - abs(x), abs(x) < .15 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).loop().push((x, y) => .023 + .006 * smooth(1.10, .96, y) + .006 * smooth(sx + .03, sx + .14, abs(x))),
    { color: base, inner: '#26252c', th: .006, colorFn: plaid, sim: { grow: (x, y) => .018 + .024 * smooth(1.15, .95, y), pin: (x, y) => max(smooth(1.37, 1.44, y) * (abs(x) < sx + .03), .22, smooth(cuff - .05, cuff - .02, abs(x))), soft: (x, y) => .5 * smooth(1.1, .95, y), drop: .3 } });
  both((s, n) => rolled(b, 'fw' + n, cuff - .040, cuff + .008, J['ha' + n], s, [[0, .040], [0, .056], [.3, .060], [.6, .055], [1, .058], [1, .038]], band));
  collar(b, 'chest', base, t => { const a = (180 - 150 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .080, ny - .008 - .030 * f ** 3, C * .074 + .006], [S * .122, ny - .004 - .052 * f ** 2, C * .108 + .012]]; }, 32, .006, 0);
  b.mesh(trousers(A, { top: .99, bot: .11, k: prof([.11, .016], [.25, .020], [.50, .016], [.75, .018], [.92, .014], [1.0, .010]) }), { color: jeans, inner: '#1d2536', th: .005, sim: { grow: (x, y) => .008 + .018 * near(y, .18, .08), pin: (x, y) => max(smooth(.90, .95, y), .22), soft: (x, y) => .2 * smooth(.3, .12, y), drop: .15 } });
  b.mesh(waist(A, .952, .996, .036), { color: leather, th: .010, mat: 5 }); b.geo(new THREE.BoxGeometry(.066, .050, .012), 'hips', '#a89a78', 4, T(0, .974, .150));
  boots(b, A, { color: leather, sole: '#1a120c', top: .20, off: .022, cuff: '#3a261a' });
  // the watch on his left wrist
  { const h = J.haL, x = wx - .040; b.geo(new THREE.TorusGeometry(.031, .009, 8, 24).rotateY(Math.PI / 2), 'fwL', '#1a1a1e', 5, T(x, h.y, h.z, 0, 0, 0, [1, 1.0, 1.05])); b.geo(new THREE.CylinderGeometry(.022, .022, .012, 20), 'fwL', '#b9bcc8', 4, T(x, h.y + .036, h.z)); b.geo(new THREE.CylinderGeometry(.017, .017, .003, 20), 'fwL', '#10131c', 5, T(x, h.y + .044, h.z)); }
  hairFit(b, A.fm.k, () => {
    shell(b, deep, { k: 1.07, brow: .54, side: -.02, nape: -.66 });
    lay(b, hair, tip, [[8, 8, 70, .046, .30, .020], [28, 10, 70, .046, .26, .010], [52, 13, 72, .046, .20, .000], [78, 14, 66, .044, .20, .000], [104, 14, 56, .040, .24, .004]], { seed: 21, tilt: -38, swirl: 10, k: 1.12, brow: .66, side: -.30 });
    // parted to his right; the sides fall to the jaw and turn out at the ends
    for (const s of [-1, 1]) {
      strandlock(b, hair, tip, [V(s * .030, 1.808, .060), V(s * .112, 1.770, .075), V(s * .130, 1.680, .050), V(s * .122, 1.600, .038), V(s * .144, 1.548, .052)], .032, { th: .34, seg: 22 });
      strandlock(b, hair, tip, [V(s * .060, 1.800, .020), V(s * .128, 1.740, .010), V(s * .134, 1.640, -.012), V(s * .112, 1.560, -.020), V(s * .140, 1.520, -.008)], .036, { th: .36, seg: 22 });
      strandlock(b, hair, tip, [V(s * .060, 1.780, -.060), V(s * .120, 1.690, -.085), V(s * .110, 1.580, -.085), V(s * .125, 1.525, -.095)], .034, { th: .36 });
    }
    for (let i = 0; i < 5; i++) { const q = (i - 2) / 2; strandlock(b, hair, tip, [V(q * .050, 1.760, -.100), V(q * .085, 1.660, -.135), V(q * .075, 1.570, -.110), V(q * .095, 1.515, -.130)], .034, { th: .36 }); }
    for (const [x, y] of [[-.052, 1.782], [-.016, 1.790]]) strandlock(b, hair, tip, [V(x, 1.812, .066), V(x - .030, 1.812, .112), V(x - .066, y - .020, .116), V(x - .082, y - .082, .100)], .026, { th: .32, seg: 18 });
    strandlock(b, hair, tip, [V(-.020, 1.800, .085), V(.050, 1.820, .120), V(.112, 1.760, .115), V(.128, 1.690, .100)], .030, { th: .34, seg: 20 });
  });
  { const D = dress(b, A); D.pendant('#6a5a4a', '#c9a24e', { shape: 'ring', y: 1.33, off: .020, r: .015 }); }
  return { id: 'oren', A, b, scale: 1.055, lift: .06, sho: sx + .01, weapon: null, face: { skin, blush: '#bb7a66', lash: '#1c110c', brow: '#2f1c12', eye: { col: '#6b7a4a', dark: '#26301c', light: '#b4c486' }, iris: .78, hatch: 1, bags: 1, marks: stubble('#2e1b12', { a: .55 }) }, cloth: [] };
};
