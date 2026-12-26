// The great places of the rest of the world: those with a ground of their own, walked from end to end. Only numbers here, given round the middle of each place (x east, z south, y the
// height over the sea): globe.js puts them on the world and carves their ground, wild.js walks on their decks, ui/tacmap stands their roofs, walls and pyramids on the map. What is seen of them is built in academy.js, forgemount.js and giza.js.
//   at      longitude and latitude; they never move, the others make room         R, core   how far the ground is theirs, and how near the roads of the nation may come
//   shape   the ground at a point, h being what it would have been               skin       [grass 0..1, colour] of the earth, or nothing     wood   how thick the trees stand
//   decks   floors over the ground: they are stood on, climbed and seen as built  rooms      under a roof: [x0, z0, x1, z1, height]
import { clamp, lerp, smooth, TAU } from '../../core/math.js'; import { fbm, ridge } from './noise.js';
const { hypot, max, min, abs, sin, cos, atan2 } = Math;
/** a wall of thickness 2t from a to b as a box: middle, half length, turn (as the solids have it) */
const span = (ax, az, bx, bz, t, h, o) => { const l = hypot(bx - ax, bz - az); return { k: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: l / 2, hd: t, c: (bx - ax) / l, s: -(bz - az) / l, h, ...o }; };
const box = (x, z, hw, hd, h, h1 = h, o) => ({ k: 'box', x, z, hw, hd, c: 1, s: 0, h, h1, ...o });

// ---------------------------------------------------------------- Akademia
/** the yard of the school */
export const YARD = 46;
const AK = {
  /** the walls round the hill, in runs broken by its three gates */
  walls: [[[9, 97], [70, 80], [106, 30], [106, 0]], [[106, -20], [106, -50], [70, -92], [0, -108], [-70, -92], [-106, -50], [-106, -33]], [[-106, -15], [-106, 30], [-70, 80], [-9, 97]]], top: YARD + 8,
  star: { x: 80, z: -60, r: 8, r1: 11.4, h0: YARD, h1: YARD + 42, a0: 0 }, stadium: { x: 152, z: -46, rx: 20, rz: 27, h: 32, wide: 13, up: 6.5 },
  rooms: { hall: [-12, 4, 12, 28, 20], feast: [12, 4, 66, 28, 20], books: [-62, 4, -12, 28, 14], brew: [-50, -36, -22, -12, 9], duel: [22, -36, 50, -12, 9], beds: [-50, -60, -22, -36, 9], ward: [22, -60, 50, -36, 9], study: [-12, -70, 12, -46, 11] },
};
const akGround = (x, z, h) => {
  const e0 = hypot(x / 1.12, z), d = e0 + (fbm(x * .02 + 5, z * .02) - .5) * 26 * smooth(112, 140, e0); let y = lerp(18 + (fbm(x * .02, z * .02) - .5) * 4, h, smooth(300, 372, e0));
  if (d < 192) { const t = smooth(110, 184, d); y = max(y * (d > 175 ? 1 : 0), lerp(YARD, 16.5, t) + (ridge(x * .03 + 2, z * .03) - .45) * 13 * sin(t * Math.PI) * smooth(-40, 60, -z + abs(x) * .4)); }
  { const S = AK.stadium, e = hypot((x - S.x) / 42, (z - S.z) / 49); y = lerp(y, S.h, smooth(1.32, 1, e)); }
  y = lerp(y, 8.4, smooth(20, 8, abs(d - 201))); { const e = hypot((x + 238) / 96, (z + 10) / 104) + (fbm(x * .03, z * .03 + 8) - .5) * .3; y = lerp(y, 3.5, smooth(1.1, .8, e)); }
  return y;
};
const inRoom = (x, z, m = 1) => { for (const k in AK.rooms) { const [a, b, c, d] = AK.rooms[k]; if (x > a - m && x < c + m && z > b - m && z < d + m) return true; } return false; };
const wallDecks = AK.walls.flatMap(run => [...run.slice(1).map((b, i) => span(...run[i], ...b, 1.5, AK.top, { part: 'wall' })), ...run.map(([x, z]) => ({ k: 'disc', x, z, r: 4, h: AK.top, part: 'turret' }))]);

// ---------------------------------------------------------------- the Mountain of the Forge
export const CRATER = 58; const FM = { path: [[0, 262, 20], [-30, 205, 28], [26, 160, 38], [-8, 112, 48], [0, 66, 57.4], [0, 40, CRATER]], pools: [[-25, 6, 12, 19], [25, 6, 12, 19]], lava: CRATER - .9 };
function onPath(P, x, z) { let d = 1e9, h = 0; for (let i = 1; i < P.length; i++) { const [ax, az, ah] = P[i - 1], [bx, bz, bh] = P[i], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), q = hypot(x - ax - ex * t, z - az - ez * t); if (q < d) { d = q; h = lerp(ah, bh, t); } } return [d, h]; }
const fmGround = (x, z, h) => {
  const r = hypot(x, z), n = fbm(x * .013 + 7, z * .013); let y = lerp(20 + (fbm(x * .02, z * .02) - .5) * 5, h, smooth(262, 318, r));
  const t = smooth(240, 84, r + (n - .5) * 90); y += t ** 1.35 * (74 + 66 * ridge(x * .011 + 3, z * .011) + 46 * smooth(120, 20, hypot(x + 8, z + 100)) + 20 * smooth(90, 20, hypot(x - 96, z - 20)));
  y = lerp(y, CRATER, smooth(66, 46, r + (fbm(x * .05, z * .05) - .5) * 14)); { const [d, ph] = onPath(FM.path, x, z); if (r > 40) y = min(y, ph + max(0, d - 6) ** 1.32 * (1 + n)); }
  for (const [a, b, rx, rz] of FM.pools) y = lerp(y, CRATER - 5, smooth(1.05, .7, hypot((x - a) / rx, (z - b) / rz))); return y;
};

// ---------------------------------------------------------------- the Pyramids of Egypt, at six tenths of their size
export const SAND = 22;
/** x, z, half the base, height. The slope is the real one, and it can be climbed */
export const PYRAMIDS = [
  { id: 'khufu', x: 95, z: -130, b: 69, H: 88 }, { id: 'khafre', x: -75, z: 20, b: 64.5, H: 86 }, { id: 'menkaure', x: -205, z: 165, b: 31.5, H: 39.5 },
  ...[-178, -132, -86].map((z, i) => ({ id: 'q' + i, x: 197, z, b: 13, H: [15, 13, 16][i] })), ...[-240, -206, -172].map((x, i) => ({ id: 'm' + i, x, z: 222, b: 12, H: [15, 11, 9][i] })),
];
export const POND = [232, 178]; export const SPHINX = [128, 72];
const gzGround = (x, z, h) => {
  const r = hypot(x, z); let y = SAND + (fbm(x * .02, z * .02) - .5) * 1.6 + smooth(275, 350, r + (fbm(x * .01, z * .01) - .5) * 60) * 16 * ridge(x * .009 + 4, z * .014); y = lerp(y, h, smooth(345, 405, r));
  for (const P of PYRAMIDS) y = lerp(y, SAND, smooth(P.b + 26, P.b + 6, max(abs(x - P.x), abs(z - P.z)))); y = lerp(y, SAND, smooth(70, 48, hypot(x - 150, (z - 72) * 1.5)));
  const o = hypot(x - POND[0], z - POND[1]) + (fbm(x * .05, z * .05) - .5) * 16; y = lerp(y, 14.6, smooth(78, 36, o)); return lerp(y, 9.4, smooth(27, 15, o));
};

export const GREAT = {
  'M-04': {
    at: [21, 53], R: 372, near: 262, core: 300, h: 18, kind: 'castle', gate: [0, 330], mark: [9, 268], camp: [-12, 262, Math.PI], shape: akGround, ...AK, rooms: Object.values(AK.rooms), floor: YARD,
    roads: [[[0, 330, 18], [10, 270, 18.4], [0, 226, 18.6]], [[0, 172, 19], [-15, 149, 25], [12, 124, 37], [0, 104, YARD], [0, 90, YARD]], [[100, -10, YARD], [128, 4, 39], [156, 20, 29], [192, 29, 18.6]], [[252, 31, 18.4], [310, 18, 18], [370, -16, 18], [452, -42, 18]], [[128, 4, 39], [118, -14, 36], [113.5, -30, 33], [114, -46, 32], [128, -46, 32]], [[-100, -24, YARD], [-122, 0, 42], [-134, 34, 34], [-142, 64, 26], [-162, 88, 18], [-178, 88, 15]]],
    decks: [...wallDecks, box(103.1, 12, 1.4, 10, YARD - 2.6, AK.top, { part: 'stair' }), box(103.1, 23.28, 1.4, 1.3, AK.top, AK.top, { part: 'landing' }), { k: 'disc', x: AK.star.x, z: AK.star.z, r: AK.star.r, h: AK.star.h1, part: 'star' }, { k: 'helix', ...AK.star, part: 'star' }, { k: 'bowl', ...AK.stadium, part: 'stand' },
      { k: 'arc', x: 0, z: 199, hw: 3, hd: 29, h: 18.9, up: 2.2, part: 'bridge' }, { k: 'arc', x: 222, z: 30, hw: 2, hd: 32, h: 18.5, up: 1.4, side: 1, part: 'planks' }, box(-197, 84, 17, 1.8, 14.4, 14.4, { part: 'pier' })],
    skin(x, z) {
      const e = hypot(x / 1.12, z), S = AK.stadium; if (inRoom(x, z, 2)) return [0, '#77706a', 1, 1]; if (e < 112) { if (abs(x) < 36 && z > 28 && z < 96 || abs(x) < 22 && z > -46 && z < 4 && (abs(x) > 15 || z < -37 || z > -3)) return [0, '#7d776f', 1, 1]; return [.28, '#4c6338', .8]; }
      if (hypot((x - S.x) / 34, (z - S.z) / 41) < 1) return [.16, '#4a6a3a', .9]; if (e > 200) return [.8, '#46542e', .6]; return null;
    },
    wood(x, z) { const e = hypot(x / 1.12, z); if (e < 122) return 0; if (hypot((x - 152) / 48, (z + 46) / 55) < 1 || hypot((x + 238) / 100, (z + 10) / 108) < 1) return 0; if (e < 188) return .22 * smooth(122, 140, e); if (e < 222) return 0; const glade = smooth(26, 62, hypot(x, (z - 268) * .8)); return .92 * smooth(222, 246, e) * glade; },
  },
  'M-05': {
    at: [23.72, 53.24], R: 230, near: 150, core: 0, h: 18, kind: 'forest', gate: [0, 60], mark: [-8, 20], decks: [], rooms: [], floor: 18, roads: [[[-24, 0, 18], [0, 8, 18], [0, 60, 18]], [[0, 8, 18], [34, -24, 18], [58, -66, 19]]],
    shape: (x, z, h) => lerp(18 + (fbm(x * .03, z * .03) - .5) * 3.5 * smooth(20, 50, hypot(x, z)), h, smooth(150, 230, hypot(x, z))), skin: (x, z) => [.75, '#3c4a2a', .7],
    wood: (x, z) => .95 * smooth(21, 32, hypot(x, z)) * smooth(17, 28, hypot(x - 58, z + 70)),
  },
  'M-17': {
    at: [20.4, 62.4], R: 318, near: 250, core: 262, h: 20, kind: 'forge', gate: [0, 290], mark: [9, 246], camp: [-9, 36, Math.PI], shape: fmGround, floor: CRATER, rooms: [], pools: FM.pools, lava: FM.lava, heat: (x, z) => smooth(150, 88, hypot(x, z)),
    roads: [[[0, 290, 20], ...FM.path], [[0, 40, CRATER], [0, 6, CRATER]]], decks: [box(0, -30, 15, 9, CRATER + 1.6, CRATER + 1.6, { part: 'dais' }), box(0, -18, 6, 3, CRATER + 1.6, CRATER, { part: 'step' })],
    skin(x, z) { const r = hypot(x, z); return r < 60 ? [0, '#5c5452', 1, 1] : r < 205 ? [.1, r < 110 ? '#5e5650' : '#6a6456', .85, r < 130 ? 1 : .4] : [.7, '#55603c', .6]; },
    wood(x, z) { const r = hypot(x, z); return r < 118 ? 0 : .7 * smooth(130, 200, r) * smooth(16, 30, onPath(FM.path, x, z)[0]); },
  },
  'T-07': {
    at: [27.2, 23.6], R: 405, near: 330, core: 345, h: SAND, kind: 'pyramid', gate: [150, 350], mark: [157, 322], camp: [176, 226, Math.PI], shape: gzGround, floor: SAND, rooms: [], cool: 0,
    roads: [[[150, 350, 22], [164, 280, 22], [168, 214, 21.6], [186, 130, 22], [196, 96, 22], [186, 40, 22], [176, -40, 22], [174, -130, 22], [174, -204, 22], [140, -216, 22], [95, -212, 22]], [[186, 40, 22], [90, 38, 22], [2, 24, 22]], [[-40, 100, 22], [-110, 128, 22], [-160, 150, 22]], [[90, 38, 22], [40, 78, 22], [-40, 100, 22]]],
    decks: PYRAMIDS.map(P => ({ k: 'pyr', x: P.x, z: P.z, b: P.b, H: P.H, h: SAND })), wood: () => 0,
    skin(x, z) { const o = hypot(x - POND[0], z - POND[1]); return o < 62 ? [smooth(60, 34, o) * .9, '#5f7038', smooth(66, 34, o), smooth(34, 62, o)] : [0, '#c6a06a', 1, 1]; },
  },
};

/** how high a deck lies at a point round the middle of its place, or far below when it is not there */
export function deckAt(G, x, z) {
  let h = -1e6; for (const D of G.decks) {
    const dx = x - D.x, dz = z - D.z;
    if (D.k === 'box') { const a = dx * D.c - dz * D.s, b = dx * D.s + dz * D.c; if (abs(a) <= D.hw && abs(b) <= D.hd) h = max(h, D.h1 === undefined ? D.h : lerp(D.h, D.h1, (b + D.hd) / (2 * D.hd))); }
    else if (D.k === 'disc') { if (dx * dx + dz * dz <= D.r * D.r) h = max(h, D.h); }
    else if (D.k === 'pyr') { const m = max(abs(dx), abs(dz)); if (m < D.b) h = max(h, D.h + D.H * (1 - m / D.b)); }
    else if (D.k === 'arc') { const a = D.side ? dz : dx, b = D.side ? dx : dz; if (abs(a) <= D.hw && abs(b) <= D.hd) h = max(h, D.h + D.up * cos(b / D.hd * Math.PI / 2) - 1.2 * smooth(D.hd - 2.2, D.hd, abs(b))); } // its ends run into the ground
    else if (D.k === 'helix') { const r = hypot(dx, dz); if (r > D.r - .2 && r <= D.r1) h = max(h, helixH(D, helixT(D, dx, dz))); }
    else if (D.k === 'bowl') { const e = hypot(dx / D.rx, dz / D.rz), r = hypot(dx, dz), k = r - r / (e || 1); if (e > 1 && k < D.wide && !(dx < 0 && abs(dz) < 4)) h = max(h, D.h + .6 + k / D.wide * D.up); }
  } return h;
}
/** how far up the winding stair a point is, 0 to 1 */
export const helixT = (D, dx, dz) => ((atan2(dx, dz) - D.a0) / TAU % 1 + 1) % 1;
/** how high the winding stair is there: it begins with a landing */
export const helixH = (D, t) => lerp(D.h0, D.h1, clamp((t - .04) / .92));
/** the height of the roof over a point, or 0 in the open */
export function roofAt(G, x, z) { for (const [a, b, c, d, H] of G.rooms) if (x > a && x < c && z > b && z < d) return G.floor + H; return 0; }
