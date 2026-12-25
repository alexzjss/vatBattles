// The places of the story in the Nation of Nature: where each one lies, how its ground is shaped and which of the stages of the chapters stand on it.
// Only numbers here: globe.js levels the ground and runs the roads, relive.js sets the stages themselves down on it, the task (combat/wild/task.js) begins the chapters.
// The Golden Cemetery and the old land lie in the middle; the story goes round them, some 2 to 3 km from one place to the next (author's choice).
//   at      metres, as in land.js (x east, z south)            flat    how far the ground is level round the middle; edge: where the wild land takes over again
//   doors   where the roads come in, round the middle           cold    how far the snow reaches
//   stages  [arena, x, z, turn, reach, o]: a stage of world/arenas.js, how much of it is kept round its own middle. o.lift: metres over the level ground; o.trees 0: without the trees that only closed the stage in; o.small: up to what size a piece is only drawn from near by
//   skin    the earth inside: how much grass, what colour, how far
//   chapter id of story/chapters.js begun there; start: where, round the middle    camp: the fire, round the middle, and which way one looks
import { smooth, lerp } from '../../core/math.js'; const SEA = 12.6; // as in globe.js
const { hypot, abs, max } = Math;
export const STORY = {
  // under the sea: only the way in is on land. The tunnel and the dome come later
  'N-27': { at: [1600, -1800], flat: 34, edge: 100, doors: [[0, 34]], stages: [], camp: [-12, 24, Math.PI], skin: [0, '#6c665f', 30], chapter: 'pro-shinkai', start: [0, 6] },
  'N-28': { at: [-100, -3050], flat: 70, edge: 190, doors: [[0, 64], [64, 0], [-64, 0]], stages: [['cidadeNorte', 0, 0, 0, 215]], camp: [13, 70, Math.PI], skin: [0, '#6e675e', 60], chapter: 'norte', start: [0, 8] },
  'N-25': { at: [-2200, -2800], flat: 44, edge: 330, h: 64, doors: [[0, 34]], stages: [['temploAr', 0, 0, 0, 62]], cold: 520, camp: [-9, 40, Math.PI], skin: [0, '#8d8a86', 40], chapter: 'sol', start: [0, 6] },
  'N-26': {
    at: [-2500, -500], flat: 74, edge: 150, doors: [[0, 74], [74, 0]], stages: [['pentagrama', 0, 34, 0, 34, { trees: 0 }], ['cemiterioFalso', 0, -40, 0, 46]], camp: [16, 80, Math.PI], skin: [.5, '#6a6f42', 74], chapter: 'vale', start: [0, 40],
    // cliffs all round it: only the roads get through
    shape: (x, z, h) => { const d = hypot(x, z); return h + 46 * smooth(105, 190, d) * smooth(330, 215, d); },
  },
  'N-29': { at: [-1250, 1750], flat: 62, edge: 170, doors: [[0, 44]], stages: [['distritoPecado', 0, 0, 0, 58, { small: 2.6 }]], cold: 420, camp: [11, 52, Math.PI], skin: [0, '#8d929a', 44], chapter: 'pecado', start: [0, 12], shape: (x, z, h) => abs(x) < 40 && z < -38 && z > -90 ? h + (-z - 38) * .25 * smooth(40, 26, abs(x)) * smooth(-90, -66, z) : h },
  'N-34': { at: [-1500, 1200], flat: 46, edge: 200, h: 46, doors: [[0, 40]], stages: [['mansaoYae', 0, 0, 0, 50]], cold: 420, skin: [0, '#8d929a', 40], camp: [-14, 44, Math.PI] },
  'N-30': { at: [-1000, 4000], flat: 62, edge: 150, doors: [[0, 60], [60, 0], [0, -60]], stages: [['vilaFantasma', 0, 0, 0, 46]], camp: [16, 58, Math.PI], skin: [.25, '#6b5c49', 48], chapter: 'serraria', start: [0, 14] },
  'N-31': {
    at: [850, 3500], flat: 30, edge: 90, h: 12.9, doors: [[0, 32], [0, -48]], stages: [['travessiaRio', 0, 0, 0, 44, { trees: 0 }]], skin: [.6, '#5b6a3c', 30], camp: [14, 38, Math.PI],
    // the river: it comes out of the wood on one side and goes back into it on the other
    shape: (x, z, h) => lerp(h, SEA - 3.2, smooth(3, 0, max(z - 15.5, -31 - z)) * smooth(420, 330, abs(x))), reach: 430,
    decks: [{ k: 'disc', x: 0, z: 0, r: 11.5, h: 12.9 }, { k: 'box', x: 0, z: 14.6, hw: 1.5, hd: 3.8, c: 1, s: 0, h: 12.95 }, { k: 'box', x: 0, z: -22, hw: 1.5, hd: 11.6, c: 1, s: 0, h: 12.95 }],
  },
  'N-32': { at: [1750, 1750], flat: 74, edge: 170, doors: [[0, 74]], stages: [['sanVenganza', 0, 20, 0, 48, { trees: 0 }], ['cemiterioVenganza', 0, -46, 0, 34, { trees: 0 }]], camp: [15, 72, Math.PI], skin: [.05, '#7d6a50', 74], chapter: 'venganza', start: [0, 28] },
  'N-33': { at: [2250, 700], flat: 34, edge: 110, doors: [[0, 32], [-32, 0]], stages: [['florestaGunnyrld', 0, 0, 0, 46]], skin: [1, '#5f7040', 34], camp: [-13, 32, Math.PI] },
};
/** the road of the story, in its order. mid: an inn stands halfway */
export const CHAIN = [['gate:2', 'N-28'], ['N-28', 'N-27'], ['N-28', 'N-25'], ['N-25', 'N-26'], ['N-26', 'N-34'], ['N-34', 'N-29'], ['N-29', 'N-30'], ['N-30', 'N-31'], ['N-31', 'N-32'], ['N-32', 'N-33'], ['N-33', 'gate:1'], ['N-27', 'gate:1'], ['gate:0', 'N-26'], ['gate:3', 'N-30']];
/** the bunker of the hunters lies under the old tree of the hunters' wood: it was there before */
export const BUNKER = 'N-35';
