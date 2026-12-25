import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { shell, strandlock, drape } from '../kit/hair.js';
import { skirt } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { longHair, surf } from '../kit/l3d.js';
// 324, D. Maximillian Snape, woken from the wrong grave (a model of his own, not the old man of the farm): very tall and gaunt, black hair
// to the small of the back, a loose grey grave-robe crossed over the chest with wide short sleeves, a broad dark sash, wide trousers
// gathered at the shin, forearms and feet bound in old cloth. The floating swords are drawn at run time (characters/l3/d_fx.js).
export default () => {
  const A = avatar({ ...ADULT, build: .05, muscle: null, arm: prof([0, 1.10], [.24, 1.04], [.45, .94], [.57, 1.02], [.72, .98], [.88, .94], [1, .98]), X: prof([1.0, 1.0], [1.15, 1.02], [1.32, 1.16], [1.5, 1.08]), headK: .91, neckK: 1.14, wide: .040, armL: 1.18, jaw: [.022, .90], browS: .10, browY: -.008, slant: .10, lid: .58, eye: [1.06, .82], nose: [.008, .012] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c2b2aa', hair = '#0e0c11', sheen = '#2a2634', robe = '#8b8a8c', robe2 = '#4a494e', under = '#3a383e', sash = '#1b191f', cloth = '#b3ab9a';
  skull(b, A, hair, skin, .082); b.mesh(skinPart(A, armF(sx + .06)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny - .010 - y, sx + .02 - abs(x)))._relax(8).push(() => .008), { color: under, th: .004 });
  // the robe: crossed, the left side over the right, sleeves to the elbow, widening
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .004 - y, ex + .07 - abs(x), z > 0 && abs(x) < .14 ? abs(x - .010) - max(0, y - 1.17) * .30 : 1))._relax(8).push((x, y) => .024 + .040 * smooth(sx + .02, ex + .07, abs(x))), { color: robe, inner: robe2, th: .008, mat: 0 });
  for (const s of [1, -1]) b.strip(Array.from({ length: 16 }, (_, i) => { const t = i / 15, y = lerp(ny - .008, s > 0 ? 1.04 : 1.17, t), x = s > 0 ? lerp(.066, -.085, t) : lerp(-.066, -.008, t), z = surf(A, x, y) + (s > 0 ? .040 : .034); return [[x - .020, y, z], [x + .020, y, z]]; }), 'chest', robe2, 0, .005);
  skirt(b, { y0: .99, y1: .55, r0: .182, r1: .250, color: robe, inner: robe2, gap: .55, off: .002, mat: 0, colorFn: (x, y, z, c) => (y < .60 + .028 * Math.sin(x * 61 + z * 47) ? c.set('#6a696c') : c) });
  b.mesh(waist(A, .945, 1.085, .040), { color: sash, th: .012, mat: 0 });
  for (const [x, len] of [[-.075, .42], [-.035, .30]]) sheet(b, (u, v) => [x + (u - .5) * .055 * (1 + .3 * v), 1.0 - len * v, surf(A, x, Math.max(.93, 1.0 - len * v)) + .085 + .018 * v + .006 * Math.sin(v * 9)], 3, 8, { color: sash, inner: '#0e0d12', bone: () => ({ hips: 1 }) });
  b.mesh(trousers(A, { top: .98, bot: .30, k: prof([.30, .010], [.40, .040], [.60, .040], [.90, .026], [1.0, .010]) }), { color: under, th: .005 });
  b.mesh(body.clip((x, y) => min(.33 - y, y - .045))._relax(8).push((x, y) => .012 + .003 * abs(Math.sin(y * 95 + abs(x) * 40))), { color: cloth, th: .004, mat: 0 });
  b.mesh(A.shoes.clip((x, y) => min(.09 - y, y - .012)).push(() => .006), { color: cloth, mat: 0 });
  b.mesh(body.clip((x, y) => min(wx - .012 - abs(x), abs(x) - (ex + .09), y - 1))._relax(6).push((x) => .006 + .0025 * abs(Math.sin(abs(x) * 130))), { color: cloth, th: .003, mat: 0 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.06, brow: .74, side: -.30, nape: -.70 });
    longHair(b, hair, sheen, { len: .66, n: 30, w: .026, out: 1.02, seed: 2, wild: .016 });
    longHair(b, hair, sheen, { len: .50, n: 17, w: .024, out: .90, seed: 6, wild: .02 });
    // parted hair falling over one eye
    drape(b, hair, sheen, [[-18, 70, -.096, 1.548, .026, .040, -.012, -.01], [-44, 58, -.112, 1.530, .022, .030, 0, -.008], [22, 68, .040, 1.585, .030, .050, .050, .010], [40, 62, .072, 1.520, .022, .044, .036, .008], [56, 52, .112, 1.545, .024, .028, .006, .008]]);
    for (const s of [1, -1]) strandlock(b, hair, sheen, [V(s * .100, 1.70, .060), V(s * .122, 1.62, .082), V(s * .112, 1.50, .086), V(s * .096, 1.40, .092)], .012, { th: .4, seg: 14, bone: 'head' });
  });
  return { id: 'maximillian', A, b, scale: 1.075, lift: .06, sho: sx + .01, weapon: null, legScale: 1.45, face: { skin, blush: '#9a7a7a', lash: '#141016', brow: '#1a161c', eye: { col: '#8a8a98', dark: '#24222c', light: '#d8d8e4' }, iris: .60, bags: 1, mouth: 'flat' }, cloth: [] };
};
