// The rest of the world, past the edges of the old land (globe.js says what is where). Only what is round the hero exists: the ground in square pieces, its woods
// and stones, the sea, what stands at each place of the atlas, and a window of grass. Far pieces are coarse; nothing is made that cannot be seen.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { G, celWild, celSee, celTree, prep } from '../../render/cel.js'; import { V, rng, clamp, lerp, smooth, TAU } from '../../core/math.js';
import { STEP, HALF, ZMAX, CHUNK, WATER, ground, piece, road, cold } from './land.js'; import { fbm, vn } from './noise.js'; import * as GLOBE from './globe.js'; import { SPOTS, fires } from './regions.js';
import { pineS, broadS, bareS, bambooS, rockS } from './trees.js'; import { Site, M4, box, bit, turn, cart, cyl, ball, cone, arch, home, tower, column, grave, hearth, tent, well, PALE, STONE, WOOD, DK } from './parts.js';
import { Work } from './works.js'; import { academy, thicket } from './academy.js'; import { forgemount } from './forgemount.js'; import { giza } from './giza.js'; import { relive, STAGES } from './relive.js'; import { waymarks, signs } from './wayside.js'; import { TERRAS } from './lands.js'; import { THINGS, TREES, REMADE, leaves, made } from './nature.js'; import { sight, bridge } from './sights.js'; import { enrich } from '../../render/skyfx.js';

/** how far the land past the edges is made (m): the finer part, all of it, and the places on it. Only raised to film the land from above (tools/flight.mjs) */
export const VIEW = { near: 300, far: 1050, place: 600 };
const SPAN = CHUNK * STEP, C = h => new THREE.Color(h);
/** what the earth of each nation looks like: [ground, the other ground, density of grass, what grows] */
const SKIN = { vento: ['#8a8346', '#a8925c', .8, 'pine'], metal: ['#5c6c42', '#7a7a50', .9, 'broad'], agua: ['#4c6a46', '#62784e', 1, 'pine'], terra: ['#a2804c', '#8a6440', .3, 'bare'], natureza: ['#63753f', '#7d8a3a', 1, 'broad'], fogo: ['#54382e', '#6e4434', .1, 'bare'], gelo: ['#aeb8c4', '#c8d0da', 0, 'pine'] };
const SKINC = Object.fromEntries(Object.entries(SKIN).map(([k, [a, b, d, t]]) => [k, [C(a), C(b), d, t]])), TINT = Object.fromEntries(Object.values(TERRAS).flatMap(T => [T.skin[0], T.skin[1]]).map(c => [c, C(c)])), BED = C('#4a5a50'), SAND = C('#b4a476'), PAVED = C('#746a5e');
/** the smoke of the chimneys: a few soft strokes that rise, lean with the wind and thin out. at: where each begins, in the world */
let puff; function plume(at) {
  puff ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, userData: { effect: 1 }, uniforms: { uTime: G.uTime, uFogCol: G.uFogCol, uShade: G.uShade, uFog: G.uFog, }, vertexShader: 'attribute vec3 o;varying vec2 v;varying float s,f;uniform float uTime;void main(){v=uv;s=o.x*7.3+o.z*3.1;float y=uv.y,h=y*9.;vec3 p=o+vec3(y*y*3.4+sin(uTime*.5+y*4.+s)*.5*y,h,y*y*1.1);vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-o));p+=r*(uv.x-.5)*(.7+y*3.2);vec4 w=modelMatrix*vec4(p,1.);f=length(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec2 v;varying float s,f;uniform float uTime;uniform vec3 uFogCol,uShade,uFog;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+1.),q.x),q.y);}void main(){float y=v.y,e=1.-abs(v.x-.5)*2.,k=n(vec2(v.x*2.6+s,y*5.-uTime*.55))*.65+n(vec2(v.x*6.+s,y*11.-uTime*.9))*.35;float a=smoothstep(.30,.62,k*e*1.5)*smoothstep(0.,.06,y)*pow(1.-y,1.3)*.55*smoothstep(520.,220.,f);if(a<.01)discard;gl_FragColor=vec4(mix(uShade*.9+.10,uFogCol,.45),a);}' });
  const g = new THREE.BufferGeometry(), P = [], U = [], O = [], I = [], N = 8; at.forEach((p, i) => { for (let j = 0; j <= N; j++) for (const u of [0, 1]) { P.push(0, 0, 0); U.push(u, j / N); O.push(p.x, p.y, p.z); } const b = i * (N + 1) * 2; for (let j = 0; j < N; j++) { const a = b + j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('o', new THREE.Float32BufferAttribute(O, 3)); g.setIndex(I); const m = new THREE.Mesh(g, puff); m.frustumCulled = false; m.renderOrder = 4; return m;
}
/** where the rock lies in beds, one on the other */
const BEDS = { gargantas: 1, barro: 1, falesias: .7, salar: .5, petrea: .6, serra: .35, fiordes: .4 };
/** colour of the earth; returns the density of the grass */
function earth(x, z, h, o) {
  const land = GLOBE.landOf(x, z), n = fbm(x * .02 + 3, z * .02); let dens;
  if (land) { const t = smooth(.42, .62, n); dens = GLOBE.blend(x, z, T => T.skin[2]); const r = GLOBE.blend(x, z, T => lerp(TINT[T.skin[0]].r, TINT[T.skin[1]].r, t)), g = GLOBE.blend(x, z, T => lerp(TINT[T.skin[0]].g, TINT[T.skin[1]].g, t)), b = GLOBE.blend(x, z, T => lerp(TINT[T.skin[0]].b, TINT[T.skin[1]].b, t)); o.setRGB(r, g, b); }
  else { const [a, b, d] = SKINC[GLOBE.nationAt(x, z)] || SKINC.natureza; o.copy(a).lerp(b, smooth(.42, .62, n)); dens = d; }
  const g = GLOBE.greatAt(x, z), own = g && g.great.skin(x - g.x, z - g.z), rim = own ? smooth(1, .88, Math.hypot(x - g.x, z - g.z) / g.great.R) : 0; if (own) o.lerp(TINT[own[1]] ||= C(own[1]), own[2] * rim); o.lerp(SAND, smooth(WATER + 2.6, WATER + .6, h)); o.lerp(BED, smooth(WATER, WATER - 1.5, h));
  const p = GLOBE.spotAt(x, z, 70); let cob = 0, k = dens * (.35 + .65 * smooth(.34, .55, n * .7 + vn(x * .09, z * .09) * .3)) * smooth(WATER + .8, WATER + 2.5, h); if (own) k += (own[0] * smooth(WATER + .4, WATER + 1.6, h) - k) * rim;
  if (p && !p.great && (p.kind === 'town' || p.kind === 'castle' || p.kind === 'arena' || p.kind === 'port')) { const f = smooth(62, 36, Math.hypot(x - p.x, z - p.z)); o.lerp(PAVED, f); k *= 1 - f; cob = f; }
  if (p?.story?.skin) { const [g, col, r1] = p.story.skin, f = smooth(r1 + 12, r1 - 8, Math.hypot(x - p.x, z - p.z) + (n - .5) * 26); o.lerp(TINT[col] ||= C(col), f * .9); k = lerp(k, g, f); }
  o.sand = Math.max(own?.[3] ? own[3] * rim : 0, smooth(WATER + 2.4, WATER + .8, h), cob * 2); o.bed = land ? GLOBE.blend(x, z, (T, id) => BEDS[id] || 0) : 0; return k;
}
/** the ground of one square piece. step: how many cells to a side of a triangle */
function ground_(a, b, step, mat) {
  const H = piece(a, b), w = CHUNK + 1, n = CHUNK / step + 1, P = new Float32Array(n * n * 3), Q = new Float32Array(n * n * 3), K = new Float32Array(n * n * 3), L = new Float32Array(n * n * 4), M = new Float32Array(n * n).fill(9), I = [], c = new THREE.Color();
  const at = (i, j) => i >= 0 && j >= 0 && i < w && j < w ? H[j * w + i] : ground((a * CHUNK + i) * STEP - HALF, (b * CHUNK + j) * STEP - HALF), x0 = a * SPAN - HALF, z0 = b * SPAN - HALF;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i * step, v = j * step, x = x0 + u * STEP, z = z0 + v * STEP, y = H[v * w + u], t = j * n + i, R = road(x, z), snow = Math.max(cold(x, z), smooth(70, 100, y) * (1 - GLOBE.heat(x, z)));
    P.set([x, y, z], t * 3); const dx = at(u - step, v) - at(u + step, v), dz = at(u, v - step) - at(u, v + step), l = Math.hypot(dx, 2 * step * STEP, dz); Q.set([dx / l, 2 * step * STEP / l, dz / l], t * 3);
    earth(x, z, y, c); K.set([c.r, c.g, c.b], t * 3); L.set([clamp(R.d - R.w, -4, 40), y < WATER ? 0 : snow, 1 + c.sand, 1 + c.bed], t * 4);
  }
  // cells of the old land are left to it
  const mine = (i, j) => { const x = x0 + (i + .5) * step * STEP, z = z0 + (j + .5) * step * STEP; return GLOBE.outside(x, z); };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { if (!mine(i, j)) continue; const t = j * n + i; I.push(t, t + n, t + 1, t + 1, t + n, t + n + 1); }
  if (!I.length) return null;
  // a skirt hides the seams between a fine piece and a coarse one
  const pos = Array.from(P), nor = Array.from(Q), col = Array.from(K), lay = Array.from(L), m9 = Array.from(M);
  const skirt = list => { for (let q = 0; q < list.length - 1; q++) { const s = list[q], e = list[q + 1], base = pos.length / 3; for (const k of [s, e]) { pos.push(P[k * 3], P[k * 3 + 1] - 6, P[k * 3 + 2]); nor.push(Q[k * 3], Q[k * 3 + 1], Q[k * 3 + 2]); col.push(K[k * 3], K[k * 3 + 1], K[k * 3 + 2]); lay.push(L[k * 4], L[k * 4 + 1], L[k * 4 + 2], L[k * 4 + 3]); m9.push(9); } I.push(s, base, e, e, base, base + 1, s, e, base, e, base + 1, base); } };
  const line = f => Array.from({ length: n }, (_, i) => f(i)); skirt(line(i => i)); skirt(line(i => (n - 1) * n + i)); skirt(line(j => j * n)); skirt(line(j => j * n + n - 1));
  const G = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['aColor', col, 3], ['aLay', lay, 4], ['aMat', m9, 1]]) G.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); G.setIndex(I); G.computeBoundingSphere(); return new THREE.Mesh(G, mat);
}
// ---- what stands at each place ----
const ROOFS = { vento: '#6a4636', metal: '#4c4458', agua: '#2e4a66', terra: '#7a5434', natureza: '#46543a', fogo: '#5c2c24', gelo: '#5a6a7c' };
/** a fire to rest at, with a tent and logs by it. x, z: where one stands; the fire is three metres ahead */
function stop(S, x, z, yaw) { const y = (a, b) => ground(S.x + a, S.z + b) - S.h, fx = x + Math.sin(yaw) * 3, fz = z + Math.cos(yaw) * 3; S.put(hearth(), fx, fz, 0, [.9, .9, 1], y(fx, fz)); const u = yaw - Math.PI, at = (r, f) => [fx - Math.cos(yaw) * r + Math.sin(yaw) * f, fz + Math.sin(yaw) * r + Math.cos(yaw) * f], [tx, tz] = at(4.6, 1), [gx, gz] = at(-2.4, 0); /* the tent to the right of whoever arrives, the log to the left */ S.put(tent(), tx, tz, u - .9, [1.6, 1.8, 2], y(tx, tz)); S.put([bit(new THREE.CylinderGeometry(.26, .3, 2.2, 8), '#4a3a32', 22, 0, .24, 0, 0, 0, Math.PI / 2)], gx, gz, u + 1.4, [.3, 1.1, .5], y(gx, gz)); fires.push({ x: S.x + fx, z: S.z + fz, y: S.h + y(fx, fz) + .15, s: .9, c: 'fire', near: 330 }); }
/** the way down to Domino City: a hall of concrete and green glass at the end of the road, its mouth to the land, sinking towards the sea */
function descentGate(S) {
  const C1 = '#8b8f92', C2 = '#5d6468', GL = '#4d9a9c', g = [];
  for (let i = 0; i < 9; i++) { const z = -5 - i * 3.1, y = -i * .55, w = 9.4; for (const s of [-1, 1]) g.push(box(.7, 6.4, 1, s * w / 2, y + 3.2, z, C1, 9), box(.36, 5.4, 2.4, s * w / 2, y + 3, z - 1.55, i % 2 ? GL : '#3f8488', 2)); g.push(box(w + 1.4, .8, 1.1, 0, y + 6.6, z, C1, 9), box(w, .3, 2.6, 0, y + 6.5, z - 1.55, GL, 2)); }
  g.push(box(15, 9.4, 1.8, 0, 9.5, -4.2, C2, 9), box(2.6, 11, 2.4, -6.6, 5.5, -4.2, C1, 9), box(2.6, 11, 2.4, 6.6, 5.5, -4.2, C1, 9), box(11, 6.2, .3, 0, 3, -11.5, '#0c1a20', 2), box(.2, 6.2, .4, 0, 3, -11.4, C2, 4), box(8, .5, .3, 0, 8.6, -3.2, '#7fe0dc', 7), box(1.5, 1.5, .3, 0, 10.8, -3.2, '#7fe0dc', 7, 0, .785));
  for (const s of [-1, 1]) { g.push(box(1, 1.1, 15, s * 6.6, .5, 6, C1, 9)); for (let i = 0; i < 4; i++) g.push(cyl(.12, .1, 4.4, s * 6.6, 0, i * 4, C2, 4, 7), box(.7, .16, .4, s * 6.3, 4.4, i * 4, '#bfeee6', 7)); }
  S.put(g, 0, 0); for (const s of [-1, 1]) S.wall(s * 5.4, -16, .9, 13, 0, 9), S.wall(s * 6.6, 6, .6, 7.6, 0, 1.4), S.wall(s * 6.6, -4.2, 1.4, 1.3, 0, 14); S.wall(0, -11.6, 5, .5, 0, 9);
}
/** a tall stone at the way in: where the place is read */
function mark(S, x, z) { S.put([box(1.1, 2.4, .5, 0, 1.2, 0, STONE, 0), box(1.5, .3, .9, 0, .15, 0, PALE, 0), box(.5, .5, .56, 0, 1.6, 0, '#8a7448', 2, 0, .78)], x, z, 0, [.7, .4, 3], ground(S.x + x, S.z + z) - S.h); }
/** the buildings of a place, to its kind. S: a Site at its middle */
function build(S, p) {
  if (p.cod === 'N-27') descentGate(S); if (p.story) return stop(S, ...p.story.camp), mark(S, p.story.camp[0] - 7, p.story.camp[1] + 3);
  const R = rng([...p.cod].reduce((n, q) => n * 31 + q.charCodeAt(0) | 0, 7)), roof = ROOFS[p.nacao], snow = GLOBE.cold(p.x, p.z) > .5, put = (list, x, z, ry, solid, s) => S.put(list, x, z, ry, solid, ground(S.x + x, S.z + z) - S.h, s);
  const round = (n, d, f) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .4, q = d * (.85 + R() * .3); f(Math.sin(a) * q, Math.cos(a) * q, a + Math.PI, i); } };
  // a tall stone at the way in: where the place is read
  put([box(1.1, 2.4, .5, 0, 1.2, 0, STONE, 0), box(1.5, .3, .9, 0, .15, 0, PALE, 0), box(.5, .5, .56, 0, 1.6, 0, '#d8b060', 2, 0, .78)], 0, 16, 0, [.7, .4, 3]);
  if (HUBS.includes(p.cod)) put(hearth(), 7, 24, 0, [.9, .9, 1]), put(tent(), 11, 21, .7, [1.6, 1.8, 2]);
  if (p.kind === 'town') round(8, 30, (x, z, f, i) => put(home(5 + R() * 3, 5 + R() * 3, 3.2 + R() * 2.6, i + p.cod.length * 7, { roof, snow, ruin: R() < .2 ? .5 : 0, lit: .4 }), x, z, f, [3.6, 3.6])), put(well(), 0, 0, 0, [1.4, 1.4, 2]);
  else if (p.kind === 'house') put(home(9, 8, 6, p.cod.length * 11, { roof, snow, lit: .3 }), 0, -12, 0, [4.8, 4.3]), put(home(5, 5, 3, 31, { roof, snow }), 14, 2, -1.2, [2.8, 2.8]), put(well(), -10, 2, 0, [1.4, 1.4, 2]);
  else if (p.kind === 'castle') { put([box(16, 12, 14, 0, 6, 0, '#77727a', 0), box(17, 1.2, 15, 0, 12.4, 0, PALE, 0), box(4, 5, .6, 0, 2.5, 7.1, '#14121a', 2)], 0, -18, 0, [8.2, 7.2]); for (const [x, z, h] of [[-10, -11, 20], [10, -11, 20], [-10, -26, 26], [10, -26, 26]]) put(tower(3, h, '#6e6972', roof), x, z, 0, [3.2, 3.2]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) put([box(3.6, 4 + R(), 1.4, 0, 2, 0, '#66616a', 0), box(1, 1, 1.5, -1.2, 4.6, 0, '#66616a', 0), box(1, 1, 1.5, 1.2, 4.6, 0, '#66616a', 0)], s * (12 + i * 3.6), 14 - i * .4, 0, [1.8, .8]); }
  else if (p.kind === 'tower') put(tower(5, 30, '#6e6972', roof), 0, -10, 0, [5.2, 5.2]), round(5, 17, (x, z) => put([box(1 + R() * 2, .7 + R(), 1 + R() * 2, 0, .3, 0, STONE, 0, R() * 3)], x, z, 0));
  else if (p.kind === 'church') put(home(8, 14, 7, 77, { wall: '#c8c2b4', stone: 1, roof, snow, pitch: 1.3 }), 0, -14, 0, [4.4, 7.4]), put(tower(2.2, 16, '#c8c2b4', roof), -7, -8, 0, [2.4, 2.4]);
  else if (p.kind === 'graves') { for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) if (R() < .8) put(grave(R() * 3 | 0), -14 + j * 5.6 + R(), -26 + i * 5 + R(), (R() - .5) * .2); put(home(5, 6, 3.4, 13, { stone: 1, roof, ruin: .3 }), 0, -36, 0, [2.8, 3.3]); }
  else if (p.kind === 'cave' || p.kind === 'peak') { round(9, 13, (x, z, f, i) => { if (i === 0) return; put([ball(1, 0, 0, 0, '#5c5862', 0, 6)], x, z - 14, R() * 6, [2.4, 2.4, 6], 2.4 + R() * 2); }); put([box(.7, 4.4, 1, -2.1, 2.2, 0, DK, 0), box(.7, 4.4, 1, 2.1, 2.2, 0, DK, 0), box(5.4, .9, 1.2, 0, 4.7, 0, DK, 0), box(3.6, 4.2, .2, 0, 2.1, -.5, '#08080c', 2)], 0, -8, 0, [2.6, .7]); }
  else if (p.kind === 'arena') { round(18, 26, (x, z, f, i) => put(column(5 + R() * 3, .8), x, z, 0, [1, 1])); round(14, 36, (x, z, f) => put([box(9, 2.4, 3, 0, 1.2, 0, PALE, 0), box(9, 1.2, 1.6, 0, 3, -.7, STONE, 0)], x, z, f, [4.5, 1.5])); }
  else if (p.kind === 'port') { put(home(9, 6, 4, 51, { roof, snow, lit: .3 }), -12, -10, .5, [4.8, 3.3]); for (let i = 0; i < 5; i++) put([cyl(.55, .55, 1.3, 0, 0, 0, WOOD, 2, 8)], 6 + R() * 8, -8 + R() * 8, 0, [.6, .6, 1.4]); put([cyl(.2, .14, 9, 0, 0, 0, WOOD, 2, 6), box(3, .14, .14, 0, 8, 0, WOOD, 2)], 8, -14, 0, [.3, .3]); }
  else if (p.kind === 'ruins') round(11, 17, (x, z) => put(column(1.5 + R() * 5.5), x, z, R() * 3, [.9, .9])), put([arch(5, 1.6, 2, 0, 3.4, 0, 0, PALE, 0, 1), box(1.4, 4, 2, -3.2, 2, 0, PALE, 0), box(1.4, 4, 2, 3.2, 2, 0, PALE, 0)], 0, -22, 0);
  else if (p.kind === 'lake') put([box(2.4, .2, 9, 0, .5, 0, WOOD, 2), cyl(.14, .14, 2, -1.1, -1, 4, WOOD, 2, 6), cyl(.14, .14, 2, 1.1, -1, 4, WOOD, 2, 6)], 34, -18, 2.1);
  else if (p.kind === 'forest') round(5, 9, (x, z) => put([box(.5, 1.8, .4, 0, .8, 0, STONE, 0, R() * 3, (R() - .5) * .3)], x, z, 0, [.4, .4, 2]));
}
/** an inn by the road: a house with a lamp, a lean-to for the horse, the fire before it. The fire is where the road is */
function inn(S, p) {
  const y = (a, b) => ground(S.x + a, S.z + b) - S.h, f = p.yaw, at = (a, b) => [Math.sin(f) * b - Math.cos(f) * a, Math.cos(f) * b + Math.sin(f) * a], put = (list, a, b, ry, solid) => { const [x, z] = at(a, b); S.put(list, x, z, ry, solid, Math.min(y(x, z), y(x + 2, z), y(x - 2, z), y(x, z + 2), y(x, z - 2)) + .1); }, R = rng(Math.round(p.x)), snow = GLOBE.cold(p.x, p.z) > .5;
  stop(S, 0, 0, f); put(home(8.4, 6.4, 5.6, 31 + (R() * 40 | 0), { roof: ['#46543a', '#5a4030', '#3f4456'][R() * 3 | 0], snow, lit: .8, stone: R() < .4 }), 13, 4, f + Math.PI / 2, [4.4, 3.4, 9]); put([box(3.6, .16, 3, 0, 2.5, 0, '#4a3a32', 2, 0, 0, .16), ...[[-1.6, 1.3], [1.6, 1.3], [-1.6, -1.3], [1.6, -1.3]].map(([a, b]) => box(.16, 2.5, .16, a, 1.25, b, WOOD, 2)), box(3, .5, .7, 0, .35, -.9, '#6a5442', 2), box(2.8, .14, .5, 0, .62, -.9, '#a08a4c', 2)], 12, -5, f + Math.PI / 2, [1.8, .6, 1]);
  put([cyl(.12, .1, 3.4, 0, 0, 0, WOOD, 2, 7), box(1.2, .1, .1, .5, 3.1, 0, WOOD, 2), box(.34, .46, .34, .95, 2.75, 0, '#e09a48', 7), box(.4, .06, .4, .95, 3.02, 0, DK, 2)], 5.4, 7, f, [.2, .2, 3.4]); if (R() < .7) put(cart(), 8, -9, f + 2.4, [1, 1.6, 1.2]); put(well(), 7, 11, 0, [1.4, 1.4, 2]);
}
/** a post where roads part: a board for each way, cut with its name (ui/wild.js reads it out) */
function post_(S, p) { S.put([cyl(.13, .1, 3, 0, 0, 0, WOOD, 2, 7), cone(.17, .3, 0, 3, 0, WOOD, 2, 7), ...p.arms.flatMap((a, i) => turn([box(.1, .34, 1.5, 0, 0, .8, i % 2 ? '#75604c' : '#6a5644', 2), box(.1, .24, .24, 0, 0, 1.56, i % 2 ? '#75604c' : '#6a5644', 2, 0, 0, .785), box(.12, .04, 1.1, 0, .05, .78, '#2a221c', 2), box(.12, .04, .8, 0, -.06, .7, '#2a221c', 2)], 0, 0, a.yaw, 2.6 - i * .42))], 0, 0, 0, [.2, .2, 3]); }
/** a port: the pier, and the ship that waits at it */
function wharf(S, P) {
  const put = (list, x, z, ry, solid) => S.put(list, x, z, ry, solid, ground(S.x + x, S.z + z) - S.h);
  put([cyl(.24, .2, 5, 0, 0, 0, WOOD, 2, 8), box(2.4, .2, .2, 0, 4.6, 0, WOOD, 2), box(.8, 1.1, .1, 1.3, 3.8, 0, '#7a1f2c', 2)], -4, 0, 0, [.4, .4]);
  put([box(5.4, 1.8, 13, 0, 1.1, 0, '#4c362a', 2), box(5.9, .4, 13.4, 0, 2.1, 0, WOOD, 2), cone(2.7, 4.5, 0, 1, 8.6, '#4c362a', 2, 4), cyl(.3, .22, 13, 0, 2.2, 0, WOOD, 2, 8), box(7.4, 5.4, .18, 0, 10, .2, '#d8ccae', 2), box(8, .24, .24, 0, 12.9, .2, WOOD, 2), box(3.6, 2.2, 3.4, 0, 3.4, -4.6, '#5a4232', 2)], 9, -4, .25, [3.2, 7.4]);
  put(hearth(), -7, 6, 0, [.9, .9, 1]); put(tent(), -11, 3, .7, [1.6, 1.8, 2]);
}
// ---- the fires out here: one at each port and one for each sheet of the Wind ----
export const HUBS = ['V-K02', 'V-Y01', 'V-N06', 'V-E01', 'V-F'];
for (const P of Object.values(GLOBE.PORTS)) SPOTS.camps['port_' + P.id] = { name: 'Porto da ' + GLOBE.NATION[P.id].nome, at: V(P.x - 7, 0, P.z + 9), yaw: Math.PI };
for (const cod of HUBS) { const p = GLOBE.placeOf(cod); SPOTS.camps[cod] = { name: p.nome, at: V(p.x + 7, 0, p.z + 27), yaw: Math.PI }; }
for (const p of GLOBE.PLACES) if (p.great?.camp) SPOTS.camps[p.cod] = { name: p.nome, at: V(p.x + p.great.camp[0], 0, p.z + p.great.camp[1]), yaw: p.great.camp[2] };
for (const p of GLOBE.PLACES) if (p.story) { const [x, z, yaw] = p.story.camp; SPOTS.camps[p.cod] = { name: p.nome, at: V(p.x + x, 0, p.z + z), yaw }; }
for (const p of GLOBE.MARKS) if (p.sight.camp) { const [x, z, yaw] = p.sight.camp; SPOTS.camps[p.cod] = { name: p.nome, at: V(p.x + x, 0, p.z + z), yaw }; }
for (const w of waymarks()) SPOTS.camps[w.id] = { name: w.name, at: V(w.x, 0, w.z), yaw: w.yaw };
// ---- the great places, each with its own builder ----
/** a tree without its wood */
function onlyLeaves(g) { const o = new THREE.BufferGeometry(), m = g.attributes.aMat, keep = []; for (let i = 0; i < m.count; i++) if (m.getX(i) === 23) keep.push(i); for (const [k, a] of Object.entries(g.attributes)) { const n = a.itemSize, v = new Float32Array(keep.length * n); keep.forEach((i, j) => { for (let c = 0; c < n; c++) v[j * n + c] = a.array[i * n + c]; }); o.setAttribute(k, new THREE.BufferAttribute(v, n)); } return o; }
const SPANS = GLOBE.BRIDGES.map((b, i) => ({ ...b, span: 1, key: 'bridge:' + i }));
const STORIES = GLOBE.PLACES.filter(p => p.story?.stages.length), GREATS = GLOBE.PLACES.filter(p => p.great), BUILD = { 'M-04': academy, 'M-05': thicket, 'M-17': forgemount, 'T-07': giza }, SIGHT = 1150;
/** the stone where a great place is read */
function stand(W) { const [x, z] = W.p.great.mark, y = ground(W.p.x + x, W.p.z + z); W.near(() => W.add([box(1.1, 2.4, .5, 0, 1.2, 0, STONE, 0), box(1.5, .3, .9, 0, .15, 0, PALE, 0), box(.5, .5, .56, 0, 1.6, 0, '#a8884c', 2, 0, .78)], x, y, z)).post(x, z, .7, y + 3); }
// ---- the streaming ----
const GRID = 96, WETS = new Set(['reed', 'stilt', 'shell']);
export class Outer {
  constructor(L, track, mat, grasses, water) {
    this.L = new THREE.Group(); L.add(this.L); this.track = track; this.mat = mat; this.wild = celWild(); this.live = new Map(); this.works = new Map(); this.stuff = new Map(); this.built = new Set(); this.grasses = grasses.map(m => ({ m, home: Object.fromEntries(['H', 'D', 'O', 'M'].map(k => [k, m.material.uniforms[k].value])) }));
    const leaf = celTree(), dead = celSee();
    this.kinds = { pine: [pineS(11, false), pineS(11, true), leaf], snow: [pineS(17, false, true), pineS(17, true, true), leaf], broad: [broadS(3, false), broadS(3, true), leaf], bare: [bareS(5, false), bareS(5, true), dead], bamboo: [bambooS(9, false), bambooS(9, true), leaf] };
    for (const k in TREES) { const [from, c, s] = TREES[k], re = REMADE[k] || (g => g); if (k === 'bamboo') continue; if (k !== 'gold') { const [near, far, m] = this.kinds[from]; this.kinds[k] = [re(leaves(near, c, s)), re(leaves(far, c, s)), k === 'stone' ? mat : m]; } else this.kinds.gold = this.kinds.broad; }
    this.things = {};
    this.dot = Object.fromEntries(Object.entries({ ...Object.fromEntries(Object.entries(TREES).map(([k, t]) => [k, t[3]])), pine: '#33442c', snow: '#8a9ab0', broad: '#8a6a24', bare: '#4a423c' }).map(([k, c]) => [k, prep(k === 'broad' || TREES[k] ? new THREE.IcosahedronGeometry(3, 0).translate(0, 5.6, 0).scale(...(TREES[k]?.[2] || [1, 1, 1])) : new THREE.ConeGeometry(2.6, 9, 5).translate(0, 5, 0), c, 2)]));
    this.rock = rockS(33);
    this.sea = water; const data = new Float32Array((GRID + 1) * (GRID + 1)), tex = new Uint8Array((GRID + 1) * (GRID + 1) * 4);
    this.field = { H: new THREE.DataTexture(data, GRID + 1, GRID + 1, THREE.RedFormat, THREE.FloatType), D: new THREE.DataTexture(tex, GRID + 1, GRID + 1, THREE.RGBAFormat), O: new THREE.Vector2(), M: new THREE.Vector2(GRID, GRID), data, tex }; this.field.D.minFilter = this.field.D.magFilter = THREE.LinearFilter; this.gAt = null; this.wx = 1e9;
  }
  /** the window of grass, filled again when the hero has walked some way from its middle */
  window(x, z) {
    const ox = Math.round((x + HALF) / STEP - GRID / 2) * STEP - HALF, oz = Math.round((z + HALF) / STEP - GRID / 2) * STEP - HALF, F = this.field, w = GRID + 1, c = new THREE.Color();
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const q = j * w + i, a = ox + i * STEP, b = oz + j * STEP, y = ground(a, b), R = road(a, b); F.data[q] = y; const slope = Math.abs(ground(a + 2, b) - y) + Math.abs(ground(a, b + 2) - y); const d = GLOBE.outside(a, b) ? earth(a, b, y, c) * smooth(2.2, 1.2, slope) * smooth(.2, 2.6, R.d - R.w) * smooth(.62, .3, cold(a, b)) : 0; F.tex.set([d * 255, c.r * 255, c.g * 255, c.b * 255], q * 4); }
    F.O.set(ox, oz); F.H.needsUpdate = F.D.needsUpdate = true; this.gAt = [x, z];
  }
  /** trees and stones of one piece */
  grow(a, b, fine) {
    const x0 = a * SPAN - HALF, z0 = b * SPAN - HALF, R = rng((a * 7919 + b * 104729) | 0), lists = {}, stuff = {}, rocks = [], solids = !this.built.has(a + ',' + b);
    for (let j = 0; j < SPAN; j += 9) for (let i = 0; i < SPAN; i += 9) {
      const x = x0 + i + R() * 8, z = z0 + j + R() * 8, r = R(), q = R(), turn = R() * TAU; let s = .75 + turn * 7.7 % .5; if (!GLOBE.outside(x, z)) continue; const land = GLOBE.landOf(x, z) && GLOBE.lot(x, z, q), w = GLOBE.wood(x, z); if (land) { let t = R() * 100, y = 0; for (const [k, m] of TERRAS[land].things) if ((t -= m) < 0) { const [, wide, s0, s1] = THINGS[k], u = x + 4 * Math.sin(turn), v = z + 4 * Math.cos(turn), z_ = s0 + (s1 - s0) * q; y = ground(u, v); if (y > WATER - (WETS.has(k) ? .5 : -.4) && (!WETS.has(k) || y < WATER + 1.6) && road(u, v).d > (wide ? 6 : 4.2) && (wide ? Math.hypot(ground(u + 2, v) - y, ground(u, v + 2) - y) < 1.5 : 1) && !GLOBE.spotAt(u, v, 58)) { (stuff[k] ||= []).push(M4(u, y - .08, v, turn, 0, 0, z_, z_, z_)); if (solids && wide) this.track.solid('land', { x: u, z: v, r: wide * z_, top: y + 2.2 * z_ }); } break; } } if (!w && GLOBE.kept(x, z)) continue; if (r > w * .8 + (q < .012 ? .4 : 0)) { if (q > .992) { const h = ground(x, z); if (h > WATER && road(x, z).d > 6) rocks.push([x, z, h, .5 + R() * R() * 2.2, turn]); } continue; }
      const h = ground(x, z); const wade = land === 'mangue'; if (h < WATER + (wade ? -.7 : 1) || h > 95 || road(x, z).d < 5 || Math.hypot(ground(x + 2, z) - h, ground(x, z + 2) - h) > 1.9) continue;
      const old = GLOBE.old(x, z), kind = cold(x, z) > .5 || h > 74 ? 'snow' : old && q < .8 ? 'pine' : land ? TERRAS[land].tree[q * 1.013 % 1 < (TERRAS[land].tree[3] || 0) ? 2 : 0] : (SKINC[GLOBE.nationAt(x, z)] || SKINC.natureza)[3], at = GLOBE.spotAt(x, z, 40); if (old) s *= 1.3; (lists[kind] ||= []).push(M4(x, h - .2, z, turn, 0, 0, s, s, s)); if (solids && (!at || at.great)) this.track.solid('land', { x, z, r: .45 * s * (kind === 'giant' ? 2.8 : kind === 'bamboo' ? 2.4 : 1), top: h + 8 });
    }
    const out = []; const many = (g, m, list) => { const o = new THREE.InstancedMesh(g, m, list.length); list.forEach((q, i) => o.setMatrixAt(i, q)); o.computeBoundingSphere(); this.L.add(o); out.push(o); return o; };
    for (const k in lists) { const [full, far, m] = this.kinds[k]; const o = many(fine === 2 ? this.dot[k] : fine ? full : far, fine === 2 ? this.mat : m, lists[k]); if (fine === 1) o.layers.enable(9); }
    if (fine < 2) for (const k in stuff) { const wide = THINGS[k][1]; if (!fine && !wide) continue; many(this.things[k] ||= made(THINGS[k][0]), this.mat, stuff[k]).layers.enable(wide ? 1 : 0); }
    if (rocks.length) { many(this.rock, this.mat, rocks.map(([x, z, h, s, t]) => M4(x, h + s * .1, z, t, 0, 0, s, s * .8, s))); if (solids) for (const [x, z, h, s] of rocks) if (s > .85) this.track.solid('land', { x, z, r: s * .95, top: h + s * .8 }); }
    this.built.add(a + ',' + b); return out;
  }
  /** the great places (great.js) are built a part at a time while the hero is still far, and taken down when he has gone. What is only seen from near by has its own mesh */
  raise(x, z, all) {
    for (const p of GREATS) {
      const d = Math.hypot(p.x - x, p.z - z), o = this.works.get(p.cod);
      if (!o) { if (d > SIGHT) continue; const W = new Work(p, this.track, !this.built.has(p.cod)); this.built.add(p.cod); this.works.set(p.cod, { W, run: BUILD[p.cod](W), set: null }); if (!all) return; }
      const q = this.works.get(p.cod);
      if (q.run) { do { if (q.run.next().done) { q.run = null; stand(q.W); } } while (all && q.run); if (!all) return; }
      if (!q.set) { q.join ||= this.join(q); let r; do r = q.join.next(); while (all && !r.done); if (r.done) { q.set = r.value; q.join = null; } if (!all) return; }
      for (const m of q.set) if (m.userData.fine) m.visible = d < p.great.R + 120;
      if (d > SIGHT + 180) { for (const m of q.set) { this.L.remove(m); m.geometry.dispose(); } this.works.delete(p.cod); }
    }
  }
  /** the same for the places of the story: the stages of the chapters themselves (relive.js) */
  revive(x, z, all) {
    for (const p of STORIES) {
      const d = Math.hypot(p.x - x, p.z - z), q = this.works.get(p.cod);
      if (!q) { if (d > 900) continue; const first = !this.built.has(p.cod); this.built.add(p.cod); const o = { run: relive(p, p.story.stages, this.track, first, STAGES.make), join: null, set: null }; this.works.set(p.cod, o); if (!all) return; }
      const o = this.works.get(p.cod); let r;
      if (o.run) { do r = o.run.next(); while (all && !r.done); if (r.done) { o.run = null; o.join = this.join({ W: r.value }); } if (!all) return; }
      if (!o.set) { do r = o.join.next(); while (all && !r.done); if (r.done) { o.set = r.value; o.join = null; } if (!all) return; }
      for (const m of o.set) if (m.userData.fine) m.visible = d < 210;
      if (d > 1080) { for (const m of o.set) { this.L.remove(m); m.geometry.dispose(); } this.works.delete(p.cod); }
    }
  }
  /** what a great place was built of, joined and shown a piece at a time, so that no frame has to carry it all */
  *join(q) {
    const set = [];
    for (const list of [q.W.main, q.W.fine]) {
      for (let i = 0; i < list.length;) { let n = 0, j = i; while (j < list.length && n < 60000) n += list[j++].attributes.position.count; const part = list.slice(i, j), m = new THREE.Mesh(mergeGeometries(part), this.mat); part.forEach(g => g.dispose()); m.layers.enable(1); if (list === q.W.fine) { m.userData.fine = 1; m.visible = false; } this.L.add(m); set.push(m); i = j; yield; }
      list.length = 0;
    }
    for (const m of q.W.extra) { this.L.add(m); enrich(m); set.push(m); }
    return set;
  }
  /** the leaves of a tree too great for grow(): copies of the cherry's crown, heaped in a cloud r wide */
  crown(p, c, r, h) { const R = rng(7), g = this.crowned ||= onlyLeaves(this.kinds.cherry[0]), n = 30, o = new THREE.InstancedMesh(g, this.kinds.cherry[2], n), y = ground(p.x, p.z); for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt(i / n) * r, s = 1 + R() * .35; o.setMatrixAt(i, M4(p.x + Math.sin(a) * d, y + c.y - 5.6 * s + h * .5 * (1 - (d / r) ** 2) + R(), p.z + Math.cos(a) * d, R() * 6, 0, 0, s, s * .9, s)); } o.computeBoundingSphere(); o.layers.enable(9); return o; }
  drop(o) { for (const m of o.list) { this.L.remove(m); if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); } }
  /** brings what stands round (x, z) up to date. all: everything near at once, as after a jump */
  update(x, z, all) {
    this.raise(x, z, all); this.revive(x, z, all); const away = GLOBE.outside(x, z); for (const G of this.grasses) { const u = G.m.material.uniforms, F = away ? this.field : G.home; u.H.value = F.H; u.D.value = F.D; u.O.value = F.O; u.M.value = F.M; }
    if (away && (all || !this.gAt || Math.hypot(x - this.gAt[0], z - this.gAt[1]) > 64)) this.window(x, z);
    if (all || Math.hypot(x - this.wx, z - (this.wz || 0)) > 24 || this.pending) {
      this.wx = x; this.wz = z; const ci = Math.floor((x + HALF) / SPAN), cj = Math.floor((z + HALF) / SPAN), reach = Math.ceil(VIEW.far / SPAN), want = [];
      for (let a = ci - reach; a <= ci + reach; a++) for (let b = cj - reach; b <= cj + reach; b++) {
        const x0 = a * SPAN - HALF, z0 = b * SPAN - HALF; if (x0 >= -HALF && x0 + SPAN <= HALF && z0 >= -HALF && z0 + SPAN <= ZMAX) continue; // all of it is old land
        const d = Math.hypot(clamp(x, x0, x0 + SPAN) - x, clamp(z, z0, z0 + SPAN) - z); if (d > VIEW.far) continue; want.push({ a, b, k: a + ',' + b, d, lod: d < 40 ? 0 : d < VIEW.near ? 1 : 2 });
      }
      for (const [k, o] of this.live) if (!want.some(w => w.k === k)) { this.drop(o); this.live.delete(k); }
      want.sort((p, q) => p.d - q.d); this.pending = false; let budget = all ? 40 : 1;
      for (const w of want) {
        const old = this.live.get(w.k); if (old && old.lod === w.lod) continue; if (!budget || all && w.lod === 2 && budget < 30) { this.pending = true; continue; } budget--;
        const m = ground_(w.a, w.b, w.lod === 2 ? 4 : 1, this.wild), list = m ? [m] : []; if (m) this.L.add(m);
        list.push(...this.grow(w.a, w.b, w.lod === 0 ? 1 : w.lod === 1 ? 0 : 2));
        // the sea, where a piece lies clear of the old land and dips under it
        const x0 = w.a * SPAN - HALF, z0 = w.b * SPAN - HALF; if ((x0 >= HALF || x0 + SPAN <= -HALF || z0 >= ZMAX || z0 + SPAN <= -HALF) && piece(w.a, w.b).some(h => h < WATER)) { const s = new THREE.Mesh(this.seaGeo ||= new THREE.PlaneGeometry(SPAN, SPAN).rotateX(-Math.PI / 2), this.sea); s.position.set(x0 + SPAN / 2, WATER, z0 + SPAN / 2); this.L.add(s); list.push(s); }
        if (old) this.drop(old); this.live.set(w.k, { lod: w.lod, list });
      }
      // the places
      for (const p of [...GLOBE.PLACES.filter(p => !p.old && !p.great), ...Object.values(GLOBE.PORTS), ...waymarks(), ...signs(), ...GLOBE.MARKS, ...SPANS]) {
        const key = p.cod || (p.id ? 'port:' + p.id : p.key), d = Math.hypot(p.x - x, p.z - z), here = this.stuff.get(key);
        if (d < (p.sight ? Math.max(1000, VIEW.place) : VIEW.place) && !here) { const S = new Site(this.built.has(key) ? { solid() { } } : this.track, { x: p.x, z: p.z, h: p.span ? p.h : ground(p.x, p.z) }); let more; if (p.sight) { more = sight(S, p); if (p.sight.camp) stop(S, ...p.sight.camp); } else if (p.span) bridge(S, p); else if (p.cod) build(S, p); else if (p.id && p.W) inn(S, p); else if (p.key) post_(S, p); else wharf(S, p); this.built.add(key); const m = new THREE.Mesh(S.geo(), this.mat); m.layers.enable(1); if (more?.spin) for (const q of more.spin) { const w = new THREE.Mesh(mergeGeometries(q.list), this.mat); w.position.set(q.x, q.y, q.z); w.rotation.set(0, q.ry, 0, 'YXZ'); w.userData.spin = q.v; w.onBeforeRender = () => { w.rotation.z = G.uTime.value * q.v; }; w.layers.enable(1); m.add(w); } if (S.smokes) m.add(plume(S.smokes)); if (more?.crown) m.add(this.crown(p, ...more.crown)); this.L.add(m); this.stuff.set(key, m); }
        else if (d > (p.sight ? Math.max(1000, VIEW.place) : VIEW.place) + 160 && here) { this.L.remove(here); here.geometry.dispose(); this.stuff.delete(key); }
      }
    }
    return away;
  }
  /** the sea far from any coast is not for swimming: whoever goes out is carried back */
  hold(p) { if (!GLOBE.outside(p.x, p.z)) return false; const s = GLOBE.inland(p.x, p.z); if (s > -90) return false; const e = 6, gx = GLOBE.inland(p.x + e, p.z) - GLOBE.inland(p.x - e, p.z), gz = GLOBE.inland(p.x, p.z + e) - GLOBE.inland(p.x, p.z - e), l = Math.hypot(gx, gz) || 1, k = Math.min(1.2, -90 - s); p.x += gx / l * k; p.z += gz / l * k; return true; }
}
