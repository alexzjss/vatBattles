import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { surf } from '../kit/l3d.js';
// 329, Michael Vance: a black man with a shaved head, a short beard, and a heavy grey knit sweatshirt with its hood down, cuffs pushed up
// over taped hands; dark work trousers bloused over lace-up boots. His own face.
export default () => {
  const A = avatar({ ...ADULT, build: .45, muscle: null, arm: prof([0, 1.10], [.24, 1.04], [.45, .94], [.57, 1.02], [.72, .98], [.88, .94], [1, .98]), X: prof([1.0, 1.0], [1.15, 1.02], [1.32, 1.16], [1.5, 1.08]), headK: .93, neckK: 1.34, wide: .060, jaw: [.010, 1.07], browS: .10, browY: -.004, slant: .07, lid: .76, eye: [1.02, .92], nose: [.004, .002] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#70462f', hair = '#1a100c', knit = '#8f8f94', knit2 = '#56565e', rib = '#77777e', pants = '#2a2c34', boot = '#3a2618', tape = '#d8d0bc';
  skull(b, A, '#3a241a', skin, .086); b.mesh(skinPart(A, armF(ex + .02)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .935, ny - .006 - y, ex + .085 - abs(x)))._relax(5).push((x, y) => .026 + .012 * smooth(1.10, .98, y) + .010 * smooth(ex - .08, ex + .05, abs(x))), { color: knit, inner: knit2, th: .009, mat: 0 });
  b.mesh(waist(A, .925, .985, .040), { color: rib, th: .012, mat: 0 });
  both((s, n) => { rolled(b, 'fw' + n, ex + .050, ex + .105, J['ha' + n], s, [[0, .044], [0, .066], [.5, .070], [1, .062], [1, .040]], rib, 26, 0);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .055), wx + .045 - x * s, y - 1)).push((x) => .004 + .0015 * abs(Math.sin(abs(x) * 260))), { color: tape, th: .002, mat: 0 }); });
  // the hood, lying on the back, and the ribbed neck with its two cords
  sheet(b, (u, v) => { const a = lerp(1.35, 4.93, u), S = Math.sin(a), C = Math.cos(a), r = .100 + .040 * Math.sin(Math.PI * v); return [S * r * (1.15 - .45 * v * v), ny + .020 - .20 * v * v - .012 * v - .020 * S * S, C * r * (.9 + .35 * Math.sin(Math.PI * v)) - .020 - .050 * v]; }, 24, 8, { color: knit, inner: knit2, th: .012, bone: () => ({ chest: 1 }) });
  collar(b, 'chest', rib, t => { const a = (180 - 178 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .074, ny - .038, C * .072 + .014], [S * .070, ny + .006, C * .068 + .010]]; }, 34, .014, 0);
  for (const s of [1, -1]) { for (let i = 0; i <= 14; i++) { const t = i / 14, y = lerp(ny - .040, 1.24, t), x = s * (.030 + .012 * t); b.geo(new THREE.SphereGeometry(.0055, 6, 4), 'chest', '#d8d4ca', 0, T(x, y, surf(A, x, y) + .046)); } b.geo(new THREE.CylinderGeometry(.0065, .0065, .030, 8), 'chest', '#b8b4aa', 4, T(s * .042, 1.222, surf(A, .042, 1.22) + .048)); }
  // the pouch pocket
  sheet(b, (u, v) => { const y = lerp(1.125, 1.010, v), w = lerp(.070, .112, v), x = (u - .5) * 2 * w; return [x, y, surf(A, x * .8, y) + .050 - .022 * (x / .11) ** 2]; }, 10, 5, { color: rib, inner: knit2, bone: () => ({ spine: 1 }) });
  b.mesh(trousers(A, { top: .965, bot: .24, k: prof([.24, .026], [.34, .040], [.55, .026], [.85, .024], [1.0, .010]) }), { color: pants, th: .005, sim: { grow: (x, y) => .008 + .024 * near(y, .32, .1), pin: (x, y) => max(smooth(.89, .94, y), smooth(.265, .245, y), .2), drop: .2 } });
  boots(b, A, { color: boot, sole: '#160d07', top: .25, off: .016, cuff: '#4c3422' });
  for (let i = 0; i < 4; i++) both(s => b.geo(new THREE.BoxGeometry(.052, .006, .006), s > 0 ? 'shL' : 'shR', '#b8a888', 0, T(s * .095, .13 + i * .030, .078, 0, 0, s * (i % 2 ? .3 : -.3))));
  dress(b, A).belt('#241a14', { y: .955, h: .028, off: .030 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.010, brow: .70, side: -.02, nape: -.56 });
    for (const s of [1, -1]) strandlock(b, hair, '#2c1c14', [V(s * .003, 1.579, .134), V(s * .022, 1.578, .136), V(s * .038, 1.566, .132), V(s * .046, 1.552, .124)], .0042, { th: .4, seg: 9 });
    for (let i = 0; i < 21; i++) { const q = i / 20 * 2 - 1, x = q * .076, z = .124 - q * q * .060, y = 1.530 + q * q * .060; strandlock(b, hair, '#2c1c14', [V(x, y + .008, z - .020), V(x, y - .006, z - .010), V(x * .97, y - .016, z - .012), V(x * .92, y - .022, z - .022)], .0085, { th: .4, seg: 6 }); }
  });
  return { id: 'michael', A, b, scale: 1.02, lift: .045, sho: sx + .01, weapon: null, legScale: 1.35, face: { skin, blush: '#6a3826', lash: '#120a08', brow: '#1a100c', eye: { col: '#4a2c1a', dark: '#180c06', light: '#8a5a36' }, iris: .78, sclera: '#eee6e2', scleraShade: '#96868a', mouth: 'flat' }, cloth: [] };
};
