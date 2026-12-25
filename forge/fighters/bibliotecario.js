import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { dress } from '../kit/dress.js';
import { age, links } from '../kit/l2a.js';
import { glasses, surf, book } from '../kit/l3d.js';
// 313, the ghost librarian of the ice prison: a thin old man, bald crown and white side hair, half-moon spectacles on a chain, a buttoned
// waistcoat over shirt sleeves held by garters, a soft bow tie, ink on the cuffs, a thick book chained at the hip. Translucent at run time.
export default () => {
  const A = avatar({ ...ADULT, build: .05, muscle: null, arm: prof([0, 1.0], [.45, .86], [.6, .94], [1, .92]), leg: prof([0, 1.0], [.5, .86], [1, .9]), X: prof([1.0, .94], [1.15, .92], [1.32, 1.06], [1.5, 1.0]), headK: .96, neckK: .98, wide: .022, armL: 1.14, lid: .62, eye: [1.04, .86], browH: 2.4, browS: -.04, jaw: [.010, .96], nose: [.012, .008] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c9b0a0', white = '#d9d6cf', white2 = '#f4f1ea', vest = '#4c3a48', vest2 = '#2a1e2a', shirt = '#cfc8b6', pants = '#3a3a44', shoe = '#22191a';
  skull(b, A, '#c9b0a0', skin, .080); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny - .002 - y, wx - .050 - abs(x)))._relax(8).push((x, y) => .012 + .012 * smooth(sx, sx + .12, abs(x)) * smooth(wx - .02, wx - .16, abs(x))), { color: shirt, inner: '#8d8776', th: .005 });
  b.mesh(body.clip((x, y, z) => min(y - .955 - (z > 0 ? max(0, .03 - abs(x)) * 1.3 : 0), ny - .030 - y, sx - .012 - abs(x), z > 0 ? abs(x) - max(0, y - 1.25) * .42 : 1))._relax(10).push(() => .024), { color: vest, inner: vest2, th: .007, mat: 5 });
  for (const y of [1.04, 1.095, 1.15, 1.205]) b.geo(new THREE.SphereGeometry(.0075, 8, 6), y > 1.12 ? 'mid' : 'spine', '#a89a6a', 4, T(.012, y, surf(A, .012, y) + .034));
  both((s, n) => { rolled(b, 'fw' + n, wx - .085, wx - .045, J['ha' + n], s, [[0, .032], [0, .041], [1, .039], [1, .030]], white, 22, 0);
    rolled(b, 'ut' + n, sx + .12, sx + .145, J['up' + n], s, [[0, .040], [0, .056], [1, .056], [1, .040]], vest2, 22, 5); });
  collar(b, 'neck', white, t => { const a = (180 - 165 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .056, ny - .016, C * .054 + .008], [S * .060, ny + .026, C * .058 + .010]]; }, 30, .006, 0);
  for (const s of [1, -1]) b.geo(new THREE.ConeGeometry(.020, .055, 4), 'chest', '#6a2a2e', 5, T(s * .028, ny - .026, surf(A, .02, ny - .03) + .040, 0, 0, s * Math.PI / 2, [1, 1, .4]));
  b.geo(new THREE.SphereGeometry(.011, 8, 6), 'chest', '#6a2a2e', 5, T(0, ny - .026, surf(A, 0, ny - .03) + .044));
  b.mesh(trousers(A, { top: .99, bot: .09, k: prof([.09, .016], [.5, .020], [.85, .022], [1.0, .010]) }), { color: pants, inner: '#1e1e26', th: .005 });
  b.mesh(waist(A, .950, .990, .034), { color: '#241a18', th: .008, mat: 5 });
  boots(b, A, { color: shoe, sole: '#0c0809', top: .12, off: .010, low: 1 });
  // the ledger he never finished, chained to the belt
  { const x = -.215, y = .80; book(b, 'thR', T(x, y, .045, 0, -1.35, .12), { w: .17, h: .22, d: .060, cover: '#3c2c22' }); links(b, 'hips', [[-.165, .965, .075], [-.215, .935, .085], [-.222, .875, .065]], '#77706a', .009); }
  dress(b, A).badge('#8a7a58', '#5a4a30', { x: .075, y: 1.14, r: .016, off: .036 });
  hairFit(b, A.fm.k, () => {
    for (let i = 0; i < 26; i++) { const a = lerp(1.35, 4.93, i / 25), S = Math.sin(a), C = Math.cos(a); strandlock(b, white, white2, [V(S * .104, 1.715 + .012 * (i % 2), C * .106), V(S * .136, 1.690, C * .140), V(S * .132, 1.625, C * .136), V(S * .122, 1.575 + .018 * (i % 3), C * .120 - .016)], .020, { th: .34, seg: 12 }); }
    for (const s of [1, -1]) { strandlock(b, white, white2, [V(s * .092, 1.695, .050), V(s * .122, 1.66, .066), V(s * .112, 1.60, .068), V(s * .104, 1.555, .066)], .012, { th: .4, seg: 9 }); strandlock(b, white, white2, [V(s * .004, 1.579, .134), V(s * .024, 1.578, .137), V(s * .042, 1.560, .130), V(s * .050, 1.536, .122)], .0085, { th: .45, seg: 10 }); }
    glasses(b, { half: 1, r: .025, x: .040, y: 1.588, z: .148, color: '#b9a266', tube: .0014 });
  });
  return { id: 'bibliotecario', A, b, scale: .975, lift: .02, sho: sx + .008, weapon: null, legScale: 1.3, face: { skin, blush: '#b08878', lash: '#8a847a', brow: '#d9d6cf', eye: { col: '#8fb4c4', dark: '#2a3e48', light: '#d8ecf2' }, iris: .72, bags: 1, mouth: 'flat', marks: age('#6e4a42', .9) }, cloth: [] };
};
