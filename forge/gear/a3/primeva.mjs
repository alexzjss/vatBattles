// I02, armadura de Pedra Primeva: polished plates of meteor stone over a black mantle, veins in the hero's colour.
// One design for each: Mikhail (purple) light and lopsided, the wind; Shinkai (orange) narrow and pointed, the thunder;
// Thomas heavy, half purple (his left) and half orange (his right).
import { frame, lerp, abs, sin, cos, PI, max, rnd } from './frame.mjs';
import { coat, fall } from './cloth.mjs';
import { adorn } from './adorno.mjs';

const STONE = '#474b5c', DEEP = '#2e3140', EDGE = '#6c7288', BLACK = '#17151c', LINING = '#0d0c11', LEATHER = '#241d22';
const PURPLE = '#8f4ae0', ORANGE = '#ee761c';
const HUE = { mikhail: [PURPLE, PURPLE], shinkai: [ORANGE, ORANGE], thomas: [PURPLE, ORANGE] };

export async function primeva(H) {
  const F = await frame(H), hue = s => HUE[H.id][s > 0 ? 0 : 1];
  let seed = 1;
  /** a slab of stone with its pale worn edge and the veins that run through it */
  const slab = (piece, S, { nu = 6, nv = 4, facet = .006, veins = [], col = STONE, s = 1, edge = true } = {}) => {
    seed += 13; F.plate(piece, S, col, { nu, nv, facet, seed, mat: 5 });
    if (edge) for (const v of [0, 1]) F.rim(piece, S, v, .0042, EDGE, { lift: .002 });
    veins.forEach((uv, i) => { F.line(piece, S, uv, .0042, hue(s), { lift: facet * .8 + .002, jag: .09, seed: seed + i, mat: 7 === 0 ? 7 : 5, taper: v => .35 + .65 * sin(PI * v) }); });
  };
  F.under('#1d1b24');
  F.boots(BLACK, '#09080b', .42);
  pcBelt(F, hue);
  ({ mikhail, shinkai, thomas })[H.id](F, slab, hue);
  // the finery of the cloths, cut in stone: each keeps his own slabs and shoulders
  const vein = hue(1), C = { plate: STONE, deep: DEEP, edge: EDGE, gem: vein, star: vein };
  await adorn(F, C, { pecs: false, mantle: false, abs: false, facet: .004, crest: { mikhail: 'wind', shinkai: 'bolt', thomas: 'broad' }[H.id] });
  if (H.id === 'thomas') F.ball('gems', ((q) => [q[0], q[1], q[2] + .006])(F.trunk(-6, 6, 1.265, 1.305, .060)(.5, .5)), .012, hue(-1), { chest: 1 }, 5);
  await F.write('primeva');
}
function pcBelt(F, hue) {
  F.plate('belt', F.trunk(-180, 180, 1.0, 1.048, .022), LEATHER, { nu: 64, nv: 2, mat: 5, gap: .02 });
}
/** stone on a forearm, a thigh's front and a shin, with the veins down them */
function limbs(F, slab, S, { arm = 1, thigh = true, knee = true, shin = true } = {}) {
  const s = S.s, { ex, wx } = F, kneeY = S.J.sh.y, foot = S.J.ft.y;
  if (arm) slab('arms', F.arm(S, ex + .045, wx - .022, -180, 180, (u, v) => .008 + .008 * arm * sin(v * PI) + .006 * (1 - v)), { nu: 9, nv: 3, facet: .006, s, veins: [[[.5, .06], [.56, .4], [.46, .7], [.52, .96]]] });
  if (thigh) slab('legs', F.leg(S, kneeY + .25, kneeY + .07, -55, 80, .014), { nu: 5, nv: 3, s, veins: [[[.3, .05], [.45, .5], [.38, .95]]] });
  if (knee) slab('legs', F.leg(S, kneeY + .062, kneeY - .055, -60, 70, (u, v, a) => .014 + .022 * Math.exp(-((a / .5) ** 2)) * sin(v * PI), () => ({ ['th' + S.n]: .5, ['sh' + S.n]: .5 })), { nu: 4, nv: 3, facet: .005, s, veins: [] });
  if (shin) slab('legs', F.leg(S, kneeY - .065, foot + .07, -75, 85, (u, v) => .014 + .006 * (1 - v)), { nu: 5, nv: 5, s, veins: [[[.45, .04], [.55, .35], [.42, .62], [.5, .97]]] });
}
function mikhail(F, slab, hue) {
  const { sx } = F;
  coat(F, 'mantle', BLACK, '#241a36', { sleeves: 'none', hem: a => .40 + .11 * abs(sin(a * .075)) + .06 * (a < 0), front: 34, flare: .06, open: .052, collar: .07 });
  for (const S of F.sides) limbs(F, slab, S, { arm: S.s > 0 ? 1.3 : .8, thigh: S.s > 0 });
  // the breast: one broad slab over the heart, a narrower one across on the right
  slab('chest', F.trunk(3, 54, a => 1.19 + .001 * a, a => 1.385 - .0006 * a, .030), { nu: 5, nv: 5, veins: [[[.05, .2], [.35, .5], [.3, .75], [.7, .95]], [[.35, .5], [.75, .42], [.95, .55]]] });
  slab('chest', F.trunk(-48, -5, a => 1.24 - .0004 * a, 1.355, .028), { nu: 5, nv: 3, veins: [[[.9, .9], [.5, .55], [.15, .4]]], s: -1 });
  slab('chest', F.trunk(-28, 28, a => 1.075 + .0005 * abs(a), a => 1.17 - .0006 * abs(a), .027), { nu: 5, nv: 3, facet: .005, veins: [[[.5, 0], [.52, .5], [.48, 1]]] });
  slab('back', F.trunk(140, 220, 1.20, 1.40, .030), { nu: 6, nv: 4, veins: [[[.5, .02], [.45, .5], [.5, .98]], [[.45, .5], [.15, .8]], [[.45, .5], [.85, .82]]] });
  // the lopsided shoulder: three slabs stacked on the left, swept up and back; a single one on the right
  const [L, R] = F.sides;
  slab('pauldrons', F.shoulder(L, sx - .075, sx + .035, { size: .098, span: 215, peak: .058, sweep: .9, w: { clavL: .55, upL: .45 } }), { nu: 5, nv: 3, facet: .008, veins: [[[.5, .05], [.46, .5], [.5, .96]], [[.46, .5], [.25, .8]]] });
  slab('pauldrons', F.shoulder(L, sx + .005, sx + .085, { size: .090, span: 220, peak: .022, sweep: .5, w: { clavL: .15, upL: .85 } }), { nu: 7, nv: 3, col: DEEP, veins: [[[.5, .1], [.53, .9]]] });
  slab('pauldrons', F.shoulder(L, sx + .062, sx + .135, { size: .076, span: 225, w: { upL: 1 } }), { nu: 7, nv: 3, veins: [] });
  slab('pauldrons', F.shoulder(R, sx - .035, sx + .065, { size: .072, span: 200, w: { clavR: .25, upR: .75 } }), { nu: 6, nv: 3, s: -1, veins: [[[.5, .1], [.45, .9]]] });
  // one tasset on the left, a long tongue of cloth in front
  slab('tasset', F.trunk(38, 112, a => .84 + .0007 * abs(a - 75), 1.0, .040), { nu: 5, nv: 3, veins: [[[.5, .97], [.55, .5], [.45, .05]]] });
  const f = fall(F, 'sash', 0, 30, .72, '#2a1b47', LINING, { point: .1 });
  F.K.tube('sash', Array.from({ length: 12 }, (_, i) => f.at(.5, .05 + i / 11 * .92)), .006, hue(1), f.w, { mat: 5 });
  slab('belt', F.trunk(-16, 16, .992, 1.062, .034), { nu: 4, nv: 3, veins: [[[.2, .5], [.8, .5]]] });
}
function shinkai(F, slab, hue) {
  const { sx, ex } = F;
  coat(F, 'coat', BLACK, '#3a1c10', { sleeves: 'long', hem: a => .30 + .0009 * abs(abs(a) - 180) + .05 * abs(sin(a * .11)), front: 22, open: .040, collar: .105 });
  for (const S of F.sides) {
    limbs(F, slab, S, { arm: .5, thigh: false });
    // a blade of stone along the forearm
    const x0 = S.s * (ex + .02), c = S.armC(F.ex + .1), back = q => [S.s * q[0], c[1] + q[1], c[2] - q[2]], w = { ['fo' + S.n]: .6, ['fw' + S.n]: .4 };
    F.blade('arms', back([ex + .15, .008, .045]), back([ex - .055, .05, .085]), .024, EDGE, w, { flat: .28 });
    // narrow pointed shoulders
    slab('pauldrons', F.shoulder(S, sx - .045, sx + .055, { size: .078, span: 170, peak: .048, sweep: 1.1, w: { ['clav' + S.n]: .35, ['up' + S.n]: .65 } }), { nu: 6, nv: 3, s: S.s, veins: [[[.5, .05], [.42, .4], [.56, .65], [.5, .96]]] });
    slab('pauldrons', F.shoulder(S, sx + .035, sx + .105, { size: .068, span: 180, e: -.002, w: { ['up' + S.n]: 1 } }), { nu: 9, nv: 3, col: DEEP, s: S.s });
    // two halves of the breast that meet in a point under the sternum
    const k = S.s;
    slab('chest', F.trunk(k * 4, k * 46, a => 1.135 + .0028 * (abs(a) - 4), a => 1.39 - .0007 * abs(a), .031), { nu: 5, nv: 5, s: k, veins: [[[.02, .92], [.35, .66], [.2, .5], [.45, .28], [.1, .05]]] });
    slab('tasset', F.trunk(k * 46, k * 96, a => .80 + .0016 * abs(abs(a) - 74), 1.0, .038), { nu: 4, nv: 4, s: k, veins: [[[.5, .96], [.38, .6], [.56, .35], [.5, .05]]] });
  }
  slab('back', F.trunk(152, 208, a => 1.10 + .002 * abs(a - 180), 1.41, .030), { nu: 5, nv: 5, veins: [[[.5, .02], [.35, .3], [.65, .55], [.4, .75], [.5, .98]]] });
  slab('belt', F.trunk(-12, 12, .985, 1.065, .034), { nu: 4, nv: 3, veins: [[[.5, .1], [.5, .9]]] });
}
function thomas(F, slab, hue) {
  const { sx, ex, wx } = F;
  coat(F, 'cape', BLACK, '#1c1522', { sleeves: 'long', hem: a => abs(a) > 100 ? .34 + .04 * abs(sin(a * .09)) : .78, front: 58, open: .030, collar: .06 });
  for (const S of F.sides) {
    const s = S.s;
    limbs(F, slab, S, { arm: 1.5 });
    // heavy gauntlets
    slab('gauntlets', F.arm(S, wx - .06, wx + .045, -180, 180, (u, v) => .016 - .006 * v, () => ({ ['fw' + S.n]: .3, ['ha' + S.n]: .7 })), { nu: 9, nv: 3, col: DEEP, facet: .006, s, veins: [[[.02, .5], [.2, .55]]] });
    // half a cuirass each, in his two colours
    slab('chest', F.trunk(s * 1.5, s * 62, 1.17, a => 1.41 - .0012 * abs(a), .032), { nu: 6, nv: 5, s, veins: [[[0, .35], [.3, .45], [.5, .75], [.9, .9]], [[.3, .45], [.65, .25], [.95, .3]]] });
    slab('chest', F.trunk(s * 1.5, s * 75, 1.065, 1.165, .030), { nu: 6, nv: 3, col: DEEP, s, veins: [[[0, .7], [.4, .45], [.9, .6]]] });
    slab('back', F.trunk(s > 0 ? 112 : 181, s > 0 ? 179 : 248, 1.18, 1.41, .032), { nu: 5, nv: 4, s, veins: [[[s > 0 ? 1 : 0, .5], [.5, .6], [s > 0 ? .1 : .9, .85]]] });
    // broad square shoulders, two courses
    slab('pauldrons', F.shoulder(S, sx - .085, sx + .05, { size: .108, span: 235, peak: .012, w: { ['clav' + S.n]: .5, ['up' + S.n]: .5 } }), { nu: 5, nv: 3, facet: .008, s, veins: [[[.5, .03], [.56, .4], [.44, .7], [.5, .97]], [[.56, .4], [.78, .6]]] });
    slab('pauldrons', F.shoulder(S, sx + .035, sx + .13, { size: .094, span: 240, w: { ['up' + S.n]: 1 } }), { nu: 8, nv: 3, col: DEEP, s, veins: [[[.5, .1], [.5, .9]]] });
    slab('tasset', F.trunk(s * 8, s * 92, a => .83 + .0006 * abs(abs(a) - 50), 1.0, .040), { nu: 6, nv: 3, s, veins: [[[.45, .97], [.55, .5], [.45, .05]]] });
    const f = fall(F, 'tabard', s * 9, 17, .66, s > 0 ? '#32205a' : '#6e3410', LINING, { point: .02, lift: .006 });
    void f;
  }
  slab('belt', F.trunk(-15, 15, .985, 1.07, .040), { nu: 4, nv: 3, veins: [] });
  F.stud('belt', F.trunk(-15, 15, .985, 1.07, .040), .33, .5, .014, PURPLE === hue(-1) ? hue(1) : hue(-1), .010, 5);
  F.stud('belt', F.trunk(-15, 15, .985, 1.07, .040), .67, .5, .014, hue(1), .010, 5);
}
