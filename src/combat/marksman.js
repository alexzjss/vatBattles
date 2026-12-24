// What the two parts of Appel-Kai share: the marksman's rifle at the shoulder and the way the possessed attack.
import { clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { STANCES } from '../anim/playerClips.js';
/** the rifle at the shoulder (the hero's own aim, artClips.js) */
export const rifle = clip(STANCES.katana, [K(0, { arm: 1, two: 1, grip: .27, R: [-.19, 1.425, .23], L: [-.16, 1.385, .43], w: [0, 0, 1], e: [0, -1, 0], Rp: [-1.45, -.24, -.52], Lp: [.7, -.8, .1], h: [0, .84, -.02], hr: [2, -30, 0], s: [4, -22, 0], hd: [6, 0, -7], LF: [.13, 0, .24, 6, 0], RF: [-.19, 0, -.26, -50, 0] }), K(9, {})], { blend: .11 });
/** arms, gun and chest lean as one, down towards the street (as Kit.kitPose does for the hero) */
export function tip(P, q) { const c = Math.cos(q), n = Math.sin(q), Y = 1.22, rot = v => [v[0], v[1] * c + v[2] * n, v[2] * c - v[1] * n], arm = v => { const r = rot([v[0], v[1] - Y, v[2]]); return [r[0], r[1] + Y, r[2]]; }; return { ...P, w: rot(P.w), R: arm(P.R), L: arm(P.L), s: [P.s[0] - q * 46, P.s[1], P.s[2]], hd: [P.hd[0] - q * 12, P.hd[1], P.hd[2]] }; }
/** id, how far away it starts from, how often */
export const MOVES = [{ id: 'swing', from: 2.9, w: 3 }, { id: 'jab', from: 3.1, w: 2 }, { id: 'slam', from: 2.6, w: 1 }];
