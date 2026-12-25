import { dress } from '../kit/dress.js';
import { THREE, Builder, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, hairFit, skull, armF, skinPart, WEAPONS } from '../kit/tailor.js';
import { shell, lay } from '../kit/hair.js';
import { waver, tied } from '../kit/wavy.js';
import { sword, scabbard } from '../kit/ato1.js';
import { wideSleeve, tail } from '../kit/norte.js';
import { kimonoTop, hakama, tabi, obi } from '../kit/kimono.js';
// Kaizer before the story begins (the tutorial): tall, very long dark hair with crimson locks, half tied with a gold cord; a red kimono with gold collar and sash, a crimson hakama,
// a small gold sun on each shoulder and on the back, and the golden katana. An original design: the references gave only the colours, the long hair and the sword.
WEAPONS.aurora = sword({ len: 1.0, width: .019, curve: .085, steel: '#f0c24a', line: '#fff0b8', grip: '#5a0e12', wrap: '#e8b838', guard: '#c8901e', round: .048, sides: 8, gripLen: .28 });
/** a sun: a disc with eight short rays, flat on the cloth, facing +z (or -z with back) */
const sun = (b, bone, x, y, z, r, col, back = 1) => {
  b.geo(new THREE.CylinderGeometry(r * .52, r * .52, .005, 18), bone, col, 4, T(x, y, z, Math.PI / 2));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, L = i % 2 ? r * .5 : r * .8; b.geo(new THREE.ConeGeometry(r * .15, L, 4), bone, col, 4, T(x + Math.cos(a) * (r * .62 + L / 2), y + Math.sin(a) * (r * .62 + L / 2), z, 0, 0, a - Math.PI / 2, [1, 1, .25])); }
};
export default () => {
  const A = avatar({ ...ADULT, build: .60, headK: .92, neckK: 1.14, wide: .042, slant: .08, browS: .16, eye: [1.04, .92], lid: .62 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#ecbb98', hair = '#3a0c12', sheen = '#6a141a', red = '#c4181c', reds = '#8a0c14', ember = '#f0362a', gold = '#eeb52a', yellow = '#f6cc44', dark = '#5c0a12', darks = '#3a060c', white = '#f1e8d8';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .09)), { color: skin, mat: 1 });
  const D = dress(b, A);
  kimonoTop(b, D, A, { color: red, inner: reds, band: yellow, under: white });
  wideSleeve(b, A, { color: red, trim: yellow, from: .28, r0: .066, r1: .112, drop: .23 });
  D.bracer('#3a0a0c', gold, { from: .66, to: .96, at: [.2, .8] });
  obi(b, D, A, { color: yellow, cord: '#8a0c14' });
  hakama(b, A, { color: dark, inner: darks, fold: darks });
  tabi(b, A, { thong: '#8a0c14' });
  // the suns he wears: one on each shoulder and a large one on the back
  both(s => sun(b, 'chest', s * .112, 1.355, D.surf(s * .112, 1.355) + .024, .030, gold));
  sun(b, 'chest', 0, 1.30, D.surf(0, 1.30, true) - .030, .072, gold);
  scabbard(b, 'hips', [.165, 1.03, .10], [.275, .46, -.33], { color: '#5a0c10', metal: gold, r: .022 });
  // the hair: wine dark, long and waved, with body. Parted in the middle and framing the face, tied high behind into a thick tail that falls
  // in S-shaped locks with curled ends. Soft and rounded everywhere: nothing stands up in spikes
  const wave = waver(b, { hair, red, vol: .62 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.14, brow: .62, side: -.12, nape: -.76 });
    // the top: combed back into the cord, full over the skull
    lay(b, hair, sheen, [[18, 10, 72, .052, .14, 0], [46, 13, 70, .050, .14, -.004]], { seed: 19, k: 1.15, brow: .66, side: -.35, nape: -.8, swirl: 10, sharp: .7 });
    tied(wave, { red, ember });
    // the gold cord that ties it
    b.geo(new THREE.TorusGeometry(.050, .016, 8, 24), 'head', gold, 4, T(0, 1.800, -.135, -.95));
  });
  const cloth = [tail('backL', 140, 182, { y0: .965, len: .44, r0: .186, r1: .235, color: red, inner: reds, trim: yellow, trimHem: 1, cols: 4 }), tail('backR', 178, 220, { y0: .965, len: .44, r0: .186, r1: .235, color: red, inner: reds, trim: yellow, trimHem: 1, cols: 4 })];
  return { id: 'kaizerluz', A, b, scale: 1.075, lift: .05, sho: sx + .01, weapon: 'aurora', face: { skin, blush: '#d58f70', lash: '#1c0a08', brow: '#3a100c', eye: { col: '#d8901e', dark: '#5a2408', light: '#ffe49a' }, iris: .82, sheet: 1, mouthW: 46 }, cloth };
};
