// The trees and the boulders keep clear of the secrets (world/wild/sites.js), so that they can be seen.
import { SITES, ROOM } from './sites.js'; import { ENTRIES } from './dungeons.js';
const CELL = 32, grid = new Map();
for (const [kind, , x, z] of [...SITES, ...ENTRIES]) { const r = ROOM[kind] ?? 11; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); } }
/** is (x, z) inside one of the clearings? */
export const cleared = (x, z) => !!grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL))?.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r);
