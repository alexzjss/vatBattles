import { THREE, Builder, prof, V, T, rng, lerp, smooth, both, avatar, YOUNG, ADULT, min, max, abs, waist, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { strandlock } from '../kit/hair.js';
import { sheet, strips, claws, horns } from '../kit/l1.js';
import { surf, bolt, boneAt } from '../kit/prologo.js';
// The common Oni (the base the others are cut from): a starved man's body gone grey and violet, the flesh rotting in patches, short horns,
// a mouth full of fangs, claws, rags round the hips. The fire one (onifogo) is the same made bigger: skin split over embers, a broad blade.
WEAPONS.brasa = () => ({ y0: .18, y1: 1.16, geo: pieceGeo([
  [bladeGeo(.08, 1.16, .062, .10, .22, .45), '#241a1c', 5], [bladeGeo(.12, 1.13, .016, .10, .2, .2), '#ff6a14', 7, T(0, 0, .046, 0, 0, 0, [1.5, 1, 1])], ...[.28, .47, .66, .85].map((y, i) => [new THREE.BoxGeometry(.019, .014, .085), '#ff8a24', 7, T(0, y, -.010 - .10 * ((y - .08) / 1.08) ** 2, i % 2 ? .7 : -.6)]),
  [new THREE.CylinderGeometry(.022, .019, .30, 7), '#2a1a14', 0, T(0, -.08, 0)], ...[0, 1, 2, 3].map(i => [new THREE.TorusGeometry(.023, .006, 5, 8), '#6a4a30', 0, T(0, -.19 + i * .06, 0, Math.PI / 2 + .3)]), [new THREE.BoxGeometry(.05, .05, .15), '#4a3a38', 4, T(0, .070, 0)], [new THREE.OctahedronGeometry(.036), '#4a3a38', 4, T(0, -.245, 0)]]) });
export const oni = fire => () => {
  const A = fire
    ? avatar({ ...ADULT, build: 1.6, muscle: null, headK: .90, wide: .066, neckK: 1.34, armL: 1.22, hand: 1.34, footK: 1.18, slant: .22, browS: .42, browY: -.006, eye: [1.0, .80], lid: .56, jaw: [.012, 1.12] })
    : avatar({ ...YOUNG, build: .2, headK: .98, wide: .016, neckK: .92, armL: 1.28, hand: 1.28, footK: 1.14, slant: .22, browS: .40, eye: [1.10, .86], jaw: [.016, .86], arm: prof([0, 1.0], [.3, .84], [.5, .82], [.7, .94], [1, .80]), leg: prof([0, 1.0], [.3, .86], [.5, .82], [.66, .90], [1, .74]), X: prof([1.0, .86], [1.15, .80], [1.32, 1.14], [1.5, 1.08]) });
  const { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(fire ? 77 : 33);
  const skin = fire ? '#4a3438' : '#8a7a92', rot = fire ? '#24181c' : '#564660', sore = fire ? '#8a2a14' : '#7a3a48', horn = '#2a1e22', tip = fire ? '#ff9a3a' : '#d8ccb4', rag = fire ? '#3a1c14' : '#453a34', rag2 = fire ? '#24100c' : '#2e2722', claw = fire ? '#1a0e0c' : '#2a2026';
  // noise from the position: dark rot and raw patches on the grey
  const n3 = (x, y, z) => Math.sin(x * 37 + Math.sin(z * 23)) * Math.sin(y * 29 + Math.sin(x * 41)) * Math.sin(z * 33 + y * 11 + 2);
  b.mesh(body.clip((x, y) => y - .02)._relax(1), { color: skin, mat: 1, colorFn: (x, y, z, c) => { const n = n3(x, y, z); return n > .30 ? c.set(rot) : n < -.46 ? c.set(sore) : abs(x) > wx - .02 || y < .12 ? c.set(rot) : c; } });
  // ribs and spine
  if (!fire) { for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(.088 - i * .004, .0058, 5, 14, 1.25), i < 3 ? 'chest' : 'mid', rot, 1, T(s * .012, 1.31 - i * .036, .010, Math.PI / 2 + .2, 0, s > 0 ? .20 : 1.70, [1.05, 1.14, 1])); }
  for (let i = 0; i < 9; i++) { const y = 1.08 + i * .042; b.geo(new THREE.ConeGeometry(.011 + (fire ? .008 : 0), .030 + (fire ? .045 : .012), 4), boneAt(y), horn, 5, T(0, y, surf(A, 0, y, -1) - .010, -1.9)); }
  claws(b, A, claw, fire ? .085 : .060, fire ? .012 : .0085);
  both((s, n) => { const f = J['to' + n]; for (let i = -1; i <= 1; i++) b.geo(new THREE.ConeGeometry(.011, .05, 5), 'to' + n, claw, 5, T(f.x + i * .028, .020, f.z + .055, 1.62)); });
  horns(b, A, horn, tip, fire ? { x: .062, y: 1.752, z: .060, len: .17, w: .030, bend: [.085, .075, -.055] } : { x: .048, y: 1.750, z: .080, len: .080, w: .019, bend: [.014, .022, -.030] });
  // a few dead strands of hair
  { const k = A.fm.k / 1.13, P = (x, y, z) => V(x * k, 1.461 + (y - 1.461) * k, z * k); for (let i = 0; i < (fire ? 9 : 16); i++) { const a = lerp(1.9, 4.4, R()), x = Math.sin(a) * .100, z = Math.cos(a) * .110; strandlock(b, fire ? '#14090a' : '#2a242c', rot, [P(x * .7, 1.775, z * .7), P(x * 1.05, 1.745, z * 1.05), P(x * 1.22, 1.66 - R() * .06, z * 1.22), P(x * 1.18, 1.58 - R() * .09, z * 1.15)], .006 + R() * .005, { th: .4, seg: 10 }); } }
  // rags
  b.mesh(body.clip((x, y) => min(y - .76, 1.01 - y, .3 - abs(x))).push((x, y) => .012 + .004 * Math.sin(x * 60 + y * 30)), { color: rag2, mat: 0 });
  strips(b, { color: rag, inner: rag2, n: 9, r0: fire ? .185 : .150, r1: fire ? .250 : .195, y0: 1.0, y1: .52, seed: fire ? 5 : 8, wide: .48 });
  b.mesh(waist(A, .975, 1.012, fire ? .048 : .034), { color: fire ? '#6a4a30' : '#6a5a3c', th: .010, mat: 5 });
  if (fire) {
    // the skin split over the embers: jagged cracks on chest, shoulders, arms and thighs
    const at = (x, y, dir = 1) => [x, y, surf(A, x, y, dir) + dir * .004], crack = (bone, color, pts, w) => bolt(b, bone, color, pts, w);
    for (const [pts, bn] of [[[[.02, 1.36], [.055, 1.31], [.040, 1.25], [.085, 1.20]], 'chest'], [[[-.015, 1.30], [-.060, 1.27], [-.075, 1.20]], 'chest'], [[[.010, 1.18], [-.020, 1.12], [.015, 1.07], [-.01, 1.02]], 'mid']]) { crack(bn, '#ff5a10', pts.map(p => at(...p)), .0085); crack(bn, '#ffb040', pts.slice(0, 3).map(p => at(p[0] + .006, p[1] - .004)), .0042); }
    crack('chest', '#ff5a10', [[.01, 1.38], [-.04, 1.31], [.02, 1.24], [-.015, 1.16]].map(p => at(...p, -1)), .0095);
    both((s, n) => { const u = J['up' + n], h = J['ha' + n], e = abs(J['fo' + n].x); crack('up' + n, '#ff5a10', [[s * (abs(u.x) + .02), u.y + .070, .02], [s * (abs(u.x) + .08), u.y + .062, .05], [s * (e - .06), u.y + .045, .035], [s * (e - .02), u.y + .040, .045]], .0075); crack('fo' + n, '#ff7a18', [[s * (e + .03), h.y + .052, .01], [s * (e + .09), h.y + .040, .038], [s * (e + .15), h.y + .038, .020], [s * (wx - .04), h.y + .030, .030]], .0065);
      crack('th' + n, '#ff5a10', [[s * .10, .74, surf(A, s * .10, .74) + .006], [s * .13, .66, surf(A, s * .13, .66) + .006], [s * .10, .58, surf(A, s * .10, .58) + .006]], .0070); });
  }
  const marks = (g, ln) => { g.save(); g.lineCap = 'round'; const c = fire ? '#ff6a14' : '#3a2440'; g.strokeStyle = c; g.globalAlpha = .95; for (const [w, p] of [[9, [[420, 300], [400, 380], [430, 440], [404, 500]]], [7, [[640, 330], [668, 420], [650, 470]]], [8, [[300, 640], [352, 690], [340, 760]]], [7, [[700, 610], [690, 690], [730, 750]]], [5, [[404, 500], [360, 520]]], [5, [[668, 420], [720, 430]]]]) { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } g.restore(); };
  return { id: fire ? 'onifogo' : 'oni', A, b, scale: fire ? 1.16 : .98, lift: .03, sho: sx + .01, weapon: fire ? 'brasa' : null, capScale: fire ? 1.15 : 1, lod: fire ? 0 : 36000, face: { skin, blush: sore, lash: '#14080c', brow: rot, sclera: '#1a0c0a', scleraShade: '#080404', eye: { col: fire ? '#ffb020' : '#e8d83a', dark: fire ? '#a83000' : '#6a5a00', light: '#fff2a0', line: '#200800' }, iris: .55, grin: 1, marks }, cloth: [] };
};
export default oni(false);
