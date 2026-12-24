// How each of the three fights, whatever he carries. Laid over the set of the weapon (weaponClips.js, fistClips.js):
//   Thomas: the strong fist. Side on, one palm out, the other hand behind him; the legs do the fighting.
//   Mikhail: the shinobi. Low and thrown forward, covers ground, turns and leaps, keeps the foe at the end of his reach.
//   Shinkai: the avenger's school. Upright and still, then very fast: short draws, points, heels.
// Contact times are those of every style (strikes.js), so combat numbers do not change.
// Each hero: stance(mv), loco (laid over STYLE), strikes(mv, S) over l1..retreat, finish(F) for riposte and execution, vfx(mv), air(mv), dodge(S, dx, dz, hands).
import { AT, build, strike, combo, riposte, execution } from './strikes.js';

const BARE = { karate: 1, brawl: 1, sambo: 1 };
/** feet. lead: left foot forward, right behind */
const lead = (z, d = .58) => ({ LF: [.13, 0, z, 4, 0], RF: [-.19, 0, z - d, -52, 16] }), pass = (z, d = .6) => ({ RF: [-.13, 0, z, -6, 0], LF: [.17, 0, z - d, 44, 34] });
/** where the weapon waits while the legs or the other hand work: [hand, point] */
const AWAY = { lance: [[-.44, 1.00, .00], [-.16, .97, .18]], katana: [[-.40, .96, -.14], [-.30, -.40, -.87]], sword: [[-.40, .96, -.14], [-.30, -.40, -.87]], rapier: [[-.42, .98, -.10], [-.30, -.40, -.87]], hatchet: [[-.42, 1.00, -.08], [-.34, .60, -.72]], maul: [[-.34, 1.16, .12], [-.16, .80, -.58]], drill: [[-.40, 1.08, .06], [-.30, .14, .94]] };
/** the hands of a kick or a leap: what he carries held out of the way, the free arm thrown for balance */
const hands = (mv, L = [.34, 1.24, .26], R = [-.40, 1.06, -.06]) => BARE[mv] ? { two: 0, R, L, fR: 1, fL: .4 } : { two: 0, R: AWAY[mv][0], w: AWAY[mv][1], L, fL: .4 };

// ---- kicks, shared: side 'R' or 'L' is the leg that strikes ----
const flip_ = ([x, y, z, yaw = 0, pitch = 0]) => [-x, y, z, -yaw, pitch];
/** turns a right-legged drawing into a left-legged one (feet and hips only; the hands stay as they are) */
const mirror = p => { const o = { ...p }; if (p.RF) o.LF = flip_(p.RF); if (p.LF) o.RF = flip_(p.LF); if (p.h) o.h = [-p.h[0], p.h[1], p.h[2]]; if (p.hr) o.hr = [p.hr[0], -p.hr[1], -p.hr[2]]; if (p.s) o.s = [p.s[0], -p.s[1], -p.s[2]]; return o; };
const leg = (side, f) => side === 'R' ? f : { ...f, limb: 'ftL', load: mirror(f.load), deep: f.deep && mirror(f.deep), hit: mirror(f.hit), follow: f.follow && mirror(f.follow), settle: f.settle && mirror(f.settle) };
const KICK = {
  /** roundhouse: the hip turns over and the shin follows. high: the height of the foot */
  round: (g, high = 1.22, side = 'R') => leg(side, { limb: 'ftR', load: { ...g, h: [.05, .80, .02], hr: [0, 0, -4], s: [6, -12, 4], RF: [-.28, .10, -.26, -40, 40], LF: [.13, 0, .18, 30, 0] }, deep: { h: [.07, .88, .08], hr: [-2, 28, -16], s: [6, -10, 8], RF: [-.48, high * .66, -.04, -40, 50], LF: [.13, 0, .20, 62, 6] }, hit: { h: [.05, .90, .18], hr: [-4, 66, -30], s: [2, 0, 16], RF: [.02, high, .98, 74, 46], LF: [.13, 0, .18, 104, 12] }, follow: { hr: [-2, 84, -26], RF: [.28, high * .9, .74, 92, 42] }, settle: { h: [.02, .82, .08], hr: [0, 30, -8], s: [4, 4, 4], RF: [-.14, .18, .26, 16, 16], LF: [.13, 0, .10, 40, 4] } }),
  /** the whirlwind: a whole turn off the floor, the leg held out level */
  wheel: (g, high = 1.25, turns = 1) => ({ limb: 'ftR', load: { ...g, h: [0, .66, -.02], hr: [10, -52, 0], s: [14, -26, 0], sp: 0, RF: [-.22, 0, -.34, -58, 0], LF: [.16, 0, .24, 14, 0] }, deep: { h: [.02, .90, .04], y: .10, hr: [0, 10, -10], s: [4, 0, 6], sp: 360 * turns - 170, RF: [-.34, .60, .10, 0, 40], LF: [.14, .20, -.12, 40, 40] }, hit: { sp: 360 * turns, y: .16, h: [.05, .90, .16], hr: [-6, 64, -34], s: [2, 0, 18], RF: [.02, high, 1.02, 76, 34], LF: [.13, .34, -.16, 80, 40] }, follow: { sp: 360 * turns + 30, y: .08, RF: [.28, high * .86, .80, 92, 32] }, settle: { sp: 360 * turns, y: 0, h: [0, .70, .04], hr: [10, 8, 0], s: [12, 0, 0], RF: [-.18, 0, -.10, -30, 0], LF: [.18, 0, .20, 16, 0] } }),
  /** heel from above the head, straight down */
  axe: (g) => ({ limb: 'ftR', load: { ...g, h: [0, .84, 0], hr: [2, -20, 0], s: [4, -8, 0], RF: [-.20, .30, -.10, -10, 30], LF: [.14, 0, .14, 16, 0] }, deep: { h: [0, .94, .10], y: .08, hr: [-18, 0, 0], s: [-6, 0, 0], RF: [-.08, 1.58, .52, 0, -20], LF: [.14, .06, .02, 16, 40] }, hit: { y: 0, h: [0, .66, .30], hr: [14, 8, 0], s: [20, 4, 0], hd: [-10, 0, 0], RF: [-.08, .42, 1.02, 0, 30], LF: [.15, 0, -.06, 30, 20] }, follow: { h: [0, .58, .34], RF: [-.12, .02, .86, -6, 0] }, ease: 'snap' }),
  /** straight up under the chin, the whole body laid back behind it */
  rise: (g) => ({ limb: 'ftR', load: { ...g, h: [0, .56, .04], hr: [22, -16, 0], s: [28, -8, 0], hd: [-22, 0, 0], RF: [-.22, 0, -.26, -30, 10], LF: [.15, 0, .28, 8, 0] }, deep: { h: [0, .80, .14], hr: [-6, 0, 0], s: [4, 0, 0], RF: [-.10, .50, .40, 0, 10], LF: [.14, 0, .18, 20, 10] }, hit: { h: [0, .94, .20], y: .05, hr: [-34, 8, 0], s: [-10, 0, 0], hd: [14, 0, 0], RF: [-.06, 1.60, .66, 0, -30], LF: [.13, .02, .10, 24, 60] }, follow: { y: .10, hr: [-38, 8, 0], RF: [-.06, 1.66, .46, 0, -40] }, settle: { y: 0, h: [0, .72, 0], hr: [6, 0, 0], s: [8, 0, 0], hd: [0, 0, 0], RF: [-.18, 0, -.22, -36, 10], LF: [.15, 0, .20, 10, 0] } }),
  /** crouched on one hand, the other leg goes round at the ankles */
  sweep: (g) => ({ limb: 'ftR', load: { ...g, h: [0, .50, 0], hr: [20, -70, 0], s: [24, -20, 0], L: [.30, .50, .34], sp: 0, RF: [-.44, .02, -.34, -70, 20], LF: [.14, 0, .16, 20, 30] }, deep: { h: [0, .38, .02], hr: [30, -30, 0], L: [.16, .14, .46], sp: 30, RF: [-.80, .06, .10, -40, 30] }, hit: { sp: 170, h: [0, .36, .04], hr: [26, 20, -10], s: [22, 6, 0], L: [.30, .16, .40], RF: [-.10, .10, 1.06, 30, 30], LF: [.20, 0, -.08, 40, 40] }, follow: { sp: 240, RF: [-.70, .10, .52, -30, 30] }, settle: { sp: 360, h: [0, .62, 0], hr: [12, -10, 0], s: [14, 0, 0], RF: [-.20, 0, -.24, -40, 0], LF: [.16, 0, .18, 12, 0] }, ease: 'lin' }),
  /** both feet leave: the body arrives behind one heel, far from where it started */
  fly: (g) => ({ limb: 'ftR', load: { ...g, h: [0, .60, -.16], hr: [18, 20, 0], s: [20, 8, 0], hd: [-16, -10, 0], RF: [-.20, 0, -.30, -30, 10], LF: [.16, 0, .14, 20, 0] }, deep: { h: [.04, .90, .06], y: .16, hr: [0, 50, -12], s: [4, 0, 6], RF: [-.20, .70, .14, 50, 20], LF: [.16, .28, -.14, 60, 40] }, hit: { y: .20, h: [.05, .92, .36], hr: [-4, 82, -38], s: [0, 6, 8], hd: [0, -16, 0], RF: [-.02, 1.08, 1.16, 86, 0], LF: [.16, .36, .02, 100, 30] }, follow: { y: .12, RF: [-.02, 1.00, 1.18, 86, 0] }, settle: { y: 0, h: [0, .62, .30], hr: [14, 20, 0], s: [16, 0, 0], hd: [-10, 0, 0], RF: [-.20, 0, .42, -20, 0], LF: [.18, 0, -.06, 30, 30] }, ease: 'snap' }),
  /** a hop back, the toe left in his way */
  hopBack: (g) => ({ limb: 'ftR', load: { ...g, h: [0, .66, .04], hr: [10, -10, 0], s: [14, 0, 0], RF: [-.17, 0, -.14, -20, 0], LF: [.17, 0, .14, 10, 0] }, hit: { h: [0, .90, -.20], y: .10, hr: [-18, 10, 0], s: [-6, 0, 0], RF: [-.08, 1.05, .62, 0, -16], LF: [.15, .06, -.24, 8, 30] }, settle: { y: 0, h: [0, .66, -.22], hr: [16, 0, 0], s: [18, 0, 0], RF: [-.20, 0, -.46, -30, 10], LF: [.18, 0, .04, 10, 0] } }),
  /** the side kick: hip turned over, heel leading, the body a line behind it */
  side: (g, high = 1.10) => ({ limb: 'ftR', load: { ...g, h: [.05, .82, -.02], hr: [2, 20, 0], s: [8, 0, 0], RF: [-.20, .20, .10, -10, 20], LF: [.13, 0, .10, 40, 0] }, deep: { h: [.06, .88, .06], hr: [0, 62, -10], s: [8, 0, 6], RF: [-.14, .72, .34, 60, 10], LF: [.13, 0, .12, 92, 4] }, hit: { h: [.05, .88, .22], hr: [0, 80, -30], s: [0, 6, 6], hd: [0, 10, 0], RF: [-.02, high, 1.08, 86, 0], LF: [.12, 0, .14, 120, 8] }, settle: { h: [.02, .82, .10], hr: [0, 40, -10], s: [4, 4, 4], RF: [-.12, .20, .40, 30, 10], LF: [.13, 0, .08, 60, 4] }, ease: 'snap' }),
  knee: (g) => ({ limb: 'shR', load: { ...g, hr: [6, -20, 0], s: [10, -6, 0], h: [0, .72, 0], ...lead(.30) }, hit: { h: [.05, .96, .42], y: .16, hr: [-20, 18, 0], s: [20, 0, 0], RF: [-.09, .72, .48, 0, 50], LF: [.13, .10, .24, 30, 40] }, settle: { y: 0, h: [.02, .80, .28], hr: [0, 8, 0], s: [12, 0, 0], RF: [-.14, .06, .36, -6, 8], LF: [.13, 0, .10, 20, 0] } }),
};

// ============ Thomas: the strong fist ============
const PALM = { L: [.06, 1.24, .66], Lg: [0, 1, 0], Lp: [.5, -.9, 0], fL: 0 };
const thomas = {
  stance(mv, S) {
    if (mv === 'lance') return S; // the lance takes both hands: his guard is the spear's
    const base = { ...S, two: 0, h: [0, .83, 0], hr: [0, -46, 0], s: [0, -8, 0], hd: [0, 46, 0], ...PALM, RF: [-.20, 0, -.34, -62, 0], LF: [.12, 0, .30, 0, 0] };
    return BARE[mv] ? { ...base, R: [-.08, .98, -.22], Rp: [-.8, -.2, -.6], fR: .3 } : { ...base, R: AWAY[mv][0], w: AWAY[mv][1] };
  },
  loco: { freq: 2.05, stride: .42, lean: 12, gait: 'sprint' },
  strikes(mv) {
    const g = hands(mv), F = {
      l2: KICK.round(g, 1.34), l3: KICK.side(g, 1.22), launch: KICK.rise(g), sweep: KICK.sweep(g), blast: KICK.fly(g), retreat: KICK.hopBack(g),
      // held back a beat: the whole turn on the standing leg, ending in the heel
      delay: (k => ({ ...k, load: { ...k.load, sp: 0 }, deep: { ...k.deep, sp: 220 }, hit: { ...k.hit, sp: 360 }, settle: { ...k.settle, sp: 360 } }))(KICK.side(hands(mv, [.42, 1.26, .08]), 1.22)),
      // the whirlwind: the one full turn, with the whole wind-up it needs
      heavy: (w => ({ ...w, load: { ...w.load, h: [0, .58, -.10], hr: [14, -74, 0], s: [20, -36, 0] } }))(KICK.wheel(hands(mv, [.40, 1.28, .10]), 1.38)),
    };
    // with the lance the haft does the work; his legs keep what a spearman would use them for
    if (mv === 'lance') for (const k of ['l2', 'l3', 'blast', 'heavy']) delete F[k];
    if (BARE[mv]) Object.assign(F, {
      // the lead leg snaps out before the hands have moved, then the other goes over it, then the side kick, then the heel coming down
      l1: KICK.round({ ...g, ...PALM }, 1.02, 'L'), l4: KICK.axe(g),
      brk: KICK.knee({ R: [-.14, 1.36, .40], L: [.14, 1.36, .40], fR: 1, fL: 1 }),
    });
    return F;
  },
  finish: (F, mv, B) => ({ riposte: [F.l2, F.l3 || B.l3], exec: [F.l2, F.launch, BARE[mv] ? F.l4 : KICK.axe(hands(mv))] }),
  vfx: mv => mv === 'lance' ? { launch: 'rise', sweep: 'sweep', retreat: 'rise' } : ({ l2: 'round', l3: 'flying', launch: 'rise', sweep: 'sweep', blast: 'flying', retreat: 'rise', heavy: 'round', ...(BARE[mv] ? { l1: 'round', l4: 'axe', brk: 'blunt' } : {}) }),
};

// ============ Mikhail: the shinobi ============
/** a long pass: the whole body leaves with the blade */
const DEEP = { LF: [.14, 0, -.30, 20, 36], RF: [-.14, 0, .86, -6, 0] };
const mikhail = {
  stance(mv, S) {
    const base = { ...S, two: 0, h: [0, .70, .02], hr: [12, -28, 0], s: [18, -8, 0], hd: [-20, 30, 0], L: [.14, 1.14, .50], Lg: [-.3, .95, 0], fL: .15, LF: [.17, 0, .38, 6, 0], RF: [-.26, 0, -.42, -58, 18] };
    return BARE[mv] ? { ...base, R: [-.36, .94, -.20], fR: .4 } : mv === 'maul' || mv === 'drill' ? { ...base, R: AWAY[mv][0], w: AWAY[mv][1] } : { ...base, R: [-.40, .96, -.16], w: [-.55, -.10, -.83], Rp: [-.8, -.4, -.5] };
  },
  loco: { freq: 2.15, stride: .46, lean: 24, gait: 'shinobi' },
  strikes(mv) {
    const g = hands(mv, [.46, 1.14, -.24], [-.48, 1.10, -.22]), open = { two: 0, L: [.48, 1.10, -.22], fL: 0 };
    const F = { launch: KICK.rise(g), sweep: KICK.sweep(g), retreat: KICK.hopBack(hands(mv, [.40, 1.40, .16])) };
    // held back a beat: he sinks, then crosses the ground with the arm at full length
    F.delay = BARE[mv]
      ? { limb: 'haR', load: { two: 0, h: [0, .56, -.16], hr: [16, -50, 0], s: [18, -26, 0], hd: [-14, 50, 0], R: [-.38, 1.00, -.30], fR: 1, L: [.20, 1.10, .34], fL: .2, ...lead(.22, .66) }, hit: { R: [-.04, 1.26, 1.04], fR: 1, L: [.48, 1.04, -.30], h: [0, .60, .56], hr: [20, 34, 0], s: [14, 20, 0], hd: [-20, -28, 0], LF: [.14, 0, -.14, 50, 30], RF: [-.12, 0, 1.06, 0, 0] }, ease: 'snap' }
      : { load: { ...open, h: [0, .54, -.18], hr: [18, 46, 0], s: [20, 30, 0], hd: [-16, -44, 0], R: [.18, .94, .12], w: [.66, -.20, -.72], L: [.30, 1.04, .26], ...pass(.20, .66) }, hit: { R: [-.14, 1.22, 1.00], w: [-.08, .04, .99], h: [0, .58, .58], hr: [22, -12, 0], s: [14, -10, 0], hd: [-18, 12, 0], L: [.52, 1.06, -.34], ...pass(1.04, 1.18) }, follow: { R: [-.64, 1.40, .28], w: [-.92, .26, .28], hr: [12, -50, 0], s: [6, -32, 0] }, ease: 'snap' };
    if (mv === 'sword' || mv === 'katana' || mv === 'hatchet') Object.assign(F, {
      // drawn from behind him as he passes, the arm all the way out
      l1: { load: { ...open, h: [0, .62, -.08], hr: [14, 40, 0], s: [18, 26, 0], R: [.16, 1.02, .16], w: [.82, -.18, -.54], L: [.34, 1.06, .20], ...lead(.20) }, hit: { R: [-.20, 1.30, .84], w: [-.20, .10, .97], h: [0, .64, .36], hr: [18, -16, 0], s: [14, -12, 0], L: [.50, 1.08, -.30], ...DEEP }, follow: { R: [-.62, 1.36, .34], w: [-.94, .14, .30], hr: [12, -46, 0], s: [8, -32, 0] } },
      // backhand from across the body, the hips opening, at the full length of the arm
      l2: { load: { ...open, h: [0, .66, .02], hr: [8, 36, 0], s: [10, 28, 0], R: [.20, 1.22, .24], w: [.86, .06, -.50], ...pass(.20) }, hit: { h: [0, .68, .30], hr: [12, -14, 0], s: [10, -16, 0], R: [-.22, 1.30, .86], w: [-.14, .04, .99], ...pass(.58, .84) }, follow: { R: [-.62, 1.36, .36], w: [-.94, .08, .32], hr: [10, -40, 0] } },
      // the reaching point: from the back foot to the tip in one line
      l3: { thrust: 1, load: { ...open, h: [0, .60, -.14], hr: [12, -56, 0], s: [14, -28, 0], hd: [-14, 56, 0], R: [-.42, 1.14, -.30], w: [.06, .06, 1], L: [.12, 1.24, .60], ...lead(.20, .62) }, hit: { R: [-.06, 1.30, 1.18], w: [0, .02, 1], h: [0, .60, .52], hr: [20, 40, 0], s: [14, 22, 0], hd: [-22, -34, 0], L: [.50, 1.00, -.36], LF: [.14, 0, -.20, 50, 30], RF: [-.12, 0, 1.08, 0, 0] }, ease: 'snap' },
      // up on the front foot, then everything falls on the edge
      l4: { load: { ...open, h: [0, .86, 0], hr: [-4, -20, 0], s: [-10, -10, 0], R: [-.24, 1.72, -.04], w: [-.10, .44, -.89], ...lead(.24) }, deep: { y: .05, R: [-.20, 1.76, .02], w: [0, .62, -.78] }, hit: { y: 0, h: [0, .52, .36], hr: [26, 8, 0], s: [28, 6, 0], hd: [-22, 0, 0], R: [-.10, .90, .76], w: [0, -.42, .91], L: [.50, 1.20, -.20], LF: [.19, 0, -.16, 30, 30], RF: [-.14, 0, .72, -8, 0] }, ease: 'snap' },
      // wound right round behind him, then a leap that closes the whole distance
      heavy: { load: { ...open, h: [-.02, .58, -.16], hr: [10, -80, 0], s: [10, -38, 0], hd: [-8, 70, 0], R: [-.56, 1.20, -.34], w: [-.50, .10, -.86], L: [.10, 1.30, .60], fL: .2, ...lead(.24, .7) }, hit: { y: .10, h: [0, .66, .50], hr: [20, 30, 0], s: [22, 26, 0], hd: [-22, -20, 0], R: [-.08, 1.10, 1.04], w: [.10, -.14, .98], L: [.50, 1.20, -.34], LF: [.16, .16, -.40, 20, 50], RF: [-.14, 0, 1.00, -6, 0] }, follow: { y: 0, R: [.36, .78, .70], w: [.80, -.54, .26], h: [0, .50, .52], hr: [24, 56, 0], s: [28, 38, 0] }, ease: 'snap' },
      blast: KICK.fly(g),
    });
    if (BARE[mv]) {
      const fist = { two: 0, fR: 1, fL: 1 };
      Object.assign(F, {
        // the long straight, running through him
        l1: { limb: 'haL', load: { ...fist, h: [0, .64, -.08], hr: [12, 20, 0], s: [14, 12, 0], L: [.34, 1.16, -.06], R: [-.30, 1.20, .24], ...pass(.16) }, hit: { L: [.04, 1.34, .96], R: [-.48, 1.10, -.26], h: [0, .64, .40], hr: [18, -40, 0], s: [12, -20, 0], LF: [.12, 0, .88, 4, 0], RF: [-.17, 0, -.16, -46, 36] } },
        // the right hand over the top of the left
        l2: { limb: 'haR', load: { ...fist, h: [0, .68, 0], hr: [8, -36, 0], s: [8, -22, 0], R: [-.36, 1.40, .02], L: [.14, 1.28, .46], ...lead(.34) }, hit: { h: [0, .70, .30], hr: [12, 30, 0], s: [10, 22, 0], R: [-.02, 1.36, .94], L: [.40, 1.08, -.10], ...pass(.56, .84) }, follow: { R: [.20, 1.16, .74], hr: [14, 42, 0] } },
        l3: KICK.side(g, 1.14), l4: KICK.axe(g),
        heavy: KICK.fly(g),
        // the palm that carries everything, driven in from the hip
        blast: { limb: 'haR', load: { two: 0, h: [0, .58, -.14], hr: [14, -54, 0], s: [16, -28, 0], hd: [-12, 54, 0], R: [-.40, 1.02, -.28], Rg: [0, .2, 1], fR: 0, L: [-.14, 1.14, .24], fL: .1, ...lead(.24, .66) }, hit: { R: [-.04, 1.24, 1.02], Rg: [0, 1, .2], fR: 0, L: [.46, 1.00, -.30], h: [0, .60, .50], hr: [20, 36, 0], s: [14, 22, 0], hd: [-20, -30, 0], LF: [.14, 0, -.14, 50, 30], RF: [-.12, 0, 1.00, 0, 0] }, ease: 'snap' },
      });
    }
    return F;
  },
  finish: (F, mv, B) => ({ riposte: [F.l2 || B.l2, F.l3 || B.l3], exec: [F.l1 || B.l1, F.l2 || B.l2, F.l4 || B.l4] }),
  vfx: mv => ({ launch: 'rise', sweep: 'sweep', retreat: 'rise', ...(BARE[mv] ? { l1: 'jab', l2: 'jab', l3: 'flying', l4: 'axe', heavy: 'flying', blast: 'palm' } : mv === 'sword' || mv === 'katana' || mv === 'hatchet' ? { l1: 'draw', l2: 'draw', l3: 'point', l4: 'drop', heavy: 'leap', blast: 'flying' } : {}) }),
};

// ============ Shinkai: short draws, points and heels ============
const SEAL = { L: [.02, 1.30, .32], Lg: [-.1, 1, 0], Lp: [1, -.5, 0], fL: .1 };
const shinkai = {
  stance(mv, S) {
    const base = { ...S, two: 0, h: [0, .85, 0], hr: [2, -38, 0], s: [2, -10, 0], hd: [6, 40, 0], L: [.24, .96, .10], Lg: [-.5, .85, 0], fL: .5, RF: [-.17, 0, -.28, -54, 0], LF: [.12, 0, .26, 0, 0] };
    // the blade turned down and back along the forearm, the hand in front of him
    return BARE[mv] ? { ...base, ...SEAL, R: [-.30, .96, -.04], fR: .5 } : mv === 'maul' || mv === 'drill' ? { ...base, R: AWAY[mv][0], w: AWAY[mv][1] } : { ...base, R: [-.28, 1.06, .28], w: [-.50, -.46, -.73], Rp: [-1, -.4, -.2], e: [0, -.6, .8] };
  },
  loco: { freq: 2.3, stride: .42, lean: 20, gait: 'dart' },
  strikes(mv) {
    const g = hands(mv, [.40, 1.10, -.10], [-.36, 1.02, -.12]);
    const F = { launch: KICK.rise(g), sweep: KICK.sweep(g), retreat: KICK.hopBack(g) };
    if (mv === 'katana' || mv === 'sword' || mv === 'hatchet') {
      const one = { two: 0, L: [.40, 1.10, -.12], fL: .3 };
      Object.assign(F, {
        // out of the reverse grip: the elbow leads and the edge follows it across
        l1: { load: { ...one, h: [0, .76, -.02], hr: [6, 30, 0], s: [10, 20, 0], R: [.14, 1.16, .26], w: [.70, -.20, -.69], ...pass(.18) }, hit: { R: [-.22, 1.30, .66], w: [-.66, .06, .75], h: [0, .74, .20], hr: [8, -20, 0], s: [8, -18, 0], ...pass(.46) }, follow: { R: [-.54, 1.34, .24], w: [-.90, .10, -.42], hr: [6, -36, 0] } },
        // the same road up and back
        l2: { load: { ...one, h: [0, .68, 0], hr: [12, -36, 0], s: [18, -22, 0], R: [-.44, .94, .10], w: [-.62, -.60, -.50], ...lead(.24) }, hit: { R: [.02, 1.42, .62], w: [.34, .60, .72], h: [0, .80, .20], hr: [0, 24, 0], s: [-2, 20, 0], ...lead(.50) }, follow: { R: [.14, 1.72, .26], w: [.50, .86, -.06] } },
        // a short point under the guard
        l3: { thrust: 1, load: { ...one, h: [0, .70, -.08], hr: [8, -48, 0], s: [10, -24, 0], hd: [-6, 46, 0], R: [-.34, 1.14, -.06], w: [.06, .04, 1], L: [.08, 1.26, .46], ...lead(.24) }, hit: { R: [-.08, 1.22, .96], w: [.02, 0, 1], h: [0, .68, .36], hr: [14, 34, 0], s: [10, 20, 0], hd: [-12, -26, 0], L: [.46, 1.04, -.28], ...pass(.70, .92) }, ease: 'snap' },
        // up with his knees drawn, and both hands bring it down
        l4: { load: { two: 1, grip: -.14, h: [0, .66, 0], hr: [6, -10, 0], s: [8, -6, 0], R: [-.14, 1.44, .14], w: [-.10, .80, -.59], LF: [.15, 0, .12, 8, 0], RF: [-.15, 0, -.16, -20, 0] }, deep: { y: .18, h: [0, .90, .10], hr: [-10, 0, 0], s: [-14, 0, 0], R: [-.04, 1.80, .04], w: [0, .40, -.92], LF: [.15, .22, .14, 0, 30], RF: [-.15, .16, -.10, -10, 48] }, hit: { y: 0, h: [0, .58, .30], hr: [24, 0, 0], s: [24, 0, 0], hd: [-16, 0, 0], R: [-.04, .94, .72], w: [0, -.34, .94], LF: [.19, 0, -.14, 30, 30], RF: [-.14, 0, .62, -8, 0] }, ease: 'snap' },
        // the draw from the hip with everything behind it, ending far past him
        heavy: { load: { two: 0, h: [0, .60, -.12], hr: [16, 48, 0], s: [20, 32, 0], hd: [-14, -48, 0], R: [.20, .98, .14], w: [.50, -.20, -.84], L: [.26, .98, .06], fL: .6, ...pass(.22, .66) }, hit: { R: [-.16, 1.28, .92], w: [-.10, .06, .99], h: [0, .62, .46], hr: [18, -10, 0], s: [14, -10, 0], hd: [-14, 10, 0], L: [.48, 1.02, -.34], ...pass(.92, 1.14) }, follow: { R: [-.66, 1.42, .14], w: [-.86, .34, -.38], hr: [10, -58, 0], s: [4, -36, 0] }, ease: 'snap' },
      });
    }
    // held back a beat: a short point he has to answer, then the cut he did not see
    F.delay = BARE[mv]
      ? [{ limb: 'haL', load: { ...g, ...SEAL, h: [0, .80, 0], ...lead(.24) }, hit: { L: [.04, 1.36, .62], fL: 0, h: [0, .78, .12], hr: [6, -40, 0], ...lead(.40, .66) } }, KICK.round(g, 1.22, 'L')]
      : [{ thrust: 1, load: { two: 0, L: [.40, 1.10, -.12], fL: .3, h: [0, .78, -.02], hr: [6, -40, 0], R: [-.30, 1.16, .06], w: [.04, .02, 1], ...lead(.20) }, hit: { R: [-.10, 1.20, .66], w: [.02, 0, 1], h: [0, .76, .14], hr: [8, 10, 0], ...lead(.40) } }, { load: { two: 0, L: [.40, 1.10, -.12], fL: .3, h: [0, .62, .06], hr: [16, 40, 0], s: [20, 26, 0], R: [.18, .92, .22], w: [.56, -.54, -.62], ...pass(.34) }, hit: { R: [-.30, 1.50, .70], w: [-.60, .56, .57], h: [0, .74, .34], hr: [6, -30, 0], s: [2, -24, 0], ...pass(.72, .84) }, follow: { R: [-.56, 1.66, .20], w: [-.80, .60, -.08], hr: [2, -48, 0] }, ease: 'snap' }];
    if (BARE[mv]) Object.assign(F, {
      // palm, shin, heel coming round, and the kick that goes over the top
      l1: { limb: 'haL', load: { ...g, ...SEAL, h: [0, .80, 0], hr: [4, -16, 0], s: [6, -2, 0], ...lead(.26) }, hit: { L: [.04, 1.38, .86], Lg: [1, .1, 0], fL: 0, R: [-.34, 1.04, -.14], h: [0, .74, .24], hr: [10, -46, 0], s: [8, -16, 0], ...lead(.56, .76) } },
      l2: KICK.round(g, .82), l3: KICK.round(g, 1.30, 'L'), l4: KICK.axe(g),
      heavy: KICK.wheel(hands(mv, [.44, 1.26, .06]), 1.34),
    });
    return F;
  },
  finish: (F, mv, B) => ({ riposte: [F.l3 || B.l3, F.l2 || B.l2], exec: [F.l1 || B.l1, F.l2 || B.l2, F.l4 || B.l4] }),
  vfx: mv => ({ launch: 'rise', sweep: 'sweep', retreat: 'rise', ...(BARE[mv] ? { l1: 'jab', l2: 'round', l3: 'round', l4: 'axe', heavy: 'round' } : mv === 'katana' || mv === 'sword' || mv === 'hatchet' ? { l1: 'draw', l2: 'climb', l3: 'point', l4: 'drop', heavy: 'leap' } : {}) }),
};

export const HERO_STYLE = { thomas, mikhail, shinkai };

/** the set of a hero with a weapon: what he does his own way, over the set of the weapon (B). null for anyone else */
export function heroStrikes(who, mv, S, B) {
  const H = HERO_STYLE[who]; if (!H) return null;
  const F = H.strikes(mv), o = {}; for (const n in F) o[n] = Array.isArray(F[n]) ? combo(S, [[F[n][0], .16, .12], [F[n][1], AT[n], .12]], .42, { blend: .06 }) : strike(S, n, F[n]);
  // counters and executions need the drawings, not the finished clips: where he keeps the blow of the weapon, so do they
  const fin = H.finish(F, mv, B.drawings || {}); if (fin.riposte.every(Boolean)) o.riposte = riposte(S, ...fin.riposte); if (fin.exec.every(Boolean)) o.exec = execution(S, ...fin.exec);
  return o;
}
