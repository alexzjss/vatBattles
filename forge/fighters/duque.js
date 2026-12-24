import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { shell, drape, flames } from '../kit/hair.js';
// The Duke (chapter 7.4): a boy of ten to twelve in a dark dress uniform with a sash and gilt buttons, neat parted hair, and frightened.
export default () => {
  const A = avatar({ ...YOUNG, build: .12, headK: 1.19, neckK: .86, armL: 1.04, hand: .92, footK: .88, wide: .002, slant: -.03, browS: -.34, browY: .010, browH: 1.3, eye: [1.20, 1.52], jaw: [-.009, 1.07], arm: prof([0, 1.02], [.3, .98], [.6, .96], [1, .94]), leg: prof([0, 1.02], [.5, .94], [1, .95]), X: prof([1.0, 1.0], [1.15, .98], [1.32, 1.04], [1.5, .98]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f2cdb2', hair = '#7a4a2a', sheen = '#9a6436', navy = '#1f2748', navy2 = '#161c36', red = '#9e2434', gold = '#d6a944', white = '#eeeae2', black = '#17151a';
  skull(b, A, hair, skin, .088); b.mesh(skinPart(A, armF(wx - .045)), { color: skin, mat: 1 });
  // the tunic: closed to the throat, falling over the hips
  b.mesh(body.clip((x, y) => min(y - .905, ny - .004 - y + (abs(x) > .1 ? .06 : 0), wx - .040 - abs(x)))._relax(10).push((x, y) => .016 + .006 * smooth(1.05, .93, y)), { color: navy, inner: navy2, th: .007, colorFn: (x, y, z, c) => (abs(x) > wx - .085 && abs(x) < wx - .066) || y < .922 || (z > 0 && abs(x) < .004 && y < ny - .02) ? c.set(gold) : c });
  collar(b, 'neck', navy, t => { const a = (180 - 176 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .064, ny - .016, C * .062 + .004], [S * .060, ny + .030, C * .058 + .004]]; }, 30, .006, 0);
  collar(b, 'neck', gold, t => { const a = (180 - 176 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .0615, ny + .026, C * .0595 + .004], [S * .0605, ny + .036, C * .0585 + .004]]; }, 30, .0065, 4);
  // the sash, from the right shoulder to the left hip
  b.mesh(body.clip((x, y) => min(y - 1.02, 1.44 - y, .036 - abs(x * .62 - (y - 1.22) * -.62), sx - .012 - abs(x)))._relax(6).push(() => .028), { color: red, th: .006 });
  // two rows of gilt buttons, a star on the left breast, fringed epaulettes
  for (const s of [1, -1]) for (const [y, x, z] of [[1.345, .056, .128], [1.270, .052, .134], [1.195, .046, .124], [1.120, .042, .112]]) b.geo(new THREE.SphereGeometry(.0095, 10, 8), y > 1.25 ? 'chest' : 'mid', gold, 4, T(s * x, y, z));
  { const s = new THREE.Shape(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, r = i % 2 ? .011 : .025; return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r); })); b.geo(new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }), 'chest', '#e8e2c8', 4, T(.078, 1.305, .138, 0, .28)); b.geo(new THREE.SphereGeometry(.0075, 8, 6), 'chest', red, 4, T(.079, 1.305, .148)); }
  both((s, n) => { const u = J['up' + n], x = u.x + s * .004; b.geo(new THREE.CylinderGeometry(.038, .042, .012, 18), 'up' + n, gold, 4, T(x + s * .018, u.y + .052, u.z, 0, 0, -s * .22, [1.2, 1, 1])); for (let i = 0; i < 9; i++) { const a = -1.3 + i * .325; b.geo(new THREE.CylinderGeometry(.0042, .0042, .030, 5), 'up' + n, gold, 4, T(x + s * (.020 + Math.cos(a) * .046), u.y + .032 - Math.cos(a) * .010, u.z + Math.sin(a) * .042, 0, 0, -s * .22)); } });
  b.mesh(waist(A, .985, 1.025, .026), { color: black, th: .009, mat: 5 }); b.geo(new THREE.BoxGeometry(.050, .040, .012), 'hips', gold, 4, T(0, 1.005, .150));
  b.mesh(trousers(A, { top: .975, bot: .085, k: prof([.08, .020], [.2, .018], [.5, .018], [.8, .018], [1.0, .010]) }), { color: navy2, th: .005 });
  boots(b, A, { color: black, sole: '#0e0c10', top: .17, off: .010, low: 1 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.085, brow: .72, side: .10, nape: -.46 });
    flames(b, hair, sheen, [{ el: 70, az: [-180, 180], n: 11, L: .12, w: .056, rise: .12, dir: [.8, -.6, -.2] }, { el: 40, az: [70, 290], n: 12, L: .11, w: .050, rise: .08, dir: [.2, -1, -.1] }, { el: 12, az: [92, 268], n: 10, L: .09, w: .042, rise: .1, dir: [0, -1, 0] }], { seed: 74 });
    drape(b, hair, sheen, [[-70, 46, -.132, 1.630, .030, .012, 0, .008], [-46, 60, -.118, 1.668, .046, .018, -.03], [-6, 68, -.090, 1.690, .052, .026, -.05], [30, 68, -.040, 1.700, .050, .030, -.05], [50, 60, .096, 1.696, .034, .018, .02], [70, 46, .132, 1.636, .028, .012, .006]]);
  });
  // the boy duke: an order on a ribbon, a second medal, a gilt belt clasp
  { const D = dress(b, A); D.badge('#c9a24a', '#8a6a20', { x: -.062, y: 1.29, r: .018, off: .032, ribbon: '#8a1a24' }); D.badge('#c8ccd8', '#c9a24a', { x: -.098, y: 1.29, r: .016, off: .032, ribbon: '#2a62b8' }); D.strap('#8a1a24', { dir: 1, y: 1.20, w: .022, off: .028 }); }
  return { id: 'duque', A, b, scale: .80, lift: 0, sho: sx + .01, weapon: null, face: { skin, blush: '#e29a8a', lash: '#3a2014', brow: '#5a3418', eye: { col: '#4a78a8', dark: '#122844', light: '#a8d0ee' }, iris: .90, mouth: 'flat' }, cloth: [] };
};
