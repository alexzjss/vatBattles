// The cloth under the armours: a long coat or mantle, its tails and hanging panels.
import { clear } from '../lib.mjs';
import { hang } from '../tailoring.mjs';
import { PI, sin, cos, min, max, abs, lerp, smooth } from './frame.mjs';

/** an open coat: sleeves 'long' | 'none'; hem(a) -> height at a degrees from the front; front: half opening in degrees below the belt */
export function coat(F, piece, color, lining, { sleeves = 'long', hem = () => .55, front = 28, flare = .048, open = .045, collar = 0, tails = true } = {}) {
  const { K, find, pc, sx, wx, ny, ex } = F, { fine, neck, sheet, ring } = K;
  const gap = y => open + .03 * smooth(1.32, 1.05, y) + .028 * smooth(1.38, 1.45, y);
  const out = sleeves === 'long' ? wx - .075 : sx - .012;
  const body = clear(fine.clip((x, y, z) => min(y - 1.0, out - abs(x), -neck(x, y, z) + .008, z > -.02 ? abs(x) - gap(y) : 1))._relax(14).push(() => .017), find, .014);
  pc(piece).mesh(body, { color, mat: 0, th: .004, inner: lining });
  if (tails) for (const s of [1, -1]) {
    const at = (a, y, l = 0) => { const q = ring(a * PI / 180, max(y, .90), .008 + flare * smooth(1.02, .74, y) + .04 * smooth(.74, .2, y) + l); return [q[0], y, q[2]]; };
    pc(piece).mesh(sheet(30, 24, (u, v) => { const a = s * lerp(front + 16 * v, 180, u); return at(a, lerp(1.04, hem(a), v)); }, hang(s), q => [0, q[1], 0]), { color, mat: 0, th: .004, inner: lining });
  }
  // a standing collar, open at the throat
  if (collar) pc(piece).mesh(sheet(48, 4, (u, v) => { const a = lerp(48, 312, u) * PI / 180, r = lerp(.080, .084 + .016 * max(0, -cos(a)), v); return [sin(a) * r, lerp(ny - .03, ny - .03 + collar * (.6 + .4 * max(0, -cos(a))), v), F.J.neck.z + cos(a) * r]; }, (x, y) => y > ny ? { chest: .5, neck: .5 } : { chest: 1 }, q => [0, q[1], F.J.neck.z]), { color, mat: 0, th: .006, inner: lining });
}
/** a strip of cloth hanging from the belt at angle a (degrees), `wide` degrees, down to `to`; point: how far the middle dips */
export function fall(F, piece, a, wide, to, color, lining, { top = 1.03, point = .06, lift = .012, flare = .05 } = {}) {
  const { K, pc } = F, { sheet, ring } = K, s = a < 0 || a > 180 ? -1 : 1;
  const at = (u, v) => { const g = a + (u - .5) * wide, y = lerp(top, to - point * (1 - abs(u - .5) * 2), v), q = ring(g * PI / 180, max(y, .90), .016 + lift + flare * smooth(1.02, .7, y)); return [q[0], y, q[2]]; };
  const w = Math.abs(a) < 8 || Math.abs(a - 180) < 8 ? (x, y) => { const t = .55 * smooth(.98, .75, y), l = smooth(-.06, .06, x); return t ? { hips: 1 - t, thL: t * l + 1e-4, thR: t * (1 - l) + 1e-4 } : { hips: 1 }; } : hang(s);
  pc(piece).mesh(sheet(8, 18, at, w, q => [0, q[1], 0]), { color, mat: 0, th: .004, inner: lining });
  return { at, w };
}
