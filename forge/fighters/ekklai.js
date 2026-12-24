import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, T, avatar, YOUNG, smooth, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { shell, curtain, strandlock, lay, drape } from '../kit/hair.js';
// Ekklai (Grovyy), 14: black straight hair over part of the eyes, a blank look, plain street clothes. Carries a katana like Shinkai's.
export default () => {
  const A = avatar({ ...YOUNG, build: .45, headK: 1.07, neckK: .98, wide: .012, armL: 1.10, slant: .02, browS: .02, eye: [1.10, 1.02], lid: .58 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#efd0bb', hair = '#17161d', sheen = '#2b2a38', top = '#4d5058', legs = '#2b2a33', boot = '#29232a';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .06)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, wx - .040 - abs(x), abs(x) < .15 ? ny + .004 - y : 1))._relax(6).push((x, y) => .014 + .012 * smooth(1.12, .96, y)), { color: top, inner: '#26282e', th: .006, mat: 0, sim: { grow: (x, y) => .012 + .024 * smooth(1.12, .93, y), pin: (x, y) => max(smooth(1.37, 1.43, y) * (abs(x) < sx + .03), .24, smooth(wx - .08, wx - .05, abs(x))), soft: (x, y) => .4 * smooth(1.1, .93, y), drop: .28 } });
  collar(b, 'neck', '#3a3c44', t => { const a = (180 - 180 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .066, ny - .020, C * .063 + .006], [S * .078, ny + .004, C * .073 + .010]]; }, 30, .008, 5);
  b.mesh(trousers(A, { top: .975, bot: .085, k: prof([.08, .022], [.2, .024], [.5, .022], [.8, .018], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .008 + .028 * near(y, .15, .09), pin: (x, y) => max(smooth(.89, .94, y), .16), soft: (x, y) => .25 * smooth(.45, .15, y), drop: .2 } });
  b.mesh(waist(A, .935, .972, .030), { color: '#1d1a20', th: .010, mat: 5 }); boots(b, A, { color: boot, sole: '#141015', top: .15, off: .012, low: 1 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.08, brow: .60, side: -.05, nape: -.66 });
    lay(b, hair, sheen, [[40, 9, 58, .044, .12, -.006], [70, 13, 66, .046, .16, -.012], [96, 15, 66, .046, .18, -.016], [118, 14, 58, .042, .18, -.020]], { seed: 8, k: 1.10, brow: .52, side: -.62, nape: -1.0, swirl: 6 });
    // the straight fringe, long over his left eye
    curtain(b, hair, sheen, [[-.076, 1.770, -.092, 1.622, .040, .026, -.008], [-.050, 1.784, -.060, 1.638, .042, .028], [-.022, 1.790, -.030, 1.642, .040, .030], [.004, 1.792, -.002, 1.636, .040, .032], [.026, 1.790, .026, 1.606, .042, .032, .004, .004], [.052, 1.784, .054, 1.590, .042, .030, .004, .004], [.076, 1.770, .086, 1.600, .038, .026, .008]], .146);
    drape(b, hair, sheen, [[-40, 66, -.050, 1.660, .040, .020], [0, 68, .000, 1.658, .044, .022], [38, 66, .048, 1.650, .040, .020]]);
    for (const s of [-1, 1]) strandlock(b, hair, sheen, [V(s * .096, 1.735, .050), V(s * .124, 1.680, .050), V(s * .122, 1.610, .040), V(s * .108, 1.530, .034)], .030, { th: .3, seg: 16 });
  });
  // plain street clothes, and the sword needs carrying: a sword strap, a wrist band, a plain belt
  { const D = dress(b, A); D.strap('#2a2630', { dir: -1, off: .028, buckle: '#8d8a86' }); D.belt('#1c1a20', { y: .975, off: .040, metal: '#6a6a72' }); D.bracer('#22202a', '#4a4656', { side: 'R', from: .72, to: .96, at: [.5] }); }
  return { id: 'ekklai', A, b, scale: .86, lift: .01, sho: sx + .01, weapon: 'katana', face: { skin, blush: '#dfa08e', lash: '#121118', brow: '#15141b', eye: { col: '#4a4652', dark: '#17151d', light: '#7d7888' }, iris: .9, sheet: 1, mouthW: 46 }, cloth: [] };
};
