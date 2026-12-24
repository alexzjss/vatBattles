// The fight off the floor, drawn for each way of fighting, and the jump. Times are those of the air string in techniques.js:
// air1, air2 and air4 land at .13, air3 at .14, the slam at .26. The weapon is always in the right hand.
import { clip } from './pose.js';
const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) });
// legs: a tuck, one knee leading, the other leg leading, a scissor, the whole body arched, and legs trailing a dive
const feet = (L, R) => ({ LF: L, RF: R });
const tuck = feet([.15, .30, .12, 0, 30], [-.15, .24, -.14, -10, 48]), kneeL = feet([.13, .36, .24, 0, 20], [-.15, .08, -.30, -10, 55]), kneeR = feet([.15, .08, -.28, 10, 55], [-.13, .38, .22, 0, 20]), split = feet([.16, .14, .46, 0, 0], [-.16, .22, -.46, -10, 62]), arch = feet([.14, .24, -.30, 0, 60], [-.14, .32, -.22, 0, 65]), dive = feet([.14, .34, -.36, 0, 55], [-.14, .12, .24, -10, 10]);
const up = { h: [0, .94, -.02], hr: [-8, 0, 0], s: [-12, 0, 0], hd: [10, 0, 0] }, over = { h: [0, .86, .10], hr: [22, 0, 0], s: [30, 0, 0], hd: [-22, 0, 0] };
const wind = (yaw, o) => ({ h: [0, .92, -.04], hr: [0, yaw * .6, 0], s: [-2, yaw * .5, 0], hd: [0, -yaw * .6, 0], ...o });
const cut = (yaw, o) => ({ h: [0, .90, .08], hr: [10, yaw * .5, 0], s: [14, yaw * .5, 0], hd: [-8, -yaw * .5, 0], ...o });

/** a blade: rising cut, the back cut, a turning cut, a thrust, and the fall with everything on the edge */
const blade = (two, x = {}) => {
  const T = { two: two ? 1 : 0, grip: -.16 }, free = two ? {} : { L: [.44, 1.22, -.04], fL: .3 }, open = two ? {} : { L: [.56, 1.10, -.20] };
  return {
    air1: [wind(-34, { ...T, ...free, ...kneeL, R: [-.34, 1.00, .02], w: [-.50, -.55, -.66] }), cut(16, { ...T, ...open, ...kneeR, R: [-.14, 1.30, .60], w: [.16, .34, .93] }), cut(34, { ...T, ...open, ...kneeR, R: [.10, 1.62, .34], w: [.40, .86, .10] })],
    air2: [wind(36, { ...T, ...free, ...kneeR, R: [.12, 1.56, .22], w: [.66, .62, -.42] }), cut(-10, { ...T, ...open, ...split, R: [-.16, 1.30, .62], w: [-.10, .08, .99] }), cut(-36, { ...T, ...open, ...split, R: [-.50, 1.12, .30], w: [-.88, -.20, .34] })],
    air3: [wind(-52, { ...T, ...free, ...tuck, R: [-.46, 1.28, -.08], w: [-.62, .20, -.76] }), cut(20, { ...T, ...open, ...split, R: [-.08, 1.24, .66], w: [.30, .02, .95] }), cut(36, { ...T, ...open, ...tuck, R: [.22, 1.22, .44], w: [.94, .06, .32] })],
    air4: [wind(-24, { ...T, ...free, ...arch, R: [-.30, 1.22, -.06], w: [.02, .06, 1] }), cut(14, { ...T, ...open, ...split, R: [-.08, 1.32, .72], w: [.04, .02, 1] }), cut(8, { ...T, ...open, ...kneeL, R: [-.14, 1.30, .50], w: [.06, .16, .98] })],
    airSlam: [{ ...up, ...arch, ...T, ...(two ? {} : { L: [.30, 1.60, .20] }), R: [-.08, 1.76, -.02], w: [0, .40, -.92] }, { ...over, ...dive, ...T, ...open, R: [-.05, 1.06, .60], w: [0, -.42, .91] }, { ...over, ...dive, ...T, ...open, R: [-.05, .82, .44], w: [0, -.92, .38] }],
    ...x,
  };
};
/** short and heavy (hatchet): tight chops, the boot working under them */
const chop = {
  air1: [wind(-30, { ...tuck, two: 0, R: [-.34, 1.56, .08], w: [-.10, .70, -.70], L: [.20, 1.22, .34] }), cut(18, { ...kneeL, R: [-.06, 1.22, .58], w: [.14, .10, .98], L: [.36, 1.08, .0] }), cut(30, { ...kneeL, R: [.14, 1.00, .42], w: [.50, -.40, .76] })],
  air2: [wind(34, { ...kneeR, R: [.16, 1.14, .26], w: [.86, .12, .30], L: [.30, 1.20, .30] }), cut(-8, { ...split, R: [-.14, 1.34, .60], w: [.04, .20, .98], L: [.40, 1.14, .02] }), cut(-30, { ...split, R: [-.46, 1.36, .32], w: [-.78, .40, .40] })],
  air3: [wind(-40, { ...tuck, R: [-.42, .98, .04], w: [-.50, -.20, -.84], L: [.20, 1.26, .34] }), cut(12, { ...kneeR, R: [-.10, 1.42, .56], w: [0, .62, .78], L: [.40, 1.08, -.04] }), cut(20, { ...kneeR, R: [-.10, 1.72, .26], w: [-.06, .98, -.16] })],
  air4: [wind(-30, { ...tuck, R: [-.34, 1.40, .06], w: [-.30, .80, -.52], L: [.18, 1.34, .40] }), cut(56, { LF: [.13, .24, -.10, 40, 40], RF: [.02, 1.06, .86, 70, 40], R: [-.46, 1.18, -.10], w: [-.40, .70, -.40], L: [.30, 1.30, .20] }), cut(64, { LF: [.13, .24, -.10, 40, 40], RF: [.24, .80, .66, 90, 40] })],
  airSlam: [{ ...up, ...arch, two: 1, grip: -.10, R: [-.06, 1.74, .02], w: [0, .36, -.93] }, { ...over, ...dive, two: 1, grip: -.10, R: [-.05, 1.08, .60], w: [0, -.30, .95] }, { ...over, ...dive, two: 1, grip: -.10, R: [-.05, .80, .46], w: [0, -.88, .47] }],
};
/** the point (rapier): three thrusts from three heights, a sabre cut, and straight down */
const thrust = {
  air1: [wind(34, { ...tuck, R: [-.30, 1.16, .10], w: [.02, -.04, 1], L: [.40, 1.40, -.20] }), cut(24, { ...split, R: [-.14, 1.30, .76], w: [.04, .02, 1], L: [.46, 1.10, -.34] }), cut(24, { ...split, R: [-.16, 1.28, .60], w: [.06, .10, .99] })],
  air2: [wind(30, { ...kneeR, R: [-.30, 1.34, .08], w: [.04, -.24, .97], L: [.40, 1.36, -.20] }), cut(30, { ...kneeL, R: [-.16, 1.02, .70], w: [.04, -.46, .89], L: [.46, 1.30, -.30] }), cut(30, { ...kneeL, R: [-.18, 1.10, .54], w: [.05, -.30, .95] })],
  air3: [wind(36, { ...tuck, R: [-.32, 1.00, .12], w: [.02, .40, .92], L: [.40, 1.10, -.22] }), cut(22, { ...split, R: [-.14, 1.56, .66], w: [.02, .50, .87], L: [.46, 1.00, -.34] }), cut(22, { ...split, R: [-.16, 1.50, .52], w: [.02, .56, .83] })],
  air4: [wind(-20, { ...arch, R: [.08, 1.58, .20], w: [.70, .60, -.38], L: [.40, 1.20, -.10] }), cut(10, { ...split, R: [-.20, 1.24, .62], w: [-.14, -.06, .99], L: [.46, 1.10, -.30] }), cut(28, { ...split, R: [-.52, 1.04, .30], w: [-.82, -.36, .44] })],
  airSlam: [{ ...up, ...arch, two: 0, R: [-.14, 1.70, .12], w: [.02, -.60, .80], L: [.44, 1.44, -.20] }, { ...over, ...dive, R: [-.08, .98, .56], w: [0, -.80, .60], L: [.50, 1.50, -.30] }, { ...over, ...dive, R: [-.08, .86, .46], w: [0, -.94, .34] }],
};
/** the long spear (lanceClips.js): the thrusts of the rapier with both hands on the haft */
const spear = Object.fromEntries(Object.entries(thrust).map(([k, v]) => [k, v.map(p => ({ ...p, two: 1, grip: .38, R: [p.R[0], p.R[1], Math.min(p.R[2], .46)] }))]));
/** the drill lance: it never leaves the forearm; the body aims it */
const lance = {
  air1: [wind(-40, { ...tuck, R: [-.38, 1.10, -.06], w: [.06, .02, 1], L: [.20, 1.28, .40] }), cut(20, { ...split, R: [-.10, 1.28, .70], w: [.04, .02, 1], L: [.42, 1.06, -.14] }), cut(22, { ...split, R: [-.12, 1.26, .58], w: [.06, .08, .99] })],
  air2: [wind(32, { ...kneeR, R: [-.06, 1.22, .22], w: [.80, .10, .58], L: [.36, 1.20, .20] }), cut(-8, { ...kneeL, R: [-.20, 1.30, .60], w: [-.10, .10, .99], L: [.40, 1.12, .0] }), cut(-34, { ...kneeL, R: [-.50, 1.24, .30], w: [-.86, .06, .50] })],
  air3: [wind(-30, { ...tuck, R: [-.40, .94, .02], w: [.04, -.50, .86], L: [.20, 1.30, .36] }), cut(14, { ...split, R: [-.14, 1.50, .58], w: [.02, .60, .80], L: [.42, 1.04, -.14] }), cut(18, { ...split, R: [-.18, 1.66, .34], w: [0, .90, .42] })],
  air4: [wind(-46, { ...arch, R: [-.40, 1.20, -.10], w: [.08, .0, 1] }), cut(24, { ...split, R: [-.08, 1.30, .76], w: [0, 0, 1], L: [.46, 1.10, -.30] }), cut(20, { ...split, R: [-.10, 1.28, .66], w: [0, .04, 1] })],
  airSlam: [{ ...up, ...arch, R: [-.24, 1.66, -.02], w: [0, .20, .98], L: [.26, 1.60, .24] }, { ...over, ...dive, R: [-.12, 1.02, .56], w: [0, -.66, .75], L: [.46, 1.30, -.24] }, { ...over, ...dive, R: [-.12, .90, .46], w: [0, -.86, .51] }],
};
/** the great weight (maul, greatsword): both hands, the body swung by it as much as it by the body */
const H = { two: 1, grip: -.26 };
const great = {
  air1: [wind(-46, { ...H, ...tuck, R: [-.34, 1.46, .04], w: [-.26, .66, -.70] }), cut(18, { ...H, ...kneeL, R: [-.08, 1.14, .60], w: [.12, -.04, .99] }), cut(36, { ...H, ...kneeL, R: [.16, .92, .42], w: [.62, -.46, .64] })],
  air2: [wind(44, { ...H, ...kneeR, R: [.10, 1.10, .24], w: [.84, -.30, .24] }), cut(-10, { ...H, ...split, R: [-.14, 1.32, .60], w: [-.04, .20, .98] }), cut(-40, { ...H, ...split, R: [-.40, 1.52, .26], w: [-.72, .66, .22] })],
  air3: [wind(-60, { ...H, ...tuck, R: [-.42, 1.20, .0], w: [-.70, .14, -.70] }), cut(16, { ...H, ...split, R: [-.08, 1.20, .62], w: [.30, .04, .95] }), cut(40, { ...H, ...tuck, R: [.20, 1.20, .40], w: [.95, .08, .30] })],
  air4: [{ ...up, ...H, ...arch, R: [-.20, 1.00, .10], w: [-.10, -.70, -.70] }, cut(6, { ...H, ...kneeR, R: [-.10, 1.44, .58], w: [0, .60, .80] }), cut(0, { ...H, ...kneeR, R: [-.08, 1.70, .20], w: [0, .94, -.34] })],
  airSlam: [{ ...up, ...arch, ...H, R: [-.06, 1.76, -.06], w: [0, .24, -.97] }, { ...over, ...dive, ...H, R: [-.05, 1.00, .58], w: [0, -.50, .87] }, { ...over, ...dive, ...H, R: [-.05, .78, .42], w: [0, -.95, .31] }],
};
/** bare hands: punch, punch, knee, round kick, and both fists (or the heel) coming down */
const knee = { LF: [.14, .12, -.20, 10, 55], RF: [-.06, .66, .42, 0, 45] }, kick = { LF: [.13, .22, -.14, 60, 40], RF: [.02, 1.10, .92, 80, 45] };
const fists = style => {
  const g = style === 'brawl' ? { R: [-.30, 1.30, .10], L: [.22, 1.24, .40] } : style === 'sambo' ? { R: [-.16, 1.38, .28], L: [.12, 1.40, .40] } : { R: [-.28, 1.12, .08], L: [.12, 1.30, .46] };
  const F = { fR: 1, fL: 1 };
  return {
    air1: [wind(-34, { ...F, ...g, ...tuck }), cut(34, { ...F, ...kneeL, R: [-.04, 1.40, .80], L: [.28, 1.22, .10] }), cut(30, { ...F, ...kneeL, R: [-.10, 1.36, .60] })],
    air2: [wind(30, { ...F, ...g, ...kneeR }), cut(-34, { ...F, ...split, L: [.04, 1.40, .80], R: [-.28, 1.24, .10] }), cut(-28, { ...F, ...split, L: [.10, 1.36, .60] })],
    air3: [wind(-16, { ...F, ...g, ...tuck }), style === 'brawl' ? { ...F, ...over, ...knee, R: [-.20, 1.46, .44], L: [.20, 1.46, .44] } : { ...F, ...up, ...knee, hr: [-14, 14, 0], R: [-.38, 1.06, -.10], L: [.30, 1.40, .30] }, { ...F, ...tuck }],
    air4: [wind(-30, { ...F, ...g, ...tuck }), style === 'brawl' ? { ...F, ...cut(36, {}), ...kneeL, R: [.02, 1.46, .56], Rp: [-1, .2, .2], L: [.36, 1.10, -.10] } : cut(62, { ...F, ...kick, R: [-.46, 1.14, -.08], L: [.30, 1.34, .16], hr: [-6, 58, -20], s: [2, 0, 14] }), { ...F, ...tuck, R: [-.30, 1.20, .14], L: [.20, 1.30, .36] }],
    airSlam: style === 'karate'
      ? [{ ...up, ...F, LF: [.14, .20, -.24, 0, 50], RF: [-.08, 1.30, .50, 0, -20], R: [-.44, 1.40, .10], L: [.44, 1.40, .10] }, { ...over, ...F, hr: [6, 0, 0], s: [14, 0, 0], LF: [.14, .34, -.30, 0, 55], RF: [-.08, .10, .56, 0, 10], R: [-.50, 1.10, -.10], L: [.50, 1.10, -.10] }, { ...over, ...F, LF: [.14, .30, -.30, 0, 55], RF: [-.08, .02, .44, 0, 0] }]
      : [{ ...up, ...arch, ...F, R: [-.10, 1.82, -.02], L: [.10, 1.82, -.02] }, { ...over, ...dive, ...F, R: [-.08, .92, .56], L: [.08, .92, .56] }, { ...over, ...dive, ...F, R: [-.08, .76, .42], L: [.08, .76, .42] }],
  };
};
/** what each hero does differently off the floor, over the set of his weapon. Returns [set, striking limbs] */
function heroAir(who, mv, set) {
  const bare = !!{ karate: 1, brawl: 1, sambo: 1 }[mv], g = bare ? { two: 0, R: [-.30, 1.24, .10], L: [.20, 1.30, .36], fR: 1, fL: .4 } : { two: 0, R: [-.42, 1.04, -.10], w: [-.30, -.30, -.90], L: [.30, 1.30, .20] };
  const side = { LF: [.13, .30, -.14, 60, 40], RF: [.02, 1.14, .96, 80, 45] }, high = { LF: [.13, .20, -.20, 20, 50], RF: [-.06, 1.48, .72, 0, -20] }, down = { LF: [.14, .30, -.30, 0, 55], RF: [-.08, .10, .60, 0, 10] };
  const round = () => [wind(-34, { ...g, ...tuck }), cut(60, { ...g, ...side, hr: [-6, 58, -22], s: [2, 0, 16] }), cut(70, { ...g, ...side })];
  const rise = [wind(-20, { ...g, ...tuck }), { ...up, ...g, ...high, hr: [-34, 8, 0] }, { ...up, ...g, ...tuck }];
  const heel = [{ ...up, ...g, LF: [.14, .20, -.24, 0, 50], RF: [-.08, 1.52, .50, 0, -20] }, { ...over, ...g, ...down }, { ...over, ...g, ...down }];
  if (who === 'thomas') return [{ ...set, ...(bare ? { air1: rise } : {}), air2: round(), air3: round(), air4: rise, airSlam: heel }, { ...(bare ? { air1: 'ftR' } : {}), air2: 'ftR', air3: 'ftR', air4: 'ftR', airSlam: 'ftR' }];
  if (who === 'mikhail') return [{ ...set, air3: round(), ...(bare ? { air4: heel } : {}) }, { air3: 'ftR', ...(bare ? { air4: 'ftR' } : {}) }];
  if (who === 'shinkai') return [{ ...set, air2: rise, ...(bare ? { air3: round(), air4: heel } : {}) }, { air2: 'ftR', ...(bare ? { air3: 'ftR', air4: 'ftR' } : {}) }];
  return [set, {}];
}
const SETS = { lance: spear, katana: blade(true), sword: blade(false), hatchet: chop, rapier: thrust, drill: lance, maul: great, karate: fists('karate'), brawl: fists('brawl'), sambo: fists('sambo') };
const LIMB = { karate: { air4: 'ftR', airSlam: 'ftR' }, brawl: { air3: 'haR' }, hatchet: { air4: 'ftR' } };

/** air1..air4 and airSlam of a way of fighting, over its stance S */
export function airClips(mv, S, who) {
  const out = {}, [set, limbs] = heroAir(who, mv, SETS[mv] || SETS.sword), limb = { ...LIMB[mv], ...limbs };
  for (const [name, [load, hit, follow]] of Object.entries(set)) {
    const slam = name === 'airSlam', h = slam ? .26 : name === 'air3' ? .14 : .13, end = slam ? .5 : .42, base = { ...S, two: 0, y: 0, ...tuck, h: [0, .9, .04] };
    out[name] = clip(base, [K(0, {}), K(h - (slam ? .11 : .065), load, 'out'), K(h, hit, 'snap'), K(h + .1, follow, 'out'), K(end, { ...tuck, h: [0, .9, .04], hr: [6, follow.sp ? 0 : S.hr[1] * .5, 0], s: [8, 0, 0], ...(follow.sp ? { sp: 360 } : {}), ...(follow.flip ? { flip: 360 } : {}) })], { blend: .045, trail: [h - .07, h + .09], limb: limb[name], thrust: limb[name] ? 1 : 0 });
  }
  return out;
}
/** off the floor under his own legs: the crouch, the drive up, the knees gathered. The weapon hangs in the hand, out of the way */
export function jumpClips(S, rest) {
  const arm = S.arm ? { ...rest, two: 0 } : { two: 0 };
  return {
    jumpCoil: clip(S, [K(0, { ...arm, h: [0, .58, -.03], hr: [22, 0, 0], s: [28, 0, 0], hd: [-22, 0, 0], L: [.36, .80, -.24], fL: .7, ...(S.arm ? {} : { R: [-.36, .80, -.24] }), LF: [.17, 0, .12, 8, 0], RF: [-.17, 0, -.14, -18, 0] })], { blend: .06, dur: 1 }),
    jumpUp: clip(S, [K(0, { ...arm, h: [0, .66, -.02], hr: [18, 0, 0], s: [22, 0, 0], hd: [-16, 0, 0], L: [.34, .92, -.16], fL: .5, ...(S.arm ? {} : { R: [-.34, .92, -.16] }), LF: [.15, 0, .12, 6, 0], RF: [-.15, 0, -.14, -16, 0] }), K(.1, { h: [0, .98, .02], hr: [-4, 0, 0], s: [-10, 0, 0], hd: [6, 0, 0], L: [.40, 1.66, .18], ...(S.arm ? {} : { R: [-.40, 1.66, .18] }), LF: [.12, .02, -.04, 0, 55], RF: [-.12, .04, -.16, 0, 62] }, 'out'), K(.3, { h: [0, .92, .02], hr: [8, 0, 0], s: [8, 0, 0], L: [.52, 1.34, .16], ...(S.arm ? {} : { R: [-.52, 1.34, .16] }), LF: [.15, .36, .18, 0, 26], RF: [-.15, .20, -.22, 0, 55] }), K(2, {})], { blend: .05 }),
    jumpFall: clip(S, [K(0, { ...arm, h: [0, .92, .02], hr: [6, 0, 0], s: [6, 0, 0], L: [.54, 1.38, .12], fL: .2, ...(S.arm ? {} : { R: [-.54, 1.38, .12] }), LF: [.16, .14, .22, 0, 6], RF: [-.16, .06, -.14, -8, 34] }), K(.25, { L: [.50, 1.46, .18], LF: [.17, .06, .18, 6, 0], RF: [-.17, 0, -.12, -16, 20] }), K(3, {})], { blend: .2 }),
  };
}
