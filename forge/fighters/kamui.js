import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { sword, scabbard, skirt, wideSleeves, cord, bangs } from '../kit/ato1.js';
// Kamui (1.4): the one in the blue and white coat. Dark blue hair tied high, blue eyes, a long indigo coat that turns white towards the hem, a white scarf with two long ends, a short curved blade.
// Original design: the reference gives the two colours, the tied hair and the short blade.
WEAPONS.kamuiken = sword({ len: .56, curve: .060, width: .023, steel: '#eef4fb', line: '#7fb4dd', grip: '#141a2a', wrap: '#d8dee8', guard: '#c3ccd9', sides: 8, gripLen: .22 });
export default () => {
  const A = avatar({ ...YOUNG, build: .75, headK: 1.0, wide: .026, jaw: [.006, .95], slant: .12, browS: .24, browY: -.004, browH: 1.7, eye: [1.16, 1.06] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f0d0ba', hair = '#1a2238', sheen = '#3d5078', indigo = '#24386a', indigo2 = '#141f40', white = '#e9edf4', frost = '#9fbcdc', dark = '#171b28', obi = '#2a2430', gold = '#a89468';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .06)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .008 - y, sx + .06 - abs(x)))._relax(5).push(() => .009), { color: dark, th: .005 });
  // coat: indigo above, fading to white low down; open at the front over the dark under-robe
  const fade = (x, y, z, c) => { const k = smooth(.84, .62, y + .022 * Math.sin(Math.atan2(z, x) * 7)); return c.lerp(new THREE.Color(white), k); };
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .006 - y, sx + .05 - abs(x), z > 0 ? abs(x) - .028 - max(0, y - 1.10) * .16 : 1))._relax(10).push((x, y) => .024 + .008 * smooth(1.15, .96, y)), { color: indigo, inner: white, th: .008 });
  skirt(b, { y0: .98, y1: .50, r0: .176, r1: .262, color: indigo, inner: white, gap: .42, colorFn: fade, rows: 24, off: .006 });
  for (const s of [1, -1]) collar(b, 'chest', white, t => { const k = (t + 1) / 2, y = lerp(ny + .022, 1.02, k), x = s * lerp(.070, .030, k), z = lerp(.070, .186, Math.sin(k * 2.2) * .9 + .1); return [[x, y, z], [x + s * lerp(.050, .020, k), y - .004, z - .010]]; }, 24, .006, 0);
  wideSleeves(b, A, { from: .0, to: -.10, r0: .086, r1: .100, drop: .075, color: indigo, inner: white, trim: white, band: .78 });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .135), wx - .030 - x * s, y - 1.0)).push(() => .008), { color: '#10131f', th: .004, mat: 5 }); b.mesh(body.clip((x, y) => min(.006 - abs(x * s - (wx - .09)), y - 1.0)).push(() => .015), { color: gold, th: .003, mat: 4 }); });
  b.mesh(trousers(A, { top: .99, bot: .24, k: y => .014 + .048 * smooth(.95, .45, y) }), { color: dark, th: .006, sim: { grow: (x, y) => .010 + .040 * smooth(.70, .30, y), pin: (x, y) => max(smooth(.89, .95, y), smooth(.265, .245, y), .12), drop: .25 } });
  boots(b, A, { color: '#151a2b', sole: '#090b12', top: .30, off: .014, cuff: white });
  b.mesh(waist(A, .955, 1.050, .042), { color: obi, th: .012 }); b.mesh(waist(A, .995, 1.012, .058), { color: white, th: .007 });
  scabbard(b, 'hips', [.215, 1.01, .060], [.265, .66, -.22], { color: '#1a2440', metal: '#c3ccd9', r: .023 });
  cord(b, 'hips', white, [[-.10, .995, .205], [-.13, .92, .222], [-.115, .86, .215]], .006);
  // the scarf: two turns, and two long ends behind
  for (let i = 0; i < 2; i++) { const g = new THREE.TorusGeometry(.074 + i * .012, .028 - i * .004, 10, 44).rotateX(Math.PI / 2); g.scale(1.1, 1, 1.02); b.geo(g, i ? 'chest' : 'neck', i ? '#d6dde9' : white, 0, T(0, ny + .016 - i * .034, -.002 + i * .012, .10 + i * .10, 0, i ? .10 : -.06)); }
  const tail = (name, x, len, k) => ({ name, bone: 'chest', cols: 4, rows: 12, colorOut: white, colorIn: frost, th: .007, grav: 4.5, drag: .985, wind: 1.7, stiff: .9, body: 1.22, rest: (u, v) => V(x + (u - .5) * (.075 + .055 * v) + k * v, ny - .010 - len * v, -.120 - .11 * Math.sin(Math.min(1, v * 1.5) * 1.57)) });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.04, nape: -.62 });
    lay(b, hair, sheen, [[30, 10, 66, .044, .08, .004], [58, 14, 64, .044, .10, .004], [90, 16, 50, .038, .14, .006]], { seed: 44, tilt: -50, k: 1.085, brow: .60, side: -.38, nape: -.80, swirl: 6 });
    bangs(b, hair, sheen, [[-.020, 1.792, -.096, 1.615, .030, .034, -.022], [-.008, 1.794, -.052, 1.648, .024, .040, -.014], [.004, 1.794, .024, 1.622, .020, .046, .010], [.016, 1.792, .094, 1.628, .030, .032, .022]], .148);
    for (const s of [1, -1]) strandlock(b, hair, sheen, [V(s * .100, 1.722, .040), V(s * .138, 1.640, .040), V(s * .120, 1.560, .055), V(s * .132, 1.490, .040)], .022, { th: .3 });
    // the high tail: a white tie, then locks thrown up and falling
    b.geo(new THREE.TorusGeometry(.030, .014, 8, 20), 'head', white, 0, T(0, 1.790, -.100, 1.0));
    for (let i = 0; i < 9; i++) { const q = (i - 4) / 4; strandlock(b, hair, sheen, [V(q * .020, 1.792, -.100), V(q * .070, 1.875 - abs(q) * .030, -.180), V(q * .115, 1.745, -.265), V(q * .135, 1.555 + abs(q) * .07 - (i % 2) * .03, -.225)], .036 - abs(q) * .008, { th: .38, seg: 24 }); }
    for (const s of [1, -1]) b.lock({ path: [V(0, 1.795, -.100), V(s * .060, 1.820, -.110), V(s * .100, 1.800, -.135), V(s * .128, 1.755, -.135)], w: .016, color: white, tip: frost, mat: 0, th: .25, seg: 12, c: [0, 1.68, 0] });
  });
  return { id: 'kamui', A, b, scale: .975, lift: .04, sho: sx + .01, legScale: 1.4, weapon: 'kamuiken', face: { skin, blush: '#d9a08e', lash: '#10172a', brow: '#1f2a46', eye: { col: '#3f86e0', dark: '#0f2f70', light: '#c4e4ff' }, iris: .96 }, cloth: [tail('scarfL', .045, .66, .10), tail('scarfR', -.045, .54, -.07)] };
};
