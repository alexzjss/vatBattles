import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { noFace } from '../kit/prologo.js';
import { shell, lay } from '../kit/hair.js';
import { wideSleeves, skirt, sword, longHair } from '../kit/ato1.js';
// P08, the swordsman of the red sword, seen in Thomas's thunder: a figure of gold light with no face, hair tied low, a long haori and hakama.
// The model is plain on purpose: src/characters/l3/espectro.js turns him into light and leaves only the blade its own colour.
const red = sword({ len: .98, curve: .075, steel: '#c00a18', line: '#ff6a5a', grip: '#2a0a0e', wrap: '#7a1018', guard: '#8a1018', round: .048, sides: 20 });
WEAPONS.rubra = () => { const w = red(); w.geo.attributes.aMat.array.fill(7); return w; };
export default () => {
  const A = avatar({ ...ADULT, build: .80, headK: .96, neckK: 1.12 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A);
  const c = '#d8b060', c2 = '#8a6a30', hi = '#f4dc98';
  skull(b, A, c, c);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .010 - y, wx + .04 - abs(x))).push(() => .008), { color: c, mat: 0 });
  for (const s of [1, -1]) collar(b, 'chest', hi, t => { const k = t / 2 + .5, y = lerp(ny + .030, 1.04, k), x = s * lerp(.070, .050, k), z = lerp(.045, .175, Math.sin(k * 1.5708)); return [[x, y, z], [x + s * .045, y, z - .008]]; }, 20, .006, 0);
  // the haori, open, falling to the calves
  b.mesh(body.clip((x, y, z) => min(y - .97, ny - .004 - y, sx + .05 - abs(x), z > 0 && y > 1.0 ? abs(x) - .075 : 1))._relax(10).push(() => .030), { color: c, inner: c2, th: .008 });
  skirt(b, { y0: .99, y1: .40, r0: .180, r1: .285, color: c, inner: c2, gap: .55, trim: hi, hem: .03, rows: 20, n: 80, off: .012 });
  wideSleeves(b, A, { from: -.01, to: -.03, r0: .086, r1: .125, drop: .18, color: c, inner: c2, trim: hi, band: .86 });
  b.mesh(trousers(A, { top: .99, bot: .11, k: y => .016 + .085 * smooth(.99, .30, y) }), { color: c2, th: .006, sim: { grow: (x, y) => .012 + .065 * smooth(.75, .2, y), pin: (x, y) => max(smooth(.90, .96, y), smooth(.135, .115, y), .10), drop: .3 } });
  b.mesh(waist(A, .955, 1.04, .046), { color: hi, th: .012 });
  boots(b, A, { color: c2, sole: c2, top: .11, off: .012, low: 1 });
  hairFit(b, A.fm.k, () => { const egg = new THREE.SphereGeometry(1, 30, 22); egg.scale(.092, .128, .100); b.geo(egg, 'head', c, 0, T(0, 1.640, .014)); const chin = new THREE.ConeGeometry(.064, .070, 20).rotateX(Math.PI); chin.scale(1, 1, .8); b.geo(chin, 'head', c, 0, T(0, 1.525, .036));
    shell(b, c, { k: 1.08, brow: .56, side: -.08, nape: -.72 }); lay(b, c, hi, [[30, 10, 70, .050, .05, 0], [66, 14, 66, .046, .08, 0]], { seed: 6, k: 1.11, brow: .62, side: -.3, nape: -.8, tilt: -30, swirl: 6 }); longHair(b, c, hi, { from: 150, to: 210, n: 7, y1: 1.18, w: .040, out: .165, seed: 8, split: [1.40, 1.20] }); b.geo(new THREE.TorusGeometry(.036, .010, 6, 18), 'head', c2, 0, T(0, 1.585, -.140, Math.PI / 2 - .3)); });
  return { id: 'espadachim', A, b, scale: 1.04, lift: .05, sho: sx + .01, weapon: 'rubra', legScale: 1.3, face: { skin: c, blush: c, lash: c, brow: c, eye: { col: c, dark: c, light: c }, iris: .3 }, cloth: [] };
};
