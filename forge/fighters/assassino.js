import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, collar, boots, hairFit, trousers, near, skull, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { hood, capelet } from '../kit/l1.js';
import { shell, strandlock } from '../kit/hair.js';
import { dress } from '../kit/dress.js';
import { reach, boneAt } from '../kit/l2b.js';
import { bandolier } from '../kit/l3e.js';
// P06, the Assassin of the Order: a worn white hood, a grey sash, short blades along the forearms, throwing knives on the chest,
// a folded paper tucked in the sash (the note he leaves). Original design, not the man of the reference game.
const faca = () => ({ y0: .06, y1: .30, geo: pieceGeo([[bladeGeo(.05, .27, .020, 0, .11, 1), '#cfd6e2', 4], [new THREE.CylinderGeometry(.0095, .0095, .10, 8), '#2a2220', 0, T(0, -.005, 0)], [new THREE.TorusGeometry(.016, .0048, 6, 14), '#8d8a86', 4, T(0, -.068, 0, 0, Math.PI / 2)], [new THREE.BoxGeometry(.012, .012, .046), '#8d8a86', 4, T(0, .048, 0)]]) });
WEAPONS.facaordem = faca;
export default () => {
  const A = avatar({ ...ADULT, build: .80, headK: .95, slant: .10, browS: .22, eye: [1.04, .90], lid: .64, wide: .030 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c99c80', white = '#cfc9bc', white2 = '#97928a', worn = '#aaa498', grey = '#6a6a70', grey2 = '#46464e', leather = '#5a4434', leather2 = '#33261e', dark = '#2a292e', steel = '#c4ccd8', iron = '#77797f';
  skull(b, A, '#2a201c', skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx + .070 - abs(x))).push(() => .006), { color: dark, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - .975, ny - .010 - y, wx - .14 - abs(x), x > -.02 || y < 1.40 ? 1 : -1))._relax(8).push((x, y) => .024 + .004 * smooth(-.02, .03, x)), { color: white, inner: white2, th: .008, mat: 0 });
  // the crossed front of the coat
  for (let i = 0; i <= 14; i++) { const t = i / 14, x = lerp(.075, -.085, t), y = lerp(1.43, 1.03, t); b.geo(new THREE.BoxGeometry(.014, .040, .006), boneAt(y), worn, 0, T(x, y, reach(A, x, y) + .033, 0, 0, -.38)); }
  b.mesh(trousers(A, { top: .975, bot: .34, k: prof([.34, .012], [.48, .034], [.75, .024], [1.0, .010]) }), { color: grey2, th: .005, sim: { grow: (x, y) => .012 + .020 * near(y, .46, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.37, .35, y), .16), drop: .2 } });
  boots(b, A, { color: leather2, sole: '#0d0a09', top: .40, off: .016, cuff: leather, strap: iron });
  hood(b, A, { color: '#6a655e', inner: white, r: .188, reach: .225, cy: 1.695 });
  capelet(b, A, { color: white, inner: white2, drop: .19, rag: .022, out: .075 });
  hairFit(b, A.fm.k, () => { shell(b, '#2a201c', { k: 1.05, brow: .62, side: -.05 }); for (const s of [1, -1]) { strandlock(b, '#2a201c', '#5a4638', [V(s * .010, 1.792, .080), V(s * .070, 1.766, .122), V(s * .098, 1.690, .112), V(s * .100, 1.620, .100)], .028, { th: .3, seg: 20 }); } });
  const D = dress(b, A);
  D.belt(grey, { y: 1.000, h: .090, off: .046 }); D.band(grey2, .985, { h: .014, off: .060 }); D.band(grey2, 1.028, { h: .010, off: .060 });
  D.hang('sashA', -.085, { z: .195, len: .46, w: .085, color: grey, inner: grey2, y: .965 }); D.hang('sashB', -.035, { z: .185, len: .36, w: .060, color: grey2, y: .965 });
  D.strap(leather, { dir: 1, y: 1.19, off: .044, buckle: iron });
  bandolier(A, { n: 4, dir: 1, y: 1.19, from: -.075, to: .060, off: .058 }, (x, y, z, a, bone) => { b.geo(new THREE.BoxGeometry(.020, .052, .012), bone, leather2, 5, T(x, y - .004, z - .006, 0, 0, a * .55)); b.geo(bladeGeo(0, .048, .009, 0, .03, 1), bone, steel, 4, T(x + .016, y - .030, z, 0, 0, Math.PI + a * .55)); b.geo(new THREE.TorusGeometry(.009, .003, 5, 10), bone, iron, 4, T(x - .019, y + .036, z + .002)); });
  // the folded paper in the sash
  { const x = .085, y = 1.028, z = reach(A, x, 1.0) + .078; b.geo(new THREE.BoxGeometry(.062, .050, .006), 'hips', '#e9e0c4', 5, T(x, y + .006, z, -.08, x * 4, -.22)); b.geo(new THREE.BoxGeometry(.062, .004, .008), 'hips', '#a8997a', 5, T(x, y + .010, z + .001, -.08, x * 4, -.22)); b.geo(new THREE.SphereGeometry(.008, 8, 6), 'hips', '#8a1a1e', 5, T(x + .008, y - .006, z + .006, 0, 0, 0, [1, 1, .5])); }
  // coat tails, split in three
  const tail = (name, x, z, w, len) => ({ name, cols: 5, rows: 13, colorOut: white, colorIn: white2, trim: worn, trimHem: 1, th: .007, grav: 9, drag: .983, wind: .8, stiff: 1.0, body: 1.18, bone: 'hips', flat: 1, rest: (u, v) => V(x * (1 + .3 * v) + (u - .5) * w * (1 + .1 * v), .96 - len * v - .06 * v * abs(u - .5), z - .07 * v) });
  // bracers with the blade lying along the outer side of each forearm, its point past the wrist
  D.bracer(leather2, iron, { from: .22, to: .97, off: .016, at: [.12, .5, .9] });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .020), wx + .056 - x * s, y - 1)).push(() => .005), { color: dark, mat: 5 }); D.shin(grey2, leather, { side: n, y0: .14, y1: .36, off: .030, at: [.1, .5, .9] });
    const h = J['ha' + n], z = h.z - .052; b.geo(new THREE.BoxGeometry(.15, .034, .016), 'fw' + n, leather, 5, T(h.x - s * .11, h.y, z + .006));
    const g = bladeGeo(0, .20, .017, 0, .09, .9); g.rotateZ(-s * Math.PI / 2); b.geo(g, 'fw' + n, steel, 4, T(h.x - s * .075, h.y, z - .004, s > 0 ? -Math.PI / 2 : Math.PI / 2)); b.geo(new THREE.BoxGeometry(.018, .044, .020), 'fw' + n, iron, 4, T(h.x - s * .078, h.y, z)); });
  return { id: 'assassino', A, b, scale: 1.0, lift: .05, sho: sx + .01, weapon: 'facaordem', legScale: 1.3, face: { skin, blush: '#a86a58', lash: '#160e0a', brow: '#2a201c', eye: { col: '#8a94a0', dark: '#343c48', light: '#d8e0e8' }, iris: .72, sheet: 1, mouthW: 34 }, cloth: [tail('tailL', .105, -.175, .15, .50), tail('tailR', -.105, -.175, .15, .50), tail('tailF', .100, .185, .12, .42)] };
};
