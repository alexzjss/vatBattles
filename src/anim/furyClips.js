// Mamon with both hands (battle 22): claws, a body thrown forward, fists into the ground and fire let out of the whole of him.
// Every strike pose lies exactly on its hit time in combat/gloam.js.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js'; import { mamonClips } from './mamonClips.js';
const HAND = { fR: .25, fL: .25, Rg: [.2, .2, 1], Lg: [-.2, .2, 1], Rp: [-.6, -.7, -.3], Lp: [.6, -.7, -.3] };
/** low and wide, hands open like claws: there is nothing bored left in him */
export const FS = { ...NEUTRAL, ...HAND, arm: 0, h: [0, .80, 0], hr: [10, -10, 0], s: [16, -4, 0], hd: [-12, 10, 0], R: [-.52, .96, .30], L: [.46, 1.10, .36], RF: [-.24, 0, -.18, -28, 0], LF: [.22, 0, .18, 12, 0] };
const c = (k, o = {}) => clip(FS, k, { blend: .08, ...o }), lead = (z = .5) => ({ LF: [.22, 0, z, 8, 0], RF: [-.24, 0, z - .9, -32, 24] }), cross = (z = .5) => ({ RF: [-.20, 0, z, -8, 0], LF: [.24, 0, z - .9, 28, 26] });
/** right claw, high to low; the left is its mirror */
const rake = { load: { R: [-.72, 1.66, -.10], L: [.30, 1.20, .50], hr: [4, -38, 0], s: [0, -24, 0], hd: [-6, 30, 0], h: [0, .84, -.02], ...lead(.3) }, hit: { R: [-.02, 1.22, 1.14], L: [.55, 1.05, -.10], hr: [12, 16, 0], s: [16, 16, 0], hd: [-12, -10, 0], h: [0, .72, .22], ...lead(.6) }, follow: { R: [.46, .80, .72], L: [.58, 1.02, -.16], hr: [16, 36, 0], s: [20, 24, 0], hd: [-10, -26, 0], h: [0, .68, .22], ...lead(.6) }, ease: 'snap' };
const hook = { load: { L: [.72, 1.66, -.10], R: [-.30, 1.20, .50], hr: [4, 38, 0], s: [0, 24, 0], hd: [-6, -30, 0], h: [0, .84, -.02], ...cross(.3) }, hit: { L: [.02, 1.22, 1.14], R: [-.55, 1.05, -.10], hr: [12, -16, 0], s: [16, -16, 0], hd: [-12, 10, 0], h: [0, .72, .22], ...cross(.6) }, follow: { L: [-.46, .80, .72], R: [-.58, 1.02, -.16], hr: [16, -36, 0], s: [20, -24, 0], hd: [-10, 26, 0], h: [0, .68, .22], ...cross(.6) }, ease: 'snap' };
/** both hands, from over the head down to the knees */
const maul = { load: { R: [-.20, 2.02, -.06], L: [.20, 2.02, -.06], hr: [-10, 0, 0], s: [-18, 0, 0], hd: [6, 0, 0], h: [0, .94, -.06], ...lead(.24) }, hit: { R: [-.14, .86, 1.02], L: [.14, .86, 1.02], hr: [24, 0, 0], s: [30, 0, 0], hd: [-22, 0, 0], h: [0, .60, .30], ...lead(.72) }, follow: { R: [-.34, .42, .84], L: [.34, .42, .84], hr: [28, 0, 0], s: [36, 0, 0], hd: [-26, 0, 0], h: [0, .54, .30], ...lead(.72) }, ease: 'snap' };
/** the last of a string: a right hand with the whole body behind it */
const drive = { load: { R: [-.46, 1.24, -.34], L: [.20, 1.34, .62], hr: [4, -54, 0], s: [6, -32, 0], hd: [-6, 46, 0], h: [0, .68, -.14], ...lead(.34) }, hit: { R: [-.04, 1.34, 1.38], L: [.52, 1.10, -.22], hr: [14, 28, 0], s: [16, 28, 0], hd: [-10, -24, 0], h: [0, .66, .36], ...lead(.8) }, ease: 'snap' };
const AIR = { R: [-.60, 1.80, .10], L: [.60, 1.80, .10], hr: [-6, 0, 0], s: [-14, 0, 0], hd: [10, 0, 0], h: [0, .98, 0], RF: [-.22, .34, -.20, -20, 30], LF: [.22, .22, .22, 10, 10] };
const CURL = { R: [-.10, 1.10, .34], L: [.10, 1.18, .34], fR: 1, fL: 1, hr: [16, 0, 0], s: [30, 0, 0], hd: [22, 0, 0], h: [0, .62, 0] };
const BURST = { R: [-.86, 1.30, .06], L: [.86, 1.30, .06], fR: 0, fL: 0, hr: [-10, 0, 0], s: [-22, 0, 0], hd: [-26, 0, 0], h: [0, .96, 0], RF: [-.34, 0, -.04, -34, 0], LF: [.34, 0, .06, 30, 0] };
const PLANT = { R: [-.30, .16, .62], L: [.30, .16, .62], fR: .1, fL: .1, hr: [36, 0, 0], s: [40, 0, 0], hd: [-40, 0, 0], h: [0, .42, .06], RF: [-.34, 0, -.34, -20, 50], LF: [.30, 0, .28, 16, 0] };
const COIL = { R: [-.56, 1.10, -.36], L: [-.10, 1.20, .10], fR: .1, hr: [6, -48, 0], s: [8, -28, 0], hd: [-6, 40, 0], h: [0, .74, -.08], ...lead(.3) };
const PITCH = { R: [-.08, 1.34, 1.28], L: [.56, 1.00, -.20], fR: 0, hr: [12, 24, 0], s: [14, 24, 0], hd: [-8, -20, 0], h: [0, .70, .28], ...lead(.74) };
const PITCHL = { L: [.08, 1.34, 1.28], R: [-.56, 1.00, -.20], fL: 0, hr: [12, -24, 0], s: [14, -24, 0], hd: [-8, 20, 0], h: [0, .70, .28], ...cross(.74) };
const { hop, recoil, broken, execHit, die, phase, yield: yield_ } = mamonClips;
export const furyClips = {
  hop, recoil, broken, execHit, die, phase, yield: yield_,
  claws: string(FS, [[rake, .50, .40], [hook, .84, .26], [maul, 1.46, .46]], .8), frenzy: string(FS, [[rake, .46, .36], [hook, .66, .18], [rake, .86, .18], [hook, 1.06, .18], [maul, 1.62, .42], [drive, 2.24, .48]], .8),
  answer: string(FS, [[drive, .52, .40]], .8), rush: string(FS, [[drive, .70, .50], [hook, 1.22, .36], [rake, 1.64, .32], [maul, 2.20, .44]], .85),
  dive: c([K(0, {}), K(.40, { ...CURL, h: [0, .56, 0] }), K(.52, AIR, 'snap'), K(1.00, { ...AIR, h: [0, 1.02, .1] }), K(1.18, maul.hit, 'snap'), K(1.26, maul.follow, 'out'), K(1.8, {}), K(2.2, FS)]),
  nova: c([K(0, {}), K(.34, CURL, 'out'), K(1.36, { ...CURL, h: [0, .58, 0] }), K(1.50, BURST, 'snap'), K(2.0, BURST), K(2.6, FS)]),
  roots: c([K(0, {}), K(.30, maul.load), K(.52, PLANT, 'snap'), K(1.5, PLANT), K(1.9, {}), K(2.2, FS)]),
  snare: c([K(0, {}), K(.36, COIL), K(.52, PITCH, 'snap'), K(1.3, PITCH), K(1.7, FS)]),
  hurl: c([K(0, {}), K(.34, COIL), K(.50, PITCH, 'snap'), K(.72, { ...COIL, L: [.56, 1.10, -.36], R: [.10, 1.20, .10], hr: [6, 48, 0], s: [8, 28, 0], hd: [-6, -40, 0] }), K(.90, PITCHL, 'snap'), K(1.16, { ...maul.load }), K(1.42, maul.hit, 'snap'), K(1.9, {}), K(2.3, FS)]),
  pyre: c([K(0, {}), K(.40, maul.load), K(.62, PLANT, 'snap'), K(2.2, PLANT), K(2.5, CURL), K(3.2, { ...CURL, h: [0, .58, 0] }), K(3.34, BURST, 'snap'), K(3.9, BURST), K(4.5, FS)]),
  intro: c([K(0, FS), K(1, FS)]), land: c([K(0, PLANT), K(.6, PLANT), K(1.4, FS)], { blend: .01 }),
  roar: c([K(0, {}), K(.4, CURL), K(.9, BURST, 'snap'), K(2.0, BURST), K(2.5, FS)]),
};
