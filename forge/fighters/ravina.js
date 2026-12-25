import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, trousers, skull, armF, skinPart } from '../kit/tailor.js';
import { shell, drape } from '../kit/hair.js';
import { sheet, hood, capelet, sleeves, strips } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
// The hooded one of the ravine, ally of the Oni: a heavy black cloak to the ankles, a deep hood that leaves half a face in the dark, pale skin, a bare hand that points.
export default () => {
  const A = avatar({ ...ADULT, build: .5, headK: .92, wide: .032, neckK: 1.05, slant: .10, browS: .24, browY: -.004, eye: [1.04, .84], lid: .62, jaw: [.014, .94] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d8c6c0', hair = '#141014', cloak = '#201c22', cloak2 = '#17141a', inner = '#0a080c', tunic = '#2a2024', wrap = '#3a2a2a', bone = '#8a7f72';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .07)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(ny + .010 - y, y - .93, wx - .045 - abs(x))).push(() => .009), { color: tunic, mat: 0 });
  b.mesh(trousers(A, { top: 1.0, bot: .25, k: prof([.25, .012], [.40, .030], [.75, .022], [1.0, .010]) }), { color: cloak2, th: .005, sim: { grow: () => .012, pin: () => .22 } }); boots(b, A, { color: '#131014', sole: '#08070a', top: .40, off: .014 });
  // the robe: two layers to the shins, open at the front below the belt
  strips(b, { color: cloak2, inner, n: 12, r0: .165, r1: .265, y1: .16, off: .5, seed: 9, wide: .66 });
  b.mesh(body.clip((x, y, z) => min(y - .97, ny + .006 - y, sx + .06 - abs(x)))._relax(12).push((x, y) => .026 + .005 * Math.sin(y * 34 + x * 18)), { color: cloak, inner, th: .008 });
  sleeves(b, A, { color: cloak, inner, r0: .082, r1: .128, hang: .09, to: wx - .055 });
  capelet(b, A, { color: cloak, inner, drop: .27, rag: .045, out: .125 });
  hood(b, A, { color: cloak, inner, r: .180, reach: .185, cy: 1.688 });
  hairFit(b, A.fm.k, () => { shell(b, hair, { k: 1.04 }); drape(b, hair, '#2a2028', [[-30, 56, -.070, 1.622, .018, .020, .01, .008], [20, 58, .020, 1.628, .022, .024, .02, .008]]); });
  const cape = { name: 'cape', cols: 11, rows: 14, colorOut: cloak, colorIn: inner, th: .009, grav: 7.5, drag: .984, wind: 1.3, stiff: 1.0, body: 1.16, bone: 'chest', pleat: 6, amp: .024, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .02, .36, Math.pow(v, .8)); return V(q * w, 1.40 - .030 * q * q * (1 - v) - 1.24 * v + .07 * v * v * ((u * 6 % 1) > .5 ? 1 : 0), -.155 + .070 * q * q * (1 - v) - .09 * v); } };
  b.mesh(waist(A, .975, 1.030, .040), { color: wrap, th: .012, mat: 5 });
  { const D = dress(b, A); D.badge('#2a1416', bone, { x: 0, y: 1.335, r: .024, off: .064 }); D.belt('#1a1214', { y: .99, h: .016, off: .055 }); D.pendant('#3a2a2a', bone, { shape: 'tooth', y: 1.16, off: .055 }); D.bracer(wrap, '#20181a', { from: .55, to: .95, off: .012, at: [.2, .55, .9] }); }
  return { id: 'ravina', A, b, scale: 1.04, lift: .03, sho: sx + .01, weapon: null, face: { skin, blush: '#a88890', lash: '#0c0a0e', brow: '#1a141a', eye: { col: '#b8243a', dark: '#40040e', light: '#ff7a7a' }, iris: .62, mouthW: 46, sheet: 1, veil: '#171220' }, cloth: [cape] };
};
