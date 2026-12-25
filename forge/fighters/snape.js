import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, skull, skinPart, armF, trousers, near, rolled, collar, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { strandlock } from '../kit/hair.js';
import { panel, surf, strip } from '../kit/prologobc.js';
// The old man of the Snape farm (Prologue B): stooped (the stoop is in his stance, src/anim/prologoBStances.js), a thin grey beard, bald crown with long lank hair behind,
// a yellowed work shirt with the sleeves rolled, a long stained leather apron, patched dark trousers, and the cane that shoots: a human thigh bone.
WEAPONS.femur = () => {
  const bone = '#b9ab88', dark = '#86765a', wrap = '#3c2a20', K = (r, y, x = 0, z = 0, s = [1, 1, 1]) => [new THREE.SphereGeometry(r, 14, 10), bone, 5, T(x, y, z, 0, 0, 0, s)];
  // held by the neck of the bone: the ball and the knob stand above the hand, the two condyles are what touches the ground
  return { y0: .20, y1: .80, geo: pieceGeo([[new THREE.CylinderGeometry(.0165, .0150, .74, 12), bone, 5, T(0, .30, 0)], [new THREE.CylinderGeometry(.0215, .0168, .09, 12), bone, 5, T(0, .69, 0)], [new THREE.CylinderGeometry(.0150, .0240, .10, 12), bone, 5, T(0, -.10, 0)],
    K(.030, -.165, .020, 0, [1, .95, 1.1]), K(.030, -.165, -.020, 0, [1, .95, 1.1]), K(.020, -.140, 0, 0, [1.3, 1, 1]), [new THREE.CylinderGeometry(.016, .018, .075, 10), bone, 5, T(.026, .735, 0, 0, 0, -.95)], K(.033, .768, .062, 0), K(.026, .740, -.012, 0, [.9, 1.3, .9]), K(.015, .690, -.022, 0),
    [new THREE.CylinderGeometry(.0190, .0185, .13, 12), wrap, 0, T(0, -.015, 0)], ...[-.07, -.035, 0, .035].map(y => [new THREE.TorusGeometry(.0192, .0032, 5, 12), '#5a4030', 0, T(0, y, 0, Math.PI / 2 + .25)]), ...[.20, .41, .55].map((y, i) => [new THREE.TorusGeometry(.0162 - i * .0004, .0016, 4, 12), dark, 5, T(0, y, 0, Math.PI / 2 + .12 * (i - 1))])]) };
};
export default () => {
  const A = avatar({ ...ADULT, build: .22, headK: .99, wide: .018, neckK: .92, jaw: [.012, .88], browS: -.12, browY: -.004, browH: 2.4, slant: -.06, eye: [1.0, .76], lid: .66, nose: [.014, .008], arm: prof([0, 1.08], [.3, 1.02], [.6, .94], [.8, 1.0], [1, .96]), X: prof([1.0, 1.0], [1.15, .93], [1.32, 1.12], [1.5, 1.06]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(41);
  const skin = '#c9a794', hair = '#8e8b86', hairT = '#cfccc4', shirt = '#a89c82', shirt2 = '#7c725e', hide = '#5a3a28', hide2 = '#3c261a', stain = '#2c1410', legs = '#2e2b28', patch = '#4a4238', leather = '#2c2019';
  skull(b, A, skin, skin, .070); b.mesh(skinPart(A, armF(sx + .14)), { color: skin, mat: 1 });
  const grime = (x, y, z, c) => { const k = smooth(.2, .9, Math.sin(x * 17 + z * 13 + 1.3) * Math.sin(y * 11 - x * 7)) + smooth(1.13, .97, y) * .6 + smooth(sx + .04, ex + .08, abs(x)) * .4; return c.lerp(new THREE.Color(shirt2), min(.75, k * .6)); };
  b.mesh(body.clip((x, y, z) => min(y - .96, ex + .075 - abs(x), abs(x) < .15 ? ny - .002 - y : 1, z > 0 && y > 1.36 ? abs(x) - (y - 1.36) * .22 : 1))._relax(6).loop().push((x, y) => .013 + .006 * smooth(sx, ex, abs(x))), { color: shirt, inner: shirt2, th: .005, colorFn: grime });
  both((s, n) => rolled(b, 'fw' + n, ex + .045, ex + .095, J['ha' + n], s, [[0, .030], [0, .044], [.4, .048], [1, .042], [1, .027]], shirt));
  b.mesh(trousers(A, { top: 1.0, bot: .10, k: prof([.10, .012], [.3, .022], [.52, .014], [.75, .020], [.92, .014], [1.0, .010]) }), { color: legs, inner: '#1d1b19', th: .005, sim: { grow: (x, y) => .008 + .018 * near(y, .15, .08), pin: (x, y) => max(smooth(.90, .95, y), .2), drop: .15 } });
  for (const [x, y, w] of [[.105, .52, .075], [-.095, .36, .060]]) b.geo(new THREE.BoxGeometry(w, w * .9, .006), x > 0 ? 'shL' : 'shR', patch, 0, T(x, y, surf(A, x, y) + .034, 0, 0, .15));
  boots(b, A, { color: leather, sole: '#120c08', top: .24, off: .020, cuff: hide2 });
  // the apron: a bib held by a strap round the neck, tied at the waist, hanging to the shins; stiff old hide, dark with what it has seen
  const blot = (x, y, z, c) => { let k = 0; for (const [a, h, r] of [[.04, 1.06, .075], [-.06, 1.22, .040], [.09, 1.29, .022], [-.02, .93, .05]]) k = max(k, smooth(r, r * .55, Math.hypot(x - a, (y - h) * 1.4) + .012 * Math.sin(x * 140) * Math.sin(y * 170))); return c.lerp(new THREE.Color(stain), k); };
  b.mesh(body.clip((x, y, z) => min(y - .96, 1.345 - y, (y > 1.10 ? .090 : .155) - abs(x), z + .005))._relax(10).push(() => .034), { color: hide, inner: hide2, th: .008, mat: 5, colorFn: blot });
  for (const s of [1, -1]) b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * .082, 1.34, surf(A, s * .082, 1.34) + .040), V(s * .078, 1.43, surf(A, s * .078, 1.43) + .030), V(s * .060, ny + .035, -.010), V(0, ny + .02, -.075)]), 24, .008, 6), 'chest', hide2, 5);
  b.mesh(waist(A, .985, 1.015, .046), { color: hide2, th: .008, mat: 5 });
  const flap = { name: 'apron', cols: 8, rows: 12, flat: 1, colorOut: hide, colorIn: hide2, grav: 11, wind: .35, body: 1.2, th: .012, bone: 'hips', legScale: 1.6, rest: (u, v) => { const k = u - .5; return V(k * (.31 + .08 * v), .99 - .66 * v, .178 + .040 * v - k * k * (.34 - .14 * v)); } };
  { const D = dress(b, A); D.pouch(hide, hide2, { x: -.17, w: .065, h: .10, y: .92, off: .07 }); D.beads('#c9bfa4', '#8a7a5c', { bone: 'ha', side: 'L', r: .030, size: .008, n: 9 }); }
  hairFit(b, A.fm.k, () => {
    // bald on top; long, thin, unwashed hair from the sides and the back
    for (let i = 0; i < 34; i++) { const a = (76 + i / 33 * 208) * DEG, Sa = Math.sin(a), C = Math.cos(a), y = 1.730 + (R() - .5) * .030; strandlock(b, hair, hairT, [V(Sa * .100, y, C * .108), V(Sa * .126, y - .035, C * .134), V(Sa * .124, y - .12, C * .134), V(Sa * (.122 + R() * .03), y - .19 - R() * .06, C * .120 - .02)], .018 + R() * .006, { th: .26, seg: 14 }); }
    for (let i = 0; i < 7; i++) { const x = (i - 3) * .022; strandlock(b, hair, hairT, [V(x, 1.792, -.02), V(x * 1.2, 1.805, -.075), V(x * 1.5, 1.742, -.135), V(x * 1.8, 1.60 - R() * .03, -.130)], .012, { th: .2, seg: 14 }); }
    // the thin beard: sparse strands to the top of the chest, a drooping moustache
    for (let i = 0; i < 13; i++) { const t = i / 12 * 2 - 1, x = t * .066, y = 1.545 + t * t * .050, z = .108 - t * t * .046, l = (.095 - abs(t) * .055) * (.7 + R() * .7); strandlock(b, hair, hairT, [V(x, y, z), V(x * 1.05, y - l * .3, z + .016), V(x * .85 + (R() - .5) * .022, y - l * .7, z + .012), V(x * .65 + (R() - .5) * .026, y - l, z - .002)], .0085 - abs(t) * .002, { th: .34, seg: 10 }); }
    for (const s of [1, -1]) strandlock(b, hair, hairT, [V(s * .006, 1.580, .132), V(s * .030, 1.576, .134), V(s * .048, 1.548, .124), V(s * .054, 1.505, .114)], .0075, { th: .4, seg: 10 });
  });
  return { id: 'snape', A, b, scale: .995, lift: .01, sho: sx + .01, weapon: 'femur', legScale: 1.5, face: { skin, blush: '#a97a66', lash: '#6a625a', brow: '#a9a49a', eye: { col: '#7d8a80', dark: '#2a322c', light: '#c2cec2' }, iris: .66, bags: 1, hatch: 1, mouth: 'flat', marks: wrinkles }, cloth: [flap] };
};
function wrinkles(g) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#6e3a2a'; const l = (a, p) => { g.globalAlpha = a[0]; g.lineWidth = a[1]; g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke(); };
  for (const [y, w] of [[255, 170], [305, 210], [358, 180]]) l([.55, 4.5], [[512 - w, y + 10], [512, y - 14], [512 + w, y + 10]]);
  for (const s of [1, -1]) { const X = x => 512 + s * x; l([.6, 4], [[X(24), 424], [X(34), 460], [X(26), 502]]); for (const d of [-24, 4, 30]) l([.55, 3.5], [[X(248), 556 + d * .3], [X(272), 562 + d * .8], [X(300), 558 + d * 1.6]]); l([.7, 5], [[X(56), 664], [X(116), 728], [X(112), 820]]); l([.55, 3.5], [[X(108), 632], [X(170), 672], [X(234), 626]]); l([.5, 3.5], [[X(186), 690], [X(204), 750], [X(180), 830]]); }
  g.restore();
}
