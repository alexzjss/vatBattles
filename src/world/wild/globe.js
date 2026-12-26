// The whole world of the story, in the same metres as the open land (land.js). The continents are the ones of the campaign map (story/geography.js) and every
// place of the atlas has a spot on them. Only numbers here: the streamed ground (outer.js) and the map (ui/tacmap) read it; land.js hands over to it past its own edges.
import { clamp, lerp, smooth } from '../../core/math.js'; import { vn, fbm, ridge } from './noise.js'; import { LANDS } from '../../story/geography.js'; import { LOCAIS, NACOES, ROTAS } from '../../story/atlas.js'; import { GREAT, deckAt, roofAt } from './great.js'; import { STORY, CHAIN, SIGHTS } from './story.js'; import { TERRAS, landAt, rise, chill, river, blend } from './lands.js';

/** metres to a degree of the campaign map, and the point of it that lies at x 0, z 440: the middle of the land that was already there */
export const DEG = 200, LON0 = -60, LAT0 = -14, MID = 440;
export const at = (lon, lat) => [(lon - LON0) * DEG, MID - (lat - LAT0) * DEG];
export const lonlat = (x, z) => [x / DEG + LON0, LAT0 - (z - MID) / DEG];
export const WORLD = { x0: at(-182, 0)[0], x1: at(182, 0)[0], z0: at(0, 84)[1], z1: at(0, -96)[1] };
/** the land that was already there (land.js): inside it nothing here applies */
export const RECT = { x0: -560, x1: 560, z0: -560, z1: 1440 };
export const outside = (x, z) => x < RECT.x0 || x > RECT.x1 || z < RECT.z0 || z > RECT.z1;
export const SEA = 12.6;

// ---- the coasts ----
export const CONTINENTS = Object.entries(LANDS).flatMap(([nation, polys]) => polys.map(q => { const p = q.map(([a, b]) => at(a, b)), X = p.map(v => v[0]), Z = p.map(v => v[1]); return { nation, p, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) }; }));
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[i], [bx, bz] = p[j]; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; };
/** how far inland a point is (less than 0: at sea), and whose shore is nearest */
function coast(x, z) {
  let d = 1e9, nation = '';
  for (const C of CONTINENTS) { const p = C.p; if (Math.max(C.x0 - x, x - C.x1, 0) ** 2 + Math.max(C.z0 - z, z - C.z1, 0) ** 2 >= d) continue; let q = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], ex = p[i][0] - ax, ez = p[i][1] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)); q = Math.min(q, (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2); }
    const here = inside(p, x, z); if (here) return { s: Math.sqrt(q), nation: C.nation }; if (q < d) { d = q; nation = C.nation; } }
  return { s: -Math.sqrt(d), nation };
}
// the coasts are measured once, on a coarse grid, and read back between its corners
const CG = 100, GW = Math.ceil((WORLD.x1 - WORLD.x0) / CG) + 1, GH = Math.ceil((WORLD.z1 - WORLD.z0) / CG) + 1;
// each corner the first time it is asked for, so that opening the game costs nothing
const S_ = new Float32Array(GW * GH).fill(NaN), N_ = new Array(GW * GH);
function corner(k) { if (Number.isNaN(S_[k])) { const c = coast(WORLD.x0 + k % GW * CG, WORLD.z0 + Math.floor(k / GW) * CG); S_[k] = c.s; N_[k] = c.nation; } return S_[k]; }
/** metres inland, ragged as a coast is */
export function inland(x, z) {
  const u = clamp((x - WORLD.x0) / CG, 0, GW - 1.001), v = clamp((z - WORLD.z0) / CG, 0, GH - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GW + i;
  return lerp(lerp(corner(k), corner(k + 1), a), lerp(corner(k + GW), corner(k + GW + 1), a), b) + (fbm(x * .0042 + 3, z * .0042) - .5) * 260 + (vn(x * .017, z * .017 + 3) - .5) * 44;
}
export function nationAt(x, z) { const k = Math.round(clamp((z - WORLD.z0) / CG, 0, GH - 1)) * GW + Math.round(clamp((x - WORLD.x0) / CG, 0, GW - 1)); corner(k); return N_[k]; }

// ---- where each place of the atlas lies ----
/** the part of the world each sheet of the atlas shows: [west, north, east, south] in degrees */
const SHEET = { kansas: [-114, 50, -88, 33], york: [-86, 54, -68, 40], norte: [-150, 69, -70, 53], fronteira: [-160, 66, -150, 60], agua: [68, 62, 142, 22], metal: [-6, 62, 48, 40], terra: [-12, 30, 40, -30], natureza: [-78, 10, -38, -52] };
/** the states are real ones */
const STATE = { 'V-E01': [-75, 42], 'V-E02': [-77.5, 40.6], 'V-E03': [-84.3, 39.3], 'V-E04': [-89.5, 39.5], 'V-E05': [-92, 45], 'V-E06': [-100, 47.5], 'V-E07': [-119, 37], 'V-E08': [-79.5, 35.6], 'V-E09': [-81.6, 28], 'V-E10': [-90.5, 32.5], 'V-E11': [-110, 47] };
/** places of the atlas that the open land already holds */
/** places that stand exactly here: the barrier's landing, on the east shore */
const FIXED = { 'N-01': [3760, 1450] };
const TIED = { 'N-04': [-260, 190], 'N-14': [-165, 715], 'N-24': [-330, -190], 'N-35': [80, 700] };
export const kindOf = nome => [['castle', /Castelo|Akademia|Domino/], ['tower', /Torre|Farol/], ['church', /Igreja|Capela|Basílica|Templo|Sanatório/], ['graves', /Cemitério|Funerária/], ['cave', /Caverna|Cavernas|Mina|Prisão|Bunker|Abrigo|Cripta/], ['lake', /Lago|Rio |Riacho|Poço|Água|Pântano/], ['forest', /Floresta|Carvalho/], ['peak', /Monte|Montanha|Penhasco|Atrocytus|Aurora/],
  ['arena', /Coliseu|Estádio|Arena/], ['port', /Porto|Praia|Barreira/], ['town', /Cidade|Vila|Distrito|Venganza|Rivervalley|Narkária|Hollow|Appel|York|Ohio|Carolina|Flórida|Illinois|Montana|Dakota|Wisconsin|Pensilvânia|Califórnia|Mississippi|Acampamentos/], ['house', /Casa|Cabana|Fazenda|Dojo|Rua|Hospital|Restaurant|Orfanato|Biblioteca|Fábrica|Pavilhão|Expresso|Base/]].find(([, r]) => r.test(nome))?.[0] || 'ruins';
const GAP = 430, clearOfOld = ([x, z], m = 330) => { if (x > RECT.x0 - m && x < RECT.x1 + m && z > RECT.z0 - m && z < RECT.z1 + m) { const d = [x - (RECT.x0 - m), RECT.x1 + m - x, z - (RECT.z0 - m), RECT.z1 + m - z], k = d.indexOf(Math.min(...d)); return k === 0 ? [RECT.x0 - m, z] : k === 1 ? [RECT.x1 + m, z] : k === 2 ? [x, RECT.z0 - m] : [x, RECT.z1 + m]; } return [x, z]; };
/** moved towards the middle of its continent until it stands well on dry land */
function ashore([x, z], nation) { const C = CONTINENTS.find(c => c.nation === nation).p, cx = C.reduce((a, p) => a + p[0], 0) / C.length, cz = C.reduce((a, p) => a + p[1], 0) / C.length; for (let i = 0; i < 60 && coast(x, z).s < 190; i++) { x = lerp(x, cx, .06); z = lerp(z, cz, .06); } return [x, z]; }
function place() {
  const L = LOCAIS.map(l => {
    const tied = TIED[l.cod]; if (tied) return { cod: l.cod, nome: l.nome, nacao: l.nacao, sub: l.sub, frase: l.frase, kind: kindOf(l.nome), x: tied[0], z: tied[1], old: 1 };
    const F = FIXED[l.cod]; if (F) return { cod: l.cod, nome: l.nome, nacao: l.nacao, sub: l.sub, frase: l.frase, kind: kindOf(l.nome), x: F[0], z: F[1], fixed: 1 };
    const T = STORY[l.cod]; if (T) return { cod: l.cod, nome: l.nome, nacao: l.nacao, sub: l.sub, frase: l.frase, kind: kindOf(l.nome), x: T.at[0], z: T.at[1], story: T };
    const Q = GREAT[l.cod]; if (Q) { const [x, z] = at(...Q.at); return { cod: l.cod, nome: l.nome, nacao: l.nacao, sub: l.sub, frase: l.frase, kind: Q.kind, x, z, great: Q }; }
    const S = SHEET[l.sub || l.nacao], [lon, lat] = STATE[l.cod] || [lerp(S[0], S[2], clamp(l.x / 100, .03, .97)), lerp(S[1], S[3], clamp(l.y / 100, .03, .97))], [x, z] = ashore(at(lon, lat), l.nacao);
    return { cod: l.cod, nome: l.nome, nacao: l.nacao, sub: l.sub, frase: l.frase, kind: kindOf(l.nome), x, z };
  });
  // nobody stands on top of another, nor on the old land
  for (let k = 0; k < 90; k++) for (const a of L) { if (a.old || a.great || a.story || a.fixed) continue; for (const b of L) { if (a === b) continue; const gap = Math.max(GAP, (b.great?.R || b.story?.edge || 0) + 130), dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d < gap) { const q = (gap - d) * .3 / (d || 1); a.x += (dx || 1) * q; a.z += dz * q; } } if (a.nacao === 'natureza') for (const { at: [u, v] } of Object.values(SIGHTS)) { const dx = a.x - u, dz = a.z - v, d = Math.hypot(dx, dz); if (d < 330) { a.x += (dx || 1) / (d || 1) * (330 - d) * .5; a.z += dz / (d || 1) * (330 - d) * .5; } } if (a.nacao === 'natureza') [a.x, a.z] = clearOfOld([a.x, a.z]); if (k % 6 === 5) [a.x, a.z] = ashore([a.x, a.z], a.nacao); }
  for (const a of L) if (!a.old && !a.story && !a.fixed && a.nacao === 'natureza') [a.x, a.z] = clearOfOld([a.x, a.z]);
  return L;
}
export const PLACES = place();
/** what is met halfway along the roads of the story (story.js): not a place of the atlas, but the ground is level there and it has a name */
export const MARKS = Object.values(SIGHTS).map(S => ({ cod: S.cod, nome: S.name, nacao: 'natureza', kind: 'sight', x: S.at[0], z: S.at[1], sight: S }));
export const placeOf = cod => PLACES.find(p => p.cod === cod) || MARKS.find(p => p.cod === cod);

// ---- the height of the ground ----
/** mountains of each nation: how high, and how much of it they take */
const HIGH = { vento: [70, .56], metal: [52, .58], agua: [66, .55], terra: [58, .57], natureza: [46, .60], fogo: [80, .52], gelo: [62, .55] };
function wild(x, z, free = 1) {
  const s = inland(x, z); if (s < 0) return SEA - 1.6 - Math.min(13, -s * .05);
  const id = nationAt(x, z); if (id === 'natureza') return lerp(SEA - 1.4, rise(x, z, s, free), smooth(0, 60, s));
  const [top, edge] = HIGH[id] || HIGH.natureza, m = smooth(edge, edge + .17, fbm(x * .0013 + 41, z * .0013 + 7));
  let h = SEA + 3.4 + (fbm(x * .011 + 9, z * .011) - .5) * 9 + (fbm(x * .04, z * .04 + 5) - .5) * 2.6; if (m) h += m * top * (.25 + 1.5 * ridge(x * .0075 + 11, z * .0075));
  return lerp(SEA - 1.4, h, smooth(0, 80, s));
}
/** the same, levelled where something stands */
export function height(x, z) {
  const N = nearby(x, z); let free = 1; for (const p of N) if (p.sight) free = Math.min(free, smooth(p.sight.flat + 30, 260, Math.hypot(x - p.x, z - p.z))); else if (p.nacao === 'natureza' && !p.old && !p.story && !p.great) free = Math.min(free, smooth(100, 360, Math.hypot(x - p.x, z - p.z)));
  let h = wild(x, z, free); for (const p of N) { const d = Math.hypot(x - p.x, z - p.z); if (p.old) continue; if (p.sight) { const f = p.sight.flat; if (d < f + 42) h = lerp(h, p.h, smooth(f + 42, f, d)); continue; } if (p.great) { if (d < p.great.R) h = p.great.shape(x - p.x, z - p.z, h); continue; } const T = p.story; if (T) { if (d < T.edge) h = lerp(h, p.h, smooth(T.edge, T.flat, d)); if (T.shape) h = T.shape(x - p.x, z - p.z, h); continue; } if (d < 105) h = lerp(h, p.h, smooth(105, 46, d)); if (p.kind === 'lake') h = lerp(h, SEA - 2.6, smooth(30, 14, Math.hypot(x - p.x - 52, z - p.z + 24) + (vn(x * .1, z * .1) - .5) * 8)); }
  return h;
}
// places by cell, so that only the near ones are asked
const BIG = 256, cells = new Map(), cell = (i, j) => i * 8192 + j;
for (const p of [...PLACES, ...MARKS]) { const e = p.great ? p.great.R + 10 : p.story ? Math.max(p.story.edge, p.story.reach || 340) + 10 : p.sight ? 270 : p.nacao === 'natureza' ? 370 : 150; p.h = p.great ? p.great.h : p.story?.h ? p.story.h : clamp(wild(p.x, p.z, 0), SEA + 3, 44); for (let i = Math.floor((p.x - e) / BIG); i <= Math.floor((p.x + e) / BIG); i++) for (let j = Math.floor((p.z - e) / BIG); j <= Math.floor((p.z + e) / BIG); j++) { const k = cell(i, j); (cells.get(k) || cells.set(k, []).get(k)).push(p); } }
export const nearby = (x, z) => cells.get(cell(Math.floor(x / BIG), Math.floor(z / BIG))) || [];
/** the place a point belongs to, if it is at one */
export const spotAt = (x, z, r = 100) => { let best, k = 1; for (const p of nearby(x, z)) { if (p.old) continue; const q = Math.hypot(x - p.x, z - p.z) / (p.great ? p.great.near : p.story ? p.story.flat + 40 : p.sight ? p.sight.flat + 22 : r); if (q < k) { k = q; best = p; } } return best; };
/** the great place whose ground a point is on (great.js) */
export const greatAt = (x, z) => { let best, k = 1; for (const p of nearby(x, z)) if (p.great) { const q = Math.hypot(x - p.x, z - p.z) / p.great.R; if (q < k) { k = q; best = p; } } return best; };
/** the built floor over a point, far below where there is none; and the roof over it, 0 in the open */
export const deck = (x, z) => { let h = -1e6; for (const p of nearby(x, z)) { const G = p.great || p.story; if (G?.decks?.length) h = Math.max(h, deckAt(G, x - p.x, z - p.z)); } const B = spans.get(cell(Math.floor(x / BIG), Math.floor(z / BIG))); if (B) for (const b of B) h = Math.max(h, deckAt(b, x - b.x, z - b.z)); return h; };
/** the face of a pyramid there: the camera must not go into it */
export const steep = (x, z) => { let h = -1e6; for (const p of nearby(x, z)) for (const D of p.great?.decks || []) if (D.k === 'pyr') { const u = Math.max(Math.abs(x - p.x - D.x), Math.abs(z - p.z - D.z)); if (u < D.b) h = Math.max(h, D.h + D.H * (1 - u / D.b)); } return h; };
export const roof = (x, z) => { for (const p of nearby(x, z)) if (p.great?.rooms.length) { const h = roofAt(p.great, x - p.x, z - p.z); if (h) return h; } return 0; };

// ---- the ports, one for each nation the routes of the atlas reach ----
const OPEN = NACOES.filter(n => !n.fechada).map(n => n.id);
export const SAIL = OPEN.map(id => ({ id, to: [...new Set(ROTAS.filter(r => r.meio !== 'portal' && r.meio !== 'estreito' && (r.de === id || r.para === id)).map(r => r.de === id ? r.para : r.de))].filter(k => OPEN.includes(k)) }));
const WHARF = { natureza: [-37, -9], vento: [-77, 34], terra: [-14, 14], metal: [-8, 40], agua: [70, 24] };
export const PORTS = Object.fromEntries(Object.entries(WHARF).map(([id, ll]) => { let [x, z] = ashore(at(...ll), id); for (const p of PLACES) if (Math.hypot(x - p.x, z - p.z) < 220) z += 260; [x, z] = ashore([x, z], id); return [id, { id, x, z, h: clamp(wild(x, z), SEA + 2, 26) }]; }));

// ---- the roads: in each nation the fewest that join every place, the port and the ways out of the old land ----
/** where the roads of the old land leave it: [its last point inside, the point on its edge] as [x, z, h] */
export const GATES = [
  [[-260, 150, 16], [-410, 118, 17], [-560, 96, 18]], [[300, 30, 24], [430, 44, 22], [560, 52, 20]], [[0, -272, 16], [14, -410, 18], [6, -560, 19]], [[66, 1270, 14], [44, 1360, 15], [52, 1440, 16]],
];
export const ROADS = PLACES.filter(p => p.great).flatMap(p => p.great.roads.map(l => ({ w: p.cod === 'M-05' ? 2.2 : 3.2, p: l.map(([x, z, h]) => [x + p.x, z + p.z, h]) })));
/** the roads of a nation go round its great places: no point, and no stretch between two, comes nearer than their core */
function round(P) {
  for (const g of PLACES) { const c = g.great?.core; if (!c) continue; const out = ([x, z, h]) => { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz) || 1; return d < c ? [g.x + dx / d * (c + 14), g.z + dz / d * (c + 14), h] : [x, z, h]; };
    for (let i = 1; i < P.length - 1; i++) P[i] = out(P[i]);
    for (let k = 0; k < 5; k++) for (let i = P.length - 1; i > 0; i--) { const [ax, az, ah] = P[i - 1], [bx, bz, bh] = P[i], ex = bx - ax, ez = bz - az, t = clamp(((g.x - ax) * ex + (g.z - az) * ez) / (ex * ex + ez * ez || 1)), q = [ax + ex * t, az + ez * t, lerp(ah, bh, t)]; if (t > .02 && t < .98 && Math.hypot(q[0] - g.x, q[1] - g.z) < c - 4) P.splice(i, 0, out(q)); } }
  return P;
}
/** the bridges: where a road meets a river. x, z: the middle; yaw: along the road; l: its length; h: its floor */
export const BRIDGES = []; const spans = new Map();
/** cuts a road where it crosses a river: two points at the banks, high enough, and between them no ground is raised */
function bridge(P) {
  const Q = [P[0]]; let on = null, was = P[0];
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 3));
    for (let k = 1; k <= n; k++) { const t = k / n, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], R = river(q[0], q[1]), over = R.d < R.w + 9 && outside(q[0], q[1]) && !nearby(q[0], q[1]).some(p => p.story && Math.hypot(p.x - q[0], p.z - q[1]) < p.story.edge); if (over && !on) { on = was; while (Q.length > 1 && Math.hypot(Q.at(-1)[0] - on[0], Q.at(-1)[1] - on[1]) < 16) Q.pop(); } else if (!over && on) { const h = Math.max(SEA + 4.6, Math.min(on[2], q[2], SEA + 7)), A = [on[0], on[1], h, 1], B = [q[0], q[1], h]; Q.push(A, B); BRIDGES.push({ x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, h, l: Math.hypot(B[0] - A[0], B[1] - A[1]), yaw: Math.atan2(B[0] - A[0], B[1] - A[1]) }); on = null; } was = q; }
    if (!on && (i === P.length - 1 || Math.hypot(Q.at(-1)[0] - b[0], Q.at(-1)[1] - b[1]) > 16)) Q.push(b); }
  if (on) Q.push(P.at(-1)); return Q;
}
/** via: the bends it takes. The way winds in long curves, then in short ones, and never climbs steeper than a cart can follow */
function link(a, b, via = []) {
  const K = [a, ...via.map(([x, z]) => [x, z, clamp(height(x, z), SEA + 1.6, 60)]), b], L = K.slice(1).map((q, i) => Math.hypot(q[0] - K[i][0], q[1] - K[i][1])), l = L.reduce((p, q) => p + q, 0), story = via.length > 0, p = [];
  const at_ = (i, t) => { const q = k => K[clamp(k, 0, K.length - 1)], p0 = q(i - 1), p1 = q(i), p2 = q(i + 1), p3 = q(i + 2), c = n => p1[n] + .5 * t * (p2[n] - p0[n] + t * (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n] + t * (3 * (p1[n] - p2[n]) + p3[n] - p0[n]))); return K.length > 2 ? [c(0), c(1)] : [lerp(p1[0], p2[0], t), lerp(p1[1], p2[1], t)]; };
  let s = 0; for (let i = 0; i < L.length; i++) { const n = Math.max(1, Math.round(L[i] / (story ? 55 : 80))); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, far = s + L[i] * t, [x, z] = at_(i, t), [u, v] = at_(i, Math.min(1, t + .02)), [u0, v0] = at_(i, Math.max(0, t - .02)), m = Math.hypot(u - u0, v - v0) || 1, edge = smooth(0, 240, far) * smooth(0, 240, l - far) * (i && k === 0 ? 0 : 1);
    const w = edge * ((fbm(a[0] * .01 + far * .0045, a[1] * .01) - .47) * Math.min(story ? 330 : 220, l * .3) + (vn(far * .011 + a[0], a[1] * .1) - .5) * 46) * (via.length ? smooth(0, 150, Math.min(...via.map(q => Math.hypot(q[0] - x, q[1] - z)))) : 1), end = far < .01 || far > l - .01, q = end ? [x, z] : clearOfOld([x - (v - v0) / m * w, z + (u - u0) / m * w], 150); p.push([...q, 0]); } s += L[i]; }
  const n = p.length - 1; p[0][2] = a[2]; p[n][2] = b[2]; for (let i = 1; i < n; i++) p[i][2] = clamp(height(p[i][0], p[i][1]), SEA + 1.6, 96);
  for (let k = 0; k < 7; k++) for (let i = 1; i < n; i++) p[i][2] = lerp(p[i][2], (p[i - 1][2] + p[i + 1][2]) / 2, .6);
  for (let k = 0; k < 3; k++) { for (let i = 1; i < n; i++) p[i][2] = Math.min(p[i][2], p[i - 1][2] + .2 * Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); for (let i = n - 1; i > 0; i--) p[i][2] = Math.min(p[i][2], p[i + 1][2] + .2 * Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1])); }
  const was = p.length, q = round(p); if (q.length !== was) for (let i = 1; i < q.length - 1; i++) q[i][2] = clamp(height(q[i][0], q[i][1]), SEA + 1.6, 40);
  ROADS.push({ w: 3.2, p: nationAt(a[0], a[1]) === 'natureza' ? bridge(q) : q });
}
/** how much a way between two points is disliked: its length, with the sea and the old land to be gone round */
function toll(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); let k = 0; for (let i = 1; i < 12; i++) { const x = lerp(a[0], b[0], i / 12), z = lerp(a[1], b[1], i / 12); if (!outside(x, z)) k += 2; else if (inland(x, z) < 30) k += 1; } return l * (1 + k * .5); }
const doorsOf = p => p.sight ? [[p.x + 8, p.z + 21, p.h]] : p.story ? p.story.doors.map(([x, z]) => [p.x + x, p.z + z, p.h]) : p.great ? [[p.x + p.great.gate[0], p.z + p.great.gate[1], p.h]] : [[p.x, p.z, p.h]];
/** the roads of the story, laid first: [from, to, the points]. Of several doors, the one that looks towards the road */
export const WAYS = CHAIN.map(([a, b, via]) => {
  const ends = k => k.startsWith('gate:') ? [GATES[+k.slice(5)].at(-1)] : doorsOf(placeOf(k)); let best; for (const u of ends(a)) for (const v of ends(b)) { const c = Math.hypot(u[0] - via[0][0], u[1] - via[0][1]) + Math.hypot(v[0] - via.at(-1)[0], v[1] - via.at(-1)[1]); if (!best || c < best.c) best = { u, v, c }; }
  link(best.u, best.v, via); return { a, b, p: ROADS.at(-1).p };
});
// a path from the nearest bend to each sight
for (const p of MARKS) { let b, d = 1e9; for (const W of WAYS) for (const q of W.p) { const l = Math.hypot(q[0] - p.x, q[1] - p.z); if (l < d) { d = l; b = q; } } const e = doorsOf(p)[0]; if (Math.hypot(b[0] - e[0], b[1] - e[1]) > 6) ROADS.push({ w: 2, p: [b.slice(0, 3), e] }); }
// inside a place of the story each door leads to its middle
for (const p of PLACES) if (p.story) for (const [x, z] of p.story.doors) ROADS.push({ w: 2.8, p: [[p.x + x, p.z + z, p.h], [p.x + x * .3, p.z + z * .3, p.h]] });
for (const id of OPEN) {
  const nodes = [...PLACES.filter(p => p.nacao === id && !p.old && !p.story).map(p => doorsOf(p)[0]), ...(PORTS[id] ? [[PORTS[id].x, PORTS[id].z, PORTS[id].h]] : [])], tree = [], rest = nodes.slice();
  // the lesser places hang on what is already there: the ways out of the old land and the road of the story, at every tenth of its points
  if (id === 'natureza') { for (const g of GATES) tree.push(g[g.length - 1]); for (const W of WAYS) W.p.forEach((q, i) => { if (i % 6 === 3 && i < W.p.length - 2) tree.push(q); }); } else tree.push(rest.shift());
  while (rest.length) { let best; for (const a of tree) for (const b of rest) { const c = Math.hypot(a[0] - b[0], a[1] - b[1]) > (best?.c ?? 1e9) ? 1e9 : toll(a, b); if (!best || c < best.c) best = { a, b, c }; } link(best.a, best.b); tree.push(rest.splice(rest.indexOf(best.b), 1)[0]); }
}
const R_CELL = 128, lanes = new Map();
for (const R of ROADS) for (let i = 1; i < R.p.length; i++) { const a = R.p[i - 1], b = R.p[i]; for (let u = Math.floor((Math.min(a[0], b[0]) - 32) / R_CELL); u <= Math.floor((Math.max(a[0], b[0]) + 32) / R_CELL); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - 32) / R_CELL); v <= Math.floor((Math.max(a[1], b[1]) + 32) / R_CELL); v++) { const k = cell(u, v); (lanes.get(k) || lanes.set(k, []).get(k)).push([a, b, R.w]); } }
for (const B of BRIDGES) { B.decks = [{ k: 'box', x: 0, z: 0, hw: 2.7, hd: B.l / 2 + 1.5, c: Math.cos(B.yaw), s: Math.sin(B.yaw), h: B.h }]; for (let i = Math.floor((B.x - 60) / BIG); i <= Math.floor((B.x + 60) / BIG); i++) for (let j = Math.floor((B.z - 60) / BIG); j <= Math.floor((B.z + 60) / BIG); j++) { const k = cell(i, j); (spans.get(k) || spans.set(k, []).get(k)).push(B); } }
/** the nearest road out here: how far, how high it lies there, how wide, and whether it is a bridge. Past a couple of dozen metres it may answer that there is none */
export function road(x, z) {
  let d = 1e9, h = 0, w = 0, over = 0; for (const [[ax, az, ah, up], [bx, bz, bh], wide] of lanes.get(cell(Math.floor(x / R_CELL), Math.floor(z / R_CELL))) || []) { const ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)), q = Math.hypot(x - ax - ex * t, z - az - ez * t); if (q < d) { d = q; h = lerp(ah, bh, t); w = wide; over = up || 0; } }
  return { d, h, w, over };
}
// ---- what grows and falls out here ----
/** the fire in the Mountain of the Forge: no snow lies in its crater, nor on the way into it */
export const heat = (x, z) => { const g = greatAt(x, z); return g?.great.heat ? g.great.heat(x - g.x, z - g.z) : 0; };
/** the cleared ground of a great place: no tree or stone comes there by chance */
export const kept = (x, z) => { const g = greatAt(x, z); return !!g && Math.hypot(x - g.x, z - g.z) < g.great.R * .85; };
const SNOWY = PLACES.filter(p => p.story?.cold);
export const cold = (x, z) => { const n = nationAt(x, z), [, lat] = lonlat(x, z); if (n === 'metal' && lat > 58) return smooth(52, 60, lat + (fbm(x * .004, z * .004) - .5) * 9) * (1 - heat(x, z)); if (n === 'natureza') { let k = chill(x, z); for (const p of SNOWY) k = Math.max(k, smooth(p.story.cold * 1.5, p.story.cold * .25, Math.hypot(x - p.x, z - p.z) + (fbm(x * .0035, z * .0035) - .5) * 640 + (fbm(x * .016 + 3, z * .016) - .5) * 170)); return k; } return n === 'gelo' ? 1 : n === 'fogo' || n === 'terra' ? 0 : smooth(52, 60, lat + (fbm(x * .004, z * .004) - .5) * 9); };
/** how thick the wood of each nation stands, at most */
const WOODS = { vento: .5, metal: .85, agua: .7, terra: .16, natureza: 1, fogo: .12, gelo: .05 };
export function wood(x, z) {
  if (inland(x, z) < 45) return 0; const g = greatAt(x, z); if (g) { const d = Math.hypot(x - g.x, z - g.z), R = g.great.R, own = g.great.wood(x - g.x, z - g.z); if (d < R * .85) return own; }
  const l = landOf(x, z), k = smooth(l ? .40 : .50, .66, fbm(x * .006 + 31, z * .006 + 2)) * (l ? blend(x, z, T => T.tree[1]) * 1.25 : WOODS[nationAt(x, z)] ?? .5), p = spotAt(x, z, 200); if (p?.sight) return k * smooth(p.sight.flat - 4, p.sight.flat + 22, Math.hypot(x - p.x, z - p.z)); if (p?.story) return k * smooth(p.story.flat - 6, p.story.flat + 30, Math.hypot(x - p.x, z - p.z));
  return p && !p.great ? p.kind === 'forest' ? Math.max(k, .8) * smooth(40, 70, Math.hypot(x - p.x, z - p.z)) : k * smooth(70, 150, Math.hypot(x - p.x, z - p.z)) : k;
}
/** which land of the Nation of Nature a point is in, or nothing (lands.js) */
export const landOf = (x, z) => outside(x, z) && nationAt(x, z) === 'natureza' ? landAt(x, z).a : null;
export { blend, lot, river } from './lands.js';
/** the old wood round Akademia: firs among the broad crowns, and taller than anywhere */
export const old = (x, z) => { const g = greatAt(x, z); return !!g && (g.cod === 'M-04' || g.cod === 'M-05'); };
export const NATION = Object.fromEntries(NACOES.map(n => [n.id, n]));
export const NAMES = { sea: 'O Mar', ...Object.fromEntries(NACOES.map(n => ['g_' + n.id, n.nome])), ...Object.fromEntries(Object.entries(TERRAS).map(([k, l]) => ['l_' + k, l.name])), ...Object.fromEntries([...PLACES, ...MARKS].map(p => ['g:' + p.cod, p.nome])), ...Object.fromEntries(Object.keys(PORTS).map(k => ['p:' + k, 'Porto da ' + NATION[k].nome])) };
export function region(x, z) { const p = spotAt(x, z); if (p) return 'g:' + p.cod; for (const k in PORTS) if (Math.hypot(x - PORTS[k].x, z - PORTS[k].z) < 90) return 'p:' + k; if (inland(x, z) < -20) return 'sea'; const l = landOf(x, z); return l ? 'l_' + l : 'g_' + nationAt(x, z); }
