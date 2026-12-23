// Strings of blows. A form is one technique drawn in up to four poses: load (chambered), hit (the instant it lands), follow (where the weapon ends), rest (how it settles).
import { clip } from './pose.js';
export const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) });
/** list: [form, hit time, seconds of wind-up]. The hit pose lies exactly on the hit time. close: [[seconds after the last hit, pose, ease]] before the stance. */
export function keys(list, from = 0) {
  const out = []; let end = from; list.forEach(([f, T, wind = .34]) => { const a = Math.max(end + .02, T - wind), b = Math.max(a + .015, T - .085); if (b - a > .03) out.push(K(a + (b - a) * .62, f.load)); out.push(K(b, f.deep || f.load), K(T, f.hit, f.ease || 'lin')); end = T + .02; if (f.follow) { out.push(K(T + .055, f.follow, 'out')); end = T + .075; } else { out.push(K(T + .07, f.hit)); end = T + .07; } }); return out;
}
export function string(base, list, rest = .8, { close, ...o } = {}) {
  const [f, T] = list[list.length - 1], last = f.rest || f.follow || f.hit, tail = close ? close.map(([t, p, e]) => K(T + t, p, e)) : [K(T + rest * .45, last)];
  return clip(base, [K(0, {}), ...keys(list), K(T + .16, last), ...tail, K(T + rest, base)], { blend: .09, ...o });
}
