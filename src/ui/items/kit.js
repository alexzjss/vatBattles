// The brush of the item icons (ui/icons.js). 96 x 96, black and white only. Rules in CLAUDE.md, "Ícones".
// A stencil: a solid black figure on a worn pale disc, its details cut out of it in the pale. Two paints, no shading, no colour.
export const INK = '#0e0e11', PAPER = '#c6c9c3';
const n = v => +v.toFixed(1);
/** a black piece. Its thin pale rim is the cut that parts it from the piece under it */
export const K = d => `<path d="${d}" fill="${INK}" stroke="${PAPER}" stroke-width="1.4" stroke-linejoin="round"/>`;
/** a pale piece cut out of the black */
export const W = d => `<path d="${d}" fill="${PAPER}"/>`;
const line = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** a black stroke (haft, wire, trail of motion) and a cut */
export const k = (d, w = 4) => line(d, INK, w);
export const c = (d, w = 2) => line(d, PAPER, w);
/** a black bar with a pale rim */
export const bar = (d, w = 6) => c(d, w + 2.8) + k(d, w);
export const dot = (x, y, r, col = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
export const hole = (x, y, r) => dot(x, y, r, PAPER);
export const ring = (x, y, rx, w = 4, ry = rx, col = INK) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
export const G = (t, body) => `<g transform="${t}">${body}</g>`;
export const turn = (a, body, x = 48, y = 48) => G(`rotate(${a} ${x} ${y})`, body);
/** drawn standing (tip up, centre at 0 0, y from -60 to 60) and laid across the disc, the tip to the upper right */
export const tilt = (body, a = 45, s = 1, x = 48, y = 48) => G(`translate(${x} ${y}) rotate(${a})${s === 1 ? '' : ` scale(${s})`}`, body);
export const mirror = body => G('translate(96 0) scale(-1 1)', body);
/** a four-pointed glint, black or cut */
export const star = (x, y, r, col = INK) => `<path d="M${x} ${y - r}L${n(x + r * .2)} ${n(y - r * .2)} ${x + r} ${y} ${n(x + r * .2)} ${n(y + r * .2)} ${x} ${y + r} ${n(x - r * .2)} ${n(y + r * .2)} ${x - r} ${y} ${n(x - r * .2)} ${n(y - r * .2)}Z" fill="${col}"/>`;
/** a burst of n knife-like spikes */
export function burst(x, y, r0, r1, m = 10, a = 0) {
  let d = ''; for (let i = 0; i < m * 2; i++) { const q = a + i / m * Math.PI, r = i % 2 ? r0 : r1 * (i % 4 ? .72 : 1); d += `${i ? 'L' : 'M'}${n(x + Math.cos(q) * r)} ${n(y + Math.sin(q) * r)}`; }
  return K(d + 'Z');
}
/** a jagged bolt: a black stroke through the points */
export const zap = (pts, w = 5) => `<path d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="6"/>`;
/** a crescent: the cut of a blade through the air. centre, outer radius, from and to in degrees, thickness */
export function moon(cx, cy, r, a0, a1, th) {
  const P = a => `${n(cx + Math.cos(a * Math.PI / 180) * r)} ${n(cy + Math.sin(a * Math.PI / 180) * r)}`, big = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const half = Math.abs(a1 - a0) * Math.PI / 360, h = r * Math.sin(half), s = Math.max(.5, r * (1 - Math.cos(half)) - th), R = (h * h + s * s) / (2 * s);
  return K(`M${P(a0)}A${r} ${r} 0 ${big} 1 ${P(a1)}A${n(R)} ${n(R)} 0 ${s > h ? 1 : 0} 0 ${P(a0)}Z`);
}
/** a blade of wind, sharp at both ends, along a turning funnel: top width, bottom width */
export function funnel(x, y, top, bot, h, turns = 5) {
  let out = '';
  for (let i = 0; i < turns; i++) { const u = i / (turns - 1), w = (top + (bot - top) * u) / 2, yy = y + h * u, lean = Math.sin(i * 2.1) * 3, l = n(x - w + lean), r = n(x + w + lean), t = n(9 - u * 5); out += K(`M${l} ${n(yy)}C${n(x - w * .4)} ${n(yy + w * .4)} ${n(x + w * .6)} ${n(yy + w * .34)} ${r} ${n(yy - 4)}C${n(x + w * .6)} ${n(yy + w * .34 + +t)} ${n(x - w * .5)} ${n(yy + w * .4 + +t)} ${l} ${n(yy)}Z`); }
  return out;
}
/** a clenched fist, knuckles to the right; about 46 x 36 centred on 0 0 */
export const fist = (wrap) => K('M-22-11L-6-16 9-18C16-19 22-14 23-8L24 8C24 15 18 18 12 18L-4 17-22 11Z') + c('M9-15L12-6M16-12L17-4M11-5C16-6 20-5 24-3M12 3C16 3 20 4 24 5M12 10C15 10 19 11 22 12', 1.8) + c('M-6-4C2-8 12-6 13 0C13 5 6 6 0 4L-8 9', 1.8) + (wrap ? K('M-26-13L-13-15-13 14-26 12Z') + c('M-24-6L-15-9M-24 1L-15-2M-24 8L-15 5', 1.6) : '');
/** a figure in motion leaning to the right, about 50 x 62 round 0 0 */
export const runner = () => `<ellipse cx="12" cy="-23" rx="7.6" ry="8.4" fill="${INK}"/>` + K('M3-15L14-9 8 6 20 17 14 34 6 33 10 21-4 14-14 28-31 31-30 24-19 21-8 4-7-5-16 3-19 14-24 12-21-5-6-15Z') + K('M9-10L22-1 30-8 33-2 22 9 8 2Z');
/** whoever takes it: a horned head on broad shoulders, about 32 x 36 round 0 0 */
export const foe = () => K('M-6-8C-14-10-16-16-14-21C-11-16-8-15-5-16C-2-19 2-19 5-16C8-15 11-16 14-21C16-16 14-10 6-8L7-3 15 1 18 18H-18L-15 1-7-3Z') + c('M-5-11L-2-9M5-11L2-9', 1.8);
