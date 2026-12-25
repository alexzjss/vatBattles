// Poses of the ultimates (combat/ultimates.js, combat/colossus.js). Times are clip seconds.
// Local space: +z ahead of him, -x his right. hd: positive pitch bows the head. Feet: [x, lift, z, yaw, heel].
// Each hero also has `ultEnd`: the way he stands when it is over.
import { clip } from './pose.js';
const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) });
const air = { LF: [.14, .34, .22, 0, 30], RF: [-.14, .24, -.30, -10, 56] };
/** the same pose, shaking with what he holds back: n keys between t0 and t1 */
const tremble = (t0, t1, pose, n = 6, a = .012) => Array.from({ length: n }, (_, i) => { const k = i % 2 ? a : -a; return K(t0 + (t1 - t0) * (i + 1) / n, { h: [pose.h[0] + k * .4, pose.h[1] - Math.abs(k) * .5, pose.h[2]], R: [pose.R[0] + k, pose.R[1] - k, pose.R[2]], L: [pose.L[0] - k, pose.L[1] + k, pose.L[2]] }, 'lin'); });

export const ULT_CLIPS = {
  shinkai(S, P, rest) {
    const c = (k, o) => clip(S, k, o), two = S.arm ? 1 : 0;
    // iai: the blade laid back along the left hip, the right hand on the grip, the eyes left on him
    const iai = { two: 0, R: [.10, .96, .26], w: [.28, -.14, -.95], e: [0, -1, .1], L: [.22, .94, .04], h: [0, .58, -.02], hr: [18, 30, 0], s: [24, 20, 0], hd: [-22, -44, 0], RF: [-.14, 0, .50, -4, 0], LF: [.22, 0, -.40, 44, 18] };
    const flung = { two: 0, R: [-.66, 1.34, .26], w: [-.96, .16, .22], e: [0, 0, 1], L: [.30, 1.02, -.34], h: [0, .60, .16], hr: [20, -30, 0], s: [14, -30, 0], hd: [-8, 40, 0], RF: [-.20, 0, .56, -12, 0], LF: [.18, 0, -.52, 50, 30] };
    const own = {
      // the breath before it: he sinks into the draw and the whole of him shakes with what is held
      ultIai: c([K(0, { ...rest, two: 0, h: [0, .86, 0], R: [-.30, .98, .18], w: [-.2, -.5, .84], L: [.24, .96, .14], hd: [16, 0, 0] }), K(.30, { ...iai, h: [0, .70, 0], hd: [10, -20, 0] }, 'out'), K(.72, iai), ...tremble(.72, 1.60, iai, 10), K(3, iai)], { blend: .12 }),
      // past him before the eye follows, the blade flung wide, and he stays there
      ultPass: c([K(0, iai), K(.07, flung, 'snap'), K(.45, { h: [0, .57, .18], R: [-.70, 1.30, .18] }), K(1.2, {}), K(3, {})], { blend: .02, trail: [0, .16] }),
      // high over him, both hands on the grip, the point to the sky to take the thunder
      ultRaise: c([K(0, { ...rest, two, grip: -.12, R: [-.08, 1.44, .34], w: [0, .80, .60], L: [.08, 1.40, .34], h: [0, .84, 0], hr: [6, 0, 0], s: [4, 0, 0], ...air }), K(.26, { R: [-.05, 1.90, .02], w: [0, .98, -.20], L: [.05, 1.82, .06], hr: [-12, 0, 0], s: [-18, 0, 0], hd: [-22, 0, 0], h: [0, .92, 0] }, 'out'), ...tremble(.26, 1.1, { h: [0, .92, 0], R: [-.05, 1.90, .02], L: [.05, 1.82, .06] }, 8, .016), K(3, {})], { blend: .08, additiveBreath: false }),
      // and down, the whole body behind the edge
      ultPlunge: c([K(0, { two, grip: -.12, R: [-.05, 1.90, -.08], w: [0, .60, -.80], L: [.05, 1.82, -.02], hr: [-14, 0, 0], s: [-22, 0, 0], h: [0, .92, 0], ...air }), K(.16, { R: [-.04, 1.00, .56], w: [0, -.90, .44], L: [.06, 1.04, .50], hr: [34, 0, 0], s: [36, 0, 0], hd: [-12, 0, 0], h: [0, .68, .16], LF: [.16, .30, .30, 0, 20], RF: [-.16, .22, -.44, -10, 60] }, 'snap'), K(.6, {}), K(3, {})], { blend: .04, trail: [0, .30] }),
      // landed on one knee, the point in the stone
      ultLand: c([K(0, { two: 0, R: [-.30, .66, .48], w: [.06, -.94, .34], L: [.34, .86, -.14], h: [0, .46, .04], hr: [30, 0, 0], s: [26, 0, 0], hd: [20, 0, 0], RF: [-.20, 0, .40, -6, 0], LF: [.20, 0, -.46, 30, 60] }), K(.5, { h: [0, .43, .04], hd: [24, 0, 0] }), K(3, {})], { blend: .05 }),
      // chiburi and noto, slowly: the flick, the spine of the blade on the arm, home to the hip
      ultNoto: c([K(0, { two: 0, R: [-.30, .80, .40], w: [.06, -.80, .60], L: [.30, .96, -.06], h: [0, .62, .06], hr: [16, 0, 0], s: [16, 0, 0], hd: [14, 0, 0], RF: [-.16, 0, .36, -4, 0], LF: [.16, 0, -.30, 24, 16] }),
        K(.30, { h: [0, .84, .02], hr: [4, -10, 0], s: [4, -8, 0], hd: [6, -6, 0], R: [-.34, 1.10, .42], w: [-.5, .2, .84] }),
        K(.46, { R: [-.62, .96, .24], w: [-.72, -.60, .34], s: [8, -20, 0] }, 'snap'), K(.66, {}),
        K(.96, { R: [-.02, 1.26, .52], w: [.97, .14, .10], L: [.14, 1.02, .24], hr: [4, 10, 0], s: [8, 8, 0], h: [0, .80, .04] }),
        K(1.22, { R: [.02, 1.20, .50], w: [.30, -.32, -.90], hr: [4, 18, 0], s: [8, 16, 0], hd: [14, 0, 0] }),
        K(1.60, { R: [.14, .96, .27], w: [.54, -.12, -.83], hr: [4, 20, 0], hd: [20, 0, 0], h: [0, .84, 0] }), K(3, {})], { blend: .12 }),
    };
    own.ultEnd = own.ultNoto; return own;
  },
  thomas(S, P, rest) {
    const c = (k, o) => clip(S, k, o), low = { LF: [.24, 0, .34, 12, 0], RF: [-.26, 0, -.42, -46, 24] };
    const hold = { R: [-.50, 1.00, .00], w: [-.7, -.3, -.6], L: [.44, .98, -.26], fL: 1, h: [0, .56, -.14], hr: [16, 46, 0], s: [22, 34, 0], hd: [-10, -52, 0], ...low };
    const first = { h: [0, .82, 0], R: [-.40, .96, .06], L: [.28, 1.08, .48], fL: 1 };
    const own = {
      // the fist held up before his eyes, and the veins of it light
      ultClench: c([K(0, { ...rest, R: [-.34, 1.00, .10], L: [.34, 1.00, .10], fL: 0, h: [0, .84, 0], hr: [2, 0, 0], s: [4, 0, 0], hd: [14, 0, 0], LF: [.18, 0, .14, 14, 0], RF: [-.20, 0, -.16, -28, 0] }),
        K(.42, { ...first, Lp: [1, -.6, 0], fL: 0, s: [6, -14, 0], hr: [2, -10, 0], hd: [18, 14, 0] }, 'out'),
        K(.60, { fL: 1, h: [0, .79, 0] }, 'snap'), ...tremble(.60, 1.30, first, 8, .010), K(3, {})], { blend: .10 }),
      // drawn all the way back over the hip while the venom runs into it
      ultGather: c([K(0, { ...rest, h: [0, .74, 0], L: [.34, 1.10, .22], fL: .3 }), K(.45, hold, 'out'), ...tremble(.45, 1.7, hold, 16, .016), K(3, hold)], { blend: .10 }),
      // three blows to open him: a jab to the ribs, an upper that takes him off the floor, a heel that puts him back
      ultJab: c([K(0, hold), K(.08, { L: [.02, 1.20, .78], hr: [14, -24, 0], s: [14, -20, 0], h: [0, .66, .30], LF: [.16, 0, .62, 6, 0], RF: [-.20, 0, -.30, -40, 40], hd: [-8, 14, 0] }, 'snap'), K(.4, {})], { blend: .02 }),
      ultUpper: c([K(0, { ...hold, L: [.30, .72, .20], h: [0, .46, .06], hr: [34, 30, 0], s: [30, 20, 0], hd: [-30, -20, 0] }), K(.10, { L: [.04, 1.86, .46], Lp: [1, -.2, -.3], h: [0, .98, .22], y: .14, hr: [-12, -30, 0], s: [-18, -26, 0], hd: [-22, 26, 0], LF: [.14, .06, .38, 6, 30], RF: [-.18, .02, -.26, -40, 50] }, 'snap'), K(.45, {})], { blend: .02 }),
      // the last one, from as far back as the body goes, and it is left in him
      ultDrive: c([K(0, hold), K(.12, { h: [0, .52, -.20], hr: [14, 56, 0], s: [20, 40, 0] }), K(.20, { L: [.02, 1.28, .84], R: [-.50, .96, -.30], hr: [18, -40, 0], s: [16, -30, 0], hd: [-10, 30, 0], h: [0, .62, .46], LF: [.14, 0, .86, 4, 0], RF: [-.18, 0, -.46, -36, 54] }, 'snap'), K(.7, { h: [0, .60, .48], L: [.02, 1.27, .86] }), K(3, {})], { blend: .03 }),
      // he turns his back on it, the open hand out to the side, and closes it
      ultClose: c([K(0, { ...rest, L: [.62, 1.30, .08], fL: 0, R: [-.36, .94, .06], w: [-.2, -.9, .3], h: [0, .88, 0], hr: [0, 8, 0], s: [-2, 6, 0], hd: [16, -30, 0], LF: [.16, 0, .12, 12, 0], RF: [-.18, 0, -.14, -26, 0] }), K(.55, { L: [.66, 1.44, .04] }), K(.64, { fL: 1, L: [.54, 1.36, .06], hd: [8, -46, 0], h: [0, .86, 0] }, 'snap'), K(3, {})], { blend: .14 }),
    };
    own.ultEnd = own.ultClose; return own;
  },
  mikhail(S, P, rest) {
    const c = (k, o) => clip(S, k, o), back = { R: [-.55, .96, -.26], w: [-.34, -.20, -.92], e: [0, -1, .3], fL: 0, Lg: [-.2, .9, .3] };
    // the palm held into the sphere, the body behind the arm
    const push = { two: 0, ...back, L: [.06, 1.30, .76], h: [0, .66, .24], hr: [18, -28, 0], s: [16, -20, 0], hd: [-12, 22, 0], LF: [.14, 0, .60, 6, 0], RF: [-.22, 0, -.46, -50, 36] };
    const own = {
      // it grows against him: he gives ground, sets his feet and takes it back, twice
      ultPush: c([K(0, push), ...tremble(0, .5, push, 6, .02), K(.62, { h: [0, .70, .12], hr: [8, -20, 0], L: [.07, 1.34, .66], RF: [-.22, 0, -.58, -50, 20] }), K(.82, { h: [0, .60, .32], hr: [26, -34, 0], s: [20, -26, 0], L: [.05, 1.28, .82], LF: [.14, 0, .72, 6, 0] }, 'snap'), ...tremble(.82, 1.3, { h: [0, .60, .32], R: back.R, L: [.05, 1.28, .82] }, 8, .024), K(3, {})], { blend: .05, additiveBreath: false }),
      // the whole gale crushed into the palm, drawn a hand back
      ultCrush: c([K(0, push), K(.20, { L: [.20, 1.22, .42], fL: .6, h: [0, .60, .04], hr: [12, 26, 0], s: [16, 22, 0], hd: [-10, -20, 0] }, 'out'), ...tremble(.2, .7, { h: [0, .60, .04], R: back.R, L: [.20, 1.22, .42] }, 6, .018), K(3, {})], { blend: .08 }),
      ultThrow: c([K(0, { ...push, L: [.24, 1.20, .30], h: [0, .58, 0], s: [16, 34, 0] }), K(.09, { L: [.02, 1.36, .88], fL: 0, h: [0, .66, .48], hr: [16, -44, 0], s: [14, -34, 0], hd: [-10, 36, 0], LF: [.14, 0, .90, 4, 0], RF: [-.20, 0, -.44, -44, 56] }, 'snap'), K(.8, { h: [0, .64, .46] }), K(3, {})], { blend: .02 }),
      // the sword swept out and down, his back half to it: it is done
      ultRest: c([K(0, { two: 0, R: [-.30, 1.30, .34], w: [.7, .3, .65], L: [.34, 1.00, .10], fL: .5, h: [0, .74, .04], hr: [6, 20, 0], s: [6, 14, 0], hd: [-4, -20, 0], LF: [.18, 0, .26, 10, 0], RF: [-.22, 0, -.28, -40, 10] }),
        K(.34, { R: [-.66, .92, .10], w: [-.66, -.66, .36], h: [0, .80, 0], hr: [2, -16, 0], s: [2, -12, 0], hd: [2, 6, 0] }, 'snap'),
        K(.80, { R: [-.40, .90, -.04], w: [-.24, -.90, -.36], L: [.28, .94, .04], h: [0, .89, 0], hr: [0, 6, 0], s: [0, 4, 0], hd: [10, -14, 0], LF: [.14, 0, .10, 10, 0], RF: [-.16, 0, -.12, -24, 0] }), K(3, {})], { blend: .14 }),
    };
    own.ultEnd = own.ultRest; return own;
  },
};

// Kaizer (the tutorial) fights with the same katana school: the draw, the raise and the sheathing are Shinkai's
ULT_CLIPS.kaizerluz = ULT_CLIPS.shinkai;
