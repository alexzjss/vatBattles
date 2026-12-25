import { THREE, Builder, V, T, lerp, prof, smooth, both, avatar, ADULT, min, max, abs, boots, hairFit, trousers, near, skull, rolled, rng } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { hoop, reach } from '../kit/l2b.js';
import { fur } from '../kit/l3e.js';
// 330, Joseph Michael, Kaiser's godfather: a weathered mountain man. Dark curls greying at the temples, a full short beard,
// a heavy mantle of brown-grey fur, a quilted leather coat, crossed straps, a long dark cloak. Original design: the reference gives the curls and the fur only.
export default () => {
  const A = avatar({ ...ADULT, build: 1.28, headK: .93, neckK: 1.34, slant: .02, browS: .14, browY: -.002, eye: [1.0, .86], lid: .70, jaw: [.008, 1.02] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c6a08c', hair = '#241a18', sheen = '#6e5848', grey = '#8f8884', leather = '#3a2a22', leather2 = '#251a16', hide = '#4a372a', wool = '#2c2a2e', iron = '#70747e', brass = '#9a804a';
  skull(b, A, hair, skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .014 - y, wx + .070 - abs(x))).push(() => .007), { color: wool, mat: 0 });
  // the coat of boiled leather, down to mid thigh, and the breast piece over it
  b.mesh(body.clip((x, y) => min(y - .955, ny - .03 - y, wx - .12 - abs(x))).push((x, y) => .022), { color: hide, inner: leather2, th: .008, mat: 5 });
  hoop(b, A, 1.07, 1.36, { off: .034, color: leather, th: .012, wide: .19 }); for (const y of [1.07, 1.16, 1.25, 1.35]) hoop(b, A, y, y + .012, { off: .040, color: leather2, wide: .19, m: 1 });
  b.mesh(trousers(A, { top: .975, bot: .34, k: prof([.34, .016], [.50, .034], [.75, .026], [1.0, .012]) }), { color: '#22201f', th: .006, sim: { grow: (x, y) => .012 + .020 * near(y, .44, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.37, .35, y), .18), drop: .2 } });
  boots(b, A, { color: '#2e211b', sole: '#100b09', top: .40, off: .022, cuff: '#6a5646' });
  const D = dress(b, A);
  for (const d of [1, -1]) D.strap(leather2, { dir: d, y: 1.19, off: .052, buckle: iron });
  D.belt(leather2, { y: .975, h: .062, off: .052, metal: brass }); D.pouch(leather, leather2, { x: -.18, off: .082 }); D.pouch(leather2, leather, { x: .15, off: .080, w: .065 });
  D.bracer(leather, iron, { from: .28, to: .96, off: .018, at: [.14, .52, .9] });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .020), wx + .058 - x * s, y - 1)).push(() => .006), { color: leather2, mat: 5 }); D.shin(null, leather2, { side: n, y0: .16, y1: .40, off: .032, at: [.15, .55, .95] }); });
  // the skirt of the coat: four leather panels
  const panel = (name, x, z, w, len, back) => ({ name, cols: 6, rows: 11, colorOut: hide, colorIn: leather2, trim: leather, trimHem: 1, th: .010, grav: 9, drag: .982, wind: .5, stiff: 1.0, body: 1.16, bone: 'hips', flat: 1, rest: (u, v) => V(x + (u - .5) * w * (1 + .2 * v), .955 - len * v, z + (back ? -.07 : .06) * v) });
  // the mantle of fur, over the cloak
  fur(b, A, { colors: ['#5b4a3e', '#4a3b31', '#6e5d50', '#3a2e28', '#80726a'], rows: 4, n: 40, L: .10, w: .028 });
  const cape = { name: 'cape', cols: 9, rows: 14, colorOut: '#1f1c20', colorIn: '#35231d', trim: '#5b4a3e', trimHem: 1, th: .010, grav: 9, drag: .982, wind: 1.0, stiff: 1.0, body: 1.22, bone: 'chest', pleat: 5, amp: .028, rest: (u, t) => { const x = lerp(-.21 - .12 * t, .21 + .12 * t, u); return V(x, 1.41 - 1.16 * t, -.185 - .14 * t + .05 * (u - .5) * (u - .5) * (1 - t)); } };
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.08, brow: .58, side: -.12, nape: -.70 });
    // curls: every lock is a loose spiral falling from the crown to the shoulders
    const R = rng(41);
    for (let i = 0; i < 52; i++) { const a = lerp(.78, 6.2832 - .78, (i % 26 + (i < 26 ? 0 : .5)) / 25.5), S = Math.sin(a), C = Math.cos(a), inner = i < 26, r = inner ? .132 : .158, end = lerp(1.60, 1.47, R()) - (C < 0 ? .04 : 0), ph = R() * 6.28, path = [];
      for (let k = 0; k <= 14; k++) { const t = k / 14, rr = lerp(inner ? .06 : .09, r, Math.min(1, t * 2)) + .014 * t, w = .030 * Math.min(1, t * 2) * Math.sin(ph + t * 15), y = lerp(inner ? 1.800 : 1.772, end, Math.pow(t, 1.25)); path.push(V(S * (rr + w) + C * w * .6, y + .016 * t * Math.cos(ph + t * 15), C * (rr * .96 + w) - S * w * .6 - .008)); }
      const g = i % 13 === 4; strandlock(b, g ? '#5c5452' : hair, g ? grey : sheen, path, .022 + R() * .008, { th: .6, seg: 40, belly: .35, puff: .5 }); }
    // the fringe, pushed to the sides of the forehead
    for (const s of [1, -1]) { strandlock(b, hair, sheen, [V(s * .006, 1.790, .070), V(s * .052, 1.772, .118), V(s * .100, 1.720, .100), V(s * .112, 1.650, .086)], .030, { th: .34, seg: 22 });
      strandlock(b, hair, sheen, [V(s * .020, 1.800, .040), V(s * .085, 1.770, .090), V(s * .128, 1.690, .052), V(s * .118, 1.600, .066)], .028, { th: .36, seg: 22 });
      strandlock(b, '#5c5452', grey, [V(s * .090, 1.700, .060), V(s * .108, 1.650, .064), V(s * .104, 1.610, .056)], .016, { seg: 10 }); }
    // the beard: a short full one along the jaw, with the moustache
    for (let i = -10; i <= 10; i++) { const q = i / 10, x = q * .082, y = 1.520 + .058 * q * q * abs(q), z = .112 - .070 * q * q, g = abs(i) === 3 || i === 0 ? '#4c4442' : hair;
      strandlock(b, g, sheen, [V(x * 1.02, y + .022, z - .006), V(x * 1.03, y + .002, z + .006), V(x * .96, y - .034 - .018 * (1 - q * q), z - .002)], .019, { th: .55, seg: 9, puff: .3 }); }
    for (let i = -6; i <= 6; i++) { const q = i / 6; strandlock(b, abs(i) === 4 ? '#4c4442' : hair, sheen, [V(q * .060, 1.530 + .040 * q * q, .110 - .040 * q * q), V(q * .056, 1.505 + .030 * q * q, .122 - .046 * q * q), V(q * .044, 1.484 + .026 * q * q, .104 - .044 * q * q)], .016, { th: .6, seg: 9, puff: .3 }); }
    for (const s of [1, -1]) { strandlock(b, hair, sheen, [V(s * .003, 1.556, .122), V(s * .022, 1.556, .119), V(s * .038, 1.540, .106)], .0058, { th: .6, seg: 9, puff: .2 }); strandlock(b, hair, sheen, [V(s * .082, 1.620, .040), V(s * .086, 1.578, .050), V(s * .074, 1.542, .060)], .010, { th: .4, seg: 9 }); }
  });
  return { id: 'joseph', A, b, scale: 1.05, lift: .055, sho: sx + .02, weapon: null, legScale: 1.25, face: { skin, blush: '#b9735f', lash: '#140c0a', brow: '#241a18', eye: { col: '#6a5446', dark: '#2a1c16', light: '#c0a890' }, iris: .74, sheet: 1, mouthW: 34 }, cloth: [cape, panel('skL', .095, .175, .15, .40), panel('skR', -.095, .175, .15, .40), panel('skB', 0, -.165, .26, .42, 1)] };
};
