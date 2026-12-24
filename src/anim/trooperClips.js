// The Archduke's soldiers: the drill of a halberd (halberdClips.js) with a glaive, and the three things they do when they turn from the hero: cut at the tower, kick a fire out, and plant the cold in the snow.
import { NEUTRAL, clip } from './pose.js'; import { K } from './forms.js'; import { halberdClips, HS } from './halberdClips.js';
export const TRS = HS;
const c = (k, o = {}) => clip(HS, k, { blend: .12, ...o }), up = { R: [-.16, 1.46, .02], w: [-.30, .80, -.52], grip: -.38, hr: [-2, -26, 0], s: [-8, -14, 0], hd: [4, 26, 0], h: [0, .84, -.04] }, down = { R: [-.04, 1.06, .50], w: [.10, -.10, .99], grip: -.34, hr: [14, 10, 0], s: [20, 8, 0], hd: [-8, 0, 0], h: [0, .66, .18] };
const stand = { two: 0, R: [-.30, 1.24, .30], w: [0, 1, .04], h: [0, .88, 0], hr: [0, 0, 0], s: [0, 0, 0], hd: [0, 0, 0], L: [.28, .96, .10] };
export const trooperClips = {
  ...halberdClips,
  /** one stroke every 1.15 seconds, for as long as he is left alone */
  hack: c([K(0, HS), K(.46, up), K(.62, down, 'snap'), K(.84, down), K(1.15, HS)], { loop: true }),
  douse: c([K(0, HS), K(.40, { ...stand, LF: [.16, .42, .34, -20, 0], hr: [-8, 0, 0] }), K(.56, { ...stand, LF: [.12, .10, .66, 20, 0], hr: [10, 0, 0] }, 'snap'), K(.80, { ...stand, LF: [.16, .42, .34, -20, 0], hr: [-8, 0, 0] })], { loop: true }),
  plant: c([K(0, {}), K(.40, { ...stand, R: [-.26, 1.62, .30], h: [0, .92, 0], L: [.10, 1.44, .34] }), K(.62, { ...stand, R: [-.26, 1.70, .30], h: [0, .94, 0], L: [.10, 1.52, .34] }), K(.74, { ...stand, R: [-.24, .98, .34], h: [0, .62, .02], s: [18, 0, 0], L: [.04, .80, .36], LF: [.18, 0, .30, 6, 0], RF: [-.20, 0, -.30, -34, 20] }, 'snap'), K(1.35, {}), K(1.85, HS)]),
};
