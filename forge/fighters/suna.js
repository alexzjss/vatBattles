import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { drape, shell, strandlock, flames } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
// Suna, from Domino City under the sea: brown skin, a short black bob with a straight fringe. A wrapped teal tunic without sleeves,
// a short cape of sea green on one shoulder, wrapped forearms, wide shorts over dark leggings.
export default () => {
  const A = avatar({ ...YOUNG, build: .28, headK: 1.04, neckK: .92, wide: .004, armL: 1.08, hand: .96, footK: .90, slant: .06, browH: 1.3, browS: .06, eye: [1.18, 1.26], lid: .80, arm: prof([0, 1.04], [.3, 1.0], [.6, 1.0], [1, .92]), X: prof([1.0, 1.08], [1.12, .94], [1.32, 1.06], [1.5, .98]), Z: prof([1.0, 1.04], [1.12, .94], [1.32, 1.10], [1.5, 1.0]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#9a623e', hair = '#131014', sheen = '#3a3450', tunic = '#1e5a62', tunic2 = '#123c44', sand = '#d9c49a', legs = '#1c1e26', coral = '#c8604a', boot = '#4a3426';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx - .03)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny - .004 - y, sx + .012 - abs(x)))._relax(10).push((x, y) => .012 + .006 * smooth(1.10, .95, y)), { color: tunic, inner: tunic2, th: .006, colorFn: (x, y, z, c) => (z > 0 && abs(x - (y - 1.22) * .55) < .014 && y > 1.03 ? c.set(sand) : c) });
  collar(b, 'neck', tunic2, t => { const a = (180 - 178 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .064, ny - .022, C * .060 + .004], [S * .062, ny + .036, C * .059 + .006]]; }, 30, .006, 0);
  // the skirt of the tunic, split at the sides
  const hips = (x, y) => { const k = smooth(.98, .72, y) * .6, t = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * t, thR: k * (1 - t) }; };
  for (const [a0, a1] of [[-68, 68], [112, 248]]) sheet(b, (u, v) => { const a = lerp(a0, a1, u) * DEG, r = lerp(.152, .200, v); return [Math.sin(a) * r * 1.08, lerp(1.0, .70, v) - .03 * v * abs(u - .5) * 2, Math.cos(a) * r * .90]; }, 14, 8, { color: tunic, inner: tunic2, bone: hips, th: .006 });
  b.mesh(trousers(A, { top: .975, bot: .60, k: prof([.60, .020], [.7, .040], [.85, .030], [1.0, .010]) }), { color: tunic2, th: .005, sim: { grow: () => .014, pin: (x, y) => max(smooth(.88, .93, y), .22), drop: .1 } });
  b.mesh(body.clip((x, y) => min(.72 - y, y - .10, .3 - abs(x))).push(() => .004), { color: legs, mat: 0 });
  b.mesh(waist(A, .958, 1.020, .036), { color: coral, th: .010, mat: 0 });
  boots(b, A, { color: boot, sole: '#1a110c', top: .30, off: .012, cuff: sand });
  // the short cape, on the right shoulder only
  sheet(b, (u, v) => { const a = lerp(2.9, 5.9, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.080, sx + .11, Math.pow(v, .75)), rz = lerp(.085, .165, Math.pow(v, .7)); return [rx * Math.min(S, .25), ny + .02 - .11 * v - .13 * v * v * (1 - .25 * abs(S)), C * rz - .006]; }, 20, 7, { color: '#2e8a80', inner: tunic2, bone: x => { const k = smooth(sx - .03, sx + .08, -x) * .6; return { chest: 1 - k, upR: k }; } });
  b.geo(new THREE.TorusGeometry(.022, .0065, 8, 18), 'chest', sand, 4, T(-.085, ny - .050, .110));
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.085, brow: .66, side: -.3, nape: -.62 });
    // the bob: straight locks from the crown to the jaw, turned in at the ends
    for (let i = 0; i < 22; i++) { const q = i / 21, a = lerp(1.02, 5.26, q), S = Math.sin(a), C = Math.cos(a), end = 1.555 + .012 * (i % 3) - (C > .2 ? .02 : 0); strandlock(b, hair, sheen, [V(S * .055, 1.800, C * .050), V(S * .146, 1.730, C * .146), V(S * .146, 1.630, C * .140), V(S * .112, end, C * .112 + .008)], .030, { th: .3, seg: 20, sharp: .55 }); }
    // and the fringe cut level above the brows
    drape(b, hair, sheen, [[-52, 56, -.092, 1.654, .026, .032, 0, .006], [-30, 64, -.056, 1.660, .028, .040, 0, .004], [-9, 68, -.018, 1.662, .028, .044, 0, 0], [12, 68, .022, 1.662, .028, .044, 0, 0], [33, 64, .060, 1.660, .028, .040, 0, -.004], [54, 56, .096, 1.652, .026, .032, 0, -.006]]);
  });
  { const D = dress(b, A); D.bracer(sand, coral, { from: .34, to: .97, off: .006, at: [.08, .92] }); D.armband(coral, { side: 'L', at: .62, h: .022, trim: sand }); D.pendant('#2a3a40', '#8fe0e8', { shape: 'ring', y: 1.29, off: .024, r: .016 }); D.pouch('#6a4a30', '#3a2a1c', { x: -.14, off: .07 }); D.strap(boot, { dir: -1, y: 1.14, off: .024 }); }
  return { id: 'suna', A, b, scale: .935, lift: .03, sho: sx + .01, weapon: null, face: { skin, blush: '#8a4034', lash: '#0e0a0c', brow: '#1a1214', eye: { col: '#8a5a32', dark: '#2c180a', light: '#e8c08a' }, iris: 1.02, sheet: 1, mouthW: 40, noseShade: '#6a3a24', inkCol: '#3e1c14' }, cloth: [] };
};
