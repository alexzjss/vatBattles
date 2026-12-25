import { dress } from '../kit/dress.js';
import { THREE, Builder, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, hairFit, skull, armF, skinPart, WEAPONS } from '../kit/tailor.js';
import { shell, lay } from '../kit/hair.js';
import { waver, tied } from '../kit/wavy.js';
import { sword, scabbard } from '../kit/ato1.js';
import { wideSleeve } from '../kit/norte.js';
import { kimonoTop, hakama, tabi, obi } from '../kit/kimono.js';
// Orion, Kaizer's sparring partner in the tutorial: tall and lean, very long straight black hair with violet locks that covers his right eye; a violet kimono edged in black,
// a black hakama, one black shoulder mantle, silver stars and the silver katana. An original design: the references gave only the colours, the long hair and the sword.
WEAPONS.vigilia = sword({ len: 1.0, width: .0175, curve: .070, steel: '#e8eefa', line: '#a878ff', grip: '#17101f', wrap: '#7a4ac8', guard: '#c8ced8', round: .044, sides: 4, gripLen: .29 });
/** a four-pointed star */
const star = (b, bone, x, y, z, r, col) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, L = i % 2 ? r * 1.6 : r; b.geo(new THREE.ConeGeometry(r * .22, L, 4), bone, col, 4, T(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, z, 0, 0, a - Math.PI / 2, [1, 1, .3])); } };
export default () => {
  const A = avatar({ ...ADULT, build: .42, headK: .92, neckK: 1.06, wide: .030, slant: .12, browS: .14, eye: [1.06, .86], lid: .52 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#e6c4b4', hair = '#170f24', sheen = '#3a2658', violet = '#8a46d8', lilac = '#b98af0', plum = '#4a2474', plums = '#2c1448', black = '#15121a', blacks = '#0b0910', silver = '#c9cfdc';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .09)), { color: skin, mat: 1 });
  const D = dress(b, A);
  kimonoTop(b, D, A, { color: plum, inner: plums, band: black, under: '#6a3aa0', low: 1.18 });
  wideSleeve(b, A, { color: plum, trim: black, from: .34, r0: .060, r1: .108, drop: .25 });
  D.bracer(black, silver, { from: .60, to: .96, at: [.12, .5, .88] });
  obi(b, D, A, { color: black, cord: silver, knot: -.06 });
  hakama(b, A, { color: black, inner: blacks, fold: blacks });
  tabi(b, A, { sock: '#2a2432', straw: '#3a3040', thong: violet });
  D.pauldron('#1d1826', silver, { side: 'L', r: .078, plates: 2, lift: .006 });
  for (const [x, y, r] of [[-.115, 1.345, .026], [-.140, 1.265, .014]]) star(b, 'chest', x, y, D.surf(x, y) + .025, r, silver);
  star(b, 'chest', 0, 1.30, D.surf(0, 1.30, true) - .030, .060, silver);
  scabbard(b, 'hips', [.165, 1.03, .10], [.270, .46, -.34], { color: '#1a1024', metal: silver, r: .021 });
  // the hair: Kaizer's own cut in black, the ends and some locks violet
  const wave = waver(b, { hair, red: violet, vol: .62 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.12, brow: .62, side: -.12, nape: -.76 });
    lay(b, hair, sheen, [[18, 10, 72, .050, .12, 0], [46, 13, 70, .048, .12, -.004]], { seed: 31, k: 1.13, brow: .66, side: -.35, nape: -.8, swirl: 8, sharp: .7 });
    tied(wave, { red: violet, ember: lilac });
    // the fringe: one long wave swept over the right eye, a short one over the left
    wave([[-.004, 1.772, .100], [-.052, 1.760, .148], [-.084, 1.690, .162], [-.074, 1.620, .158], [-.108, 1.540, .140]], .044, { amp: .008, freq: 1.3, curl: .022, hang: 0, th: .28, y0: 1.66, y1: 1.54 });
    wave([[-.020, 1.768, .108], [-.092, 1.740, .136], [-.128, 1.660, .128], [-.118, 1.580, .130], [-.150, 1.490, .112]], .038, { amp: .010, freq: 1.4, curl: .028, hang: 0, th: .3, y0: 1.62, y1: 1.48 });
    wave([[.006, 1.770, .104], [.058, 1.762, .140], [.108, 1.712, .128], [.132, 1.650, .100], [.162, 1.600, .086]], .034, { amp: .008, freq: 1.3, curl: .022, hang: 0, th: .3, y0: 1.66, y1: 1.56 });
    b.geo(new THREE.TorusGeometry(.048, .015, 8, 24), 'head', silver, 4, T(0, 1.800, -.135, -.95));
    b.geo(new THREE.OctahedronGeometry(.014), 'head', silver, 4, T(.112, 1.735, .030, 0, 0, 0, [.5, 1.6, 1]));
  });
  // one short mantle, from the left shoulder
  const cape = { name: 'cape', cols: 8, rows: 12, colorOut: black, colorIn: plum, trim: silver, trimHem: 1, th: .008, grav: 8, drag: .982, wind: 1.3, stiff: 1.0, body: 1.28, bone: 'chest', pleat: 5, amp: .024, rest: (u, t) => { const x = lerp(lerp(.02, -.02, t), lerp(sx + .08, .40, t), u); return V(x, 1.47 - .03 * u - (.70 + .28 * u) * t, -.19 + .07 * u * u * (1 - t) - .15 * t); } };
  return { id: 'orion', A, b, scale: 1.085, lift: .05, sho: sx + .01, weapon: 'vigilia', face: { skin, blush: '#c99a94', lash: '#0c0812', brow: '#14101e', eye: { col: '#9a5cf0', dark: '#2c1064', light: '#e0c8ff' }, iris: .80, sheet: 1, mouthW: 40 }, cloth: [cape] };
};
