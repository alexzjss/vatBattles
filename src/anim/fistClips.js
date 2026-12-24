// Empty hands. One shelf of blows, three men who learned them in different places.
import { NEUTRAL } from './pose.js'; import { build } from './strikes.js';
const st = o => ({ ...NEUTRAL, arm: 0, w: [0, .2, 1], Lg: [-.5, .85, 0], Rg: [.5, .85, 0], ...o });
const right = (z, d = .6) => ({ RF: [-.14, 0, z, -8, 0], LF: [.16, 0, z - d, 40, 34] }), left = (z, d = .56) => ({ LF: [.14, 0, z, 8, 0], RF: [-.17, 0, z - d, -40, 36] }), DOWN = { R: [1, .15, 0], L: [-1, .15, 0] }, SUP = { R: [-1, .2, 0], L: [1, .2, 0] };
/** G: where each hand waits while the other works */
const shelf = G => {
  const g = { R: G.R, L: G.L, fR: G.fR ?? 1, fL: G.fL ?? 1 };
  return {
    jab: { limb: 'haL', load: { ...g, L: [.17, 1.28, .22], hr: [4, -16, 0], s: [6, -2, 0], h: [0, .80, 0], ...left(.28) }, hit: { R: G.R, L: [.05, 1.42, .86], Lg: DOWN.L, fL: 1, hr: [8, -44, 0], s: [8, -14, 0], h: [0, .78, .18], ...left(.50, .70) }, follow: { L: [.10, 1.38, .66] } },
    cross: { limb: 'haR', load: { ...g, R: G.R, hr: [4, -42, 0], s: [6, -16, 0], h: [0, .78, .02], ...left(.32) }, hit: { R: [-.03, 1.41, .92], Rg: DOWN.R, fR: 1, L: G.L, hr: [10, 26, 0], s: [10, 18, 0], h: [0, .75, .24], ...left(.50, .78) }, follow: { R: [-.06, 1.38, .78] } },
    // fist waiting at the hip, the other pulled back as it goes
    gyaku: { limb: 'haR', load: { R: [-.27, 1.04, .02], Rg: SUP.R, L: [.06, 1.34, .52], fR: 1, fL: .4, hr: [4, -44, 0], s: [6, -16, 0], h: [0, .74, 0], ...left(.36, .66) }, hit: { R: [-.02, 1.30, .92], Rg: DOWN.R, L: [.28, 1.06, .02], Lg: SUP.L, fL: 1, hr: [6, 24, 0], s: [4, 20, 0], h: [0, .70, .24], ...left(.54, .90) } },
    hook: { limb: 'haL', load: { ...g, L: [.40, 1.30, .14], Lp: [1, -.1, -.3], hr: [4, 26, 0], s: [8, 18, 0], h: [0, .76, .06], ...left(.36) }, hit: { R: G.R, L: [.10, 1.42, .62], Lg: [-.7, .6, .2], Lp: [1, .15, 0], fL: 1, hr: [8, -26, 0], s: [8, -22, 0], h: [0, .77, .20], ...left(.48) }, follow: { L: [-.14, 1.36, .50], hr: [6, -44, 0], s: [8, -28, 0] } },
    // the liver
    hookLow: { limb: 'haL', load: { ...g, L: [.38, 1.02, .10], Lp: [1, -.2, -.3], hr: [10, 26, 0], s: [18, 18, 0], h: [0, .68, .06], ...left(.36) }, hit: { R: G.R, L: [.10, 1.12, .62], Lg: [-.2, 1, .2], Lp: [1, -.2, 0], fL: 1, hr: [14, -24, 0], s: [18, -20, 0], h: [0, .68, .22], ...left(.48) }, follow: { L: [-.08, 1.22, .52], hr: [10, -40, 0], s: [14, -26, 0] } },
    upper: { limb: 'haR', load: { ...g, R: [-.26, .94, .14], Rg: SUP.R, hr: [14, -30, 0], s: [22, -14, 0], h: [0, .62, .02], ...left(.32) }, hit: { R: [-.06, 1.34, .62], Rg: SUP.R, fR: 1, L: G.L, hr: [2, 18, 0], s: [4, 14, 0], h: [0, .84, .22], ...left(.46) }, follow: { R: [-.02, 1.74, .44], hr: [-6, 26, 0], s: [-8, 18, 0], h: [0, .94, .22] } },
    // thrown over the top like a stone, thumb down
    overhand: { limb: 'haR', load: { ...g, R: [-.44, 1.46, -.06], Rp: [-1, .1, -.2], hr: [0, -48, 0], s: [2, -28, 0], h: [0, .80, -.06], ...left(.26) }, hit: { R: [-.03, 1.32, 1.0], Rg: [.6, -.7, .2], Rp: [-1, .3, 0], fR: 1, L: G.L, hr: [14, 24, 0], s: [16, 22, 0], h: [0, .74, .28], ...left(.54, .80) }, follow: { R: [.14, 1.0, .74], hr: [18, 38, 0], s: [22, 28, 0], h: [0, .68, .28] } },
    elbow: { limb: 'foR', load: { ...g, R: [-.30, 1.36, .20], Rp: [-1, -.2, -.2], hr: [4, -38, 0], s: [6, -20, 0], h: [0, .78, 0], ...left(.30) }, hit: { R: [.14, 1.24, .34], Rg: [.8, .3, -.4], Rp: [-.35, .05, 1], fR: 1, L: G.L, hr: [10, 38, 0], s: [12, 26, 0], h: [0, .76, .30], ...right(.52) }, follow: { R: [.22, 1.20, .20], hr: [10, 52, 0], s: [12, 30, 0] } },
    // both hands on his neck, the knee comes to meet it
    knee: { limb: 'shR', load: { R: [-.12, 1.44, .56], L: [.12, 1.44, .56], fR: .3, fL: .3, hr: [6, -20, 0], s: [10, -6, 0], h: [0, .80, .06], ...left(.34, .60) }, hit: { R: [-.12, 1.12, .44], L: [.12, 1.12, .44], fR: .8, fL: .8, hr: [-14, 18, 0], s: [22, 0, 0], h: [.05, .92, .34], RF: [-.09, .54, .22, 0, 46], LF: [.13, 0, .34, 30, 10] }, settle: { hr: [0, 8, 0], s: [12, 0, 0], h: [.02, .84, .22], RF: [-.14, .12, .34, -6, 14] } },
    front: { limb: 'ftR', load: { ...g, hr: [2, -14, 0], s: [6, -4, 0], h: [.02, .80, .02], ...left(.26, .54) }, deep: { h: [.05, .90, .12], hr: [-6, 6, 0], s: [8, 0, 0], RF: [-.10, .62, .28, 0, 26], LF: [.13, 0, .22, 24, 0] }, hit: { hr: [-18, 18, 0], s: [14, -4, 0], h: [.05, .88, .26], R: [-.30, 1.08, .06], L: [.18, 1.24, .36], RF: [-.02, 1.14, 1.16, 6, -34], LF: [.13, 0, .20, 34, 10] }, settle: { hr: [-2, 6, 0], s: [8, 0, 0], h: [.02, .84, .12], RF: [-.13, .20, .40, 0, 6], LF: [.13, 0, .10, 20, 0] } },
    // toes over his head
    frontHigh: { limb: 'ftR', load: { ...g, hr: [6, -14, 0], s: [14, -4, 0], h: [.02, .72, .02], ...left(.26, .60) }, deep: { h: [.05, .86, .10], hr: [-4, 4, 0], s: [10, 0, 0], RF: [-.10, .46, .30, 0, 10], LF: [.13, 0, .20, 20, 0] }, hit: { hr: [-22, 14, 0], s: [16, -4, 0], h: [.05, .92, .20], R: [-.34, 1.04, .02], L: [.22, 1.16, .32], RF: [-.04, 1.34, .98, 4, -44], LF: [.13, 0, .20, 30, 16] }, follow: { hr: [-28, 14, 0], s: [18, -4, 0], RF: [-.05, 1.62, .62, 4, -50] }, settle: { hr: [-6, 4, 0], s: [8, 0, 0], h: [.02, .86, .12], RF: [-.13, .34, .30, 0, 10], LF: [.13, 0, .12, 18, 0] } },
    // the hip turns over and the shin follows it round
    round: { limb: 'ftR', load: { ...g, h: [.05, .80, .02], hr: [0, 0, -4], s: [6, -12, 4], RF: [-.28, .10, -.28, -40, 40], LF: [.13, 0, .18, 30, 0] }, deep: { h: [.07, .87, .08], hr: [-2, 26, -16], s: [6, -10, 8], RF: [-.48, .82, -.06, -40, 50], LF: [.13, 0, .20, 62, 6] }, hit: { R: [-.44, 1.06, -.04], L: [.14, 1.30, .36], h: [.05, .89, .18], hr: [-4, 66, -30], s: [2, 0, 16], RF: [.02, 1.26, .98, 74, 46], LF: [.13, 0, .18, 104, 12] }, follow: { hr: [-2, 80, -26], RF: [.26, 1.12, .78, 92, 42] }, settle: { h: [.02, .82, .08], hr: [0, 40, -10], s: [4, 6, 6], RF: [-.12, .24, .30, 20, 20], LF: [.13, 0, .12, 50, 4] } },
    // edge of the foot, body laid back in a line behind it
    side: { limb: 'ftR', load: { ...g, h: [.05, .82, -.02], hr: [2, 20, 0], s: [8, 0, 0], RF: [-.20, .20, .10, -10, 20], LF: [.13, 0, .10, 40, 0] }, deep: { h: [.06, .88, .06], hr: [0, 62, -10], s: [8, 0, 6], RF: [-.14, .72, .34, 60, 10], LF: [.13, 0, .12, 92, 4] }, hit: { R: [-.36, 1.04, .10], L: [.24, 1.12, .10], h: [.05, .88, .22], hr: [0, 84, -34], s: [0, 6, 6], hd: [0, 10, 0], RF: [-.02, 1.14, 1.12, 86, 0], LF: [.12, 0, .14, 128, 8] }, ease: 'snap', settle: { h: [.02, .82, .10], hr: [0, 46, -10], s: [4, 4, 4], RF: [-.12, .24, .40, 30, 10], LF: [.13, 0, .08, 60, 4] } },
    // a full turn on the ball of the foot, the heel arrives last
    spin: { limb: 'ftR', load: { ...g, h: [0, .74, -.04], hr: [6, -44, 0], s: [8, -22, 0], RF: [-.20, 0, -.34, -58, 0], LF: [.15, 0, .24, 10, 0] }, deep: { h: [.05, .86, .06], hr: [0, 20, -10], s: [4, 0, 6], sp: 190, RF: [-.30, .58, .10, 0, 40], LF: [.13, 0, .16, 50, 10] }, hit: { sp: 360, R: [-.44, 1.10, 0], L: [.24, 1.26, .30], h: [.05, .89, .20], hr: [-4, 66, -30], s: [2, 0, 16], RF: [.02, 1.28, 1.0, 74, 30], LF: [.13, 0, .18, 104, 12] }, follow: { sp: 392, RF: [.22, 1.12, .84, 88, 30] }, settle: { sp: 372, h: [.02, .82, .08], hr: [0, 40, -10], s: [4, 6, 6], RF: [-.12, .24, .30, 20, 20], LF: [.13, 0, .12, 50, 4] } },
    low: { limb: 'ftR', load: { ...g, h: [0, .66, 0], hr: [8, -24, 0], s: [14, -8, 0], RF: [-.28, .04, -.34, -50, 30], LF: [.15, 0, .20, 20, 0] }, hit: { R: [-.40, 1.02, .02], L: [.16, 1.10, .36], h: [.04, .62, .08], hr: [-4, 48, -12], s: [16, 0, 8], RF: [.04, .12, .92, 70, 24], LF: [.14, 0, .10, 74, 8] }, follow: { hr: [-2, 64, -10], RF: [.32, .10, .72, 92, 20] }, settle: { h: [.02, .72, .06], hr: [4, 30, -4], s: [10, 0, 4], RF: [-.12, .06, .26, 10, 10], LF: [.14, 0, .06, 40, 4] } },
    // both fists together, down like a mallet
    hammer: { limb: 'haR', load: { R: [-.05, 1.72, .10], L: [.05, 1.74, .12], Rp: [-1, .1, .2], Lp: [1, .1, .2], fR: 1, fL: 1, hr: [-6, 0, 0], s: [-14, 0, 0], h: [0, .92, 0], ...left(.24) }, hit: { R: [-.045, 1.24, .92], L: [.045, 1.26, .93], hr: [14, 0, 0], s: [18, 0, 0], h: [0, .74, .22], ...left(.50, .74) }, follow: { R: [-.045, .84, .78], L: [.045, .86, .80], hr: [22, 0, 0], s: [28, 0, 0], hd: [-14, 0, 0], h: [0, .62, .26] } },
    head: { limb: 'head', load: { R: [-.16, 1.36, .56], L: [.16, 1.36, .56], fR: .5, fL: .5, hr: [-6, 0, 0], s: [-16, 0, 0], hd: [-22, 0, 0], h: [0, .84, -.04], ...left(.26) }, hit: { R: [-.20, 1.16, .30], L: [.20, 1.16, .30], fR: 1, fL: 1, hr: [22, 0, 0], s: [30, 0, 0], hd: [34, 0, 0], h: [0, .78, .30], ...left(.54, .76) }, ease: 'snap' },
    // shoulder first, everything he weighs
    ram: { limb: 'upR', load: { ...g, R: [-.16, 1.12, .24], hr: [10, -30, 0], s: [14, -14, 0], h: [0, .70, -.14], ...left(.20, .60) }, hit: { R: [.02, 1.06, .26], Rg: [.8, .5, 0], Rp: [-.8, -.4, .5], L: [.24, 1.06, .16], hr: [24, 46, 0], s: [14, 20, 0], hd: [-16, 0, 0], h: [0, .68, .52], ...right(.78, 1.0) }, ease: 'snap' },
    // open hand thrown out from the opposite hip: it cuts air, or lightning
    blade: { limb: 'haR', load: { ...g, R: [.18, 1.04, .22], fR: .05, Rg: [.3, .9, .3], L: [.28, 1.08, .08], hr: [8, 34, 0], s: [12, 22, 0], h: [0, .68, -.08], ...right(.22) }, hit: { R: [-.12, 1.28, .70], Rg: [.4, .9, 0], hr: [6, 2, 0], s: [6, -4, 0], h: [0, .73, .24], ...right(.54), L: [.32, 1.02, 0] }, follow: { R: [-.54, 1.34, .30], hr: [2, -34, 0], s: [2, -28, 0] } },
  };
};
const from = (f, load) => ({ ...f, load: { ...f.load, ...load } }), more = (f, o) => { const r = { ...f }; for (const k in o) r[k] = { ...f[k], ...o[k] }; return r; }, hop = (f, o = {}) => ({ ...f, hit: { ...f.hit, h: [0, .78, -.08], LF: [.14, .08, .12, 8, -14], RF: [-.17, 0, -.40, -44, 26], ...o }, settle: { LF: [.14, 0, .08, 8, 0], h: [0, .74, -.10] } });

// The heavy blow is the same technique thrown with everything: wound up where it can be read (and held, while charging), and carried on past the man
const WIND = {
  // karate: coiled low over the back leg, then the whole turn and the heel
  spin: { load: { h: [0, .64, -.10], hr: [12, -72, 0], s: [18, -34, 0], hd: [-10, 60, 0], R: [-.42, 1.02, -.18], L: [-.04, 1.24, .40], RF: [-.24, 0, -.46, -72, 0], LF: [.16, 0, .26, 4, 0] }, hit: { h: [.05, .90, .24], RF: [.02, 1.40, 1.04, 74, 30] }, follow: { h: [.02, .80, .22], RF: [.34, .80, .72, 96, 30] } },
  // brawl: the fist taken far behind the ear, the other hand measuring him, then all of him falls on it
  overhand: { load: { h: [0, .84, -.18], hr: [-6, -68, 0], s: [-12, -38, 0], hd: [0, 56, 0], R: [-.48, 1.64, -.32], L: [.10, 1.36, .64], fL: .3, RF: [-.22, 0, -.46, -64, 0], LF: [.14, 0, .18, 4, 0] }, hit: { h: [0, .70, .34], s: [24, 30, 0] }, follow: { R: [.24, .72, .66], L: [.40, 1.02, -.26], hr: [26, 46, 0], s: [36, 36, 0], hd: [-22, -30, 0], h: [0, .54, .36] } },
  // sambo: the hips wound back with the right arm cocked wide; the arm sweeps down against the shin going round
  round: { load: { h: [0, .70, -.12], hr: [8, -52, -4], s: [14, -30, 4], hd: [-8, 42, 0], R: [-.52, 1.46, -.14], L: [.04, 1.42, .44], RF: [-.30, 0, -.48, -64, 24] }, hit: { R: [-.52, .92, -.28], h: [.05, .90, .22] }, follow: { R: [-.46, .84, -.34], hr: [-4, 94, -26], RF: [.38, .84, .66, 100, 40] } },
};

/** Shinkai: karate. Long low stance, one hand far in front, the fist waiting at the hip; fast, and the legs do half the work. */
export const KARATE = st({ h: [0, .77, -.02], hr: [2, -34, 0], s: [2, -8, 0], R: [-.24, 1.12, .14], Rg: [-.4, .9, 0], L: [.09, 1.16, .52], fL: .12, Lg: [-.3, .95, 0], RF: [-.18, 0, -.36, -52, 0], LF: [.14, 0, .32, 6, 0] });
export const karate = S => {
  const B = shelf({ R: S.R, L: [.16, 1.24, .34], fL: .3 }), F = { l1: B.jab, l2: B.gyaku, l3: B.front, l4: B.round, heavy: more(B.spin, WIND.spin), brk: B.elbow, launch: B.frontHigh, sweep: B.low, blast: B.side, retreat: hop(B.jab), skill: B.blade };
  F.riposte = [B.gyaku, B.round]; F.exec = [B.gyaku, B.round, from(B.hammer, {})];
  F.parry = [{ R: [-.10, 1.36, .34], Rg: [.4, .2, -.9], fR: 1, L: [.26, 1.08, .06], hr: [0, -4, 0], s: [0, 4, 0], h: [0, .78, -.04] }, { R: [.0, 1.56, .36], Rp: [-1, -.3, .3] }, { R: [-.38, 1.40, .34], hr: [0, -30, 0], s: [0, -16, 0], h: [0, .77, -.10], ...left(.20) }, 'haR']; return build(S, F);
};
/** Thomas: a brawl. Head down, shoulders up, no art in it: ribs, elbows, knees, forehead. */
export const BRAWL = st({ h: [0, .77, 0], hr: [8, -20, 0], s: [18, -4, 0], hd: [-10, 0, 0], R: [-.19, 1.17, .34], L: [.17, 1.17, .42], RF: [-.22, 0, -.24, -42, 8], LF: [.18, 0, .22, 10, 0] });
export const brawl = S => {
  const B = shelf({ R: [-.10, 1.18, .36], L: [.14, 1.18, .34] }), F = { l1: B.hookLow, l2: B.elbow, l3: B.knee, l4: B.hammer, heavy: more(B.overhand, WIND.overhand), brk: B.head, launch: B.upper, sweep: B.low, blast: B.ram, retreat: hop(B.hook), };
  F.riposte = [B.elbow, B.hammer]; F.exec = [B.hookLow, B.knee, B.hammer];
  F.parry = [{ R: [-.10, 1.40, .26], L: [.11, 1.38, .28], Rg: [.8, .3, -.4], Lg: [-.8, .3, -.4], hr: [6, 0, 0], s: [16, 0, 0], hd: [-4, 0, 0], h: [0, .74, -.04] }, { R: [-.09, 1.48, .34], L: [.10, 1.46, .36] }, { R: [-.42, 1.36, .36], L: [.42, 1.34, .36], hr: [-2, 0, 0], s: [2, 0, 0], h: [0, .78, -.08], ...left(.20) }, 'haR']; return build(S, F);
};
/** Mikhail: sambo and the ring. Hands high, a long left, the right thrown over the top, and a grip that ends on the floor. */
export const SAMBO = st({ h: [0, .81, -.02], hr: [4, -30, 0], s: [8, -6, 0], hd: [-4, 0, 0], R: [-.17, 1.26, .30], L: [.13, 1.29, .44], RF: [-.18, 0, -.30, -46, 12], LF: [.14, 0, .24, 6, 0] });
export const sambo = S => {
  const B = shelf({ R: [-.10, 1.25, .34], L: [.14, 1.25, .32] }), F = { l1: B.jab, l2: B.cross, l3: B.hook, l4: B.overhand, heavy: more(B.round, WIND.round), brk: B.elbow, launch: B.upper, sweep: B.low, blast: B.front, retreat: hop(B.hook), skill: B.blade };
  F.riposte = [B.cross, B.hook]; F.exec = [B.cross, B.hook, B.hammer];
  F.parry = [{ R: S.R, L: [.16, 1.36, .36], Lg: [-.2, .9, .4], fL: 0, hr: [2, -20, 0], s: [4, 0, 0], h: [0, .80, -.04] }, { L: [-.06, 1.42, .44], fL: 0, hr: [2, -34, 0] }, { L: [.30, 1.30, .46], fL: 0, hr: [0, -10, 0], s: [2, 10, 0], h: [0, .79, -.10], ...left(.18) }, 'haL']; return build(S, F);
};
