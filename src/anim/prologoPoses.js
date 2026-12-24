// Standing poses of the Prologue A cast (scenes and portraits). Fighting clips are the battle's job: playerClips(moves, id) covers it meanwhile.
import { NEUTRAL } from './pose.js';
const st = o => ({ ...NEUTRAL, h: [0, .93, 0], s: [3, 0, 0], R: [-.31, .84, .05], L: [.31, .84, .05], w: [-.18, -.62, .76], Rp: [-.6, -.1, -.8], Lp: [.6, -.1, -.8], Rg: [.15, .5, .85], Lg: [-.15, .5, .85], RF: [-.13, 0, -.02, -12, 0], LF: [.13, 0, .05, 12, 0], two: 0, ...o });
export const POSES = {
  stand: st({}),
  ekklai: st({ hd: [6, 0, -3], R: [-.30, .86, .10], w: [-.10, -.55, .83] }),
  mizu: st({ h: [0, .91, 0], hr: [0, -12, 0], R: [-.34, .98, .24], w: [-.35, .55, .76], L: [.30, .92, .14], RF: [-.18, 0, -.08, -22, 0], LF: [.14, 0, .14, 6, 0] }),
  musashi: st({ hr: [0, 10, 0], hd: [4, -8, 4], R: [-.38, .86, .08], w: [-.55, -.50, .67] }),
  // the great sword on the right shoulder, the second blade low in the left hand
  yaksha: st({ h: [0, .91, 0], s: [-2, 0, 0], R: [-.30, 1.24, .24], w: [-.18, .72, -.67], Rp: [-1, -.4, -.1], L: [.46, .86, .10], RF: [-.24, 0, -.02, -16, 0], LF: [.24, 0, .06, 16, 0] }),
  lilian: st({ hr: [0, -10, 0], hd: [0, 8, -5], R: [-.32, 1.08, .26], w: [-.55, .80, .25], L: [.24, .90, -.02] }),
  caim: st({ h: [0, .92, 0], s: [6, 0, 0], R: [-.24, 1.12, .28], w: [-.02, 1, .05], RF: [-.17, 0, -.02, -14, 0], LF: [.17, 0, .05, 14, 0] }),
  // loose and arrogant: weight on one leg, chin up, a hand on the hip
  dominik: st({ h: [.04, .91, 0], hr: [0, 8, -6], s: [-7, -4, 8], hd: [-8, -6, 8], L: [.24, 1.02, .02], Lp: [1, 0, -.2], R: [-.34, .86, .08], RF: [-.20, 0, .10, -26, 0], LF: [.09, 0, -.02, 8, 0] }),
  redcloak: st({ s: [8, 0, 0], hd: [10, 0, 0], R: [-.27, .84, .02], L: [.27, .84, .02] }),
};
