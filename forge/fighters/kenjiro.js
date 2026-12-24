import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { sword, scabbard, longHair, wideSleeves, skirt, bangs } from '../kit/ato1.js';
// Kenjiro (1.4): the Yaksha who teaches the wind. Very long black hair that pales at the ends, a faraway look, a slate jacket too big for him with cloud shapes rising from the hem, a pale sash, wide trousers.
// Original design: the reference only gives the long hair with pale ends and the absent air.
WEAPONS.kenjiroken = sword({ len: .95, curve: .062, steel: '#e8f1f2', line: '#a9d8d4', grip: '#d9dee2', wrap: '#4c6470', guard: '#8fa4ad', round: .046, sides: 24 });
export default () => {
  const A = avatar({ ...YOUNG, build: .55, headK: 1.05, neckK: .98, wide: .012, slant: .02, browS: -.02, browY: .004, eye: [1.20, 1.22], lid: .86 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f2d6c6', hair = '#10131a', pale = '#8fd6cc', slate = '#3a4656', slate2 = '#242c38', cloud = '#c9d5da', dark = '#1d222b', sash = '#c3ccce';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .07)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .006 - y, wx - .09 - abs(x)))._relax(6).push(() => .008), { color: dark, th: .005 });
  // the jacket: loose, crossed, long to the hips; clouds are painted up from the hem
  const clouds = (x, y, z, c) => { const a = Math.atan2(z, x) * 3.1, h = .80 + .07 * abs(Math.sin(a)) + .035 * abs(Math.sin(a * 2.7 + 1.3)); if (y < h) return c.set(cloud); if (y < h + .016) return c.set(slate2); return c; };
  b.mesh(body.clip((x, y, z) => min(y - .95, ny - .004 - y, sx + .05 - abs(x), z > 0 && y > 1.24 ? abs(x) - (y - 1.24) * .34 : 1))._relax(10).push((x, y) => .032 + .012 * smooth(1.2, .95, y)), { color: slate, inner: slate2, th: .008 });
  skirt(b, { y0: .975, y1: .72, r0: .178, r1: .245, color: slate, inner: slate2, gap: .28, colorFn: clouds, rows: 20, n: 90, off: .006 });
  for (const s of [1, -1]) collar(b, 'chest', sash, t => { const k = (t + 1) / 2, y = lerp(ny + .030, 1.17, k), x = s * lerp(.070, .004, k), z = lerp(.045, .178, Math.sin(k * 1.5708)); return [[x, y, z], [x + s * .030, y, z - .006]]; }, 20, .006, 0);
  collar(b, 'neck', sash, t => { const a = (180 - 128 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .080, ny - .016, C * .078 + .006], [S * .076, ny + .040, C * .076 + .008]]; }, 30, .008, 0);
  wideSleeves(b, A, { from: -.01, to: -.02, r0: .082, r1: .104, drop: .13, color: slate, inner: slate2, trim: cloud, band: .86 });
  b.mesh(trousers(A, { top: .98, bot: .17, k: y => .016 + .070 * smooth(.98, .45, y) }), { color: dark, th: .006, sim: { grow: (x, y) => .012 + .060 * smooth(.75, .25, y), pin: (x, y) => max(smooth(.89, .95, y), smooth(.195, .175, y), .10), drop: .3 } });
  b.mesh(body.clip((x, y) => min(.19 - y, y - .085, .3 - abs(x))).push(() => .013), { color: sash, th: .004 });
  boots(b, A, { color: '#e3e6e4', sole: '#7a6a52', top: .11, off: .012, low: 1 });
  both(s => b.geo(new THREE.TorusGeometry(.052, .006, 5, 18), s > 0 ? 'ftL' : 'ftR', '#7a6a52', 5, T(s * .100, .075, .045, 1.15)));
  b.mesh(waist(A, .955, 1.035, .040), { color: sash, th: .012 });
  scabbard(b, 'hips', [.20, 1.02, .085], [.255, .50, -.31], { color: '#dfe4e6', metal: '#4c6470', r: .021 });
  { const D = dress(b, A); D.hang('sashtail', -.06, { z: .205, len: .30, w: .060, color: sash, y: .975 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.08, brow: .50, side: -.10, nape: -.70 });
    lay(b, hair, '#232a36', [[24, 9, 62, .048, .08, -.004], [52, 14, 66, .048, .14, -.006], [84, 16, 56, .044, .20, .006]], { seed: 8, k: 1.10, brow: .54, side: -.5, nape: -.88, swirl: 9 });
    // a ragged fringe over the brows and two long locks before the ears, pale at the ends
    bangs(b, hair, '#1d2a34', [[-.048, 1.780, -.092, 1.624, .032, .032, -.008], [-.022, 1.790, -.044, 1.648, .030, .038, -.006], [-.004, 1.794, .000, 1.636, .026, .042, .004], [.022, 1.790, .042, 1.652, .030, .038, .006], [.048, 1.780, .092, 1.622, .032, .032, .008]], .148);
    for (const s of [1, -1]) strandlock(b, hair, pale, [V(s * .100, 1.735, .050), V(s * .140, 1.640, .066), V(s * .124, 1.500, .090), V(s * .126, 1.345, .150)], .030, { th: .3, seg: 24, belly: .4 });
    longHair(b, hair, pale, { from: 78, to: 282, n: 15, y1: 1.02, w: .046, out: .175, seed: 12, split: [1.34, 1.10] });
    longHair(b, hair, pale, { from: 104, to: 256, n: 10, y1: 1.16, w: .044, out: .185, seed: 30, len: .12, split: [1.36, 1.16] });
  });
  return { id: 'kenjiro', A, b, scale: .93, lift: .025, sho: sx + .01, weapon: 'kenjiroken', face: { skin, blush: '#dfa79e', lash: '#0b0e14', brow: '#161b24', eye: { col: '#6fc8c4', dark: '#1d5458', light: '#d4f8f2' }, iris: 1.08, sheet: 1, mouthW: 34 }, cloth: [] };
};
