import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, rolled } from '../kit/tailor.js';
import { sheet } from '../kit/l1.js';
import { skirt } from '../kit/ato1.js';
import { noFace } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { deadSkull, spine, links, tear, grime, bolt } from '../kit/l2a.js';
import { surf, boneAt } from '../kit/l3d.js';
// 327, the Knight of Vengeance: a burning skull over black riding leathers. Its own cut: a high neck guard of riveted leather, a long
// split duster scorched at the hem, one heavy plated gauntlet and arm guard on the right (the chain hand), two chains crossed on the chest
// with a four-pointed iron star where they meet. No spikes, no jacket of anyone's. Fire and the loose chain are lit at run time.
export default () => {
  const A = avatar({ ...ADULT, build: .30, muscle: null, arm: prof([0, 1.10], [.24, 1.04], [.45, .94], [.57, 1.02], [.72, .98], [.88, .94], [1, .98]), X: prof([1.0, 1.0], [1.15, 1.02], [1.32, 1.16], [1.5, 1.08]), headK: .94, neckK: 1.14, wide: .052 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A); A.fm.Mo = {};
  const leather = '#1c1a1e', leather2 = '#0e0c10', hide = '#3a2620', iron = '#5a555c', iron2 = '#332f36', ember = '#ff6a18', bone = '#cdbb9c', pants = '#19171b';
  spine(b, A, bone, '#8a785c');
  b.mesh(body.clip((x, y) => min(y - .95, ny - .002 - y, wx - .06 - abs(x))).push(() => .010), { color: leather2, mat: 0 });
  const burnt = (x, y, z, c) => { const n = grime(x * 1.4, y * 1.1, z * 1.3); return y < .56 + tear(x, z, .06) ? c.set('#4a2012') : y < .66 + tear(x, z, .05) ? c.set('#0a0809') : n > .80 ? c.set('#2a262c') : c; };
  b.mesh(body.clip((x, y, z) => min(y - .97, ny - .008 - y, wx - .09 - abs(x), z > 0 && abs(x) < .15 ? abs(x) - .030 - max(0, y - 1.2) * .2 : 1))._relax(8).push((x, y) => .028 + .006 * smooth(sx - .02, sx + .08, abs(x))), { color: leather, inner: leather2, th: .009, mat: 5, colorFn: burnt });
  skirt(b, { y0: .99, y1: .30, r0: .196, r1: .300, color: leather, inner: '#24100a', gap: .66, off: .008, mat: 5, colorFn: burnt });
  // the neck guard: two riveted bands, open at the throat
  for (const [dy, r] of [[0, .098], [.034, .090]]) collar(b, 'chest', dy ? leather : hide, t => { const a = (180 - 150 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = t * t; return [[S * r, ny - .040 + dy, C * r * .94 + .006], [S * (r + .010), ny + .010 + dy - .018 * f, C * (r + .006) * .94 + .008]]; }, 34, .008, 5);
  for (let i = -4; i <= 4; i++) { const a = (180 - 150 * i / 4.4) * DEG; b.geo(new THREE.SphereGeometry(.0065, 8, 6), 'chest', iron, 4, T(Math.sin(a) * .110, ny - .016, Math.cos(a) * .103 + .008)); }
  // the right arm carries the chain: a plated guard from shoulder to knuckles
  { const n = 'R', s = -1, h = J.haR; for (let i = 0; i < 3; i++) b.geo(new THREE.SphereGeometry(.092 - i * .010, 18, 8, 0, Math.PI * 2, 0, Math.PI * .46), 'upR', iron, 4, T(J.upR.x - i * .040, J.upR.y + .024 - i * .012, J.upR.z, 0, 0, .40 + i * .2, [1, .78, 1.08]));
    rolled(b, 'fwR', wx - .210, wx - .050, h, s, [[0, .040], [0, .060], [.5, .057], [1, .050], [1, .034]], iron2, 26, 4);
    for (const x of [wx - .195, wx - .135, wx - .072]) b.geo(new THREE.TorusGeometry(.060 - (wx - .072 - x) * -.0, .0065, 6, 26).rotateY(Math.PI / 2), 'fwR', iron, 4, T(-x, h.y, h.z));
    b.mesh(body.clip((x, y) => min(-x - (wx - .052), y - 1)).push(() => .009), { color: iron2, mat: 4 });
    for (let i = 0; i < 4; i++) b.geo(new THREE.SphereGeometry(.011, 8, 6), 'haR', iron, 4, T(h.x - .052, h.y + .024, h.z - .030 + i * .022)); }
  b.mesh(body.clip((x, y) => min(x - (wx - .060), y - 1)).push(() => .007), { color: leather2, mat: 5 });
  rolled(b, 'fwL', wx - .140, wx - .056, J.haL, 1, [[0, .036], [0, .052], [1, .046], [1, .030]], hide, 24, 5);
  // the chains crossed and the four-pointed star
  { const by = y => boneAt(y), z = (x, y) => surf(A, x, y) + .048; for (const s of [1, -1]) links(b, by, [[s * (sx - .02), 1.45, .07], [s * .10, 1.36, z(.10, 1.36)], [0, 1.25, z(0, 1.25) + .006], [-s * .11, 1.13, z(.11, 1.13)], [-s * .175, 1.03, .06]], iron, .016);
    const y = 1.25, Z = z(0, y) + .026; for (const [w, h] of [[.028, .15], [.11, .030]]) b.geo(new THREE.OctahedronGeometry(1), 'chest', iron, 4, T(0, y, Z, 0, 0, 0, [w / 2 + .006, h / 2, .012])); b.geo(new THREE.SphereGeometry(.015, 10, 8), 'chest', ember, 7, T(0, y, Z + .012)); }
  b.mesh(trousers(A, { top: .99, bot: .34, k: prof([.34, .008], [.6, .014], [1.0, .008]) }), { color: pants, th: .004 });
  b.mesh(waist(A, .945, 1.012, .050), { color: hide, th: .012, mat: 5 }); b.geo(new THREE.CylinderGeometry(.040, .040, .016, 4), 'hips', iron, 4, T(0, .978, surf(A, 0, .978) + .068, Math.PI / 2));
  for (let k = 0; k < 2; k++) links(b, 'hips', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 6.283; return [.235 + k * .012, .880 + Math.sin(a) * (.078 - k * .012), .060 + Math.cos(a) * .058 + k * .012]; }), k ? iron2 : iron, .011);
  boots(b, A, { color: '#121013', sole: '#08070a', top: .46, off: .020, cuff: hide });
  { const D = dress(b, A); D.shin(null, iron2, { y0: .12, y1: .44, off: .030, at: [.22, .5, .78] }); }
  for (const s of [1, -1]) { bolt(b, 'mid', ember, [[s * .09, 1.16, surf(A, .09, 1.16) + .046], [s * .12, 1.10, surf(A, .12, 1.1) + .046], [s * .10, 1.05, surf(A, .1, 1.05) + .046]], .0034); }
  hairFit(b, A.fm.k, () => deadSkull(b, { bone, dark: '#8a785c', crack: ember, lit: '#ffd060', jaw: 1.08, cracks: [[[[-.020, 1.782, .048], [-.038, 1.748, .086], [-.014, 1.718, .108], [-.030, 1.694, .112]], .0050], [[[-.038, 1.748, .086], [-.074, 1.724, .058]], .0036], [[[.050, 1.752, .066], [.068, 1.716, .082], [.056, 1.690, .100]], .0040], [[[.078, 1.650, .062], [.056, 1.615, .090]], .0030]] }));
  return { id: 'vinganca', A, b, scale: 1.06, lift: .05, sho: sx + .01, weapon: null, legScale: 1.45, face: { skin: bone, sheet: 1, eye: { col: '#ffb02a', dark: '#5a1800', light: '#fff0b0' } }, cloth: [] };
};
