// How the cast of Prologues B and C stands when nothing is happening: upright, arms loose and long (CLAUDE.md). The old man of the farm is the one bent over.
import { NEUTRAL } from './pose.js';
export const STAND = { ...NEUTRAL, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [0, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] };
export const STOOPED = { ...STAND, h: [0, .895, -.04], hr: [6, 0, 0], s: [30, 0, 3], hd: [-20, 0, -4], RF: [-.14, 0, .02, -14, 0], LF: [.13, 0, -.02, 14, 0] };
export const STANCE = { snape: STOOPED };
export const standOf = id => STANCE[id] || STAND;
