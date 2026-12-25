// What stands along the long roads of the story: an inn's fire halfway, and what is met before and after it. All of it comes from the roads themselves (globe.js), so that a road that moves takes its things along.
import { WAYS, MARKS, BRIDGES, nearby, road, height, SEA } from './globe.js';
const INNS = { 'gate:2N-28': 'Pouso do Norte', 'N-28N-27': 'Pouso da Costa', 'N-28N-25': 'Pouso da Serra Branca', 'N-25N-26': 'Pouso do Desfiladeiro', 'N-26N-34': 'Pouso dos Pinheiros', 'N-29N-30': 'Pouso do Lenhador', 'N-30N-31': 'Pouso das Tábuas', 'N-31N-32': 'Pouso dos Ladrilhos', 'N-32N-33': 'Pouso do Sino Rachado', 'N-33gate:1': 'Pouso do Leste', 'N-27gate:1': 'Pouso da Maresia', 'gate:0N-26': 'Pouso do Poente', 'gate:3N-30': 'Pouso do Sul', 'N-30S-fim': 'Pouso do Fim' };
/** a point of a road: k of its length from its start, `side` metres to its right. yaw: which way it runs */
export function along(W, k, side = 0) {
  const P = W.p; let L = 0; const D = P.slice(1).map((b, i) => { const l = Math.hypot(b[0] - P[i][0], b[1] - P[i][1]); L += l; return l; }); let s = L * k, i = 0; while (i < D.length - 1 && s > D[i]) s -= D[i++];
  const a = P[i], b = P[i + 1], t = s / D[i], dx = (b[0] - a[0]) / D[i], dz = (b[1] - a[1]) / D[i]; return { x: a[0] + (b[0] - a[0]) * t - dz * side, z: a[1] + (b[1] - a[1]) * t + dx * side, yaw: Math.atan2(dx, dz), l: L };
}
/** where an inn stands: near the middle of its road, on dry and level ground, clear of the sight and of any bridge */
function berth(W) {
  let best, worst = 1e9; for (let i = 0; i < 25; i++) { const k = .5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .016, q = along(W, k, 11), far = [0, 1, 2, 3, 4, 5].map(j => height(q.x + 14 * Math.sin(j), q.z + 14 * Math.cos(j))), c = (Math.max(...far) - Math.min(...far)) * 3 + Math.abs(k - .5) * 60 + (Math.min(...far) < SEA + 1.5 ? 90 : 0) + (MARKS.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 150) ? 60 : 0) + (BRIDGES.some(b => Math.hypot(b.x - q.x, b.z - q.z) < 60) ? 80 : 0) + (nearby(q.x, q.z).some(p => !p.sight && Math.hypot(p.x - q.x, p.z - q.z) < 130) ? 40 : 0); if (c < worst) { worst = c; best = q; } } return best;
}
/** the inns: every road of the story has one halfway */
let inns; export const waymarks = () => inns ||= WAYS.filter(W => INNS[W.a + W.b]).map(W => { const q = berth(W); return { id: 'way_' + W.a.replace(':', '') + '_' + W.b.replace(':', ''), name: INNS[W.a + W.b], x: q.x, z: q.z, yaw: q.yaw, W }; });
/** a post at every place where the roads of the story part or end: which way each goes, and what it is called there */
let posts; export function signs() {
  if (posts) return posts; const at = new Map();
  for (const W of WAYS) for (const [end, other] of [[0, W.b], [1, W.a]]) { const P = W.p, p = end ? P.at(-1) : P[0], k = Math.round(p[0]) + ',' + Math.round(p[1]); const q = along(W, end ? 1 - 60 / along(W, 0).l : 60 / along(W, 0).l); if (!at.has(k)) at.set(k, { key: 'sign:' + k, x: 0, z: 0, p, arms: [] }); at.get(k).arms.push({ yaw: Math.atan2(q.x - p[0], q.z - p[1]), to: other }); }
  // beside the road, on the side where fewest of its arms go
  return posts = [...at.values()].map(o => { const a = o.arms[0].yaw + Math.PI / 2; return { ...o, x: o.p[0] + Math.sin(a) * 5.2, z: o.p[1] + Math.cos(a) * 5.2 }; });
}
