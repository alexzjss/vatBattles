// I03, the celestial armours of the Estrela Cadente: Umbra, Peixes, Águia and Yeti. Full armour with a silhouette of its own
// each; any of the recipes fits any of the three heroes. No helmets: face and hair stay.
import { frame, V, lerp, clamp, abs, sin, cos, PI, max, min, rnd, smooth, floor, DEG } from './frame.mjs';
import { THREE, T } from '../../kit/tailor.js';
import { coat, fall } from './cloth.mjs';
import { adorn } from './adorno.mjs';

/** the body in armour, one course of plate after another: cuirass, arms, legs. c: { plate, deep, edge, under, mat } */
function harness(F, c, { torsoTop = a => 1.415 - .0009 * clamp(abs(a) - 40, 0, 80), upper = true } = {}) {
  const { sx, ex, wx } = F, mat = c.mat ?? 4;
  F.under(c.under);
  const rim = (p, S, ...v) => v.forEach(t => F.rim(p, S, t, .0038, c.edge, { lift: .002 }));
  const breast = F.trunk(-180, 180, 1.10, torsoTop, .022); F.plate('chest', breast, c.plate, { nu: 80, nv: 16, mat }); rim('chest', breast, 1);
  const waist = F.trunk(-180, 180, 1.045, 1.11, .020); F.plate('chest', waist, c.deep, { nu: 64, nv: 3, mat }); rim('chest', waist, 0, 1);
  const hips = F.trunk(-180, 180, .955, 1.045, a => .030); F.plate('fauld', hips, c.plate, { nu: 72, nv: 4, mat }); rim('fauld', hips, 0);
  for (const S of F.sides) {
    const up = F.arm(S, sx + .07, ex - .04, -180, 180, .007), fore = F.arm(S, ex + .035, wx - .012, -180, 180, (u, v) => .008 + .010 * (1 - v) ** 3 + .008 * v ** 6);
    if (upper) { F.plate('arms', up, c.deep, { nu: 28, nv: 6, mat }); rim('arms', up, 0, 1); }
    F.plate('arms', fore, c.plate, { nu: 28, nv: 8, mat }); rim('arms', fore, 0, 1);
    const elbow = F.arm(S, ex - .035, ex + .045, -180, 180, (u, v, a) => .012 + .022 * Math.exp(-(((a + PI / 2) / .6) ** 2)) * sin(v * PI), () => ({ ['up' + S.n]: .5, ['fo' + S.n]: .5 }));
    F.plate('arms', elbow, c.plate, { nu: 24, nv: 8, mat });
    const k = S.J.sh.y, thigh = F.leg(S, k + .29, k + .045, -180, 180, .008), shin = F.leg(S, k - .04, S.J.ft.y + .045, -180, 180, (u, v, a) => .009 + .006 * Math.exp(-((a / .2) ** 2)) + .006 * v ** 5);
    F.plate('legs', thigh, c.deep, { nu: 30, nv: 10, mat }); rim('legs', thigh, 0, 1);
    F.plate('legs', shin, c.plate, { nu: 30, nv: 14, mat }); rim('legs', shin, 1);
    const knee = F.leg(S, k + .065, k - .055, -95, 100, (u, v, a) => .016 + .028 * Math.exp(-((a / .45) ** 2)) * sin(v * PI) ** 2, () => ({ ['th' + S.n]: .5, ['sh' + S.n]: .5 }));
    F.plate('legs', knee, c.plate, { nu: 20, nv: 10, mat }); rim('legs', knee, 0, 1);
    // sabatons
    F.K.pc('sabatons').mesh(F.K.H.shoes.clip((x, y) => min(S.s * x, .14 - y)).push(() => .008), { color: c.plate, mat });
    F.K.pc('sabatons').mesh(F.K.H.shoes.clip((x, y) => min(S.s * x, .046 - y)).push(() => .013), { color: c.deep, mat });
    F.stud('gauntlets', F.arm(S, wx - .02, wx + .04, -40, 40, .010, () => ({ ['ha' + S.n]: 1 })), .5, .6, .014, c.edge, 0);
  }
  return { breast, hips, rim };
}
/** a spike that grows out of a surface at (u, v), leaning `dir` */
const thorn = (F, piece, S, u, v, dir, len, wide, color, o = {}) => { const q = S(u, v, -.004), w = F.wOf(S, q); F.blade(piece, q, q.map((x, i) => x + dir[i] * len), wide, color, w, o); };

/* ---------- Umbra: black and violet, everything ends in a point ---------- */
async function umbra(H) {
  const F = await frame(H), { sx, ex, wx, ny } = F, C = { plate: '#262133', deep: '#171420', edge: '#7a4fc0', under: '#100e16' };
  const { breast, hips, rim } = harness(F, C, { torsoTop: a => 1.42 - .0009 * clamp(abs(a) - 40, 0, 80) });
  coat(F, 'cloak', '#14111c', '#3b2160', { sleeves: 'none', hem: a => abs(a) < 100 ? 1.0 : .46 + .2 * abs(((a * .045) % 1 + 1) % 1 - .5), front: 112, open: .16, flare: .09 });
  // the V of blades on the breast and the violet star between them
  for (const s of [-1, 1]) for (const [a, y0, y1, e] of [[52, 1.40, 1.215, .030], [66, 1.31, 1.16, .028]]) { const S = F.trunk(s * 4, s * a, t => lerp(y1, y0 - .045, clamp((abs(t) - 4) / (a - 4))), t => lerp(y1 + .05, y0, clamp((abs(t) - 4) / (a - 4))), e); F.plate('chest', S, C.plate, { nu: 14, nv: 4 }); rim('chest', S, 1); }
  { const q = F.trunk(-8, 8, 1.20, 1.28, .040)(.5, .5); F.blade('chest', [q[0], q[1] - .05, q[2]], [q[0], q[1] + .055, q[2]], .022, '#9d5cf0', { chest: 1 }, { across: [1, 0, 0], flat: .3, mat: 5, profile: v => sin(v * PI) + .01 }); }
  for (const S of F.sides) {
    const s = S.s, sh = (a, b, o) => F.shoulder(S, a, b, o);
    const top = sh(sx - .07, sx + .05, { size: .092, span: 205, peak: .045, sweep: .8, w: { ['clav' + S.n]: .5, ['up' + S.n]: .5 } });
    F.plate('pauldrons', top, C.plate, { nu: 24, nv: 8 }); rim('pauldrons', top, 1);
    const low = sh(sx + .03, sx + .11, { size: .074, span: 230, w: { ['up' + S.n]: 1 } }); F.plate('pauldrons', low, C.deep, { nu: 24, nv: 4 }); rim('pauldrons', low, 1);
    // three thorns that rise and curl out
    for (const [u, v, l, w] of [[.5, .75, .15, .022], [.34, .6, .10, .017], [.66, .6, .12, .018]]) thorn(F, 'pauldrons', top, u, v, [s * .62, .72, (u - .5) * .9], l, w, C.plate, { bend: [s * .03, -.005, 0], across: [0, 0, 1] });
    // blades along the outside of the forearm, a claw over each knuckle, a point at the knee and the heel
    const c = S.armC(ex + .1), wfo = { ['fo' + S.n]: .5, ['fw' + S.n]: .5 };
    for (const [x, l, r] of [[ex + .06, .10, .019], [ex + .12, .075, .016], [ex + .17, .05, .013]]) F.blade('arms', [s * x, c[1], c[2] - .045], [s * (x - l * .8), c[1] + .01, c[2] - .045 - l * .75], r, C.edge, wfo, { across: [1, 0, 0], flat: .25 });
    for (const z of [-.028, 0, .028]) F.blade('gauntlets', [s * (wx + .075), S.J.ha.y + .016, S.J.ha.z + z], [s * (wx + .15), S.J.ha.y - .014, S.J.ha.z + z * 1.2], .007, C.edge, { ['ha' + S.n]: 1 }, { flat: .5 });
    const k = S.J.sh.y, lc = S.legC(k), out = S.legR(k, 0) + .03, half = { ['th' + S.n]: .5, ['sh' + S.n]: .5 };
    F.blade('legs', [lc[0], k, lc[2] + out], [lc[0] + s * .012, k + .11, lc[2] + out + .045], .018, C.edge, half, { across: [1, 0, 0], flat: .35 });
    F.blade('legs', [lc[0] + s * (out - .004), k, lc[2]], [lc[0] + s * (out + .06), k + .08, lc[2] - .05], .016, C.plate, half, { flat: .35 });
    // tassets like a crow's primaries
    for (const [a, l] of [[34, .24], [62, .30], [92, .26]]) { const q = hips(((s * a) + 180) / 360, .6, .008), p = hips(((s * a) + 180) / 360, .0, .03); F.blade('tasset', q, [p[0] * 1.18, p[1] - l, p[2] * 1.15], .042, C.plate, { hips: .35, ['th' + S.n]: .65 }, { across: [cos(s * a * DEG), 0, -sin(s * a * DEG)], flat: .12, profile: v => (.7 + .5 * sin(v * PI)) * (1 - v ** 3) }); }
  }
  // a high collar of two points behind the ears
  for (const s of [-1, 1]) F.blade('gorget', [s * .07, ny - .05, F.J.neck.z - .045], [s * .155, ny + .11, F.J.neck.z - .085], .038, C.plate, { chest: 1 }, { across: [.5, 0, s * .86], flat: .18, bend: [s * .02, -.02, 0] });
  // a ridge of blades down the spine
  for (let i = 0; i < 4; i++) { const y = 1.37 - i * .075, q = F.trunk(172, 188, y - .02, y + .02, .026)(.5, .5); for (const s of [-1, 1]) F.blade('back', [s * .006, q[1], q[2]], [s * (.10 - i * .012), q[1] + .075 - i * .008, q[2] - .045], .02 - i * .002, i % 2 ? C.edge : C.plate, F.torsoW(0, q[1]), { across: [0, 1, 0], flat: .25 }); }
  await adorn(F, { ...C, gem: '#a45cf2', star: '#d9c4ff' }, { crest: 'horns', stars: [[180, 1.36], [166, 1.30], [194, 1.30], [172, 1.21], [188, 1.21], [180, 1.14]], links: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]] });
  await F.write('umbra');
}

/* ---------- Águia: indigo and pale gold, feathers in courses and the wings folded on the back ---------- */
async function aguia(H) {
  const F = await frame(H), { sx, ex, wx, ny } = F, C = { plate: '#2a3060', deep: '#1b1f3f', edge: '#a8925a', under: '#12142b' };
  const { breast, hips, rim } = harness(F, C);
  const Z = F.J.neck.z, FEATHER = ['#2f3768', '#222750', '#49527e'];
  // the breast: an eagle's head in gold, its spread of feathers to each shoulder
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 10 + i * 13, p = F.trunk(s * 2, s * 12, 1.29, 1.31, .040)(.5, .5), q = F.trunk(s * a, s * (a + 8), 1.35 - i * .028, 1.37 - i * .03, .034)(.5, .5); F.blade('chest', p, q, .017, i % 2 ? C.edge : FEATHER[2], { chest: 1 }, { flat: .2, bend: [0, -.012, .022] }); }
  { const q = F.trunk(-8, 8, 1.28, 1.32, .046)(.5, .5); F.ball('chest', [q[0], q[1] + .008, q[2]], .022, C.edge, { chest: 1 }); F.blade('chest', [q[0], q[1] + .012, q[2] + .014], [q[0], q[1] - .06, q[2] + .026], .019, C.edge, { chest: 1 }, { across: [1, 0, 0], flat: .55, bend: [0, 0, .03] }); }
  for (const S of F.sides) {
    const s = S.s;
    // pauldrons of three courses of feathers
    const cap = F.shoulder(S, sx - .065, sx + .035, { size: .086, span: 210, w: { ['clav' + S.n]: .45, ['up' + S.n]: .55 } });
    F.plate('pauldrons', cap, C.plate, { nu: 24, nv: 8 }); rim('pauldrons', cap, 0, 1);
    for (const [v, l, col, n] of [[.95, .12, FEATHER[1], 7], [.6, .09, FEATHER[0], 6], [.28, .07, FEATHER[2], 5]]) for (let i = 0; i < n; i++) { const u = lerp(.08, .92, i / (n - 1)), p = cap(u, v, .006), c = S.armC(abs(p[0])), d = V(s * 1, 0, 0).addScaledVector(V(0, p[1] - c[1], p[2] - c[2]).normalize(), .28).normalize(); F.blade('pauldrons', p, [p[0] + d.x * l, p[1] + d.y * l - .012, p[2] + d.z * l], .019, col, { ['up' + S.n]: 1 }, { across: d.clone().cross(V(0, p[1] - c[1], p[2] - c[2])).toArray(), flat: .14 }); }
    // feathers off the forearm, talons on the hands and feet
    const c = S.armC(ex + .1);
    for (let i = 0; i < 4; i++) { const x = ex + .055 + i * .045; F.blade('arms', [s * x, c[1], c[2] - .042], [s * (x - .085 + i * .012), c[1] - .012, c[2] - .10 + i * .01], .017, FEATHER[i % 2], { ['fo' + S.n]: .5, ['fw' + S.n]: .5 }, { across: [1, 0, .4], flat: .14 }); }
    for (const z of [-.03, 0, .03]) F.blade('gauntlets', [s * (wx + .08), S.J.ha.y + .014, S.J.ha.z + z], [s * (wx + .14), S.J.ha.y - .03, S.J.ha.z + z * 1.3], .0065, C.edge, { ['ha' + S.n]: 1 }, { flat: .6, bend: [0, .022, 0] });
    for (const d of [-.035, 0, .035]) F.blade('sabatons', [S.J.ft.x + d, .045, S.J.ft.z + .14], [S.J.ft.x + d * 1.5, .006, S.J.ft.z + .215], .012, C.edge, { ['to' + S.n]: 1 }, { across: [1, 0, 0], flat: .6, bend: [0, .025, 0] });
    // tassets: long feathers
    for (const [a, l, col] of [[30, .20, 0], [55, .26, 1], [82, .24, 0], [112, .28, 1], [142, .32, 0], [168, .36, 1]]) { const u = ((s * a) + 180) / 360, q = hips(u, .7, .006), p = hips(u, 0, .026); F.blade('tasset', q, [p[0] * 1.14, p[1] - l, p[2] * 1.14], .045, FEATHER[col], a > 90 ? { hips: .55, ['th' + S.n]: .45 } : { hips: .35, ['th' + S.n]: .65 }, { across: [cos(s * a * DEG), 0, -sin(s * a * DEG)], flat: .09, profile: v => (.6 + .55 * sin(v * PI * .85)) * (1 - v ** 4) }); }
    // the wing, folded: a bone of armour from the shoulder blade up and out, the feathers falling from it
    const root = [s * .075, 1.33, Z - .15], wrist = [s * .34, 1.66, Z - .26], w = { chest: 1 };
    F.strip('wings', [root, [s * .17, 1.53, Z - .22], wrist, [s * .40, 1.60, Z - .28]], .024, C.plate, w, { n: 30, taper: v => 1 - .55 * v });
    F.strip('wings', [root, [s * .18, 1.56, Z - .215], [s * .33, 1.685, Z - .255]], .008, C.edge, w, { n: 30 });
    F.blade('wings', wrist, [s * .40, 1.78, Z - .27], .018, C.edge, w, { flat: .35 });
    // three tiers: long flight feathers apart at the tips, then two shorter courses over their roots
    const bone = t => [s * lerp(.40, .09, t), lerp(1.60, 1.35, t) + .10 * sin(t * PI), Z - .28 + .10 * t];
    for (const [n, far, wide, col, back] of [[8, 1, .033, 1, 0], [9, .56, .030, 0, .016], [10, .28, .024, 2, .030]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), p = bone(t), tip = [s * lerp(.58, .13, t), lerp(.74, .92, t), Z - .36 + .10 * t], end = p.map((x, k) => lerp(x, tip[k], far));
      F.blade('wings', [p[0], p[1], p[2] - back - .004 * (i % 2)], [end[0], end[1], end[2] - back], wide, FEATHER[col], w, { across: [1, -s * .0, -s * .2], flat: .08, mat: 5, bend: [s * .05 * far, .03 * far, -.03], profile: v => min(1, .55 + v * 1.4) * (1 - v ** 3) }); }
  }
  F.plate('gorget', F.trunk(-180, 180, 1.40, a => 1.47 - .03 * cos(a * DEG), .014), C.edge, { nu: 60, nv: 3 });
  await adorn(F, { ...C, gem: '#3fa0d8', star: '#f1e3b0' }, { crest: 'eagle', stars: [[180, 1.33], [180, 1.37], [181, 1.27], [164, 1.33], [150, 1.37], [197, 1.29], [212, 1.23], [180, 1.16]], links: [[1, 0], [0, 2], [0, 3], [3, 4], [2, 5], [5, 6], [2, 7]] });
  await F.write('aguia');
}

/* ---------- Yeti: white, heavy, fur and ice ---------- */
async function yeti(H) {
  const F = await frame(H), { sx, ex, wx, ny } = F, C = { plate: '#aab4c0', deep: '#6a7686', edge: '#7fb4cf', under: '#2c3440' };
  const { breast, hips, rim } = harness(F, C);
  const FUR = '#d6d4cc', FUR2 = '#aeaea9', ICE = '#a9ddf2', Z = F.J.neck.z, { K } = F;
  coat(F, 'pelt', '#8d939c', '#3f4550', { sleeves: 'none', hem: a => abs(a) < 105 ? 1.0 : .42 + .09 * abs(((a * .07) % 1 + 1) % 1 - .5), front: 108, open: .17, flare: .085 });
  /** a clump of fur: several thin locks, each its own length and lean */
  let hair = 0;
  const tuft = (piece, p, d, l, w, weights, col = FUR) => { for (let i = 0; i < 3; i++) { const j = () => rnd(++hair * 1.37) - .5, q = [p[0] + j() * w * 1.4, p[1] + j() * w * .8, p[2] + j() * w * 1.4], L = l * (.75 + rnd(hair * 3.1) * .6); F.blade(piece, q, [q[0] + (d[0] + j() * .8) * L, q[1] + (d[1] + j() * .6) * L, q[2] + (d[2] + j() * .8) * L], w * .55, i === 2 ? FUR2 : col, weights, { flat: .6, mat: 0, n: 4, bend: [d[0] * L * .25, j() * L * .3, d[2] * L * .25], profile: v => (1 - v ** 1.5) * min(1, .5 + v * 3) }); } };
  // the great collar of fur over the shoulders and down the back
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 30 + ring * 6; i++) { const a = (i / (30 + ring * 6)) * 360 - 180 + ring * 5; if (abs(a) < 34 - ring * 8) continue; const r = .085 + ring * .042 + .03 * sin(a * DEG) ** 2 * ring, y = ny - .035 - ring * .03 - .012 * cos(a * DEG), p = [sin(a * DEG) * r * 1.35, y, Z + cos(a * DEG) * r * (cos(a * DEG) < 0 ? 1.25 : .9)];
    tuft('fur', p, [sin(a * DEG) * .55, -.75 - .1 * rnd(i), cos(a * DEG) * (cos(a * DEG) < 0 ? .45 : .2)], .075 + .03 * rnd(i + ring * 40), .030, { chest: 1 }, (i + ring) % 4 ? FUR : FUR2); }
  for (const S of F.sides) {
    const s = S.s;
    const cap = F.shoulder(S, sx - .055, sx + .075, { size: .112, span: 215, w: { ['clav' + S.n]: .35, ['up' + S.n]: .65 } });
    F.plate('pauldrons', cap, C.plate, { nu: 14, nv: 6, facet: .006, seed: s > 0 ? 3 : 41 }); rim('pauldrons', cap, 1);
    for (let i = 0; i < 16; i++) { const p = cap(i / 15, 1, -.004), c = S.armC(abs(p[0])), d = [s * .75, (p[1] - c[1]) * 2 - .3, (p[2] - c[2]) * 3]; tuft('fur', p, d, .055 + .02 * rnd(i), .022, { ['up' + S.n]: 1 }, i % 3 ? FUR : FUR2); }
    // shards of ice out of the pauldron
    for (const [u, v, l, w] of [[.5, .42, .17, .030], [.36, .3, .11, .022], [.64, .55, .12, .022], [.46, .78, .09, .018]]) thorn(F, 'ice', cap, u, v, [s * .5, .84, (u - .5) * 1.2], l, w, ICE, { flat: .6, mat: 4, profile: t => 1 - t * .92 });
    // fur at wrists and ankles, broad paws of gauntlets
    for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, x = wx - .065, c = S.armC(x), r = S.armR(x, a) + .022, p = [s * x, c[1] + cos(a) * r, c[2] + sin(a) * r]; tuft('fur', p, [-s * .85, cos(a) * .4, sin(a) * .4], .065, .020, { ['fw' + S.n]: .6, ['fo' + S.n]: .4 }, i % 3 ? FUR : FUR2); }
    const paw = F.arm(S, wx - .045, wx + .06, -180, 180, (u, v) => .016 - .008 * v, () => ({ ['fw' + S.n]: .25, ['ha' + S.n]: .75 })); F.plate('gauntlets', paw, C.deep, { nu: 20, nv: 5 }); rim('gauntlets', paw, 0, 1);
    for (let i = 0; i < 18; i++) { const a = i / 18 * 360 - 180, y = S.J.ft.y + .12, c = S.legC(y), r = S.legR(y, a * DEG) + .022, p = [c[0] + s * sin(a * DEG) * r, y + .025, c[2] + cos(a * DEG) * r]; tuft('fur', p, [s * sin(a * DEG) * .4, -.9, cos(a * DEG) * .4], .085, .024, { ['sh' + S.n]: 1 }, i % 3 ? FUR : FUR2); }
    const c = S.armC(ex + .12);
    for (const [x, l] of [[ex + .07, .09], [ex + .14, .065]]) F.blade('ice', [s * x, c[1], c[2] - .045], [s * (x - l * .7), c[1], c[2] - .045 - l], .022, ICE, { ['fo' + S.n]: .5, ['fw' + S.n]: .5 }, { flat: .6, across: [1, 0, 0], profile: t => 1 - t * .92 });
    const tas = F.trunk(s * 46, s * 112, .80, 1.0, .042); F.plate('tasset', tas, C.plate, { nu: 8, nv: 6, facet: .004, seed: 9 }); rim('tasset', tas, 0);
    for (let i = 0; i < 9; i++) { const p = tas(i / 8, .04, .004); tuft('fur', p, [p[0] * .8, -.95, p[2] * .8], .07, .022, { hips: .3, ['th' + S.n]: .7 }, i % 2 ? FUR : FUR2); }
  }
  // fur down the back of the pelt, in two ragged courses
  for (const [y, n] of [[.80, 12], [.52, 16]]) for (let i = 0; i < n; i++) { const a = lerp(115, 245, i / (n - 1)), q = F.K.ring(a * DEG, max(y, .90), .03 + .085 * smooth(1.02, .74, y) + .04 * smooth(.74, .2, y)), l = smooth(-.07, .07, q[0]), t = smooth(1.0, .74, y) * .84, low = smooth(.62, .4, y); tuft('fur', [q[0], y + .03 * (rnd(i + n) - .5), q[2]], [sin(a * DEG) * .25, -.95, cos(a * DEG) * .25], .085, .026, q[0] > 0 ? { hips: 1 - t, thL: t * (1 - low), shL: t * low + 1e-4 } : { hips: 1 - t, thR: t * (1 - low), shR: t * low + 1e-4 }, i % 3 ? FUR : FUR2); void l; }
  // fur round the belt and a shard of ice on the breast
  for (let i = 0; i < 44; i++) { const u = i / 44, a = u * 360 - 180; if (abs(a) < 12) continue; const p = hips(u, .95, .016); tuft('fur', p, [sin(a * DEG) * .35, -.92, cos(a * DEG) * .35], .065 + .02 * rnd(i), .022, { hips: 1 }, i % 3 ? FUR : FUR2); }
  { const q = F.trunk(-8, 8, 1.19, 1.27, .040)(.5, .5); F.blade('ice', [q[0], q[1] - .075, q[2] - .004], [q[0], q[1] + .06, q[2]], .032, ICE, { chest: 1 }, { across: [1, 0, 0], flat: .45, profile: v => sin(v * PI) + .02 }); }
  await adorn(F, { ...C, gem: '#5fc3ee', star: '#eaf8ff' }, { crest: 'horns', size: .96, stars: [[180, 1.27], [168, 1.21], [192, 1.21], [160, 1.12], [200, 1.12], [180, 1.16]], links: [[0, 1], [0, 2], [1, 3], [2, 4], [1, 5], [2, 5]],
    onShoulder: (sh, S) => { for (const [u, v, l, w] of [[.5, .72, .15, .026], [.35, .6, .10, .019], [.65, .6, .11, .019]]) thorn(F, 'ice', sh, u, v, [S.s * .55, .82, (u - .5) * 1.2], l, w, ICE, { flat: .6, mat: 4, profile: t => 1 - t * .92 }); } });
  await F.write('yeti');
}

/** the same piece as in forge/fighters/andromeda.js */
function crescent(F) {
  const R = .046, pts = []; for (let i = 0; i <= 24; i++) { const a = (150 + i / 24 * 240) * DEG; pts.push(V(Math.cos(a) * R, Math.sin(a) * R, 0)); }
  const C = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(C, 48, .0115, 8), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const k = floor(i / 9) / 48, q = C.getPointAt(min(1, k)), c = V(P.getX(i), P.getY(i), P.getZ(i)).sub(q).multiplyScalar(.12 + .88 * sin(PI * min(.96, max(.04, k)))).add(q); P.setXYZ(i, c.x, c.y, c.z); }
  g.computeVertexNormals();
  F.K.pc('crescent').geo(g, 'head', '#3d3b46', 4, T(.078, 1.782, .098, -.28, .46, .35));
}

/* ---------- Peixes: silver blue, scales and fins ---------- */
async function peixes(H) {
  const F = await frame(H), { sx, ex, wx, ny } = F, C = { plate: '#7f9bb6', deep: '#40597a', edge: '#57c2c4', under: '#142a3a' };
  const { breast, hips, rim } = harness(F, C);
  const SCALE = ['#8aa8c2', '#7391b0', '#9dbdd0'], FIN = '#3f8fa8', Z = F.J.neck.z;
  /** overlapping rows of scales laid on a surface, from the top down */
  const scales = (piece, S, rows, cols, size, weights) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const u = clamp((i + (j % 2) * .5) / cols), v = 1 - (j + .25) / rows, p = S(u, v, .004), q = S(u, clamp(v - .9 / rows), .013); F.blade(piece, p, q, size, SCALE[(i + j * 2) % 3], weights || F.wOf(S, q), { flat: .14, n: 4, across: V(...S(clamp(u + .02), v, .004)).sub(V(...S(clamp(u - .02), v, .004))).toArray(), profile: t => Math.sqrt(max(0, 1 - t * t)) }); } };
  /** a fin: rays from a root line to their tips, a web between neighbours */
  const fin = (piece, roots, tips, color, weights) => { for (let i = 0; i < roots.length; i++) { F.blade(piece, roots[i], tips[i], .007, C.edge, weights, { flat: .7 }); if (i) { const a = roots[i - 1], b = roots[i], c = tips[i - 1], d = tips[i], web = F.K.sheet(1, 8, (u, v) => [0, 1, 2].map(k => lerp(lerp(a[k], b[k], u), lerp(c[k], d[k], u), v * (u > 0 && u < 1 ? .7 : .86))), () => weights, q => [q[0] - .001, q[1], q[2] - .001]); const P = F.K.pc(piece); P.mesh(web, { color, mat: 5, th: .003, inner: color }); } } };
  for (const s of [-1, 1]) scales('scales', F.trunk(s * 2, s * 74, 1.115, a => 1.385 - .0007 * clamp(abs(a) - 30, 0, 60), .024), 7, 7, .023);
  scales('scales', F.trunk(130, 230, 1.12, 1.39, .026), 7, 9, .024);
  for (const S of F.sides) {
    const s = S.s;
    const cap = F.shoulder(S, sx - .065, sx + .075, { size: .088, span: 215, w: { ['clav' + S.n]: .3, ['up' + S.n]: .7 } });
    F.plate('pauldrons', cap, C.plate, { nu: 24, nv: 8 }); rim('pauldrons', cap, 1);
    scales('pauldrons', cap, 3, 6, .026, { ['up' + S.n]: 1 });
    { const n = 6, roots = Array.from({ length: n }, (_, i) => cap(.5 - .06 * s * 0, lerp(.15, .95, i / (n - 1)), .012)), tips = roots.map((p, i) => [p[0] + s * (.03 + .05 * i / n), p[1] + .16 * sin((i + 1) / (n + .6) * PI), p[2] - .03 - .02 * i]); fin('fins', roots, tips, FIN, { ['up' + S.n]: .6, ['clav' + S.n]: .4 }); }
    // a fin off each forearm and calf
    { const roots = [], tips = []; for (let i = 0; i < 5; i++) { const x = ex + .045 + i * .045, c = S.armC(x), r = S.armR(x, -PI / 2) + .01; roots.push([s * x, c[1], c[2] - r]); tips.push([s * (x - .06), c[1], c[2] - r - .09 * sin((i + 1) / 5.6 * PI)]); } fin('fins', roots, tips, FIN, { ['fo' + S.n]: .5, ['fw' + S.n]: .5 }); }
    { const k = S.J.sh.y, roots = [], tips = []; for (let i = 0; i < 5; i++) { const y = k - .07 - i * .055, c = S.legC(y), r = S.legR(y, PI / 2) + .01; roots.push([c[0] + s * r, y, c[2]]); tips.push([c[0] + s * (r + .07 * sin((i + 1) / 5.6 * PI)), y + .05, c[2] - .045]); } fin('fins', roots, tips, FIN, { ['sh' + S.n]: 1 }); }
    const tas = F.trunk(s * 40, s * 112, .82, 1.0, .040); F.plate('tasset', tas, C.deep, { nu: 10, nv: 6 }); rim('tasset', tas, 0); scales('tasset', tas, 4, 5, .026);
  }
  // the tail: two long fins of cloth behind, and a crest of fins on the collar
  for (const s of [-1, 1]) {
    const t = fall(F, 'tail', 180 - s * 16, 30, .50, '#1b3650', '#0f2436', { point: .2, lift: .012, flare: .07 });
    for (const u of [.12, .5, .88]) F.K.tube('tail', Array.from({ length: 10 }, (_, i) => { const q = t.at(u, i / 9); return [q[0] * 1.012, q[1], q[2] * 1.03]; }), .0042, C.edge, t.w, { mat: 5 });
    const roots = [0, 1, 2, 3].map(i => [s * (.05 + i * .022), ny - .03 - i * .008, Z - .075 + i * .006]); fin('fins', roots, roots.map((p, i) => [p[0] + s * (.03 + i * .02), p[1] + .13 - i * .022, p[2] - .07]), FIN, { chest: 1 });
  }
  { const q = F.trunk(-8, 8, 1.33, 1.37, .048)(.5, .5); F.ball('chest', q, .022, '#d9ecf2', { chest: 1 }); }
  // Adella (Andrômeda) keeps the dark crescent she wears in her hair: it is not hair to the game, so it comes with the armour
  if (H.id === 'andromeda') crescent(F);
  await adorn(F, { ...C, gem: '#7fe6e8', star: '#eafcff' }, { crest: 'fins', pecs: false, back: false, size: H.id === 'andromeda' ? .80 : .94, stars: [[180, 1.36], [172, 1.29], [164, 1.22], [180, 1.18], [196, 1.22], [188, 1.29]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
    onShoulder: (sh, S) => { const roots = [0, 1, 2, 3, 4, 5].map(i => sh(.5, .15 + i * .16, .008)); fin('fins', roots, roots.map((p, i) => [p[0] + S.s * (.035 + .008 * i), p[1] + .12 * sin((i + 1) / 6.6 * PI), p[2] - .03 - .014 * i]), FIN, { ['up' + S.n]: .7, ['clav' + S.n]: .3 }); } });
  await F.write('peixes');
}
export const CELESTES = { umbra, aguia, yeti, peixes };
