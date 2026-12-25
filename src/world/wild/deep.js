// The two insides of the great places that lie under rock: the passages of the greatest pyramid (giza) and the heart of the Forge (forja). Rooms are rectangles that touch: where two
// share an edge there is a way through, everywhere else a wall. A room may slope along z; its floor, its walls, its roof and what the hero walks on all come from the same numbers.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { V, rng, lerp, clamp, TAU } from '../../core/math.js'; import { box, bit, cyl, ball, cone, bar, arch } from '../kit.js'; import { prep } from '../../render/cel.js'; import { enrich } from '../../render/skyfx.js';
import { M4, gear, grave, IRON, WOOD } from './parts.js'; import { melt } from './works.js'; import { chain, hammer } from './forgemount.js';
const { sin, cos, min, max, abs } = Math, pal = (sun, shade, deep, rim, fog, top, hor) => ({ sun, shade, deep, rim, fog, top, hor, ca: top, cb: hor, out: 1 });
/** x0, z0, x1, z1, floor at z0, floor at z1, height of the roof, name */
const R_ = (x0, z0, x1, z1, a, b, H, id) => ({ x0, z0, x1, z1, a, b, H, id }), at = (r, z) => lerp(r.a, r.b, clamp((z - r.z0) / (r.z1 - r.z0)));
export const DEEP = {
  giza: {
    name: 'Dentro da Grande Pirâmide', sub: 'A descida é estreita', start: V(0, 0, 3), yaw: 0, out: V(0, 0, .9), leave: 'Sair para o sol', wall: '#a88a62', floor: '#8c7250', trim: '#c0a277', stone: 26,
    rooms: [R_(-3, 0, 3, 6, 30, 30, 4.2, 'door'), R_(-1.7, 6, 1.7, 26, 30, 20, 3.4, 'down'), R_(-3.5, 26, 3.5, 32, 20, 20, 4.4, 'fork'), R_(-1.7, 32, 1.7, 62, 20, 5, 3.4, 'deep'), R_(-13, 62, 6, 78, 5, 5, 5.6, 'pit'),
      R_(3.5, 27.4, 9, 30.6, 20, 20, 3.4, 'side'), R_(9, 26, 13.6, 32, 20, 20, 4.2, 'turn'), R_(9.6, 32, 13, 52, 20, 30, 3.4, 'up'), R_(8, 52, 15, 59, 30, 30, 6, 'land'), R_(15, 54, 27, 57.2, 30, 30, 3.4, 'way'), R_(27, 49, 39, 62, 30, 30, 7, 'queen'),
      R_(8.6, 59, 14.4, 97, 30, 48, 9.5, 'gallery'), R_(8.6, 97, 14.4, 102, 48, 48, 6, 'step'), R_(9.8, 102, 13.2, 110, 48, 48, 3.8, 'ante'), R_(2, 110, 21, 121, 48, 48, 8, 'king')],
    pal: pal([.90, .72, .58], [.48, .39, .335], [.23, .185, .16], [1.2, .9, .55], [.10, .078, .056], [.010, .007, .005], [.030, .02, .012]), fogV: [16, 86, .9],
  },
  forja: {
    name: 'O Coração da Forja', sub: 'Atrás da porta, algo ainda bate', start: V(0, 0, -3), yaw: Math.PI, out: V(0, 0, -.9), leave: 'Voltar à cratera', wall: '#6a6260', floor: '#565050', trim: '#7c7470',
    rooms: [R_(-5, -9, 5, 0, 10, 10, 8, 'door'), R_(-4, -28, 4, -9, 3, 10, 8, 'down'), R_(-27, -88, 27, -28, 3, 3, 25, 'hall'), R_(27, -58, 32, -53, 3, 3, 5, 'e'), R_(32, -66, 50, -45, 3, 3, 9, 'arms'), R_(-32, -58, -27, -53, 3, 3, 5, 'w'), R_(-50, -66, -32, -45, 3, 3, 9, 'cast'), R_(-4, -97, 4, -88, 3, 3, 7, 'neck'), R_(-19, -135, 19, -97, 3, 3, 30, 'heart')],
    pal: pal([1.15, .82, .60], [.62, .46, .42], [.30, .225, .215], [1.6, .85, .4], [.155, .070, .044], [.02, .008, .006], [.07, .025, .012]), fogV: [26, 170, .88],
  },
};
/** the rooms of a place as a floor to walk on, with their walls, roofs and the solids that go with them */
function shell(id, D, track, mat, dress) {
  const M = D.stone || 0;
  const g = new THREE.Group(), L = [], roof = [], fires = [], T = .8, solid = o => track.solid(id, { c: 1, s: 0, ...o }), R = rng(id.length * 91 + 3);
  const slab = (r, y, c, list, m = M) => { const l = r.z1 - r.z0, dy = r.b - r.a, a = Math.atan2(dy, l), n = Math.max(1, Math.round(l / 3.2)); for (let i = 0; i < n; i++) { const t = (i + .5) / n, w = r.x1 - r.x0 + (y > 0 ? T * 2 : 0), k = Math.round(w / 3.4) || 1; for (let j = 0; j < k; j++) { const tone = 1 - ((i * 7 + j * 5) % 4) * .035; list.push(box(w / k * .995, .4, Math.hypot(l, dy) / n * .995, 0, 0, 0, new THREE.Color(c).multiplyScalar(tone), m).applyMatrix4(new THREE.Matrix4().makeTranslation(r.x0 - (y > 0 ? T : 0) + (j + .5) * w / k, lerp(r.a, r.b, t) + y, lerp(r.z0, r.z1, t)).multiply(new THREE.Matrix4().makeRotationX(-a)))); } } };
  for (const r of D.rooms) {
    slab(r, -.2, D.floor, L); slab(r, r.H + .2, D.trim, roof);
    for (const [ax, u, s] of [['x', r.x0, -1], ['x', r.x1, 1], ['z', r.z0, -1], ['z', r.z1, 1]]) {
      const [p, q] = ax === 'x' ? [r.z0, r.z1] : [r.x0, r.x1], ways = []; for (const o of D.rooms) { if (o === r) continue; const edge = ax === 'x' ? (s < 0 ? o.x1 : o.x0) : (s < 0 ? o.z1 : o.z0); if (abs(edge - u) > .01) continue; const a = max(p, ax === 'x' ? o.z0 : o.x0), b = min(q, ax === 'x' ? o.z1 : o.x1); if (b - a > .1) ways.push([a, b, o]); } ways.sort((a, b) => a[0] - b[0]);
      const y0 = min(r.a, r.b), y1 = max(r.a, r.b) + r.H, lo = ax === 'z' ? (s < 0 ? r.a : r.b) : y0, hi = ax === 'z' ? lo + r.H : y1, c = u + s * T / 2;
      const panel = (a, b, l, h) => { if (b - a < .02 || h - l < .02) return; const rows = Math.max(1, Math.round((h - l) / 1.5)); for (let i = 0; i < rows; i++) { const n = Math.max(1, Math.round((b - a) / 2.6)), off = i % 2 ? .5 : 0; for (let j = 0; j < n + (off ? 1 : 0); j++) { const f = max(a, a + (j - off) * (b - a) / n), e = min(b, a + (j + 1 - off) * (b - a) / n); if (e - f < .05) continue; const w = e - f - .03, hh = (h - l) / rows, y = l + (i + .5) * hh, t = T - ((i * 3 + j * 5) % 4) * .02, col = new THREE.Color(D.wall).multiplyScalar(.9 + ((i * 5 + j * 3) % 5) * .04); L.push(ax === 'x' ? box(t, hh - .02, w, c, y, (f + e) / 2, col, M) : box(w, hh - .02, t, (f + e) / 2, y, c, col, M)); } } };
      let from = p - (ax === 'z' ? T : 0); const end = q + (ax === 'z' ? T : 0); const run = (a, b) => { panel(a, b, lo - .4, hi + .3); if (b - a > .02) solid(ax === 'x' ? { x: c, z: (a + b) / 2, hw: T / 2, hd: (b - a) / 2, top: hi + 3 } : { x: (a + b) / 2, z: c, hw: (b - a) / 2, hd: T / 2, top: hi + 3 }); };
      for (const [a, b, o] of ways) { run(from, a); from = b; const z = ax === 'x' ? (a + b) / 2 : u, top = at(o, z) + o.H; if (hi > top + .05) { panel(a, b, top, hi + .3); L.push(ax === 'x' ? box(T + .3, .5, b - a + .8, c, top + .2, (a + b) / 2, D.trim, M) : box(b - a + .8, .5, T + .3, (a + b) / 2, top + .2, c, D.trim, M)); } } run(from, end);
    }
  }
  const room = (x, z, m = 0) => { let k = null, best = 1e9; for (const r of D.rooms) { const d = max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1) + m; if (d < best) { best = d; k = r; } } return [k, best]; };
  const height = (x, z) => { const [r] = room(x, z); return at(r, z); };
  const mesh = (list, sh = 1) => { const m = new THREE.Mesh(mergeGeometries(list), mat); if (sh) m.layers.enable(1); g.add(m); return m; };
  const Z = { group: g, height, room, pal: D.pal, fogV: D.fogV, fires, hold() { }, turn() { },
    /** the camera stays in the rooms and under their roofs. base: how high the hero stands */
    cam(p, base) { const [r, d] = room(p.x, p.z, .35); if (d > 0) { p.x = clamp(p.x, r.x0 + .35, r.x1 - .35); p.z = clamp(p.z, r.z0 + .35, r.z1 - .35); } const y = at(r, p.z); p.y = clamp(p.y, y - base + .35, y - base + r.H - .35); } };
  dress({ L, solid, fires, g, R, mesh, Z, post: (x, z, r, top) => solid({ x, z, r, top }), wall: (x, z, hw, hd, top) => solid({ x, z, hw, hd, top }) }); mesh(L); mesh(roof, 0); enrich(g); return Z;
}
export const deep = (id, mat, track) => shell(id, DEEP[id], track, mat, id === 'giza' ? tomb : heart);

// ---------------------------------------------------------------- the pyramid
function tomb({ L, fires, R, post, wall }) {
  const lamp = (x, y, z, s = .42) => { L.push(cyl(.2, .1, .3, x, y + 1.7, z, IRON, 4, 7), bar(V(x, y + 1.75, z), V(x + (x > 11 || x > 0 && x < 5 ? .5 : -.5), y + 1.5, z), .04, .04, IRON, 4, 4)); fires.push({ x, y: y + 1.95, z, s, c: 'fire' }); };
  lamp(2.5, 30, 1); lamp(-2.5, 30, 1); lamp(-3, 20, 29); lamp(12.9, 20, 27); lamp(14.4, 30, 58); lamp(8.6, 30, 53); lamp(9.2, 48, 100); lamp(13.8, 48, 100); lamp(-12.3, 5, 70); lamp(5.3, 5, 76); lamp(38.3, 30, 50); lamp(38.3, 30, 61); lamp(2.7, 48, 111); lamp(20.3, 48, 111); lamp(2.7, 48, 120); lamp(20.3, 48, 120);
  // cross laths on the slopes, and a rail of rope
  for (const [x, z0, z1, a, b] of [[0, 6, 26, 30, 20], [0, 32, 62, 20, 5], [11.3, 32, 52, 20, 30], [11.5, 59, 97, 30, 48]]) for (let z = z0 + .5; z < z1; z += .9) L.push(box(1.5, .07, .16, x, lerp(a, b, (z - z0) / (z1 - z0)) + .03, z, WOOD, 2));
  // the great gallery: seven courses, each a little nearer than the one under it, and a bench along each side
  for (let k = 1; k < 7; k++) for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const z = 59 + (i + .5) * 38 / 12, y = lerp(30, 48, (z - 59) / 38) + 2.6 + k * .98, w = .3 * k; L.push(box(w, 1.02, Math.hypot(38, 18) / 12 * .99, 0, 0, 0, k % 2 ? '#b3956a' : '#a4865c', 26).applyMatrix4(new THREE.Matrix4().makeTranslation(11.5 + s * (2.9 - w / 2), y, z).multiply(new THREE.Matrix4().makeRotationX(-Math.atan2(18, 38))))); }
  for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) { const z = 59.6 + i * 2.7, y = lerp(30, 48, (z - 59) / 38); L.push(box(.6, .62, 2.6, 0, 0, 0, '#96794f', 26).applyMatrix4(new THREE.Matrix4().makeTranslation(11.5 + s * 2.6, y + .3, z).multiply(new THREE.Matrix4().makeRotationX(-Math.atan2(18, 38))))); } wall(11.5 + s * 2.62, 78, .3, 19, 70); }
  // the pit under the rock: unfinished, hacked, with a shaft that goes on down
  for (let i = 0; i < 26; i++) { const x = -12.4 + R() * 17.8, z = 62.8 + R() * 14.6, s = .3 + R() * .9; if (abs(x) < 2.6 && z < 70 || Math.hypot(x + 7, z - 70) < 3.4) continue; L.push(box(s * 2, s * 1.4, s * 1.7, x, 5 + s * .4, z, '#7a6346', 24, R() * 3, (R() - .5) * .5)); if (s > .7) post(x, z, s, 5 + s); }
  L.push(box(3.2, .06, 3.2, -7, 5.03, 70, '#0a0705', 2)); for (const [x, z, w, d] of [[-7, 68.2, 4, .5], [-7, 71.8, 4, .5], [-8.8, 70, .5, 4], [-5.2, 70, .5, 4]]) { L.push(box(w, .8, d, x, 5.4, z, '#8c7250', 26)); wall(x, z, w / 2, d / 2, 5.8); }
  // the queen's room: a gabled roof, and the stepped niche
  for (const s of [-1, 1]) L.push(box(.4, .5 + 7.2, 13, 0, 0, 0, '#b3956a', 26).applyMatrix4(new THREE.Matrix4().makeTranslation(33 + s * 3.2, 35.6, 55.5).multiply(new THREE.Matrix4().makeRotationZ(s * 1.05)))); for (let i = 0; i < 5; i++) L.push(box(.5, 1, 3.4 - i * .6, 38.75, 30.5 + i, 55.5, i % 2 ? '#7a5c3c' : '#6a4e32', 26)); L.push(box(2, .7, 1, 36.6, 30.35, 55.5, '#96794f', 26)); post(36.6, 55.5, .9, 31);
  // the king's: granite, nine beams, and the open chest
  { const G = '#6a4a44', K = '#7c5850'; for (let i = 0; i < 9; i++) L.push(box(2.06, .9, 11, 2 + 2.11 * (i + .5), 55.5, 115.5, i % 2 ? G : K, 26)); for (const z of [110.12, 120.88]) for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) { if (z < 111 && abs(3.6 + i * 3.16 - 11.5) < 3.2 && k < 3) continue; L.push(box(3.1, 1.36, .16, 3.6 + i * 3.16, 48.7 + k * 1.4, z, (i + k) % 2 ? G : K, 26)); } for (const x of [2.1, 20.9]) for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) L.push(box(.16, 1.36, 2.7, x, 48.7 + k * 1.4, 111.4 + i * 2.74, (i + k) % 2 ? K : G, 26));
    const x = 6, z = 115.5; L.push(box(2.1, .3, 4.4, x, 48.15, z, '#4e3a38', 26)); for (const s of [-1, 1]) L.push(box(.3, 1.6, 4.2, x + s * .85, 49, z, '#553e3c', 26), box(1.5, 1.6, .3, x, 49, z + s * 1.95, '#553e3c', 26)); L.push(box(1.5, .1, 3.7, x, 48.5, z, '#0c0908', 2), box(2, .34, 4, x + 2, 48.9, z + .5, '#5e4642', 26, .3, 0, -.62)); wall(x, z, 1.1, 2.2, 49.8); for (const s of [-1, 1]) { L.push(cyl(.5, .7, 1, 19, 48, 115.5 + s * 3, G, 26, 10), cyl(.34, .5, 1.5, 19, 49, 115.5 + s * 3, '#8a7048', 26, 10), ball(.36, 19, 50.7, 115.5 + s * 3, '#7a6040', 26, 9, 1, 1.2, 1)); post(19, 115.5 + s * 3, .8, 51); } L.push(box(.3, 3.6, 2.4, 20.75, 50, 115.5, '#8a6236', 4), box(.34, 3, 1.8, 20.72, 49.9, 115.5, '#241a14', 2)); }
  L.push(box(1.2, 1.4, .34, 10.1, 51.4, 105, '#6a4a44', 26), box(1.2, 1.4, .34, 12.9, 51.4, 105, '#6a4a44', 26)); void TAU; void cone; void grave;
}

// ---------------------------------------------------------------- the heart of the Forge
function heart({ L, fires, g, R, post, wall, Z, mesh }) {
  const Y = 3, B = '#6a6260', D = '#454043', E = '#7c7470', K = '#8a6236', HOT = '#ff7a24', fire = (x, y, z, s) => fires.push({ x, y, z, s, c: 'fire' });
  const lava = (w, d, x, z, y, f) => { const m = melt(new THREE.PlaneGeometry(w, d, 1, Math.max(1, d / 6 | 0)).rotateX(-Math.PI / 2), f); m.position.set(x, y, z); g.add(m); };
  for (const s of [-1, 1]) { L.push(cyl(.5, .8, 1.3, s * 4, 10, -1.6, D, 0, 8)); post(s * 4, -1.6, .8, 12); fire(s * 4, 11.4, -1.6, .6); for (const z of [-13, -21]) L.push(box(.5, 7.4, 1.2, s * 3.8, lerp(3, 10, (z + 28) / 19) + 3.6, z, E, 0)); }
  // the hall: two rows of pillars, a river of metal on each side, a bridge over each
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const z = -36 - i * 9; if (i === 2) continue; L.push(box(3.4, 2.4, 3.4, s * 17, Y + 1.2, z, D, 0), cyl(1.35, 1.15, 17, s * 17, Y + 2.4, z, B, 0, 8), box(2.8, .5, 2.8, s * 17, Y + 9, z, K, 4), box(3.6, 1.6, 3.6, s * 17, Y + 20, z, D, 0), box(1.6, 3, 1.6, s * 17, Y + 22.6, z, B, 0)); post(s * 17, z, 1.9, 30); if (i % 2) { L.push(cyl(.3, .12, .5, s * 14.9, Y + 4.4, z, IRON, 4, 7), box(.7, .12, .12, s * 15.2, Y + 4.5, z, IRON, 4)); fire(s * 14.9, Y + 4.9, z, .7); } }
    lava(4, 56, s * 9, -60, Y - .02 + .16, [0, s * .7]); for (const e of [-1, 1]) for (const [a, b] of [[-87.6, -57.6], [-53.4, -32]]) { L.push(box(.7, .9, b - a, s * 9 + e * 2.3, Y + .45, (a + b) / 2, E, 0), box(.8, .18, b - a, s * 9 + e * 2.3, Y + .96, (a + b) / 2, K, 4)); } for (const [a, b] of [[-87.6, -57.6], [-53.4, -32]]) wall(s * 9, (a + b) / 2, 2.65, (b - a) / 2, Y + 1.1); L.push(box(5.6, .34, 4.2, s * 9, Y + .06, -55.5, D, 0), box(5, .06, 1.2, s * 9, Y + .26, -55.5, K, 4)); L.push(box(5.3, .9, .7, s * 9, Y + .45, -31.8, E, 0));
    // where the river comes in: a mouth in the far wall
    L.push(box(6.4, 8, 1.2, s * 9, Y + 4, -87.6, D, 0), box(4, 5, .4, s * 9, Y + 2.8, -86.95, HOT, 7)); for (let k = 0; k < 4; k++) L.push(box(4.2, .3, .6, s * 9, Y + 1.4 + k * 1.2, -86.8, IRON, 4)); for (const q of gear(3.6, 12, K, .7, 6)) L.push(q.translate(s * 9, Y + 13, -87)); 
    for (let i = 0; i < 3; i++) { for (const q of gear(3.4 - i * .5, 11 - i, i % 2 ? K : IRON, .8, 5)) L.push(q.applyMatrix4(M4(s * 26.4, Y + 9 + i * 3.4, -40 - i * 13, Math.PI / 2))); }
    L.push(...hammer(8, s > 0 ? .8 : -.4).map(q => q.applyMatrix4(M4(s * 22.4, Y, -76, s * -Math.PI / 2)))); wall(s * 22.4, -76, 3.4, 2, 12);
  }
  // the way between them, the long anvils, the ladles on their chains
  for (let i = 0; i < 9; i++) L.push(box(4.6, .06, 4.4, 0, Y + .03, -32 - i * 6.2, i % 2 ? '#443c40' : '#4e4448', 0)); for (const s of [-1, 1]) for (const z of [-42, -68]) { L.push(box(1.6, 1.1, 1.2, s * 4.2, Y + .55, z, WOOD, 2), box(1.2, .5, .7, s * 4.2, Y + 1.3, z, IRON, 4), box(2, .4, .8, s * 4.2, Y + 1.7, z, '#565e6c', 4), cone(.32, .9, 0, 0, 0, '#565e6c', 4, 7).rotateZ(-s * Math.PI / 2).translate(s * 5.2, Y + 1.72, z)); post(s * 4.2, z, 1, Y + 2); }
  for (const [x, z] of [[-9, -46], [9, -66]]) { L.push(...chain(V(x, 28, z), V(x, 14, z), 0, .3), cyl(1.6, 2.2, 3, x, 10.4, z, IRON, 4, 12), cyl(2, 2, .1, x, 13.2, z, HOT, 7, 14), bit(new THREE.TorusGeometry(2.1, .2, 6, 18).rotateX(Math.PI / 2), K, 4, x, 13, z)); }
  L.push(arch(6.4, 5.4, 1.2, 0, Y, -87.8, 0, K, 4, .6)); for (const s of [-1, 1]) { L.push(cyl(.6, .9, 1.4, s * 5, Y, -86, D, 0, 8)); post(s * 5, -86, .9, Y + 2); fire(s * 5, Y + 1.5, -86, .9); }
  // the armoury: racks along the walls, a stand in the middle
  { const x = 41, z = -55.5; for (const zz of [-65.4, -45.6]) for (let i = 0; i < 9; i++) { const a = 34 + i * 1.8, s = zz < z ? 1 : -1, k = (i * 7 + (s > 0 ? 3 : 0)) % 4; L.push(box(.12, 2 + k * .25, .05, a, Y + 1.9, zz + s * .16, '#868c96', 4, 0, 0, .06), box(k === 1 ? .9 : .5, .1, .14, a, Y + 1, zz + s * .18, K, 4), box(.09, .5, .09, a, Y + .72, zz + s * .18, WOOD, 2)); if (k === 3) L.push(box(.9, .7, .07, a, Y + 2.6, zz + s * .17, '#767c88', 4)); } for (const s of [-1, 1]) L.push(box(17, .16, .3, x, Y + 1.2, z + s * 9.8, WOOD, 2), box(17, .16, .3, x, Y + 3, z + s * 9.8, WOOD, 2));
    for (let i = 0; i < 4; i++) { const zz = -63 + i * 5; L.push(cyl(.4, .5, .3, 48.6, Y, zz, WOOD, 2, 8), cyl(.07, .07, 1.5, 48.6, Y, zz, WOOD, 2, 5), cyl(.42, .3, .9, 48.6, Y + 1, zz, '#5c626e', 4, 9), ball(.24, 48.6, Y + 2.2, zz, '#6a707c', 4, 9, 1, 1.15, 1), ball(.22, 48.6, Y + 1.8, zz - .5, '#5c626e', 4, 7), ball(.22, 48.6, Y + 1.8, zz + .5, '#5c626e', 4, 7)); post(48.6, zz, .6, Y + 2.4); } L.push(box(5, .9, 2, x, Y + .45, z, WOOD, 2), box(5.2, .14, 2.2, x, Y + .95, z, '#5a4432', 2), box(2.6, .05, .2, x - .4, Y + 1.06, z, '#8c929c', 4, .2), box(.12, .08, .6, x + .9, Y + 1.08, z - .25, K, 4, .2)); wall(x, z, 2.6, 1.1, Y + 1.2); fire(33, Y + 3, -64.6, .5); L.push(cyl(.24, .1, .4, 33, Y + 2.6, -64.6, IRON, 4, 6)); }
  // the casting room: moulds in the floor, the drawing table of whoever made the hammers
  { const x = -41, z = -55.5; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const a = -47 + i * 3.6, b = -62 + j * 4.4, hot = (i + j) % 3 === 0; L.push(box(2.6, .5, 3.2, a, Y + .25, b, D, 0), box(1.5, .06, 2.3, a, Y + .51, b, hot ? HOT : '#5c5450', hot ? 7 : 4)); wall(a, b, 1.3, 1.6, Y + .55); } L.push(box(4, .16, 1.8, x, Y + 1.2, -47, '#5a4432', 2, 0, .18), box(3, .02, 1.3, x, Y + 1.32, -47, '#cbbd98', 2, 0, .18), ...[-1, 1].map(s => box(.2, 1.2, 1.4, x + s * 1.7, Y + .6, -47, WOOD, 2))); wall(x, -47, 2, .9, Y + 1.4); fire(-34, Y + 2.9, -46, .5); L.push(cyl(.24, .1, .4, -34, Y + 2.5, -46, IRON, 4, 6)); for (let i = 0; i < 7; i++) L.push(box(1.3, .26, .5, -48.6, Y + .13 + (i / 3 | 0) * .27, -50 + (i % 3) * .56, i % 2 ? '#6c7280' : K, 4)); }
  // the last room: a pool, and over it what drives the mountain
  { const z = -118, m = melt(new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2), [.06, .05]); m.position.set(0, Y + .5, z); g.add(m); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; L.push(box(2.2, 1.3, 1, sin(a) * 9.5, Y + .65, z + cos(a) * 9.5, i % 2 ? E : B, 0, a), box(2.2, .16, 1.2, sin(a) * 9.5, Y + 1.36, z + cos(a) * 9.5, K, 4, a)); } post(0, z, 10.1, Y + 26);
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, x = sin(a) * 15.6, q = z + cos(a) * 15.6; if (abs(x) < 7 && q > z) continue; L.push(box(2.6, 2, 2.6, x, Y + 1, q, D, 0, a), cyl(1, .8, 22, x, Y + 2, q, B, 0, 8), box(2.2, .5, 2.2, x, Y + 10, q, K, 4, a), ...chain(V(x * .94, Y + 22, z + (q - z) * .94), V(sin(a) * 5.4, Y + 16, z + cos(a) * 5.4), 1.6, .34)); post(x, q, 1.5, 30); if (i % 2) fire(x * .86, Y, z + (q - z) * .86, .01); } fires.splice(0, fires.length, ...fires.filter(f => f.s > .1));
    const ring = (r, n, w, c) => { const m = mesh(gear(r, n, c, w, 0)); m.position.set(0, Y + 13, z); return m; }, a = ring(6.4, 18, 1.2, K), b = ring(5, 14, 1, IRON), c = mesh([bit(new THREE.IcosahedronGeometry(2.7, 2), HOT, 7), ...[0, 1, 2].map(i => bit(new THREE.TorusGeometry(2.9, .3, 7, 30), IRON, 4, 0, 0, 0, i * 1.05, i === 2 ? Math.PI / 2 : 0))]); c.position.copy(a.position);
    let t = 0; Z.turn = dt => { t += dt; const k = Math.max(0, sin(t * 2.4)) ** 6 * .06; c.scale.setScalar(1 + k); c.rotation.y = t * .15; a.rotation.set(t * .16, .4, 0); b.rotation.set(1.2, t * -.22, .3); }; }
  void R; void prep;
}
