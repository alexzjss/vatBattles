import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, skinPart, armF } from '../kit/tailor.js';
import { shell, flames, drape } from '../kit/hair.js';
import { dress } from '../kit/dress.js';
import { hoop, reach, boneAt } from '../kit/l2b.js';
import { wideSleeves } from '../kit/ato1.js';
// 337, Marik: brown skin, spiked white hair, amber eyes. A sleeveless long coat of dark charcoal lined with burnt orange, a sand sash and
// a sand wrap at the throat, bandaged forearms. He goes to the Alley after a demon, and walks the desert of Shinkai's prison.
export default () => {
  const A = avatar({ ...ADULT, build: .88, headK: .97, neckK: 1.14, wide: .036, slant: .16, browS: .24, eye: [1.08, .94], lid: .66 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#96624a', hair = '#e8e6ee', sheen = '#ffffff', coat = '#26232a', coat2 = '#141216', orange = '#c2561e', orange2 = '#7a3010', sand = '#b8a078', sand2 = '#7e6c4e', leather = '#4a3226', dark = '#1c1a20', iron = '#77797f';
  skull(b, A, '#c4c0cc', skin); b.mesh(skinPart(A, armF(sx - .03)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny - .012 - y, sx + .02 - abs(x))).push(() => .007), { color: dark, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .98, ny - .006 - y, sx + .045 - abs(x), z > 0 && abs(x) < .2 ? abs(x) - .030 - .040 * smooth(1.10, 1.42, y) : 1))._relax(8).push(() => .022), { color: coat, inner: orange, th: .008, mat: 0 });
  // the orange edge of the open front
  for (const s of [1, -1]) for (let i = 0; i <= 18; i++) { const y = lerp(1.01, 1.44, i / 18), x = s * (.031 + .040 * smooth(1.10, 1.42, y)); b.geo(new THREE.BoxGeometry(.016, .030, .008), boneAt(y), orange, 0, T(x, y, reach(A, x, y) + .030, 0, 0, -s * .10)); }
  // the sand wrap round the throat and one end down the back
  for (let i = 0; i < 3; i++) b.geo(new THREE.TorusGeometry(.086 + i * .008, .022, 8, 28), 'neck', i % 2 ? sand2 : sand, 0, T(0, ny + .032 - i * .028, -.004 + i * .006, Math.PI / 2 + .12 * (i - 1), .07 * (i - 1), 0, [1, 1.08, 1]));
  b.mesh(trousers(A, { top: .975, bot: .24, k: prof([.24, .014], [.34, .050], [.55, .046], [.80, .030], [1.0, .010]) }), { color: '#35303a', th: .006, sim: { grow: (x, y) => .012 + .040 * near(y, .42, .18), pin: (x, y) => max(smooth(.89, .95, y), smooth(.27, .25, y), .10), drop: .3 } });
  boots(b, A, { color: leather, sole: '#120c0a', top: .24, off: .018, cuff: sand2, strap: sand });
  const D = dress(b, A);
  b.mesh(waist(A, .945, 1.030, .048), { color: sand, th: .012 }); D.belt(leather, { y: .99, h: .030, off: .064, round: .022, metal: '#d8952c' });
  D.hang('sashA', .080, { z: .200, len: .40, w: .075, color: sand, inner: sand2, y: .955, trim: orange });
  D.pendant('#3a2a20', '#f0a028', { y: 1.27, off: .030, r: .020 });
  // bandaged forearms and hands
  D.bracer(sand, sand2, { from: .06, to: .98, off: .006, at: [.12, .32, .52, .72, .92], mat: 0 }); D.armband(leather, { side: 'R', at: .50, trim: orange });
  both((s, n) => b.mesh(body.clip((x, y) => min(x * s - (wx - .020), wx + .040 - x * s, y - 1)).push(() => .005), { color: sand2, mat: 0 }));
  D.pauldron(leather, iron, { side: 'L', r: .080, plates: 2, lift: .006 });
  const tail = (name, x, w, len) => ({ name, cols: 6, rows: 13, colorOut: coat, colorIn: orange2, trim: orange, trimHem: 1, th: .008, grav: 8, drag: .983, wind: 1.1, stiff: 1.0, body: 1.18, bone: 'hips', flat: 1, rest: (u, v) => V(x * (1 + .35 * v) + (u - .5) * w * (1 + .25 * v), 1.00 - len * v - .08 * v * abs(u - .5), -.180 - .12 * v) });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07, brow: .58, side: -.06, nape: -.62 });
    flames(b, hair, sheen, [
      { el: 8, az: [95, 265], n: 11, L: .12, w: .040, rise: .55, dir: [0, -.8, -.6], curl: [0, .1, -.2] },
      { el: 34, az: [60, 300], n: 13, L: .15, w: .046, rise: .75, dir: [0, .1, -.9], curl: [0, .4, 0] },
      { el: 60, az: [-150, 150], n: 11, L: .15, w: .048, rise: .8, dir: [0, .5, -.7], curl: [0, .4, 0], fan: 1.3 },
      { el: 78, az: [-180, 130], n: 7, L: .13, w: .046, rise: .9, dir: [0, .8, -.3], fan: 1.6 },
    ], { seed: 11 });
    drape(b, hair, sheen, [[-44, 66, -.112, 1.630, .030, .046, -.02, -.012], [-20, 72, -.064, 1.655, .032, .048, -.02, -.01], [-2, 74, -.012, 1.622, .030, .044, .03, .006], [20, 72, .046, 1.668, .032, .046, .02, .008], [44, 66, .110, 1.628, .030, .046, .02, .012]]);
  });
  return { id: 'marik', A, b, scale: 1.0, lift: .05, sho: sx + .01, weapon: null, legScale: 1.25, face: { skin, blush: '#7a3e30', lash: '#180c08', brow: '#d8d4dc', eye: { col: '#f09c14', dark: '#7a3c00', light: '#ffe48a' }, iris: .82, sheet: 1, mouthW: 34 }, cloth: [tail('tailL', .100, .15, .54), tail('tailR', -.100, .15, .54)] };
};
