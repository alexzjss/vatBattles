import { THREE, Builder, WEAPONS, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, trousers, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock, flames, drape } from '../kit/hair.js';
import { sword, scabbard, skirt, cord } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { bodice, armCloth, hands } from '../kit/l3c.js';
// 320, Tom Yamaji (the second version of the reference, the one with the sword): black hair with white points, magenta eyes. A short charcoal coat
// with a pale hood down the back, old-gold cuffs and shoulder tabs, red piping, a violet cord across the chest, dark trousers and boots, a katana.
// Original design: the reference gives the two-coloured hair, the dark coat, the pale hood and the sword.
WEAPONS.tomken = sword({ len: .98, curve: .085, steel: '#dfe4ee', grip: '#141218', wrap: '#6a3a8a', guard: '#8a6c34', round: .040, sides: 8 });
export default () => {
  const A = avatar({ ...YOUNG, build: .85, headK: 1.0, slant: .07, browS: .14, eye: [1.10, 1.10], lid: .76 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#eecbb4', black = '#16141e', white = '#e4e4ea', coat = '#27252e', coat2 = '#181720', pale = '#c6c4ca', gold = '#9a7a34', red = '#8c2430', violet = '#6a3a8a', trou = '#1e1c24';
  skull(b, A, black, skin); hands(b, A, skin, wx - .07);
  bodice(b, A, coat2, { wide: .03 });
  // the coat: closed to one side, piped in red
  b.mesh(body.clip((x, y) => min(y - 1.00, ny + .004 - y, sx + .035 - abs(x)))._relax(5).push(() => .026), { color: coat, inner: coat2, th: .007, colorFn: (x, y, z, c) => z > 0 && abs(x - .050) < .011 && y < 1.40 ? c.set(red) : c });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.geo(new THREE.SphereGeometry(.0095, 8, 6), i < 2 ? 'spine' : 'chest', gold, 4, T(.050 + s * .026, 1.085 + i * .075, .170 - (i === 3 ? .012 : 0)));
  cord(b, 'chest', violet, [[-.150, 1.405, .105], [-.075, 1.320, .178], [.010, 1.300, .185], [.048, 1.355, .172]], .0075); cord(b, 'chest', violet, [[-.075, 1.318, .178], [-.085, 1.210, .185], [-.070, 1.120, .185]], .006); b.geo(new THREE.ConeGeometry(.016, .060, 8), 'spine', violet, 5, T(-.069, 1.086, .186));
  armCloth(b, A, coat, { from: sx - .03, to: wx - .065, off: .016, mat: 0, th: .005 });
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .150, wx - .050, h, s, [[0, .034], [0, .054], [1, .060], [1, .040]], gold, 22); rolled(b, 'fw' + n, wx - .162, wx - .150, h, s, [[0, .040], [0, .058], [1, .058], [1, .040]], red, 22);
    const u = J['up' + n]; b.geo(new THREE.BoxGeometry(.105, .020, .092), 'up' + n, gold, 5, T(u.x + s * .012, u.y + .074, u.z, 0, 0, -s * .20)); for (let i = -2; i <= 2; i++) b.geo(new THREE.CylinderGeometry(.0045, .0045, .038, 5), 'up' + n, gold, 4, T(u.x + s * .068, u.y + .044, u.z + i * .018)); });
  collar(b, 'neck', coat, t => { const a = (180 - 164 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .070, ny - .016, C * .066 + .004], [S * .064, ny + .050, C * .062 + .006]]; }, 34, .008, 0);
  // the hood, down: a pale roll round the neck and a pouch on the back
  { const g = new THREE.TorusGeometry(.098, .034, 10, 30, 4.9); g.rotateZ(-.877 - .3); g.rotateX(Math.PI / 2 + .34); b.geo(g, 'chest', pale, 0, T(0, ny - .012, -.022, 0, 0, 0, [1.12, 1, 1.0])); }
  sheet(b, (u, v) => { const x = (u - .5) * .25 * (1 - .65 * v * v); return [x, ny - .010 - .235 * v, -.145 - .065 * Math.sin(Math.PI * Math.min(1, v * 1.15)) + .9 * x * x]; }, 10, 9, { color: pale, inner: '#8a8894', bone: 'chest', th: .012 });
  // belt, tails of the coat and the trousers
  b.mesh(waist(A, .975, 1.030, .044), { color: '#141218', th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.050, .040, .016), 'hips', gold, 4, T(0, 1.002, .188));
  for (let i = 0; i < 2; i++) cord(b, 'hips', violet, [[.06 + i * .03, 1.01, .190], [.10 + i * .04, .90, .215], [.085 + i * .04, .80, .215]], .0055);
  skirt(b, { y0: 1.02, y1: .66, r0: .170, r1: .245, color: coat, inner: red, gap: .42, trim: red, hem: .022, off: .010, rows: 14 });
  b.mesh(trousers(A, { top: 1.0, bot: .36, k: prof([.36, .012], [.50, .038], [.80, .032], [1.0, .014]) }), { color: trou, th: .006 });
  boots(b, A, { color: '#15131a', sole: '#08070a', top: .40, off: .013, cuff: coat, strap: gold });
  scabbard(b, 'hips', [.205, 1.010, .070], [.275, .470, -.330], { color: '#141218', metal: gold, r: .022 });
  hairFit(b, A.fm.k, () => {
    shell(b, black, { k: 1.07, brow: .56, side: -.08, nape: -.66 });
    flames(b, black, black, [
      { el: 70, az: [0, 360], n: 9, L: .13, w: .042, rise: .45, dir: [.2, .2, -.6] },
      { el: 42, az: [70, 290], n: 11, L: .14, w: .040, rise: .55, dir: [0, -.3, -.9] },
      { el: 14, az: [100, 260], n: 9, L: .12, w: .036, rise: .45, dir: [0, -.9, -.4], t: white },
      { el: 56, az: [40, 320], n: 8, L: .15, w: .034, rise: .65, dir: [.3, .1, -.5] },
    ], { seed: 32 });
    drape(b, black, black, [[-74, 46, -.126, 1.585, .030, .030, -.012], [-44, 62, -.090, 1.645, .034, .040, -.016], [-16, 70, -.040, 1.625, .030, .050, -.006], [10, 70, .012, 1.662, .032, .048, .014], [38, 62, .066, 1.628, .034, .042, .018], [72, 46, .124, 1.590, .030, .030, .014]]);
    for (const [x, y] of [[-.092, 1.640], [-.030, 1.628], [.050, 1.632], [.100, 1.605]]) strandlock(b, white, white, [V(x * .55, 1.760, .100), V(x * .95, 1.715, .140), V(x * 1.05, y + .035, .150), V(x, y - .008, .146)], .011, { th: .35, seg: 16 });
    for (const s of [1, -1]) strandlock(b, black, white, [V(s * .100, 1.725, .050), V(s * .140, 1.640, .066), V(s * .116, 1.560, .084), V(s * .134, 1.500, .092)], .022, { th: .3, seg: 18 });
  });
  return { id: 'tom', A, b, scale: .955, lift: .035, sho: sx + .01, weapon: 'tomken', face: { skin, blush: '#d98a84', lash: '#1c1420', brow: '#1e1a26', eye: { col: '#c83a86', dark: '#4e0a34', light: '#ff9ad0' }, iris: .92, sheet: 1, mouthW: 42 }, cloth: [] };
};
