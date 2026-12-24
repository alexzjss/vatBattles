import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, armF, skinPart, trousers, near, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, lay, flames } from '../kit/hair.js';
import { wraps } from '../kit/norte.js';
// The four street gangs of the northern city: one mould, one colour each. A padded sleeveless vest over a grey tank, the gang's kerchief over nose and mouth and another round the arm, patched work trousers,
// heavy boots; two gangs swing a length of pipe and two a bat. Not a figure apiece: only hair and weapon change. Crowd figures (lod), so nothing on them is simulated at run time.
WEAPONS.pipe = () => ({ y0: .18, y1: .82, geo: pieceGeo([[new THREE.CylinderGeometry(.020, .020, .92, 10), '#8d909a', 4, T(0, .29, 0)], [new THREE.CylinderGeometry(.0225, .0225, .20, 10), '#2a2622', 0, T(0, -.045, 0)], [new THREE.CylinderGeometry(.027, .027, .060, 10), '#5a5c66', 4, T(0, .76, 0)], [new THREE.TorusGeometry(.040, .021, 8, 10, Math.PI / 2), '#8d909a', 4, T(0, .79, .040, 0, Math.PI / 2, 0)], [new THREE.CylinderGeometry(.027, .027, .050, 10), '#6a4a3a', 4, T(0, .830, .062, Math.PI / 2)], [new THREE.CylinderGeometry(.0235, .0235, .030, 10), '#7a5038', 5, T(0, .44, 0)]]) });
WEAPONS.bat = () => ({ y0: .28, y1: .86, geo: pieceGeo([[new THREE.LatheGeometry([[.001, -.180], [.024, -.176], [.022, -.155], [.0145, -.140], [.0140, .120], [.020, .320], [.034, .580], [.038, .800], [.032, .852], [.001, .862]].map(p => new THREE.Vector2(...p)), 16), '#a9804e', 0], [new THREE.CylinderGeometry(.0160, .0160, .22, 12), '#2a2320', 5, T(0, -.02, 0)], [new THREE.TorusGeometry(.035, .0035, 5, 18), '#6a4a2a', 5, T(0, .62, 0, Math.PI / 2)], ...[0, 1, 2, 3, 4].map(i => [new THREE.ConeGeometry(.007, .030, 5), '#77747e', 4, T(Math.sin(i * 2.4) * .045, .66 + i * .030, Math.cos(i * 2.4) * .045, Math.cos(i * 2.4) * 1.57, 0, -Math.sin(i * 2.4) * 1.57)])]) });
const GANGS = {
  gangred: { col: '#b3202a', dark: '#5e1016', weapon: 'pipe', hair: '#241a18', tip: '#3c2a24', style: 0 },
  gangblue: { col: '#2456b0', dark: '#122a5c', weapon: 'bat', hair: '#161a24', tip: '#2a3248', style: 1 },
  ganggreen: { col: '#2c7a3c', dark: '#133a1c', weapon: 'pipe', hair: '#3a2a18', tip: '#5c4426', style: 2 },
  gangyellow: { col: '#d8a520', dark: '#7a5a0c', weapon: 'bat', hair: '#4a3a22', tip: '#7a6238', style: 3 },
};
export const gang = id => {
  const G = GANGS[id], A = avatar({ ...YOUNG, build: .85, headK: .97, neckK: 1.14, wide: .038, jaw: [.006, 1.04], browS: .30, browH: 1.8, browY: -.006, slant: .16, eye: [1.06, .98] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d49c7c', tank = '#6c6a70', vest = '#25232a', legs = '#3a3730', patch = '#57524a', leather = '#2e2420';
  skull(b, A, G.hair, skin); b.mesh(skinPart(A, armF(sx + .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny - .020 - y + .045 * smooth(.035, .08, abs(x)), sx + .065 - abs(x))).push(() => .008), { color: tank, mat: 0 });
  const open = prof([.94, .045], [1.15, .030], [1.30, .046], [1.47, .085]);
  b.mesh(body.clip((x, y, z) => min(y - 1.015, sx + .075 - abs(x), ny - .006 - y, z > 0 ? abs(x) - open(y) : 1))._relax(8).push((x, y) => .024 + .0045 * Math.pow(abs(Math.sin(y * 48)), .6)), { color: vest, inner: G.dark, th: .010, mat: 5 });
  b.mesh(body.clip((x, y) => min(y - 1.385, ny - .004 - y, sx + .062 - abs(x), abs(x) - .095)).push(() => .030), { color: G.col, th: .008, mat: 5 });
  collar(b, 'chest', G.col, t => { const a = (180 - 140 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .096, ny - .022 - .020 * f, C * .088 + .006], [S * .112, ny + .026 - .040 * f, C * .102 + .010]]; }, 30, .008, 5);
  // the colour on the arm, hands wrapped in black tape
  { const u = sx + .11; b.mesh(body.clip((x, y) => min(x - u, u + .060 - x, y - 1.2)).push(() => .006), { color: G.col, th: .005, mat: 5 }); b.geo(new THREE.SphereGeometry(.018, 8, 6), 'upL', G.col, 5, T(u + .03, J.upL.y - .03, .055)); b.geo(new THREE.ConeGeometry(.016, .085, 4), 'upL', G.col, 5, T(u + .030, J.upL.y - .085, .058, 0, 0, Math.PI)); }
  wraps(b, A, '#26242a', '#0e0d10', { from: .62, off: .006 });
  b.mesh(trousers(A, { top: 1.0, bot: .15, k: prof([.15, .016], [.22, .046], [.4, .034], [.6, .030], [.85, .024], [.95, .016], [1.0, .012]) }), { color: legs, inner: '#22201c', th: .005, colorFn: (x, y, z, c) => z > 0 && x < -.05 && y > .44 && y < .56 || z > 0 && x > .07 && y > .70 && y < .78 ? c.set(patch) : c, sim: { grow: (x, y) => .012 + .030 * near(y, .25, .10), pin: (x, y) => max(smooth(.90, .95, y), smooth(.175, .160, y), .12), drop: .25 } });
  b.mesh(waist(A, .955, 1.000, .040), { color: leather, th: .012, mat: 5 }); b.mesh(waist(A, .930, .952, .046), { color: G.col, th: .008, mat: 5 });
  { const x = -.11; b.geo(new THREE.BoxGeometry(.055, .20, .012), 'hips', G.col, 5, T(x, .845, .150, .05, -.3, .08)); b.geo(new THREE.BoxGeometry(.040, .16, .012), 'hips', G.dark, 5, T(x - .045, .865, .135, .05, -.45, .2)); }
  boots(b, A, { color: leather, sole: '#0c0908', top: .24, off: .022, cuff: '#1c1614', strap: '#0c0908' });
  // the kerchief over nose and mouth: a curved sheet that ends in a point under the chin, knotted behind
  hairFit(b, A.fm.k, () => {
    { const n = 30, m = 8, Q = [], I = []; for (let j = 0; j <= m; j++) { const v = j / m; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, a = t * 1.75, f = abs(t), top = 1.598 + .014 * f * f - .010 * Math.exp(-((t / .14) ** 2)) * 0, bot = lerp(1.452, 1.565, Math.pow(f, .8)), y = lerp(top, bot, v), k = 1 - .30 * v * v * (1 - f); Q.push(Math.sin(a) * .118 * (1 - .14 * v), y, Math.cos(a) * .132 * k + .012 * Math.exp(-((t / .16) ** 2) - ((v - .12) / .3) ** 2)); } }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; I.push(p, q, p + 1, p + 1, q, q + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, 'head', G.col, 5); const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(Q.map((x, i) => i % 3 === 1 ? x : x * .97), 3)); g2.setIndex(I.map((_, i) => I[i - i % 3 + [0, 2, 1][i % 3]])); g2.computeVertexNormals(); b.geo(g2, 'head', G.dark, 5); }
    { const g = new THREE.TorusGeometry(.116, .006, 5, 40).rotateX(Math.PI / 2); g.scale(1, 1, 1.12); b.geo(g, 'head', G.col, 5, T(0, 1.606, -.004, -.04)); }
    for (const s of [-1, 1]) b.geo(new THREE.ConeGeometry(.015, .085, 4), 'head', G.col, 5, T(s * .024, 1.565, -.142, -.3, 0, Math.PI + s * .35));
    if (G.style === 0) { shell(b, G.hair, { k: 1.06, brow: .62 }); lay(b, G.hair, G.tip, [[10, 9, 46, .040, .24, .020], [42, 12, 48, .040, .20, .012], [78, 13, 44, .036, .18, .006]], { seed: 3, k: 1.10, brow: .62, side: -.24, tilt: -30 }); }
    else if (G.style === 1) { shell(b, G.hair, { k: 1.06, brow: .60 }); flames(b, G.hair, G.tip, [{ el: 30, az: [70, 290], n: 9, L: .11, w: .034, rise: .5, dir: [0, -.6, -.7] }, { el: 58, az: [30, 330], n: 9, L: .13, w: .038, rise: .6, dir: [0, .1, -1] }, { el: 72, az: [-50, 50], n: 5, L: .14, w: .040, rise: .7, dir: [.3, .4, .6] }], { seed: 9 }); }
    else if (G.style === 2) { shell(b, G.hair, { k: 1.09, brow: .66, side: -.14, nape: -.72 }); lay(b, G.hair, G.tip, [[20, 10, 70, .046, .30, .010], [58, 13, 66, .044, .26, .000], [96, 14, 52, .040, .34, .010]], { seed: 17, k: 1.13, brow: .66, side: -.44 }); const t = new THREE.TorusGeometry(.128, .011, 6, 40).rotateX(Math.PI / 2); t.scale(1, 1, 1.12); b.geo(t, 'head', G.col, 5, T(0, 1.735, -.004, -.14)); }
    else { shell(b, '#2a2018', { k: 1.008, brow: .66, side: -.02, nape: -.60 }); flames(b, G.hair, G.tip, [{ el: 62, az: [-35, 35], n: 4, L: .13, w: .036, rise: .7, dir: [0, .6, -.5] }, { el: 80, az: [-20, 20], n: 3, L: .14, w: .040, rise: .6, dir: [0, .3, -1] }, { el: 70, az: [150, 210], n: 4, L: .12, w: .036, rise: .5, dir: [0, .1, -1] }, { el: 38, az: [165, 195], n: 3, L: .10, w: .032, rise: .4, dir: [0, -.5, -1] }], { seed: 4 }); }
  });
  return { id, A, b, scale: [1.0, .98, 1.02, .99][G.style], lift: .03, sho: sx + .01, weapon: G.weapon, lod: 34000, face: { skin, blush: '#b0705c', lash: '#181010', brow: G.hair, eye: { col: '#4a3424', dark: '#160e08', light: '#8a6a48' }, iris: .70, hatch: 1 }, cloth: [] };
};
