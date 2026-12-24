import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, T, avatar, YOUNG, smooth, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
// Mizu ("Pino"), 14: messy dark hair, green eyes, an orange t-shirt, and the water blade (Mizurehai), a katana with water turning round it.
WEAPONS.mizurehai = () => {
  const water = (turns, r, ph, th, c, mat) => { const pts = Array.from({ length: 60 }, (_, i) => { const u = i / 59, a = u * turns * 6.2832 + ph, q = r * Math.sin(Math.PI * Math.min(1, u * .9 + .08)); return V(Math.cos(a) * q, .06 + u * .98, -.07 * u * u + Math.sin(a) * q); }); return [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, th, 6), c, mat]; };
  return { y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.05, 1.02, .0185, .07, .08, .8), '#9fd4ff', 4], [bladeGeo(.07, .98, .004, .07, .05, 1), '#3fa0ff', 7, T(0, 0, .0165)], water(1.9, .070, 0, .0050, '#2f86d8', 4), water(1.9, .066, 2.4, .0026, '#bfeaff', 4), water(1.3, .085, 4.2, .0016, '#7fd0ff', 7),
    [new THREE.CylinderGeometry(.0165, .0155, .27, 8), '#1f4a46', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0170, .0034, 5, 8), '#6b4a2a', 0, T(0, -.19 + i * .05, 0, Math.PI / 2 + .35)]), [new THREE.BoxGeometry(.062, .012, .080), '#cfae6a', 4, T(0, .05, 0)], [new THREE.CylinderGeometry(.020, .020, .030, 8), '#a5844a', 4, T(0, -.232, 0)]]) };
};
export default () => {
  const A = avatar({ ...YOUNG, build: .25, headK: 1.06, neckK: 1.0, arm: prof([0, 1.06], [.22, 1.04], [.45, .94], [.57, 1.0], [.72, .94], [.88, .90], [1, .94]), wide: .020, armL: 1.10, slant: .12, browS: .16, eye: [1.14, 1.12] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e8bd98', hair = '#1f1716', sheen = '#3c2c2a', tee = '#e07a1f', teeIn = '#8a4610', legs = '#38272c', boot = '#3a2e2c';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx + .06)), { color: skin, mat: 1 });
  const sleeve = sx + .14;
  b.mesh(body.clip((x, y) => min(y - .935, sleeve - abs(x), abs(x) < .15 ? ny + .002 - y : 1))._relax(8).push((x, y) => .012 + .008 * smooth(1.12, .96, y)), { color: tee, inner: teeIn, th: .005, mat: 0, sim: { grow: (x, y) => .010 + .020 * smooth(1.14, .94, y), pin: (x, y) => max(smooth(1.36, 1.43, y) * (abs(x) < sx + .03), .20), soft: (x, y) => .45 * smooth(1.12, .94, y), drop: .28 } });
  collar(b, 'neck', '#c4640f', t => { const a = (180 - 180 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .066, ny - .022, C * .063 + .006], [S * .078, ny - .002, C * .073 + .012]]; }, 30, .007, 5);
  b.mesh(trousers(A, { top: .975, bot: .085, k: prof([.08, .022], [.2, .026], [.5, .024], [.8, .019], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .008 + .028 * near(y, .15, .09), pin: (x, y) => max(smooth(.89, .94, y), .16), soft: (x, y) => .25 * smooth(.45, .15, y), drop: .2 } });
  b.mesh(waist(A, .935, .972, .028), { color: '#20161a', th: .010, mat: 5 }); boots(b, A, { color: boot, sole: '#e6e0da', top: .15, off: .013, low: 1 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07 });
    flames(b, hair, sheen, [
      { el: -16, az: [105, 255], n: 7, L: .09, w: .044, rise: .25, dir: [0, -.9, -.2], curl: [0, .4, -.2] },
      { el: 12, az: [78, 282], n: 10, L: .11, w: .050, rise: .50, dir: [-.3, -.5, -.3], curl: [0, .7, 0] },
      { el: 40, az: [56, 304], n: 10, L: .12, w: .052, rise: .70, dir: [-.4, -.1, -.2], curl: [0, .5, .1] },
      { el: 64, az: [-150, 150], n: 10, L: .12, w: .052, rise: .70, dir: [-.5, .1, 0], curl: [0, -.1, .2], fan: 1.3 },
      { el: 84, az: [-130, 130], n: 6, L: .11, w: .050, rise: .65, dir: [-.6, .3, 0], curl: [0, -.1, .2], fan: 1.2 },
    ], { seed: 33 });
    drape(b, hair, sheen, [[-80, 40, -.122, 1.622, .030, .022, 0, .012], [80, 40, .122, 1.622, .030, .022, 0, -.012], [-50, 54, -.082, 1.672, .038, .034, -.02, .014], [-20, 62, -.056, 1.650, .040, .046, -.02, .016], [8, 64, -.020, 1.662, .042, .050, -.03, .015], [34, 60, .030, 1.680, .040, .046, -.02, .012]]);
  });
  // Pino: a canteen for the water blade, a braided bracelet, a blue cord
  { const D = dress(b, A); D.belt('#3a2c26', { y: .975, off: .040, metal: '#8d8a86' }); D.roll('#2f7f9a', '#3a2c26', { y: .93, len: .12, r: .046, off: .07, tilt: .15 }); D.beads('#2fb4e8', '#e8e2d4', { side: 'L', size: .008, r: .033, n: 16 }); D.strap('#3a2c26', { dir: 1, off: .022 }); }
  return { id: 'mizu', A, b, scale: .87, lift: .015, sho: sx + .01, weapon: 'mizurehai', face: { skin, blush: '#d99478', lash: '#180f0f', brow: '#221816', eye: { col: '#3fc98a', dark: '#0f5a3e', light: '#b6ffd8' }, iris: 1.0, sheet: 1 }, cloth: [] };
};
