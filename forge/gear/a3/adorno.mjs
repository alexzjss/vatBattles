// The finery of a celestial cloth, after the knights of the stars: a second great shell on each shoulder, sculpted breast plates
// with a set stone, a belt with its buckle and a skirt of petals, tall knee guards, double fillets, the constellation and a diadem.
import { V, lerp, clamp, abs, sin, cos, PI, max, DEG } from './frame.mjs';
import { fighterBody } from '../lib.mjs';

/** c: { plate, deep, edge, gem, star }. stars: [[degrees round the trunk, height]], links: pairs of them. crest: see diadem().
 *  pecs, back, mantle: false leaves the armour's own breast, back or shoulders showing. size: of the great shoulders.
 *  onShoulder(shell, S): what an armour sets on its outer shell. facet: the plates are cut stone */
export async function adorn(F, c, { stars, links, crest, tiara = true, pecs = true, back: plated = true, mantle = true, abs: lames = true, size: big = 1, facet = 0, onShoulder }) {
  const { sx, ex, wx } = F, chest = { chest: 1 };
  const trim = (p, S, ...at) => at.forEach(([v, r, col, lift]) => F.rim(p, S, v, r, col, { lift }));
  /** two fillets along every edge of a plate: a broad bright one and a fine one inside it */
  const fillet = (p, S, inset = .16) => { for (const [a, b] of [[0, inset], [1, 1 - inset]]) { F.rim(p, S, a, .0046, c.edge, { lift: .003 }); F.rim(p, S, b, .0017, c.edge, { lift: .0035 }); } for (const u of [0, 1]) F.line(p, S, [[u, 0], [u, .5], [u, 1]], .0038, c.edge, { lift: .003 }); };
  /** a stone in its bezel, at a point, facing forward */
  const gem = (p, q, r, w, col = c.gem) => { F.ball(p, [q[0], q[1], q[2] - r * .45], r * 1.35, c.edge, w, 4); F.ball(p, [q[0], q[1], q[2] + r * .25], r, col, w, 5); F.ball(p, [q[0] - r * .28, q[1] + r * .3, q[2] + r * 1.1], r * .24, '#ffffff', w, 5); };
  // the breast: two sculpted plates that meet in a keel, lames down the belly, the great stone
  if (pecs) for (const s of [-1, 1]) {
    const pec = F.trunk(s * 3, s * 56, a => 1.235 + .0008 * abs(a), a => 1.385 - .0007 * abs(a), a => .036 + .010 * sin(clamp((abs(a) - 3) / 53) * PI));
    F.plate('chest', pec, c.plate, { nu: 16, nv: 8 }); fillet('chest', pec);
  }
  if (lames) for (const [y, w, e] of [[1.185, 34, .032], [1.135, 29, .030], [1.085, 25, .028]]) { const l = F.trunk(-w, w, a => y - .022 - .0005 * abs(a) + .0009 * max(0, 14 - abs(a)) * -1, a => y + .022 + .0004 * abs(a), e); F.plate('chest', l, c.deep, { nu: 20, nv: 3 }); trim('chest', l, [0, .0030, c.edge, .002]); }
  gem('gems', F.trunk(-6, 6, 1.265, 1.305, .060)(.5, .5), .022, chest);
  // the belt: a shield for a buckle, and the skirt in petals that follow the thighs
  const buckle = F.trunk(-17, 17, a => .945 - .035 * (1 - abs(a) / 17), 1.065, .052); F.plate('belt', buckle, c.plate, { nu: 12, nv: 6, facet, mat: facet ? 5 : 4, seed: 71 }); fillet('belt', buckle);
  gem('gems', buckle(.5, .66, .010), .015, { hips: 1 });
  for (const S of F.sides) {
    const s = S.s, petal = (a, span, low, e, col) => { const P = F.trunk(s * (a - span / 2), s * (a + span / 2), t => low + .065 * (abs(abs(t) - a) / (span / 2)) ** 1.6, 1.01, e); const w = () => ({ hips: .3, ['th' + S.n]: .7 }); P.w = w; F.plate('skirt', P, col, { nu: facet ? 5 : 10, nv: facet ? 4 : 8, facet, mat: facet ? 5 : 4, seed: a * 3 }); F.rim('skirt', P, 0, .0042, c.edge, { lift: .002 }); F.line('skirt', P, [[.5, .08], [.5, .55], [.5, .9]], .0022, c.edge, { lift: .003 }); gem('skirt', P(.5, .78, .008), .006, w()); };
    petal(30, 30, .775, .050, c.plate); petal(66, 36, .745, .056, c.deep); petal(108, 40, .775, .052, c.plate); petal(152, 40, .755, .050, c.deep);
    // the great shoulder: three shells one over another, sweeping up and out
    if (mantle) for (const [x0, x1, size, peak, sweep, col, e] of [[sx - .060, sx + .045, .118, .075, 1.0, c.plate, .004], [sx - .005, sx + .095, .104, .038, .7, c.deep, .002], [sx + .050, sx + .140, .086, .012, .5, c.plate, 0]]) {
      const sh = F.shoulder(S, x0, x1, { size: size * big, span: 220, peak, sweep, e, w: { ['clav' + S.n]: .3, ['up' + S.n]: .7 } });
      F.plate('mantle', sh, col, { nu: 26, nv: 8 }); trim('mantle', sh, [1, .0050, c.edge, .002], [.78, .0018, c.edge, .003], [0, .0030, c.edge, .002]);
      if (peak > .05) { gem('mantle', sh(.5, .45, .012), .012, { ['up' + S.n]: .7, ['clav' + S.n]: .3 }); onShoulder?.(sh, S); }
    }
    // gauntlets that flare past the wrist and a guard that climbs over the elbow
    const cuff = F.arm(S, ex + .020, ex + .115, -150, 150, (u, v, a) => .022 + .020 * (1 - v) ** 2, () => ({ ['fo' + S.n]: 1 })); F.plate('gauntlets', cuff, c.plate, { nu: 24, nv: 6, keep: (u, v) => v > .55 * abs(u - .5) * 2 - .02 }); F.rim('gauntlets', cuff, 1, .0036, c.edge);
    for (const u of [.36, .5, .64]) F.line('gauntlets', F.arm(S, ex + .10, wx - .02, -150, 150, .021), [[u, 0], [u, .5], [u, 1]], .0030, c.edge);
    { const x = wx - .045, k = S.armC(x), r = S.armR(x, 0) + .030; F.ball('gems', [s * x, k[1] + r, k[2]], .011, c.gem, { ['fw' + S.n]: 1 }, 5); }
    // the knee: a tall guard with a stone, the greave with its ridge and a flare at the ankle
    const kn = S.J.sh.y, guard = F.leg(S, kn + .155, kn - .045, -62, 62, (u, v, a) => .026 + .020 * sin(v * PI), () => ({ ['th' + S.n]: .45, ['sh' + S.n]: .55 }));
    F.plate('greaves', guard, c.plate, { nu: facet ? 8 : 14, nv: facet ? 7 : 10, facet, mat: facet ? 5 : 4, seed: 90 + s, keep: (u, v) => v > abs(u - .5) * .9 - .05 }); F.line('greaves', guard, [[0, .46], [.25, .22], [.5, 0], [.75, .22], [1, .46]], .0044, c.edge); F.rim('greaves', guard, 1, .0036, c.edge);
    gem('greaves', guard(.5, .66, .012), .012, { ['th' + S.n]: .45, ['sh' + S.n]: .55 });
    for (const a of [-12, 0, 12]) F.line('greaves', F.leg(S, kn - .06, S.J.ft.y + .07, a - 1, a + 1, a ? .024 : .030), [[.5, 0], [.5, .5], [.5, 1]], a ? .0022 : .0046, c.edge);
    const ankle = F.leg(S, S.J.ft.y + .105, S.J.ft.y + .030, -180, 180, (u, v) => .016 + .016 * v); F.plate('greaves', ankle, c.deep, { nu: 26, nv: 3, mat: facet ? 5 : 4 }); trim('greaves', ankle, [0, .0032, c.edge, .002], [1, .0032, c.edge, .002]);
  }
  // the constellation, set in the back: small stars and the lines between them
  if (stars) {
  const back = stars.map(([a, y]) => F.trunk(a - 1, a + 1, y - .002, y + .002, .050)(.5, .5));
  const plate = F.trunk(128, 232, a => 1.10 + .0016 * abs(a - 180), 1.40, .036); if (plated) { F.plate('back', plate, c.deep, { nu: 24, nv: 14 }); fillet('back', plate, .09); }
  for (const [i, j] of links) F.strip('stars', [back[i], back[i].map((x, k) => lerp(x, back[j][k], .5)), back[j]], .0024, c.star, F.torsoW(0, (back[i][1] + back[j][1]) / 2), { mat: 5, n: 8 });
  back.forEach((q, i) => F.ball('stars', [q[0], q[1], q[2] - .004], i ? .0085 : .012, c.star, F.torsoW(0, q[1]), 5));
  }
  if (tiara) await diadem(F, c, crest, gem);
}

/** worn over the hair: a band across the brow with its crest, and a guard down by each temple. Face and hair are not touched */
async function diadem(F, c, crest, gem) {
  const D = await fighterBody(F.H.id), lift = F.H.lift, head = { head: 1 }, Y = 1.712;
  /** how far the hair stands from the middle at angle a (degrees) and height y */
  const radius = (a, y) => { let r = 0; for (let i = 0; i < D.n; i++) { if (abs(D.M[i] - 3) > .5) continue; const x = D.P[i * 3], h = D.P[i * 3 + 1] - lift, z = D.P[i * 3 + 2]; if (abs(h - y) > .014) continue; let d = abs(Math.atan2(x, z) / DEG - a); if (d > 180) d = 360 - d; if (d < 14) r = max(r, Math.hypot(x, z)); } return clamp(r || .10, .095, .162); };
  const at = (a, y, e = .006) => { const r = radius(a, y) + e; return [sin(a * DEG) * r, y, cos(a * DEG) * r]; };
  const band = Array.from({ length: 21 }, (_, i) => { const a = -110 + i * 11; return at(a, Y + .014 * (abs(a) / 110)); });
  // smoothed, so that the metal does not follow every lock
  const R = band.map(p => Math.hypot(p[0], p[2])); band.forEach((p, i) => { const k = max(R[i], (R[max(0, i - 1)] + R[Math.min(20, i + 1)]) / 2) / R[i]; p[0] *= k; p[2] *= k; });
  F.strip('tiara', band, .0085, c.plate, head, { n: 60, taper: v => .45 + .55 * sin(v * PI) });
  F.strip('tiara', band.map(p => [p[0] * 1.02, p[1] + .009, p[2] * 1.02]), .0026, c.edge, head, { n: 60 });
  const f = band[10];
  gem('tiara', [f[0], f[1] + .004, f[2] + .008], .010, head);
  if (crest === 'eagle') { F.blade('tiara', [f[0], f[1] + .012, f[2] + .006], [0, f[1] - .034, f[2] + .030], .013, c.edge, head, { across: [1, 0, 0], flat: .5, bend: [0, .012, .022] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = band[10 + s * (6 + i)]; F.blade('tiara', p, [p[0] * 1.30, p[1] + .10 - i * .018, p[2] - .075 - i * .02], .017 - i * .002, i % 2 ? c.plate : c.edge, head, { flat: .16, bend: [s * .018, -.01, 0] }); } }
  else if (crest === 'fins') { for (const s of [-1, 1]) { let last; for (let i = 0; i < 4; i++) { const p = band[10 + s * (5 + i)], q = [p[0] * 1.24, p[1] + .105 - i * .022, p[2] - .05 - i * .012]; F.blade('tiara', p, q, .007, c.edge, head, { flat: .6 }); if (last) F.blade('tiara', [(p[0] + last[0][0]) / 2, p[1], (p[2] + last[0][2]) / 2], [(q[0] + last[1][0]) / 2, (q[1] + last[1][1]) / 2 - .012, (q[2] + last[1][2]) / 2], .020, c.plate, head, { flat: .08 }); last = [p, q]; } } F.blade('tiara', [f[0], f[1] + .008, f[2]], [0, f[1] + .085, f[2] - .012], .018, c.plate, head, { flat: .2 }); }
  else if (crest === 'wind') for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const p = band[10 + s * (4 + i * 3)]; F.blade('tiara', p, [p[0] * 1.45, p[1] + .075 - i * .02, p[2] - .11], .018 - i * .004, i ? c.edge : c.plate, head, { flat: .18, bend: [s * .03, .03, 0] }); }
  else if (crest === 'bolt') { for (const s of [-1, 1]) { const p = band[10 + s * 6], a = [p[0] * 1.18, p[1] + .05, p[2] - .02], b = [p[0] * 1.08, p[1] + .075, p[2] - .045], d = [p[0] * 1.40, p[1] + .145, p[2] - .08]; F.strip('tiara', [p, a], .0075, c.plate, head, { n: 4 }); F.strip('tiara', [a, b], .0065, c.plate, head, { n: 4 }); F.blade('tiara', b, d, .011, c.edge, head, { flat: .3 }); } }
  else if (crest === 'broad') { for (const s of [-1, 1]) { const p = band[10 + s * 5]; F.blade('tiara', p, [p[0] * 1.35, p[1] + .07, p[2] - .05], .030, s > 0 ? c.plate : c.deep, head, { flat: .25, bend: [s * .02, .025, 0] }); } F.blade('tiara', [f[0], f[1], f[2] + .004], [0, f[1] + .075, f[2] + .002], .020, c.plate, head, { flat: .3 }); }
  else for (const s of [-1, 1]) { const p = band[10 + s * 3]; F.blade('tiara', p, [p[0] + s * .075, p[1] + .125, p[2] - .045], .016, c.plate, head, { flat: .3, bend: [s * .045, -.01, .01] }); const q = band[10 + s * 6]; F.blade('tiara', q, [q[0] * 1.28, q[1] + .06, q[2] - .08], .012, c.edge, head, { flat: .3 }); }
  for (const s of [-1, 1]) { const p = band[10 + s * 7]; F.blade('tiara', p, at(s * 66, Y - .085, .004), .019, c.plate, head, { across: [0, 0, 1], flat: .2, profile: v => 1 - v * v * .8 }); }
}
