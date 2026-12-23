// Cronos fights bare-handed: karate. Low front stance, one hand leading, the other fist drawn back to the hip (hikite), and the hips turn before the arm goes.
// Every strike pose lies exactly on its hit time in combat/attacks.js.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js';
const PR = { Rg: [1, .1, 0] }, PL = { Lg: [-1, .1, 0] }, GR = { Rg: [.35, 1, .1] }, GL = { Lg: [-.35, 1, .1] };
/** a fist waiting at the hip, knuckles down */
const hr = (y = .93) => ({ R: [-.27, y, .02], Rg: [-.6, .8, 0], Rp: [-.25, -.1, -1] }), hl = (y = .93) => ({ L: [.27, y, .02], Lg: [.6, .8, 0], Lp: [.25, -.1, -1] }), HR = hr(), HL = hl();
/** zenkutsu-dachi: front knee bent, back leg long; left or right foot leading. kiba: horse stance, square on. */
const left = (z = .5) => ({ LF: [.2, 0, z, 6, 0], RF: [-.22, 0, z - .96, -36, 10] }), right = (z = .5) => ({ RF: [-.2, 0, z, -6, 0], LF: [.22, 0, z - .96, 36, 10] }), kiba = { RF: [-.42, 0, 0, -14, 0], LF: [.42, 0, 0, 14, 0] };
export const BS = { ...NEUTRAL, arm: 0, h: [0, .77, .0], hr: [4, -34, 0], s: [6, 6, 0], ...HR, L: [.14, 1.24, .54], Lp: [.7, -.8, -.2], Lg: [-.2, 1, .1], fL: .12, RF: [-.24, 0, -.36, -42, 0], LF: [.2, 0, .34, 6, 0] };
const c = (k, o = {}) => clip(BS, k, { blend: .1, ...o }), form = (load, hit, follow, rest) => ({ load: { fL: 1, ...load }, hit, follow, rest, ease: 'snap' });
// --- tsuki, straight blows
const cock = { ...HR, L: [.12, 1.3, .58], ...GL, hr: [4, -52, 0], s: [5, -20, 0], h: [0, .74, -.06], ...left(.36) };
/** kizami-zuki: the leading hand, shoulder turned behind it */
const kizami = form({ ...HR, L: [.26, 1.22, .22], ...GL, hr: [4, -20, 0], s: [6, 4, 0], h: [0, .75, -.02], ...left(.36) }, { ...HR, L: [.02, 1.30, 1.2], ...PL, hr: [8, -48, 0], s: [8, -22, 0], h: [0, .72, .2], ...left(.6) });
/** gyaku-zuki: the hand opposite the leading foot, driven by the hip, the other fist torn back */
const gyaku = form(cock, { R: [-.03, 1.22, 1.25], ...PR, Rp: [-.8, -.6, -.2], ...hl(.88), hr: [10, 30, 0], s: [8, 26, 0], h: [.02, .69, .22], ...left(.62) });
/** the same blow at the belly, lower and shorter */
const body = form({ ...cock, h: [0, .7, -.04] }, { ...gyaku.hit, R: [-.03, .98, 1.2], h: [.02, .62, .22], hr: [16, 32, 0], s: [12, 26, 0] });
/** oi-zuki: a whole step, fist and foot of the same side arrive together */
const oi = form({ ...cock, h: [0, .66, -.16], hr: [10, -58, 0], s: [10, -24, 0] }, { R: [-.03, 1.2, 1.35], ...PR, Rp: [-.8, -.6, -.2], ...hl(.85), hr: [10, 22, 0], s: [8, 18, 0], h: [0, .66, .34], ...right(.8) });
/** choku-zuki from the horse stance, one hand out as the other comes home */
const chokuR = form({ ...hr(.8), L: [.06, 1.16, .9], ...PL, hr: [2, -10, 0], s: [4, -14, 0], h: [0, .64, 0], ...kiba }, { R: [-.05, 1.16, 1.1], ...PR, Rp: [-.8, -.6, -.2], ...hl(.8), hr: [4, 12, 0], s: [6, 18, 0], h: [0, .62, .02], ...kiba });
const chokuL = form({ ...hl(.8), R: [-.06, 1.16, .9], ...PR, hr: [2, 10, 0], s: [4, 14, 0], h: [0, .64, 0], ...kiba }, { L: [.05, 1.16, 1.1], ...PL, Lp: [.8, -.6, -.2], ...hr(.8), hr: [4, -12, 0], s: [6, -18, 0], h: [0, .62, .02], ...kiba });
/** ura-zuki, rising: sinks on the legs, then the whole body goes up under the chin */
const ura = form({ R: [-.34, .84, -.04], Rg: [-.4, .7, .5], Rp: [-.6, -.3, -.9], L: [.14, 1.2, .5], ...GL, hr: [14, -46, 0], s: [18, -22, 0], h: [0, .58, -.04], ...left(.4) }, { R: [-.02, 1.74, .56], Rg: [-.9, .1, -.3], Rp: [-.5, -.9, .2], ...HL, hr: [-4, 32, 0], s: [-10, 26, 0], h: [.02, .9, .24], LF: [.2, 0, .5, 14, 0], RF: [-.2, 0, -.12, -14, 52] });
/** uraken, spinning: he shows his back and the back of the fist comes round first */
const back0 = { R: [.16, 1.3, .3], ...GR, L: [.3, 1.2, .2], ...GL, hr: [4, 30, 0], s: [6, 26, 0], h: [0, .74, 0], ...left(.3) }, back1 = { R: [-.12, 1.3, 1.2], Rg: [0, 1, 0], Rp: [-.6, -.9, .2], ...HL, hr: [4, 58, 0], s: [4, 4, 0], h: [0, .74, .18], ...right(.5) };
/** gedan: one fist raised beside the ear, the open hand points at the spot; then the knee drops with the blow */
const aim = { R: [-.36, 1.74, -.04], Rg: [.2, .2, 1], Rp: [-1, .1, -.3], L: [.1, 1.02, .62], Lg: [-.6, .8, 0], fL: .1, hr: [-4, -38, 0], s: [-8, -18, 0], h: [0, .86, -.04], ...left(.3) }, gedan = { fL: 1, R: [-.06, .15, .6], ...PR, Rp: [-.9, .2, .1], L: [.34, .74, .0], Lg: [.4, .8, 0], hr: [32, 14, 0], s: [34, 18, 0], hd: [-14, 0, 0], h: [0, .47, .04], LF: [.24, 0, .42, 10, 0], RF: [-.24, 0, -.36, -14, 56] };
// --- keri, kicks: the knee goes first, the foot after it, and it comes back the same way
const guard = { L: [.16, 1.36, .42], ...GL, R: [-.24, 1.22, .3], ...GR };
/** mae-geri: front snap kick with the ball of the foot */
const mae0 = { ...guard, h: [.05, .86, .06], hr: [-2, 4, 0], s: [8, 0, 0], RF: [-.1, .60, .20, 0, 34], Rk: [-.1, .7, 1], LF: [.12, 0, .16, 22, 0] }, mae1 = { ...guard, R: [-.44, 1.06, .02], h: [.05, .87, .2], hr: [-16, 12, 0], s: [6, 6, 0], RF: [-.03, 1.12, 1.0, 0, -24], Rk: [-.1, .8, .8], LF: [.12, 0, .16, 34, 8] };
/** mawashi-geri: knee folded out to the side, standing foot turned away, shin whips round at the ribs */
const ma0 = { ...guard, h: [.07, .87, .08], hr: [-2, 26, -16], s: [6, -8, 8], RF: [-.52, .84, -.14, -40, 50], Rk: [-1, .5, .4], LF: [.13, 0, .2, 62, 6] }, ma1 = { L: [.2, 1.36, .34], ...GL, R: [-.58, 1.02, -.06], h: [.05, .89, .18], hr: [-4, 66, -30], s: [2, 0, 16], RF: [.02, 1.22, 1.0, 74, 46], Rk: [-.9, .6, .3], LF: [.13, 0, .18, 104, 12] }, ma2 = { ...ma1, hr: [-2, 88, -24], RF: [.34, 1.02, .72, 100, 40] };
/** ushiro-geri: back turned, looks over the shoulder, heel driven straight behind */
const us0 = { sp: -120, L: [.24, 1.38, .34], ...GL, R: [-.28, 1.34, .30], ...GR, hr: [12, 0, 0], s: [14, 0, 0], hd: [0, -40, 0], h: [.04, .84, 0], RF: [-.12, .52, .06, 0, 40], Rk: [-.1, .4, 1], LF: [.1, 0, .0, 6, 8] }, us1 = { sp: -180, L: [.22, 1.12, .36], R: [-.3, .98, .2], hr: [48, -14, 0], s: [10, -14, 0], hd: [-20, -50, 0], h: [.05, .9, -.06], RF: [-.08, 1.04, -.98, -10, 66], Rk: [-.2, -.6, .6], LF: [.1, 0, .02, 4, 8] };
/** fumikomi: the foot comes down like a hammer into the horse stance */
const fumi0 = { ...guard, h: [.1, .88, 0], hr: [0, 0, 6], s: [4, 0, -4], RF: [-.34, .66, .14, -20, 0], Rk: [-.6, .6, .8], LF: [.2, 0, 0, 16, 0] }, fumi1 = { ...hr(.74), ...hl(.74), h: [0, .56, 0], hr: [4, 0, 0], s: [8, 0, 0], ...kiba };
/** tora-guchi: a turning block that gathers both palms, then sends them, one high and one low */
const tora = { R: [-.10, 1.46, .82], L: [.10, 1.08, .82], Rg: [.6, .7, 0], Lg: [-.6, .7, 0], fL: 0, fR: 0, hr: [8, 0, 0], s: [8, 0, 0], h: [0, .66, .2], ...left(.6) };
// --- shared by every boss when he is hurt, held or beaten
const windR = { R: [-.56, 1.28, -.38], ...GR, L: [.18, 1.34, .52], hr: [2, -58, 0], s: [4, -38, 4], h: [-.05, .78, -.16], RF: [-.26, 0, -.38, -62, 0], LF: [.2, 0, .26, 4, 0] };
const slam0 = { R: [-.34, 1.96, .02], L: [.34, 1.96, .02], ...GR, ...GL, hr: [-10, 0, 0], s: [-22, 0, 0], h: [0, .96, -.02], RF: [-.26, 0, -.12, -20, 0], LF: [.26, 0, .06, 20, 0] };
const charge = { R: [-.46, 1.12, -.34], L: [.42, 1.12, -.3], ...GR, ...GL, hr: [10, 0, 0], s: [16, 0, 0], h: [0, .66, -.06], RF: [-.32, 0, -.08, -26, 0], LF: [.32, 0, .1, 26, 0] };
export const bossClips = {
  // kizami, gyaku, mawashi: jab, cross, round kick
  jab3: string(BS, [[kizami, .5, .4], [gyaku, 1.06], [{ load: { fL: 1, ...ma0 }, hit: ma1, follow: ma2, rest: ma0, ease: 'snap' }, 1.83, .42]], .8, { trail: 1 }),
  lunge: c([K(0, { fL: 1, ...oi.load }), K(.62, { ...oi.load, h: [0, .6, -.24] }), K(.80, { h: [0, .62, .08], hr: [20, -44, 0] }, 'in'), K(.88, oi.hit, 'snap'), K(1.25, {}), K(1.7, BS)]),
  volley: string(BS, [[chokuR, .54, .4], [chokuL, .94], [gyaku, 1.5, .44]], .65),
  slam: c([K(0, { fL: 1 }), K(.36, aim), K(.74, { R: [-.36, 1.82, -.1], h: [0, .9, -.06], s: [-12, -22, 0] }), K(.84, gedan, 'snap'), K(1.35, {}), K(1.8, BS)]),
  kick2: c([K(0, { fL: 1 }), K(.40, mae0), K(.46, {}), K(.54, mae1, 'snap'), K(.60, {}), K(.72, mae0), K(.90, { ...guard, h: [0, .8, .0], hr: [4, -30, 0], s: [6, -6, 0], RF: [-.16, 0, -.22, -30, 10], LF: [.12, 0, .16, 10, 0], sp: 0 }), K(1.12, us0, 'in'), K(1.22, us1, 'snap'), K(1.32, {}), K(1.50, { ...us0, sp: -200 }), K(1.98, { ...BS, sp: -360 })]),
  flurry: string(BS, [[gyaku, .64, .5], [kizami, .88], [body, 1.12], [kizami, 1.36], [ura, 2.12, .6]], .88),
  leap: c([K(0, { ...HR, ...HL, fL: 1, h: [0, .54, 0], hr: [10, 0, 0], s: [22, 0, 0], ...kiba }), K(.38, {}), K(.62, { ...aim, y: 1.9, hr: [-10, -30, 0], RF: [-.2, .42, -.34, -20, 60], LF: [.2, .56, .26, 6, 20] }, 'out'), K(.98, { y: 2.3, R: [-.36, 1.84, -.12], s: [-14, -22, 0] }), K(1.12, { ...gedan, y: 0 }, 'in'), K(1.7, {}), K(2.1, BS)]),
  fan: c([K(0, {}), K(.2, { fR: .1, R: [-.06, 1.0, .42], L: [.12, 1.52, .42], Rg: [.6, .7, 0], Lg: [-.6, .7, 0], hr: [2, -18, 0], h: [0, .74, 0] }), K(.44, { R: [-.42, 1.44, .34], L: [.42, 1.02, .34], hr: [2, 0, 0], s: [2, 0, 0], h: [0, .7, -.04] }), K(.7, { R: [-.27, 1.14, .16], L: [.27, .98, .16], Rp: [-.6, -.3, -.9], Lp: [.6, -.3, -.9], h: [0, .64, -.1], hr: [4, 0, 0], s: [10, 0, 0] }), K(.80, tora, 'snap'), K(1.3, {}), K(1.7, BS)]),
  vanish: c([K(0, { ...HR, ...HL, fL: 1, h: [0, .6, 0], hr: [8, 0, 0], s: [16, 0, 0] }), K(.34, {}), K(.44, { ...back0, sp: 0 }, 'out'), K(.72, { ...back0, h: [0, .68, -.04], hr: [6, 38, 0] }), K(.88, { ...back0, sp: -230 }, 'in'), K(.95, { ...back1, sp: -360 }, 'snap'), K(1.3, {}), K(1.75, { ...BS, sp: -360 })]),
  dial: c([K(0, { fL: 1 }), K(.32, fumi0), K(.54, { RF: [-.36, .74, .14, -20, 0] }), K(.62, fumi1, 'snap'), K(1.0, { L: [.12, 1.24, .62], Lg: [-.2, 1, .1], Lp: [.7, -.8, -.2], fL: .1, h: [0, .6, 0], hr: [2, -8, 0], s: [2, 0, 0] }), K(5.4, { h: [0, .57, 0] }), K(5.7, { ...HL, fL: 1, h: [0, .54, 0], s: [14, 0, 0] }, 'in'), K(6.6, { s: [20, 0, 0], hd: [14, 0, 0] }), K(7.0, BS)]),
  phase: c([K(0, { ...charge, h: [0, .5, 0], s: [34, 0, 0], hd: [26, 0, 0], R: [-.3, .6, .3], L: [.3, .6, .3] }), K(1.0, { h: [0, .48, 0] }), K(1.35, { ...slam0, R: [-.72, 1.66, -.1], L: [.72, 1.66, -.1], s: [-30, 0, 0], hd: [-30, 0, 0], h: [0, .92, 0] }, 'snap'), K(2.7, { R: [-.76, 1.7, -.14], L: [.76, 1.7, -.14] }), K(3.2, BS)]),
  recoil: c([K(0, { ...windR, R: [-.7, 1.72, -.1], L: [.5, 1.3, .2], hr: [-14, -30, 0], s: [-20, -26, 0], hd: [-16, 0, 0], h: [0, .84, -.2] }), K(.10, { h: [0, .76, -.24] }, 'out'), K(.5, { s: [-6, -16, 0], R: [-.54, 1.2, .0], h: [0, .7, -.12] }), K(1.1, { s: [18, -6, 0], hd: [14, 0, 0], R: [-.36, .9, .26], L: [.34, .9, .3] }), K(1.4, BS)], { blend: .03 }),
  clash: c([K(0, { R: [-.6, 1.6, .2], L: [.5, 1.4, .3], s: [-10, -10, 0], hr: [-4, -20, 0] }), K(.2, BS)], { blend: .03 }),
  broken: c([K(0, { ...charge, h: [0, .7, -.1], s: [-16, 0, 6], hd: [-18, 0, 0], R: [-.6, 1.3, .1], L: [.6, 1.2, .1] }), K(.35, { h: [0, .46, -.02], hr: [10, 0, 0], s: [34, 4, 4], hd: [26, 0, 0], R: [-.34, .44, .34], L: [.36, .62, .24], RF: [-.22, 0, -.38, -12, 60], LF: [.22, 0, .22, 10, 0] }), K(2, { h: [0, .43, -.02], s: [38, 4, 4] }), K(4, { h: [0, .46, -.02] }), K(4.5, BS)], { blend: .06 }),
  execHit: c([K(0, { ...charge, hr: [-30, 0, 0], s: [-26, 0, 0], hd: [-30, 0, 0], h: [0, .8, -.2], y: .2, R: [-.7, 1.4, .1], L: [.7, 1.4, .1], RF: [-.2, .1, .1, 0, -20], LF: [.2, .2, .2, 0, -20] }), K(.3, { h: [0, .3, -.4], hr: [-70, 0, 0], y: 0, R: [-.7, .3, -.4], L: [.7, .3, -.4], RF: [-.24, 0, .4, -10, -20], LF: [.24, 0, .5, 10, -20] }, 'in'), K(.8, {}), K(1.2, { ...charge, h: [0, .5, 0], s: [34, 0, 0], hd: [20, 0, 0], R: [-.3, .4, .3], L: [.3, .9, .2] }), K(1.6, BS)], { blend: .04 }),
  die: c([K(0, { ...charge, hr: [-20, 0, 0], s: [-26, 0, 0], hd: [-30, 0, 0], h: [0, .82, -.1], R: [-.66, 1.3, .1], L: [.66, 1.3, .1] }), K(1.0, { h: [0, .44, 0], hr: [0, 0, 0], s: [4, 0, 0], hd: [-26, 0, 0], R: [-.42, .72, .1], L: [.42, .72, .1], RF: [-.2, 0, -.36, -8, 60], LF: [.2, 0, -.34, 8, 60] }), K(5, { hd: [-34, 0, 0] })], { blend: .08 }),
  intro: c([K(0, { fL: 1, ...GR, ...GL, h: [0, .9, 0], hr: [0, 0, 0], s: [4, 0, 0], hd: [12, 0, 0], R: [-.42, .84, .04], L: [.42, .84, .04], RF: [-.18, 0, 0, -16, 0], LF: [.18, 0, 0, 16, 0] }), K(.8, { hd: [-4, 0, 0] }), K(1.3, { R: [-.08, 1.22, .4], L: [.1, 1.2, .42], ...PR, ...PL }, 'snap'), K(1.9, {}), K(2.4, BS)], { blend: .01 }),
  taunt: c([K(0, { R: [-.2, 1.2, .6], Rg: [0, 0, 1], L: [.36, 1.0, .1], s: [0, 8, 0], h: [0, .9, 0], hr: [0, -14, 0] }), K(.6, { R: [-.2, 1.26, .5] }), K(1.0, BS)]),
  hop: c([K(0, { h: [0, .66, 0], s: [20, 0, 0] }), K(.1, { y: .25, h: [0, .8, -.1], hr: [-10, -26, 0], LF: [.2, .2, .3, 6, 30], RF: [-.24, .14, 0, -40, 30] }, 'out'), K(.32, { y: 0, h: [0, .68, 0] }, 'in'), K(.5, BS)], { blend: .05 }),
};
