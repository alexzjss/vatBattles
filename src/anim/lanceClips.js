// The Lance of Creation (both forms): a long spear in two hands, the right at the rear, the left along the haft (grip: metres from the right hand towards the point;
// it closes up as the thrust goes out, so the haft slides through it). Poses only; the times are in strikes.js.
import { NEUTRAL } from './pose.js'; import { build } from './strikes.js';
const two = { two: 1, grip: .44 };
const right = (z, d = .62) => ({ RF: [-.13, 0, z, -8, 0], LF: [.16, 0, z - d, 40, 34] }), left = (z, d = .6) => ({ LF: [.14, 0, z, 6, 0], RF: [-.18, 0, z - d, -46, 30] });
/** side on, left foot leading, the point at his throat */
export const LANCE = { ...NEUTRAL, arm: 1, pole: 1, ...two, h: [0, .80, -.02], hr: [3, -34, 0], s: [6, -10, 0], hd: [0, 34, 0], R: [-.28, 1.02, .02], w: [.17, .14, .975], e: [0, -1, .2], Rp: [-.9, -.6, -.4], Lp: [.8, -.7, -.1], RF: [-.20, 0, -.32, -54, 0], LF: [.14, 0, .30, 4, 0] };
export const lance = S => {
  const F = {
    // the straight thrust: the rear hand drives, the front one only guides
    l1: { thrust: 1, load: { ...two, R: [-.34, 1.06, -.20], w: [.16, .08, .98], hr: [4, -48, 0], s: [8, -16, 0], h: [0, .77, -.08], ...left(.26) }, hit: { two: 1, grip: .24, R: [-.14, 1.14, .52], w: [.04, .02, 1], hr: [10, 16, 0], s: [12, 14, 0], h: [0, .73, .24], ...left(.62, .86) } },
    // the blade swung back across him, the butt passing under the arm
    l2: { load: { ...two, R: [.10, 1.14, .02], w: [.86, .12, .50], hr: [6, 34, 0], s: [10, 22, 0], h: [0, .76, .04], ...right(.30) }, hit: { two: 1, grip: .36, R: [-.20, 1.08, .42], w: [.04, .06, 1], hr: [8, -6, 0], s: [10, -10, 0], h: [0, .76, .18], ...right(.50) }, follow: { two: 1, grip: .36, R: [-.44, 1.10, .20], w: [-.84, .14, .52], hr: [6, -36, 0], s: [8, -30, 0] } },
    // from low on the left to over the right shoulder
    l3: { load: { ...two, R: [-.42, .96, .00], w: [-.62, -.24, .74], hr: [8, -48, 0], s: [14, -30, 0], h: [0, .72, 0], ...left(.26) }, hit: { two: 1, grip: .36, R: [-.14, 1.12, .46], w: [.08, .14, .99], hr: [6, 12, 0], s: [6, 12, 0], h: [0, .79, .20], ...right(.46) }, follow: { two: 1, grip: .36, R: [.06, 1.30, .26], w: [.70, .60, .39], hr: [2, 36, 0], s: [-2, 30, 0], h: [0, .84, .20] } },
    // raised high and brought down with the whole back
    l4: { load: { ...two, R: [-.16, 1.62, -.06], w: [.02, .78, -.62], Rp: [-1, .1, .2], hr: [-4, -20, 0], s: [-10, -8, 0], h: [0, .90, 0], ...left(.22) }, deep: { R: [-.14, 1.70, -.12], w: [.02, .55, -.84] }, hit: { two: 1, grip: .34, R: [-.16, 1.20, .40], w: [.01, .10, .99], hr: [14, 10, 0], s: [18, 8, 0], h: [0, .72, .24], ...right(.56) }, follow: { two: 1, grip: .34, R: [-.16, 1.02, .42], w: [.02, -.36, .93], hr: [20, 14, 0], s: [26, 10, 0], hd: [-14, 0, 0], h: [0, .62, .28] } },
    // wound right back at the hip, then the whole body down the line of the haft
    heavy: { thrust: 1, load: { ...two, R: [-.40, 1.12, -.36], w: [.14, .05, .99], hr: [10, -74, 0], s: [14, -30, 0], hd: [-6, 62, 0], h: [-.03, .63, -.24], RF: [-.22, 0, -.48, -70, 0], LF: [.15, 0, .26, 4, 0] }, hit: { two: 1, grip: .16, R: [-.08, 1.14, .84], w: [.01, .02, 1], hr: [15, 32, 0], s: [14, 20, 0], hd: [-18, -28, 0], h: [0, .60, .38], ...left(.98, 1.26) }, follow: { two: 1, grip: .16, R: [-.08, 1.12, .88], h: [0, .57, .42], hr: [16, 40, 0] }, settle: { two: 1, grip: .36, R: [-.26, 1.14, .30], w: [.10, .04, .99], h: [0, .70, .28] }, ease: 'snap' },
    // the butt into the jaw
    brk: { load: { ...two, R: [-.30, 1.30, .14], w: [-.20, -.30, .93], hr: [2, -36, 0], s: [6, -18, 0], h: [0, .77, -.06], ...left(.26) }, hit: { two: 1, grip: .30, R: [-.10, 1.20, .34], w: [.55, -.42, -.72], hr: [12, 30, 0], s: [12, 24, 0], h: [0, .72, .30], ...right(.60) }, ease: 'snap' },
    // the point ripped up from the ground
    launch: { load: { ...two, R: [-.32, 1.00, -.02], w: [.10, -.46, .88], hr: [14, -28, 0], s: [20, -10, 0], h: [0, .60, .02], ...left(.34) }, hit: { two: 1, grip: .34, R: [-.18, 1.02, .40], w: [.03, .48, .88], hr: [2, 10, 0], s: [4, 6, 0], h: [0, .84, .18], ...right(.48) }, follow: { two: 1, grip: .34, R: [-.22, 1.32, .20], w: [-.04, .97, .24], hr: [-6, 0, 0], s: [-8, 0, 0], h: [0, .92, .18] } },
    // low and wide at the ankles
    sweep: { load: { ...two, R: [-.46, .98, .04], w: [-.80, -.20, .56], hr: [10, -46, 0], s: [16, -26, 0], h: [0, .60, 0], ...left(.28) }, hit: { two: 1, grip: .34, R: [-.20, .86, .40], w: [-.02, -.34, .94], hr: [18, 10, 0], s: [24, 8, 0], hd: [-12, 0, 0], h: [0, .52, .18], ...right(.50) }, follow: { two: 1, grip: .34, R: [.08, .90, .30], w: [.80, -.30, .52], hr: [16, 38, 0], s: [22, 26, 0] } },
    // the long arc: everything the haft has, level
    blast: { load: { ...two, R: [-.46, 1.14, -.14], w: [-.90, .06, .43], hr: [6, -64, 0], s: [10, -34, 0], h: [-.02, .70, -.10], ...left(.26, .64) }, hit: { two: 1, grip: .30, R: [-.14, 1.12, .50], w: [.06, .03, 1], hr: [12, 20, 0], s: [12, 18, 0], h: [0, .68, .36], ...right(.80) }, follow: { two: 1, grip: .30, R: [.14, 1.14, .24], w: [.93, .06, -.36], hr: [8, 56, 0], s: [8, 40, 0] }, ease: 'snap' },
    retreat: { thrust: 1, load: { ...two, R: [-.32, 1.10, -.08], w: [.14, .08, .99], hr: [2, -38, 0], s: [4, -10, 0], h: [0, .79, .02], ...left(.22) }, hit: { two: 1, grip: .28, R: [-.16, 1.10, .38], w: [.03, .02, 1], hr: [4, 16, 0], s: [8, 14, 0], h: [0, .76, -.08], LF: [.15, .08, .12, 6, -14], RF: [-.20, 0, -.42, -50, 26] }, settle: { LF: [.15, 0, .08, 6, 0], h: [0, .73, -.10] } },
    skill: { thrust: 1, load: { ...two, R: [-.38, 1.08, -.24], w: [.14, .05, .99], hr: [10, -54, 0], s: [14, -18, 0], h: [0, .66, -.12], ...left(.26, .64) }, hit: { two: 1, grip: .20, R: [-.10, 1.14, .72], w: [.02, .03, 1], hr: [16, 22, 0], s: [14, 18, 0], h: [0, .66, .42], ...left(.82, 1.08) }, ease: 'snap' },
  };
  // the haft across, between both hands, then turned to throw the blow off
  F.parry = [{ two: 1, grip: .46, R: [-.30, 1.24, .34], w: [.86, .50, .10], e: [0, .3, .95], hr: [2, -8, 0], s: [4, 0, 0], h: [0, .78, -.04], Rp: [-1, -.5, 0], Lp: [1, -.5, 0] }, { R: [-.30, 1.34, .40], w: [.88, .46, .12] }, { two: 1, grip: .46, R: [-.34, 1.22, .30], w: [-.10, .90, .42], hr: [2, -28, 0], s: [4, -16, 3], h: [0, .77, -.08], ...left(.22) }];
  F.riposte = [F.l1, F.l4]; F.exec = [F.l2, F.l3, F.l4]; return build(S, F);
};
