import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, skirt, longHair, cord, bangs } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { bodice, armCloth, hands, legsClose, turned, blossom } from '../kit/l3c.js';
// 323, Freya, who keeps the funeral house: dark brown hair, loose, with one long tail tied low over the shoulder, a round funeral hat with a black
// band and a red flower. A black high-collared mourning dress with a white pleated front, burgundy piping, a knee skirt under long tails,
// deep cuffs, a ring of keys at her waist, dark stockings and laced boots.
// Original design: the reference gives the brown hair, the hat with a flower, the black and the red.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .02, headK: 1.02, neckK: .90, armL: 1.08, browH: 1.25, browS: .12, slant: .09, eye: [1.20, 1.26], lid: .80 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f4d8cc', hair = '#3c241e', tip = '#8a4a38', black = '#1c181c', black2 = '#100d11', wine = '#7a1c2c', red = '#b82c34', white = '#e2dcd4', brass = '#b08a48', stock = '#2a2228';
  skull(b, A, hair, skin); hands(b, A, skin, wx - .08);
  bodice(b, A, black, { inner: black2 });
  armCloth(b, A, black, { from: sx - .04, to: wx - .02, off: .011, th: .005 });
  // deep cuffs that flare over the hand
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .135, wx - .012, h, s, [[0, .032], [0, .044], [.55, .050], [1, .068], [1, .056]], black, 24); rolled(b, 'fw' + n, wx - .026, wx - .006, h, s, [[0, .060], [0, .072], [1, .072], [1, .058]], wine, 24); rolled(b, 'fw' + n, wx - .120, wx - .108, h, s, [[0, .040], [0, .052], [1, .052], [1, .040]], wine, 24);
    for (let i = 0; i < 2; i++) b.geo(new THREE.SphereGeometry(.0085, 8, 6), 'fw' + n, brass, 4, T(s * (wx - .085 + i * .030), h.y + .006, h.z + .052)); });
  // the white front with its pleats, the high collar and a black ribbon
  b.mesh(body.clip((x, y, z) => min(y - 1.16, ny - .014 - y, z > 0 ? .020 + .30 * (y - 1.16) - abs(x) : -1))._relax(6).push(() => .022), { color: white, th: .006, colorFn: (x, y, z, c) => (abs(((x + 1) % .022) - .011) < .0022 ? c.set('#b8b0aa') : c) });
  for (const s of [-1, 1]) cord(b, 'chest', wine, [[s * .022, 1.168, .172], [s * .048, 1.300, .176], [s * .085, 1.420, .128], [s * .070, 1.478, .060]], .0065);
  collar(b, 'neck', black, t => { const a = (180 - 168 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .057, ny - .012, C * .054 + .004], [S * .054, ny + .050, C * .052 + .006]]; }, 34, .006, 0);
  collar(b, 'neck', white, t => { const a = (180 - 168 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .053, ny + .046, C * .051 + .006], [S * .054, ny + .062, C * .052 + .006]]; }, 34, .005, 0);
  for (const s of [-1, 1]) b.geo(new THREE.ConeGeometry(.020, .056, 4), 'chest', black2, 5, T(s * .030, ny - .006, .082, .3, 0, s * 1.75)); b.geo(new THREE.OctahedronGeometry(.014), 'chest', red, 5, T(0, ny - .006, .090, 0, 0, 0, [1, 1.2, .7]));
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.geo(new THREE.SphereGeometry(.0085, 8, 6), i < 1 ? 'spine' : 'chest', brass, 4, T(s * (.042 + i * .006), 1.165 + i * .062, .156 + i * .012));
  // the waist, the knee skirt and the long tails behind
  b.mesh(waist(A, .965, 1.085, .026), { color: black2, th: .010, mat: 5 }); b.mesh(waist(A, .985, 1.003, .040), { color: wine, th: .006 });
  legsClose(b, A, stock);
  skirt(b, { y0: 1.01, y1: .585, r0: .158, r1: .245, color: black, inner: wine, gap: 0, trim: wine, hem: .028, off: .004, rows: 18, wave: .012 });
  skirt(b, { y0: 1.02, y1: .25, r0: .168, r1: .285, color: black, inner: wine, gap: 1.75, trim: wine, hem: .022, off: .014, rows: 24, follow: .70 });
  // the keys of the house
  b.geo(new THREE.TorusGeometry(.038, .0050, 6, 20), 'hips', brass, 4, T(-.155, .945, .150, 0, -.7, 0));
  for (const [dx, l, rz] of [[-.022, .11, -.22], [0, .14, 0], [.022, .095, .24]]) { b.geo(new THREE.CylinderGeometry(.0050, .0050, l, 6), 'hips', brass, 4, T(-.155 + dx * 1.6, .910 - l / 2, .160, 0, 0, rz)); b.geo(new THREE.BoxGeometry(.022, .014, .006), 'hips', brass, 4, T(-.155 + dx * 2.6, .918 - l, .160, 0, 0, rz)); b.geo(new THREE.TorusGeometry(.011, .0032, 5, 10), 'hips', brass, 4, T(-.155 + dx, .912, .160)); }
  boots(b, A, { color: black2, sole: '#08060a', top: .30, off: .011, cuff: black, strap: wine });
  for (const s of [1, -1]) { const k = s > 0 ? 'shL' : 'shR', f = J[s > 0 ? 'ftL' : 'ftR']; for (let i = 0; i < 4; i++) { const y = .16 + i * .033; cord(b, k, wine, [[f.x - .022, y, f.z + .078], [f.x + .022, y + .028, f.z + .078]], .0030); cord(b, k, wine, [[f.x + .022, y, f.z + .078], [f.x - .022, y + .028, f.z + .078]], .0030); } }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.04, nape: -.68 });
    lay(b, hair, hair, [[50, 10, 60, .044, .08, -.008], [80, 14, 58, .044, .14, .002], [100, 14, 46, .038, .22, .012]], { seed: 23, k: 1.085, brow: .54, side: -.48, nape: -.86, swirl: 14 });
    bangs(b, hair, hair, [[-.014, 1.772, -.096, 1.630, .032, .034, -.016], [-.004, 1.776, -.052, 1.660, .026, .040, -.012], [.008, 1.776, -.006, 1.648, .024, .044, .014], [.020, 1.774, .044, 1.626, .022, .040, .018], [.028, 1.768, .096, 1.648, .030, .030, .014]], .147);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .102, 1.720, .048), V(s * .142, 1.620, .068), V(s * .114, 1.530, .098), V(s * .130, 1.440, .110)], .028, { th: .34, seg: 22 });
    longHair(b, hair, tip, { from: 110, to: 250, n: 11, y0: 1.73, y1: 1.34, w: .044, out: .140, wave: .014, flare: 1.14, seed: 43 });
    // the one long tail, tied low and brought over her left shoulder
    for (let i = 0; i < 8; i++) { const q = (i - 3.5) / 3.5, c = Math.cos(i * 2.4), d = Math.sin(i * 2.4); strandlock(b, hair, tip, [V(.085, 1.585, -.070), V(.165 + c * .022, 1.440, .040 + d * .022), V(.130 + c * .040, 1.200 + q * .02, .185 + d * .030), V(.175 + c * .055 + q * .02, .970 + abs(q) * .10, .190 + d * .040)], .030 - abs(q) * .006, { th: .45, seg: 30 }); }
    b.geo(new THREE.TorusGeometry(.030, .011, 8, 18), 'head', red, 0, T(.140, 1.470, .012, 1.35, .35, 0));
    for (const s of [-1, 1]) b.lock({ path: [V(.150, 1.470, .030), V(.190 + s * .016, 1.430, .060), V(.180 + s * .040, 1.360, .075), V(.196 + s * .046, 1.290, .070)], w: .012, color: red, tip: wine, mat: 0, th: .25, seg: 14, c: [0, 1.6, 0] });
    // the funeral hat: a round crown, a narrow turned brim, the black band and the red flower
    turned(b, [[.096, .000], [.158, -.006], [.176, .008], [.170, .016], [.112, .012]], black, { y: 1.772, tilt: -.14, roll: .12 });
    turned(b, [[.116, .008], [.108, .070], [.092, .100], [.060, .114], [.001, .118]], black, { y: 1.772, tilt: -.14, roll: .12 });
    turned(b, [[.119, .014], [.114, .044], [.110, .046]], wine, { y: 1.772, tilt: -.14, roll: .12 });
    blossom(b, 'head', [-.096, 1.815, .068], red, brass, { r: .040, ry: -.95, rx: -.15 }); blossom(b, 'head', [-.130, 1.800, .024], wine, brass, { r: .024, ry: -1.35 });
    for (const [x, y] of [[-.140, 1.835], [-.070, 1.855]]) b.geo(new THREE.ConeGeometry(.014, .062, 5), 'head', black2, 0, T(x, y, .045, .2, 0, x < -.1 ? 1.0 : .4, [1, 1, .4]));
  });
  return { id: 'freya', A, b, scale: .93, lift: .025, sho: sx + .01, weapon: null, face: { skin, blush: '#de8e88', lash: '#2e1614', brow: '#3a2018', eye: { col: '#b0483a', dark: '#44100c', light: '#ffa080' }, iris: 1.05, sheet: 1, mouthW: 38 }, cloth: [] };
};
