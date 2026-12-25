// The places under the land: rooms and ways between them, doors that open when the room's riddle gives way, and at the end what was kept there.
// The data is here (DUNGEONS); the riddles in the rooms are the open world's own (combat/wild/secrets.js).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, rng, TAU } from '../../core/math.js'; import { prep, LIT_ADD } from '../../render/cel.js'; import { PLACE } from './land.js'; import { M4, box, cyl, ball, bar, gear, crag, IRON, STONE, DK } from './parts.js'; import { hall, cage, shutter } from '../bunker.js';

const pal = (sun, shade, deep, rim, fog, top, hor) => ({ sun, shade, deep, rim, fog, top, hor, ca: top, cb: hor, out: 1 });
const rect = (x, z, hw, hd) => ({ x, z, pts: [[x - hw, z - hd], [x + hw, z - hd], [x + hw, z + hd], [x - hw, z + hd]] });
const R23 = 23.5, dodeca = { x: 0, z: 0, bare: true, pts: Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU + Math.PI / 12, r = R23 / Math.cos(Math.PI / 12); return [Math.sin(a) * r, Math.cos(a) * r]; }) };
/* a straight run of rooms to the north, each shut off from the next by a door */
const run = (ids, w = 3) => ({ rooms: [rect(0, 0, 8, 8), ...ids.flatMap((_, i) => [rect(0, -13 - i * 32, w, 7), rect(0, -30 - i * 32, 12, 12)]), rect(0, -13 - ids.length * 32, w, 7), rect(0, -26 - ids.length * 32, 8, 8)], doors: ids.map((id, i) => ({ x: 0, z: -45 - i * 32, hw: w, needs: [id] })), mid: i => -30 - i * 32, end: -26 - ids.length * 32 });
const short = (riddles, prize, ids = riddles.map(r => r[1])) => { const R = run(ids); return { rooms: R.rooms, doors: R.doors, start: V(0, 0, 3), out: V(0, 0, 6.5), sites: [...riddles.map(([kind, id, o, dz = 0], i) => [kind, id, 0, R.mid(i) + dz, o]), ['prize', prize.id, 0, R.end, { give: prize.give }]] }; };

/* past the Well's chest, where the boots lay: a room with deep water and a grate that reaches down to it. z from the south ledge (z1) to the north one (z0) */
export const POOL = { x: 10, z0: -157, z1: -142, grate: -149.5, deep: 3.2, float: 1.15, ramp: 1.6 };
const flooded = D => ({ ...D, pool: POOL, rooms: [...D.rooms, rect(0, -134, 3, 4), rect(0, -150, 10, 12)], doors: [...D.doors, { x: 0, z: -130, hw: 3, needs: ['p_prizec'] }], sites: [...D.sites, ['sluice', 'p_sluice', 0, -150, { give: { mats: { steel: 4, frost: 2 }, souls: 400 } }]] });

/* past the Engine House's chest, where the spool lay: a hall cut in two by a wall that does not reach the far side */
const wired = D => ({ ...D, rooms: [...D.rooms, rect(0, -134, 3, 4), rect(0, -150, 10, 12)], doors: [...D.doors, { x: 0, z: -130, hw: 3, needs: ['m_prizec'] }], sites: [...D.sites, ['relay', 'm_relay', 0, -150, { give: { mats: { amber: 1, steel: 4 }, souls: 400 } }]] });

export const DUNGEONS = {
  // the hunters' bunker as it stood before Ômega: the vault shut, the cages whole. Three locks open the vault
  d_bunker: {
    name: 'O Bunker dos Caçadores', sub: 'Como era antes', H: 11.8, start: V(0, 0, 35), out: V(0, 0, 38.5), big: 1,
    look: { wall: '#9a8a6c', floor: '#564a3a', trim: '#2c3630', flame: 'fire' }, light: pal([1.08, .90, .68], [.44, .36, .35], [.23, .18, .20], [1.3, .98, .66], [.050, .038, .028], [.012, .009, .007], [.030, .022, .015]), fog: [14, 90, .95],
    rooms: [dodeca, rect(0, 31, 6.3, 9), rect(-30, 0, 8, 6.3), rect(-46, 0, 12, 12), rect(30, 0, 8, 6.3), rect(46, 0, 12, 12), rect(0, -28, 3.9, 7), rect(0, -46, 12, 12)],
    doors: [{ x: 0, z: -23.6, hw: 3.9, needs: ['b_levers', 'b_statues', 'b_bells'], vault: 1 }],
    sites: [['levers', 'b_levers', -46, -2], ['statues', 'b_statues', 46, 1.5], ['bells', 'b_bells', 0, 0, { give: { mats: { amber: 2 }, souls: 200 } }], ['prize', 'b_prize', 0, -48, { give: { seed: 1, pts: 3, mats: { amber: 3, steel: 6 }, souls: 1500 } }]],
    foes: [[-46, 6, ['w_hollow', 'w_hollow']], [46, 7, ['w_wraith', 'w_hollow']]],
  },
  // under the Golden Cemetery: the graves first, then the voices, then the watchers. Where the lantern was laid, and past it a room that asks for it
  d_cata: (() => {
    const D = short([['tombs', 'c_tombs'], ['stones', 'c_stones', { song: [2, 4, 0, 3, 1] }], ['statues', 'c_statues', {}, 1.5]], { id: 'c_prize', give: { item: 'lampiao', seed: 1, pts: 2, mats: { bone: 6 }, souls: 900 } });
    return { name: 'As Catacumbas', sub: 'Sob o cemitério dourado', H: 7, look: { wall: '#6e6458', floor: '#544a42', trim: '#3c342e', flame: 'fire', bones: 1 }, light: pal([1.05, .82, .56], [.40, .31, .30], [.20, .15, .17], [1.3, .9, .5], [.045, .032, .024], [.012, .008, .006], [.03, .02, .014]), fog: [10, 60, .96], ...D,
      rooms: [...D.rooms, rect(0, -137, 3, 7), rect(0, -158, 12, 14), rect(0, -175, 3, 3), rect(0, -184, 8, 6)],
      doors: [...D.doors, { x: 0, z: -130.2, hw: 3, needs: ['c_prize'] }, { x: 0, z: -173, hw: 3, needs: ['c_lever'] }],
      sites: [...D.sites, ['pit', 'c_pit', 0, -156.5], ['ghostlever', 'c_lever', -9, -168, { gate: -173 }], ['prize', 'c_deep', 0, -186, { give: { pts: 2, mats: { bone: 5, amber: 2 }, souls: 600 } }]],
      foes: [[0, -36, ['w_hollow', 'w_hollow']], [0, -98, ['w_hollow', 'w_wraith', 'w_wraith']]],
    };
  })(),
  // down the well of the farm: rust, a thing hung too high, a block to be set
  d_well: {
    name: 'O Fundo do Poço', sub: 'A água foi embora', H: 7, look: { wall: '#4e5a50', floor: '#38423c', trim: '#2a322e', flame: 'green', wet: 1 }, light: pal([.84, 1.12, .98], [.36, .50, .49], [.19, .28, .30], [.8, 1.3, 1.0], [.022, .040, .036], [.005, .012, .012], [.015, .03, .027]), fog: [9, 55, .96],
    ...flooded(short([['chain', 'p_chain'], ['hang', 'p_hang'], ['blocks', 'p_blocks']], { id: 'p_prize', give: { item: 'botas', piece: 1, pts: 1, mats: { steel: 4 }, souls: 500 } })),
    foes: [[0, -68, ['w_wraith', 'w_wraith']]],
  },
  // the engine house under Castle Salazar
  d_engine: {
    name: 'A Casa das Máquinas', sub: 'Dois andares abaixo do que construíram', H: 7, look: { wall: '#5a4e46', floor: '#43403e', trim: '#8a6a3a', flame: 'fire', gears: 1 }, light: pal([1.2, .92, .62], [.43, .39, .42], [.23, .21, .25], [1.4, .9, .4], [.040, .028, .022], [.01, .007, .006], [.028, .018, .012]), fog: [10, 60, .96],
    ...wired(short([['conductor', 'm_cond'], ['levers', 'm_levers'], ['tombs', 'm_tombs']], { id: 'm_prize', give: { item: 'carretel', piece: 1, pts: 2, mats: { amber: 3 }, souls: 700 } })),
    foes: [[0, -36, ['w_hollow', 'w_hollow']], [0, -100, ['w_hollow', 'w_hollow', 'w_wraith']]],
  },
  // the cave in the ice of the White Slopes
  d_ice: {
    name: 'A Gruta de Gelo', sub: 'O frio guarda o que pega', H: 7, look: { wall: '#7d98ae', floor: '#93a8ba', trim: '#4c6c88', flame: 'violet', ice: 1 }, light: pal([.56, .68, .84], [.27, .36, .52], [.14, .20, .34], [.8, 1.1, 1.4], [.055, .09, .14], [.01, .022, .045], [.035, .06, .11]), fog: [12, 70, .94],
    ...short([['rock', 'g_rock', { ice: 1 }], ['statues', 'g_statues', { style: 'ice' }, 1.5], ['eye', 'g_eye']], { id: 'g_prize', give: { piece: 1, pts: 1, mats: { frost: 8 }, souls: 600 } }),
    foes: [[0, -68, ['w_rime', 'w_rime']], [0, -100, ['w_frozen', 'w_rime']]],
  },
};

/** the ways down that stand on the land: [kind, id, x, z] */
export const ENTRIES = [['tomb', 'e_tomb', 12, -64], ['mouth', 'e_ice', 210, 146], ['liftpower', 'e_lift', PLACE.castle.x, PLACE.castle.z - 4]];

const inside = (P, x, z, m = 0) => { let ok = true; for (let i = 0, s = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez), d = (ex * (z - az) - ez * (x - ax)) / l; if (!s) s = Math.sign(ex * (P[(i + 2) % P.length][1] - az) - ez * (P[(i + 2) % P.length][0] - ax)); if (d * s < m) ok = false; } return ok; };

/** the walls stand wherever the edge of a room does not open onto another: [x, z, angle, length] */
function edges(rooms) {
  const out = [];
  rooms.forEach((r, n) => r.pts.forEach(([ax, az], i) => {
    const [bx, bz] = r.pts[(i + 1) % r.pts.length], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; let nx = uz, nz = -ux; if ((ax + bx) / 2 * nx + (az + bz) / 2 * nz < r.x * nx + r.z * nz) { nx = -nx; nz = -nz; }
    const K = Math.ceil(l / .5), shut = Array.from({ length: K }, (_, k) => { const t = (k + .5) / K * l, x = ax + ux * t + nx * .3, z = az + uz * t + nz * .3; return !rooms.some((o, j) => j !== n && inside(o.pts, x, z)); });
    for (let k = 0; k < K; k++) if (shut[k]) { let e = k; while (e < K && shut[e]) e++; const a = k / K * l, b = e / K * l, t = (a + b) / 2; out.push({ x: ax + ux * t + nx * .4, z: az + uz * t + nz * .4, ry: Math.atan2(-uz, ux), len: b - a, room: n, nx, nz }); k = e; }
  }));
  return out;
}

/** builds one of them as a zone of the arena. track: where its walls are made solid */
export function dungeon(id, mat, track) {
  const D = DUNGEONS[id], L = D.look, H = D.H, g = new THREE.Group(), R = rng(id.length * 71 + id.charCodeAt(2)), parts = [], roof = [], fires = [];
  const solid = o => track.solid(id, o), mesh = (list, sh = 1) => { const m = new THREE.Mesh(mergeGeometries(list), mat); if (sh) m.layers.enable(1); g.add(m); return m; };
  D.rooms.forEach((r, i) => {
    const xs = r.pts.map(p => p[0]), zs = r.pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), d = Math.max(...zs) - Math.min(...zs);
    if (r.bare) { parts.push(prep(new THREE.CircleGeometry(R23 / Math.cos(Math.PI / 12), 12, -Math.PI / 2 + Math.PI / 12).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.01, 0), L.floor, 8)); roof.push(prep(new THREE.CircleGeometry(R23 + 4, 12).toNonIndexed().rotateX(Math.PI / 2).translate(0, H + .6, 0), L.trim, 0)); return; }
    const P = D.pool, wet = P && Math.abs(r.z - (P.z0 + P.z1) / 2) < 4 && r.pts[0][0] === -P.x;
    if (wet) { /* two ledges, the bed far down, and a slope off each ledge */ const zs_ = [Math.min(...zs), Math.max(...zs)], len = Math.hypot(P.ramp, P.deep), tilt = Math.atan2(P.deep, P.ramp);
      parts.push(box(w, .4, P.z0 - zs_[0], r.x, -.2, (P.z0 + zs_[0]) / 2, L.floor, 0), box(w, .4, zs_[1] - P.z1, r.x, -.2, (P.z1 + zs_[1]) / 2, L.floor, 0), box(w, .4, P.z1 - P.z0, r.x, -P.deep - .2, (P.z0 + P.z1) / 2, L.trim, 0));
      for (const [z, s] of [[P.z0, 1], [P.z1, -1]]) parts.push(box(w, .3, len, r.x, -P.deep / 2 - .1, z + s * P.ramp / 2, L.wall, 0, 0, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(0, -P.deep / 2 - .1, z + s * P.ramp / 2).multiply(new THREE.Matrix4().makeRotationX(s * tilt)).multiply(new THREE.Matrix4().makeTranslation(0, P.deep / 2 + .1, -(z + s * P.ramp / 2)))), box(w, .12, .3, r.x, .02, z - s * .12, L.trim, 0));
      for (const sx of [-1, 1]) parts.push(box(.8, P.deep, P.z1 - P.z0, r.x + sx * (w / 2 + .4), -P.deep / 2, (P.z0 + P.z1) / 2, L.wall, 0)); }
    else parts.push(box(w, .4, d, r.x, -.2 - i * .004, r.z, L.floor, 0)); roof.push(box(w + .8, .4, d + .8, r.x, H + .2 + i * .004, r.z, L.trim, 0));
    for (let k = 0; !wet && k < w * d / 14; k++) { const x = r.x + (R() - .5) * (w - 1), z = r.z + (R() - .5) * (d - 1); parts.push(box(.4 + R() * 1.4, .02, .4 + R() * 1.2, x, .02 - i * .004, z, L.trim, 0, R() * 3)); }
    if (w > 10) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = r.x + sx * (w / 2 - 1.1), z = r.z + sz * (d / 2 - 1.1); parts.push(box(1.1, .5, 1.1, x, .25, z, L.trim, 0), cyl(.36, .4, H - .5, x, .4, z, L.wall, 0, L.ice ? 5 : 8), box(1.2, .4, 1.2, x, H - .2, z, L.trim, 0)); solid({ x, z, r: .7, top: H }); if (sz < 0 || d > 20) { parts.push(cyl(.1, .2, .5, x - sx * .7, 2.3, z - sz * .1, IRON, 4, 6)); fires.push({ x: x - sx * .7, z: z - sz * .1, y: 2.85, s: .5, c: L.flame }); } }
  });
  const bare = D.rooms.findIndex(r => r.bare);
  for (const w of edges(D.rooms)) {
    solid({ x: w.x, z: w.z, hw: w.len / 2 + .2, hd: .4, c: Math.cos(w.ry), s: Math.sin(w.ry), top: H + 1 });
    if (w.room === bare) continue; /* the hall draws its own walls */
    parts.push(box(w.len + .8, H, .8, w.x, H / 2, w.z, L.wall, 0, w.ry), box(w.len + .8, .5, 1.0, w.x, .25, w.z, L.trim, 0, w.ry), box(w.len + .8, .3, .96, w.x, H * .6, w.z, L.trim, 0, w.ry));
    for (let k = 1; k < w.len / 2.6; k++) { const t = k * 2.6 - w.len / 2, x = w.x + Math.cos(w.ry) * t - w.nx * .42, z = w.z - Math.sin(w.ry) * t - w.nz * .42; if (L.ice) parts.push(crag(k + w.room, '#9fc4e0').applyMatrix4(M4(x - w.nx * .1, R() < .5 ? 0 : H, z - w.nz * .1, R() * 6, R() < .5 ? 0 : Math.PI, 0, .35, 1 + R() * 2, .35))); else if (L.bones && R() < .6) for (let q = 0; q < 3; q++) parts.push(ball(.17, x, 1.2 + q * .42, z, '#c4b89e', 2, 7)); else if (L.gears && R() < .45) parts.push(...gear(.5 + R() * .6, 9, '#8a6a3a', .2, 4).map(q => q.applyMatrix4(M4(x, 1.4 + R() * 3, z, Math.atan2(-w.nx, -w.nz))))); else if (L.wet && R() < .5) parts.push(box(.08, 1 + R() * 3, .04, x, H - 1.6, z, '#2a5a4a', 2, w.ry)); }
  }
  let slabs = null;
  if (D.big) {
    const [walls] = hall({ whole: true, open: [3, 6, 9] }); mesh(walls);
    mesh([...cage(-13, 12, .5, 3, true), ...cage(13, 12, -.5, 4, true)]); for (const x of [-13, 13]) solid({ x, z: 12, r: 3.4, top: 7 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + Math.PI + Math.PI / 12; solid({ x: Math.sin(a) * 23.4, z: Math.cos(a) * 23.4, r: 1.3, top: H }); }
    for (const [x, z] of [[-17, -12], [17, -12], [-19, 6], [19, 6]]) { parts.push(box(1.6, 1.2, 1.6, x, .6, z, '#5b6148', 0, R()), cyl(.2, .3, 2.2, x, 1.2, z, DK, 4, 8)); solid({ x, z, r: 1.1, top: 2 }); fires.push({ x, z, y: 3.6, s: .5, c: L.flame }); }
  }
  mesh(parts); mesh(roof, 0);
  // the doors: they sink into the floor. The vault's is the round slab itself, and it rolls aside
  const doors = D.doors.map(d => {
    let m; if (d.vault) { m = new THREE.Mesh(shutter(), mat); m.position.set(3.7, 4.1, d.z + .2); m.layers.enable(1); g.add(m); slabs = m; }
    else m = mesh([box(d.hw * 2 + .2, H, .6, 0, H / 2, 0, L.trim, 0), ...[-1.2, 0, 1.2].map(x => box(.18, H, .7, x, H / 2, 0, IRON, 4)), box(d.hw * 2 + .2, .24, .72, 0, 2.4, 0, IRON, 4)]);
    if (!d.vault) m.position.set(d.x, 0, d.z);
    /* a lamp for each thing that keeps it shut */
    const lamps = d.needs.map((_, i) => { const lamp = new THREE.Mesh(mergeGeometries([ball(.22, 0, 0, 0, '#8fd4f4', 7, 10)]), mat); lamp.position.set(d.x + (i - (d.needs.length - 1) / 2) * 1.1, d.vault ? 9 : H - .9, d.z + (d.vault ? 1.6 : .55)); lamp.visible = false; g.add(lamp); return lamp; });
    return { ...d, m, lamps, k: 0, bar: solid({ x: d.x, z: d.z, hw: d.hw + .1, hd: .5, c: 1, s: 0, top: H }) };
  });
  /** the camera is not let out of the rooms */
  const keep = (p, m = .4) => { p.y = Math.min(p.y, H - .5); if (D.rooms.some(r => inside(r.pts, p.x, p.z, m))) return p; let best = null, bd = 1e9; for (const r of D.rooms) for (let t = .05; t <= 1; t += .05) { const x = p.x + (r.x - p.x) * t, z = p.z + (r.z - p.z) * t; if (inside(r.pts, x, z, m)) { const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = [x, z]; } break; } } if (best) { p.x = best[0]; p.z = best[1]; } return p; };
  /* the water: floating, it takes him to the chest; heavy, down to the bed (combat/wild/secrets.js moves sink) */
  const P = D.pool; let water = null; if (P) { water = new THREE.Mesh(new THREE.PlaneGeometry(P.x * 2, P.z1 - P.z0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2f8f86', transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD })); water.position.set(0, -.06, (P.z0 + P.z1) / 2); g.add(water); }
  const zone = { group: g, pool: P, water, sink: P?.float, height: P ? (x, z) => z > P.z0 && z < P.z1 && Math.abs(x) <= P.x + .5 ? -zone.sink * Math.min(1, Math.min(z - P.z0, P.z1 - z) / P.ramp) : 0 : () => 0, hold() { }, cam() { }, keep, roofH: H, fires, doors, pal: D.light, fogV: D.fog, inside: (x, z) => D.rooms.some(r => inside(r.pts, x, z)) }; return zone;
}
