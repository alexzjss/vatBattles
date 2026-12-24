import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, min, max, abs, waist, collar, boots, hairFit, skull, armF, skinPart, trousers, near, cap } from '../kit/tailor.js';
import { shell, strandlock, drape, lay } from '../kit/hair.js';
import { WOMAN, tail, skirt, wideSleeve } from '../kit/norte.js';
// Rainha Yamanaka: the queen of the Temple of Air, no mask. Very long straight violet hair cut level over the brow, a high black collar, an ivory court coat crossed left over right with wide violet-lined
// sleeves, a deep black sash knotted behind with a gold cord, a long divided skirt the colour of dusk, and a katana she holds point down.
export default () => {
  const A = avatar({ ...WOMAN, build: .18, headK: 1.0, armL: 1.14, slant: .10, browS: .12, eye: [1.14, 1.12] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f2d0bc', hair = '#2e2056', sheen = '#6c52b4', deep = '#171030', ivory = '#e8e2e6', shade = '#c3b9d2', violet = '#4c2f86', dusk = '#2a1a4a', black = '#14111a', gold = '#c9a24e';
  skull(b, A, deep, skin, .075); b.mesh(skinPart(A, armF(wx - .075)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .96, ny + .045 - y, sx - .01 - abs(x))).push(() => .004), { color: black, mat: 5 });
  // the court coat: crossed, closed at the waist, the neck of the black under-dress showing in the V
  const vee = y => .004 + .085 * smooth(1.17, 1.46, y);
  b.mesh(body.clip((x, y, z) => min(y - .99, ny - .008 - y, sx + .10 - abs(x), z > 0 && abs(x) < .2 ? abs(x + (y < 1.17 ? (1.17 - y) * .35 : 0)) - vee(y) + (y < 1.17 ? 1 : 0) : 1))._relax(12).push((x, y) => .016 + .004 * smooth(sx, sx + .1, abs(x))), { color: ivory, inner: shade, th: .006, mat: 0 });
  const trim = (s, o) => b.strip(Array.from({ length: 12 }, (_, i) => { const t = i / 11, y = lerp(1.458, 1.02, t), x = y > 1.17 ? s * (vee(y) + .006) : lerp(s * .010, -s * .058, smooth(1.17, 1.02, y)), z = D.surf(x, y) + .019 + o; return [[x - .013, y, z - .001], [x + .013, y, z]]; }), y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine', violet, 5, .004);
  const D = dress(b, A); trim(1, .004); trim(-1, 0);
  collar(b, 'neck', black, t => { const a = (180 - 168 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .056, ny - .012, C * .052 + .006], [S * .055, ny + .045, C * .050 + .008]]; }, 30, .006, 5);
  collar(b, 'neck', gold, t => { const a = (180 - 168 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .0565, ny + .040, C * .052 + .008], [S * .0565, ny + .050, C * .052 + .009]]; }, 30, .007, 4);
  wideSleeve(b, A, { color: ivory, trim: violet, from: .55, r0: .046, r1: .082, drop: .15 });
  both((s, n) => b.mesh(body.clip((x, y) => min(s * x - (wx - .075), y - 1.2)).push(() => .003), { color: black, th: .003, mat: 5 }));
  // the sash and its gold cord, knotted behind
  b.mesh(waist(A, .955, 1.085, .026), { color: black, th: .012, mat: 5 }); for (const y of [1.014, 1.026]) b.mesh(waist(A, y, y + .006, .041), { color: gold, th: .004, mat: 4 });
  { const z = D.surf(0, 1.02, true) - .060; b.geo(new THREE.BoxGeometry(.11, .10, .05), 'hips', black, 5, T(0, 1.02, z + .008)); for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(.040, .009, 8, 20), 'hips', gold, 4, T(s * .044, 1.02, z - .022, 0, 0, s * .5, [1, .7, 1])); }
  { const z = D.surf(0, 1.02) + .056; b.geo(new THREE.CylinderGeometry(.024, .024, .012, 6), 'hips', gold, 4, T(0, 1.02, z, Math.PI / 2)); b.geo(new THREE.OctahedronGeometry(.011), 'hips', '#a87aff', 7, T(0, 1.02, z + .010)); }
  // the divided skirt: dark underneath, two long ivory panels in front of the hips and a train behind
  const panel = new THREE.Color(ivory), edge = new THREE.Color(gold);
  skirt(b, { y0: .975, y1: .14, r0: .142, r1: .30, color: dusk, inner: black, trim: violet, trimH: .07, pleat: 11, swing: .55, paint: (a, v) => { const d = Math.abs(Math.abs(a) - .62), w = .26 + .08 * v; return v < .76 && d < w ? panel : v < .83 && d < w + .02 ? edge : null; } });
  const cloth = [tail('back', 128, 232, { y0: .955, len: .82, r0: .172, r1: .350, color: violet, inner: dusk, cols: 9, pleat: 4, amp: .014 })];
  boots(b, A, { color: black, sole: '#07060a', top: .36, off: .012, cuff: violet });
  hairFit(b, A.fm.k, () => {
    shell(b, deep, { k: 1.07, brow: .58, side: -.06, nape: -.72 });
    lay(b, hair, sheen, [[10, 10, 74, .046, .10, .000], [36, 13, 76, .046, .12, -.004], [66, 16, 68, .046, .14, -.006], [96, 16, 56, .042, .20, .004]], { seed: 8, k: 1.09, brow: .66, side: -.40, nape: -.9, swirl: 4 });
    // the level fringe
    drape(b, hair, sheen, [[-52, 56, -.092, 1.668, .026, .022], [-36, 62, -.066, 1.664, .030, .024], [-20, 68, -.038, 1.662, .030, .026], [-5, 72, -.010, 1.660, .030, .028], [10, 72, .018, 1.661, .030, .028], [25, 68, .046, 1.663, .030, .026], [40, 62, .072, 1.666, .030, .024], [54, 56, .096, 1.670, .026, .022]]);
    // two straight locks before the shoulders, and the great fall of it down her back
    for (const s of [-1, 1]) { strandlock(b, hair, sheen, [V(s * .092, 1.745, .070), V(s * .122, 1.620, .070), V(s * .116, 1.480, .100), V(s * .122, 1.300, .140)], .024, { th: .28, seg: 24, belly: .6, sharp: .7 }); strandlock(b, hair, sheen, [V(s * .108, 1.740, .030), V(s * .140, 1.580, .010), V(s * .170, 1.420, -.040), V(s * .185, 1.180, -.070)], .030, { th: .3, seg: 24, belly: .6, sharp: .7 }); }
    for (let i = 0; i < 17; i++) { const a = lerp(92, 268, i / 16) * DEG, S = Math.sin(a), C = Math.cos(a), L = 1.0 - .22 * abs(S) - (i % 2) * .05; b.lock({ path: [V(S * .104, 1.730, C * .114), V(S * .150, 1.540, C * .160 - .020), V(S * .180, 1.320, C * .160 - .075), V(S * (.175 + .02 * (i % 3)), 1.73 - L, C * .165 - .100)], w: i % 16 === 0 ? .034 : .048, color: hair, tip: sheen, c: [0, 1.5, 0], bone: 'head', th: .28, thTip: .36, seg: 30, belly: .62, root: .7, sharp: .8, puff: .4, ridge: .4, st: i * 2 }); }
    // a single gold pin with a violet bead
    b.geo(new THREE.CylinderGeometry(.004, .004, .15, 6), 'head', gold, 4, T(.085, 1.790, -.050, .4, 0, -1.0)); b.geo(new THREE.SphereGeometry(.014, 12, 10), 'head', '#a87aff', 7, T(.146, 1.826, -.035));
  });
  return { id: 'yamanaka', A, b, scale: .965, lift: .04, sho: sx + .01, weapon: 'katana', face: { skin, blush: '#e29a98', lash: '#160c30', brow: '#24184a', eye: { col: '#7a4ae0', dark: '#2a1064', light: '#d0b4ff' }, iris: .92, sheet: 1, mouthW: 40 }, cloth };
};
