import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, cap, skull, rolled, trousers, near } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js'; import { printer } from '../kit/suit.js';
// Gadreel: a boy of an angel, fallen. Short wild blond hair swept to one side, amber eyes. An ivory shirt that was white once, a short black waistcoat whose hem has
// gone to feathers, a crimson sash with a long end, dark breeches to the shin, wrapped legs and short boots. His dagger is put in his hand by the game (characters/gadreel.js).
export default () => {
  const A = avatar({ ...YOUNG, build: .66, wide: .028, neckK: 1.0, headK: 1.13, armL: 1.12, X: prof([1.0, .94], [1.14, .96], [1.32, 1.04], [1.5, 1.04]), Z: prof([1.0, .98], [1.15, .98], [1.32, .96], [1.5, .98]), jaw: [-.004, .97], browS: .30, browY: -.004, browH: 2.0, slant: .14, eye: [1.20, 1.30] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f6cfb4', hair = '#f0c84e', tip = '#ffe79a', deep = '#b88a2c', ivory = '#e6dfcf', ivoryD = '#b9ad9c', black = '#1d1826', black2 = '#14101c', plum = '#3a2150', crim = '#8c1426', wrap_ = '#cfc4ae', gold = '#c9a04a', dull = '#7a6228';
  skull(b, A, deep, skin, .080);
  // bare forearms (one wrapped), hands
  b.mesh(body.clip((x, y) => min(y - 1.15, wx + .030 - abs(x), abs(x) - ex - .030)).push(() => .001), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - 1.15, wx + .012 - x, x - ex - .085)).push(() => .006), { color: wrap_, mat: 6 });
  // the shirt: loose, open at the throat, sleeves pushed up to the elbow
  b.mesh(body.clip((x, y, z) => min(y - .955, ex + .052 - abs(x), abs(x) < .15 ? ny + .008 - y : 1, z > 0 ? abs(x) - .046 * smooth(1.30, 1.44, y) : 1))._relax(12).push((x, y) => abs(x) > sx ? .012 + .030 * smooth(sx + .04, ex, abs(x)) : .016 + .012 * near(y, 1.06, .10)), { color: ivory, th: .006, inner: ivoryD, sim: { grow: (x, y) => abs(x) > sx ? .045 : .016, soft: x => .5 * smooth(sx + .03, sx + .12, abs(x)), pin: (x, y) => max(.42, smooth(ny - .05, ny, y), smooth(.975, .96, y) * .7), drop: .24 } });
  both((s, n) => { const e = J['fo' + n]; rolled(b, { ['fo' + n]: .6, ['ut' + n]: .4 }, ex + .030, ex + .062, e, s, [[0, .030], [0, .054], [1, .050], [1, .030]], ivory); });
  collar(b, 'neck', ivory, t => { const a = (180 - 150 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = max(0, C); return [[S * .070, ny - .006 - .014 * f, C * .064 + .006], [S * .090, ny + .020 - .030 * f, C * .086 + .010]]; }, 30, .008, 0);
  // the waistcoat: short and black, wide open, a high back collar, edged with what is left of the gold
  const open = y => .052 + .040 * smooth(1.36, 1.10, y);
  b.mesh(body.clip((x, y, z) => min(y - 1.085, sx + .004 - abs(x), ny - .012 - y, z > 0 ? abs(x) - open(y) : 1))._relax(16).push(() => .040), { color: black, th: .008, inner: plum, mat: 0 });
  collar(b, 'neck', black, t => { const a = (180 - 110 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .094, ny - .012, C * .088 + .004], [S * .112, ny + .050 - .020 * abs(t), C * .108 - .006]]; }, 30, .008, 0);
  const P = printer(b, body, J), at = (x, y, o) => P.at('trunk', Math.sign(x) || 1, y, abs(x), o);
  for (const s of [1, -1]) for (let i = 0; i < 10; i++) { const y = lerp(1.40, 1.11, i / 9), q = at(s * (8 + 9 * smooth(1.36, 1.10, y)), y, .046); b.geo(new THREE.SphereGeometry(.0062, 8, 6), 'chest', i % 4 === 3 ? dull : gold, 4, T(q.x, q.y, q.z)); }
  // the hem has gone to feathers
  for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * 360, rad = a * DEG, f = Math.cos(rad); if (f > .84) continue; const r = .150, p = V(Math.sin(rad) * r, 1.105, f * r * .82), l = .075 + (i % 3) * .030 + (f < -.4 ? .05 : 0); b.lock({ path: [p, p.clone().add(V(Math.sin(rad) * .016, -l * .45, f * .014)), p.clone().add(V(Math.sin(rad) * .030, -l, f * .026))], w: .026, th: .22, color: i % 2 ? black : black2, tip: plum, c: [0, 1.1, 0], bone: 'spine', mat: 5, seg: 9, belly: .4, root: .7, sharp: 1.1, puff: 0 }); }
  // crimson sash, knotted at the right hip
  b.mesh(waist(A, .972, 1.060, .028), { color: crim, th: .008, mat: 0 }); b.mesh(waist(A, 1.012, 1.022, .036), { color: '#5c0c1a', th: .003, mat: 0 });
  b.geo(new THREE.SphereGeometry(.032, 12, 10), 'hips', crim, 0, T(-.118, 1.000, .100, 0, 0, 0, [1.1, .9, .8]));
  // dark breeches to the shin, wrapped legs, short boots with a turned cuff
  b.mesh(body.clip((x, y) => min(.44 - y, y - .10, .32 - abs(x))), { color: wrap_, mat: 6 });
  b.mesh(trousers(A, { top: 1.0, bot: .42, k: prof([.42, .010], [.48, .024], [.58, .028], [.75, .024], [.92, .016], [1.0, .012]) }), { color: black2, th: .006, sim: { grow: (x, y) => .010 + .03 * near(y, .52, .10), pin: (x, y) => max(smooth(.90, .96, y), smooth(.44, .425, y), .2), drop: .2 } });
  b.mesh(body.clip((x, y) => min(.462 - y, y - .418, .32 - abs(x))).push(() => .016), { color: black, th: .006, mat: 0 });
  boots(b, A, { color: '#241c2c', sole: '#4a4058', top: .235, off: .014, cuff: plum });
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75); shell(b, deep, { k: 1.05 });
    // short and wild: every end kicks outwards, longer and higher on his left
    flames(b, hair, tip, [
      { el: -20, az: [105, 255], n: 7, L: .10, w: .036, rise: .55, dir: [0, -.8, -.5], fan: .4 }, { el: 4, az: [72, 288], n: 10, L: .14, w: .046, rise: .66, dir: [.2, -.45, -.6], fan: .36 }, { el: 28, az: [66, 294], n: 11, L: .155, w: .050, rise: .70, dir: [.4, 0, -.7], fan: .34 }, { el: 52, az: [38, 322], n: 9, L: .15, w: .052, rise: .74, dir: [.55, .35, -.65], fan: .3 }, { el: 74, az: [0, 360], n: 8, L: .125, w: .050, rise: .78, dir: [.75, .45, -.35], fan: .4 }], { seed: 191 });
    // the fringe: swept across the brow from his right to his left, so that one eye is always half hidden
    drape(b, hair, tip, [
      [70, 46, .118, 1.585, .022, .016, .010, -.004], [46, 62, .100, 1.638, .034, .028, .024, -.010], [18, 70, .074, 1.628, .040, .034, .034, -.012], [-8, 74, .040, 1.640, .040, .040, .040, -.010], [-32, 70, -.010, 1.662, .034, .038, .040, -.008],
      [-52, 62, -.086, 1.636, .030, .028, -.020, .004], [-74, 48, -.122, 1.570, .022, .016, -.012, .004]]);
    for (const [p, q, r] of [[V(.07, 1.78, .03), V(.16, 1.83, .03), V(.21, 1.80, .02)], [V(.04, 1.80, -.02), V(.11, 1.88, -.04), V(.18, 1.875, -.06)], [V(-.08, 1.76, .00), V(-.15, 1.775, -.01), V(-.185, 1.735, -.02)]]) b.lock({ path: [p, q, r], w: .030, color: hair, tip, c: [0, 1.69, 0], th: .4, seg: 14, belly: .4, puff: .3, sharp: 1.1 });
  });
  // the long end of the sash, and two tails of the waistcoat that are mostly tatters
  const tail = (name, u0, u1, len, y, col, inner, amp) => ({ name, cols: 4, rows: 9, colorOut: col, colorIn: inner, trim: col, th: .007, grav: 9, drag: .982, wind: 1.2, stiff: 1.1, body: 1.12, bone: 'hips', skirt: 1, pleat: 2, amp, rest: (u, v) => { const a = lerp(u0, u1, u) * DEG, r = lerp(.158, .215, v); return V(Math.sin(a) * r, y - len * v - .06 * v * v * abs(u - .5) * 2, Math.cos(a) * r * .86); } });
  const cloth = [tail('sashEnd', 296, 326, .46, .985, crim, '#5c0c1a', .010), tail('tailL', 142, 176, .34, 1.07, black, plum, .010), tail('tailR', 186, 220, .40, 1.07, black, plum, .010)];
  // a fallen angel: a tarnished halo-ring on a cord, worn leather bracers
  { const D = dress(b, A); D.pendant('#3a1c14', '#c9a24a', { shape: 'ring', y: 1.27, off: .030, r: .030 }); D.bracer('#4a2c1c', '#c9a24a', { from: .52, to: .93, at: [.5] }); }
  return { id: 'gadreel', A, b, scale: .865, lift: .015, sho: sx + .008, legScale: 1.2, weapon: 'fang', face: { skin, lash: '#5a3a14', brow: '#a8761e', blush: '#e89a86', smirk: 1, mouth: 'smirk', eye: { col: '#ffab1e', dark: '#8a3a08', light: '#ffe08a', line: '#2a1206' }, iris: .92 }, cloth };
};
