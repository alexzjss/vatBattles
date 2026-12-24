import { dress } from '../kit/dress.js';
import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, longHair, skirt, wideSleeves, cord, bangs } from '../kit/ato1.js';
// Ayame (1.5): Yae's daughter who commands the snow. Not the Alice of the Maquiavel. Long pale-blue waves with one loose tuft and white blossoms, a deep blue dress to the knee, a short white capelet, a red cord with an ice charm.
// Original design: the reference gives the blue hair, the flowers and the cool colours.
/** a small white blossom: five petals and a gold heart, facing n */
function blossom(b, bone, p, n, r, petal = '#f6f7fb') {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...n).normalize());
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, g = new THREE.SphereGeometry(1, 10, 6); g.scale(r * .48, r * .72, r * .16); g.translate(0, r * .70, 0); g.rotateZ(a); g.applyQuaternion(q); g.translate(...p); b.geo(g, bone, petal, 0); }
  const h = new THREE.SphereGeometry(r * .30, 10, 8); h.translate(0, 0, r * .18); h.applyQuaternion(q); h.translate(...p); b.geo(h, bone, '#e8b83a', 0);
}
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .04, headK: 1.06, browH: 1.2, browS: -.04, slant: .02, eye: [1.22, 1.34] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f8e0d4', hair = '#9cc4ee', tip = '#d2ecfb', deep = '#23386e', deep2 = '#172448', white = '#eef2f8', ice = '#a9dcf0', red = '#a8243c', gold = '#c9a860', tights = '#262238';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx - .02)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .97, ny + .004 - y, sx + .022 - abs(x)))._relax(9).push(() => .013), { color: deep, inner: deep2, th: .006, colorFn: (x, y, z, c) => z > 0 && abs(x) < .030 - max(0, 1.2 - y) * .1 && y > 1.07 ? c.set(white) : c });
  collar(b, 'neck', deep, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .062, ny - .012, C * .060 + .004], [S * .056, ny + .046, C * .055 + .006]]; }, 30, .005, 0);
  // the capelet: white, scalloped, over the shoulders
  for (const [f, col] of [[0, white], [1, ice]]) { const n = 64, L = 8, Q = [], I = []; for (let j = 0; j <= L; j++) { const v = j / L; for (let i = 0; i <= n; i++) { const a = lerp(.42, 6.283 - .42, i / n), S = Math.sin(a), C = Math.cos(a), rx = lerp(.074, sx + .075, Math.pow(v, .7)), rz = lerp(.074, .158, Math.pow(v, .6)); Q.push(S * (rx - f * .007), ny + .024 - .03 * v - .145 * v * v * (1 - .3 * abs(S)) - .022 * v * v * abs(Math.sin(a * 6)), C * (rz - f * .007) - .010); } } for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g.toNonIndexed(), x => { const k = smooth(sx - .06, sx + .06, abs(x)) * .55; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; }, col, 0); }
  b.mesh(body.clip((x, y) => min(abs(x) - (sx + .005), wx - .080 - abs(x), y - 1.0)).push(() => .004), { color: '#cfd8ec', th: .002 });
  wideSleeves(b, A, { from: .14, to: -.035, r0: .044, r1: .086, drop: .11, color: white, inner: deep, trim: ice, band: .80 });
  both((s, n) => { rolled(b, 'up' + n, sx + .130, sx + .158, J['up' + n], s, [[0, .044], [.5, .052], [1, .043]], deep, 22); b.mesh(body.clip((x, y) => min(x * s - (wx - .09), y - 1.0)).push(() => .003), { color: deep2, th: .002, mat: 5 }); });
  b.mesh(body.clip((x, y) => min(.99 - y, y - .10, .3 - abs(x))).push(() => .007), { color: tights, th: .004 });
  skirt(b, { y0: 1.01, y1: .53, r0: .150, r1: .250, color: deep, inner: deep2, gap: 0, trim: ice, hem: .03, off: .002, wave: .006 });
  skirt(b, { y0: 1.015, y1: .66, r0: .166, r1: .262, color: white, inner: ice, gap: .80, off: .004 });
  boots(b, A, { color: white, sole: deep2, top: .36, off: .012, cuff: deep, strap: ice });
  b.mesh(waist(A, .985, 1.055, .034), { color: deep2, th: .010 }); b.mesh(waist(A, 1.012, 1.028, .048), { color: red, th: .006 });
  // the red knot at her side with an ice charm hanging from it
  for (const [s, z] of [[1, 0], [-1, 0]]) b.geo(new THREE.TorusGeometry(.028, .0075, 6, 18), 'spine', red, 0, T(.135 + s * .026, 1.020, .145 - s * .018, 0, .75, s * .5, [1, .7, 1]));
  cord(b, 'hips', red, [[.135, 1.02, .160], [.165, .93, .190], [.172, .84, .195]], .0065); b.geo(new THREE.OctahedronGeometry(.024), 'hips', ice, 4, T(.172, .815, .197, 0, .6, 0, [.8, 1.4, .5])); b.geo(new THREE.OctahedronGeometry(.010), 'hips', '#e8fbff', 7, T(.172, .815, .212));
  cord(b, 'neck', red, [[-.055, ny + .010, .040], [0, ny - .035, .100], [.055, ny + .010, .040]], .005); b.geo(new THREE.SphereGeometry(.022, 12, 8, 0, 6.283, 0, 2.0), 'chest', gold, 4, T(0, ny - .062, .122, 0, 0, 0, [1, 1.15, .9]));
  { const D = dress(b, A); D.hang('ayameL', .08, { z: -.20, len: .46, w: .08, color: white, inner: ice, y: 1.0 }); D.hang('ayameR', -.08, { z: -.20, len: .40, w: .08, color: white, inner: ice, y: 1.0 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.06, nape: -.66 });
    lay(b, hair, tip, [[30, 10, 64, .048, .12, .006], [58, 14, 64, .048, .18, .006], [88, 16, 52, .042, .26, .014]], { seed: 81, k: 1.10, brow: .56, side: -.48, nape: -.86, swirl: 18 });
    bangs(b, hair, tip, [[-.028, 1.792, -.096, 1.622, .036, .038, -.020], [-.010, 1.796, -.054, 1.650, .030, .044, .006], [.006, 1.796, -.004, 1.630, .024, .050, .014], [.018, 1.794, .050, 1.652, .030, .044, -.006], [.034, 1.790, .098, 1.618, .034, .036, .022]], .148);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .104, 1.728, .048), V(s * .156, 1.620, .070), V(s * .108, 1.500, .098), V(s * .156, 1.370, .136)], .030, { th: .3, seg: 24 });
    longHair(b, hair, tip, { from: 76, to: 284, n: 15, y1: 1.00, w: .046, out: .175, wave: .038, flare: 1.25, seed: 17 });
    longHair(b, hair, tip, { from: 112, to: 248, n: 8, y1: 1.18, w: .044, out: .185, wave: .030, seed: 53 });
    // the loose tuft
    strandlock(b, hair, tip, [V(0, 1.800, .010), V(.010, 1.900, .020), V(.070, 1.905, .040), V(.095, 1.850, .060)], .014, { th: .3, seg: 20 });
    for (const [p, r] of [[[-.128, 1.742, .058], .030], [[-.146, 1.700, .030], .022], [[-.110, 1.778, .060], .018]]) blossom(b, 'head', p, [p[0], .02, .11], r);
  });
  return { id: 'ayame', A, b, scale: .895, lift: .02, sho: sx + .01, weapon: null, face: { skin, blush: '#eea0a8', lash: '#2c3a70', brow: '#6a8cc4', eye: { col: '#9a6ae0', dark: '#3c2488', light: '#ffd890' }, iris: 1.12, sheet: 1, mouthW: 32 }, cloth: [] };
};
