// The heroes' shared outfit: a plain black leather hunter's coat, vest, trousers and tall boots. No gloves, belts, buckles or trinkets.
// Only the cut follows the reference (tall collar, open front, seam at the waist, long skirt split at the back); every piece is cut here from the body mesh.
// One call dresses a fighter; `o` is the style. All leather uses material 17 (src/render/cel.js).
import { V, prof, lerp, DEG, smooth, both, min, max, abs, span, waist, collar, rolled, skinPart, armF, boots, keepSide, near } from './tailor.js';
export const LEATHER = 17;
/** Black leather with a breath of colour: the hue only shifts the channels by a few points around black; lift opens the black up. */
export const blacks = (tint, k = 0, lift = 0) => { const h = parseInt(tint.slice(1), 16), t = [h >> 16, h >> 8 & 255, h & 255].map(x => x / 255), m = (t[0] + t[1] + t[2]) / 3, c = v => '#' + t.map(x => Math.round(255 * Math.max(0, v + k * (x - m))).toString(16).padStart(2, '0')).join(''); return { coat: c(.120 + lift), edge: c(.180 + lift), vest: c(.085 + lift * .6), legs: c(.100 + lift * .7), boot: c(.075 + lift * .5), sole: '#0c0c0e', lining: c(.055 + lift * .4) }; };
/** irons a narrow band: its edges run in one line and it lies flat over the muscles */
const clean = (m, it = 14) => { const nb = Array.from({ length: m.n }, () => []); for (const [p, q] of m.bedges()) { nb[p].push(q); nb[q].push(p); } for (let r = 0; r < it; r++) { m.smooth(1, .5); const Q = m.P.slice(); nb.forEach((l, i) => { if (l.length === 2) for (let e = 0; e < 3; e++) Q[i * 3 + e] = .4 * m.P[i * 3 + e] + .3 * (m.P[l[0] * 3 + e] + m.P[l[1] * 3 + e]); }); m.P = Q; } return m; };
/**
 * open: half width of the front opening by height, or null for a closed coat
 * sleeve: 'long' | 'rolled'        neck: 'high' | 'vee'
 * collar: { h, out, gap }          height, flare and front gap (degrees) of the collar
 * lapel: width of the turned edge  mantle: short shoulder cape
 * skirt: { front, back, len, flare, tail }   first and last angle from the front, length, spread, extra length by q (0 front .. 1 back)
 */
export function hunter(b, A, C, skin, o) {
  const { J, body, sx, ex, wx, ny } = A, L = LEATHER, long = o.sleeve === 'long', arm = long ? wx - .028 : ex - .085, open = o.open;
  b.mesh(skinPart(A, armF(arm - .05)), { color: skin, mat: 1 });
  // vest, tight on the body; the coat covers the back, so there is none there to poke through
  const vee = o.vee, bare = (x, y, z) => vee && z > 0 && y > 1.15 ? vee(y) - abs(x) : -1;
  if (vee) b.mesh(skinPart(A, (x, y, z) => min(bare(x, y, z) + .035, min(y - 1.12, ny + .02 - y))), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .94, sx + .02 - abs(x), ny + .012 - y, z + .01, -bare(x, y, z))).push(() => .005), { color: C.vest, th: .003, mat: L });
  if (open) b.mesh(body.clip((x, y, z) => min(.0024 - abs(x), z, y - .98, (vee ? 1.16 : ny - .02) - y)).push(() => .0115), { color: C.lining, mat: 5, th: .002 }); // front seam
  if (o.neck === 'high') collar(b, 'neck', C.vest, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), c = Math.cos(a); return [[S * .077, ny - .02, c * .071 + .004], [S * .072, ny + .040, c * .068 + .008]]; }, 30, .004, L);
  // trousers into tall plain boots
  b.mesh(keepSide(A.pants.clip((x, y) => min(1.0 - y, y - .28))._relax(4).push(() => .004)), { color: C.legs, inner: C.lining, th: .004, sim: { mat: L, grow: (x, y) => .012 + .03 * near(y, .5, .2) + .03 * smooth(.62, .46, y), pin: (x, y) => max(smooth(.95, .98, y), smooth(.36, .31, y), .25) } });
  boots(b, A, { color: C.boot, sole: C.sole, top: o.boot ?? .44, off: .013 });
  // coat: bodice and sleeves in one piece
  const gap = (x, y, z) => open && z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1, fit = x => .013 + .006 * smooth(sx - .02, sx + .06, abs(x)) + (long ? .004 * smooth(ex + .05, wx - .05, abs(x)) : 0);
  b.mesh(span(body.clip((x, y, z) => min(y - .965, arm - abs(x), ny + .012 - y, gap(x, y, z))))._relax(5).push(fit), { color: C.coat, inner: C.lining, th: .005, sim: { mat: L, grow: (x, y) => abs(x) > sx ? .035 : .01, soft: x => .22 * smooth(sx + .03, sx + .10, abs(x)) * smooth(arm - .04, arm - .10, abs(x)), pin: (x, y, z) => max(smooth(ny - .04, ny, y), smooth(1.01, .98, y), smooth(arm - .05, arm - .02, abs(x)), z > 0 && abs(x) < .16 ? .85 : 0, .15) } });
  both((s, n) => { const f = J['fo' + n]; long
    ? rolled(b, 'fw' + n, wx - .092, wx - .022, f, s, [[0, .040], [0, .0555], [1, .0585], [1, .036]], C.edge)
    : rolled(b, 'ut' + n, arm - .045, arm + .012, f, s, [[-.1, .05], [0, .069], [.5, .072], [.95, .070], [1, .062], [.96, .05]], C.edge); });
  // turned edges and the quiet seams that shape the coat
  if (open) b.mesh(clean(body.clip((x, y, z) => { const w = o.lapel * smooth(1.0, 1.36, y) + .012; return min(abs(x) - open(y) + .002, open(y) + w - abs(x) - max(0, y - 1.40) * .25, z - .01, y - .97, ny - .012 - y); }).push(() => .030)), { color: C.edge, th: .005, mat: L });
  else b.mesh(clean(body.clip((x, y, z) => { const q = x - .030 - .10 * smooth(1.22, 1.45, y); return min(.020 - abs(q), z - .01, y - .97, ny - .012 - y); }).push(() => .032)), { color: C.edge, th: .006, mat: L }); // the overlapping edge, closed on the slant
  const g0 = open ? (x, y, z) => z > 0 ? abs(x) - open(y) : 1 : () => 1; b.mesh(span(body.clip((x, y, z) => min(y - .978, 1.004 - y, .3 - abs(x), g0(x, y, z))), body).push(() => .026), { color: C.edge, th: .009, mat: L }); // waist seam, not a belt
  if (o.mantle) b.mesh(body.clip((x, y, z) => min(y - o.mantle + .05 * smooth(.06, .2, abs(x)), sx + .11 - abs(x), ny + .012 - y, z > 0 ? abs(x) - .03 - .10 * smooth(1.44, 1.26, y) : 1))._relax(4).push(x => .043 + .016 * smooth(sx - .02, sx + .06, abs(x))), { color: C.edge, inner: C.lining, th: .006, sim: { mat: L, grow: () => .025, pin: (x, y) => max(.2, smooth(1.42, 1.47, y)), soft: (x, y) => .6 * max(smooth(sx + .01, sx + .08, abs(x)), smooth(1.36, 1.27, y)) } });
  { const { h, out, gap: G } = o.collar; collar(b, 'chest', C.edge, t => { const a = (180 - (180 - G) * t) * DEG, f = abs(t), S = Math.sin(a), c = Math.cos(a), pt = smooth(.5, .95, f); return [[S * .094, ny + .008 - .058 * f, c * .086 + .006], [S * (.112 + out * (.55 + .45 * pt)), ny + .008 + h * (1 - .30 * pt), c * (.104 + out * .5) + .010 + .018 * pt]]; }, 40, .006, L); }
  const K = o.skirt, panel = sg => ({ name: 'tail' + (sg > 0 ? 'L' : 'R'), mat: L, skirt: 1, cols: 9, rows: 11, colorOut: C.coat, colorIn: C.lining, grav: 8.5, drag: .980, wind: .45, body: .95, bone: 'hips', pleat: K.pleat ?? 2, amp: .009, rest: (u, v) => { const q = sg > 0 ? u : 1 - u, a = lerp(K.front, K.back, q) * DEG * sg; return V(Math.sin(a) * (.162 + K.flare * v ** .9), .995 - (K.len + K.tail(q)) * v, Math.cos(a) * (.142 + K.flare * v) + .004); } });
  return [panel(1), panel(-1)];
}
