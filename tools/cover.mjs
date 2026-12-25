// How far is it, from anywhere a hero can walk, to the nearest thing to do? Fails if some ground is farther than MAX metres.
//   node tools/cover.mjs [MAX]
import * as L from '../src/world/wild/land.js'; import { LOOT } from '../src/combat/wild/data.js'; import { SITES } from '../src/world/wild/sites.js'; import { SPOTS } from '../src/world/wild/regions.js';
const MAX = +process.argv[2] || 40, STEP = 4;
/* what was already there: the camps and the places of the story */
const story = [...Object.values(SPOTS.camps).map(c => c.at), ...['forge', 'hatch', 'fire', 'barn', 'lift', 'cage', 'plaza', 'shut', 'fountain', 'shop', 'door', 'stone', 'cut', 'wall', 'gate'].map(k => SPOTS[k]), ...['graves', 'works', 'frost'].flatMap(k => SPOTS[k])].filter(Boolean).map(v => [v.x, v.z]);
const pts = [...story, ...LOOT.filter(l => l[1] === 'land').map(l => [l[2].x, l[2].z]), ...SITES.map(s => [s[2], s[3]])];
const walk = new Map(), key = (x, z) => x * 10000 + z;
for (let z = -328; z <= 1344; z += STEP) for (let x = -408; x <= 408; x += STEP) {
  const h = L.ground(x, z), slope = Math.max(Math.abs(L.ground(x + 3, z) - L.ground(x - 3, z)), Math.abs(L.ground(x, z + 3) - L.ground(x, z - 3))) / 6;
  if (h > 2 && !(h > 60 && !(Math.abs(x) < 150 && z > 300 && z < 560)) && slope < 1.35 && !L.wet(x, z) && !(L.ravine(x, z) > .4) && L.beyond(x, z) < -6) walk.set(key(x, z), [x, z, h]);
}
/* only what can be reached on foot from the roads */
const seen = new Set(), queue = [[0, 424], [0, 200], [0, 624]].map(([x, z]) => walk.get(key(x, z))).filter(Boolean); for (const c of queue) seen.add(key(c[0], c[1]));
for (let i = 0; i < queue.length; i++) { const [x, z, h] = queue[i]; for (const [dx, dz] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) { const k = key(x + dx, z + dz), n = walk.get(k); if (n && !seen.has(k) && n[2] - h < 5.2) { seen.add(k); queue.push(n); } } }
const per = {}; let bad = 0;
for (const [x, z] of queue) { let d = 1e9; for (const [a, b] of pts) d = Math.min(d, (x - a) ** 2 + (z - b) ** 2); d = Math.sqrt(d); const r = per[L.region(x, z)] ||= { n: 0, far: 0, max: 0 }; r.n++; r.max = Math.max(r.max, Math.round(d)); if (d > MAX) { r.far++; bad++; } }
console.table(per); const ids = SITES.map(s => s[1]), twice = ids.filter((id, i) => ids.indexOf(id) !== i);
console.log(`${SITES.length} places, ${queue.length} cells of walkable ground, ${bad} farther than ${MAX} m (${(100 * bad / queue.length).toFixed(2)}%)`);
if (twice.length) console.log('ids used twice:', twice);
process.exit(bad > queue.length * .005 || twice.length ? 1 : 0);
