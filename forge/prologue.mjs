// The man-shaped creatures of Prologue A, on the fighters' skeleton like those of forge/creatures.mjs, so that they take the clips, the throws and the falls of a fighter. No cloth, so no Blender.
// usage: node forge/prologue.mjs   -> fighters/nightslasher, fighters/nsblade, fighters/redfury (model.glb)
import * as THREE from 'three'; import { mkdirSync, statSync } from 'fs';
import { Builder } from './kit/builder.js'; import { writeModel, io } from './kit/glb.js'; import { BONES } from '../src/characters/rig.js';
const here = new URL('..', import.meta.url).pathname;
const src = await (await io()).read(here + 'fighters/shinkai/model.glb'), x = src.getRoot().getDefaultScene().getExtras();
const J0 = {}; for (const n of src.getRoot().listNodes()) if (BONES.includes(n.getName())) J0[n.getName()] = n.getWorldTranslation().slice();
const v = a => new THREE.Vector3(...a), UP = v([0, 1, 0]), Q = (ax, a) => new THREE.Quaternion().setFromAxisAngle(v(ax), a), aim = d => new THREE.Quaternion().setFromUnitVectors(UP, v(d).normalize()), clamp = (q, a, b) => Math.max(a, Math.min(b, q));
const M = (g, p, q, s = [1, 1, 1]) => g.applyMatrix4(new THREE.Matrix4().compose(Array.isArray(p) ? v(p) : p, q || new THREE.Quaternion(), v(s)));
/** joints with longer or shorter arms: the hand and its fingers move together */
function joints(arm = 1) { const J = {}; for (const k in J0) J[k] = J0[k].slice(); for (const s of ['L', 'R']) { const up = J['up' + s], fo = J['fo' + s], ha = J['ha' + s], nf = fo.map((q, i) => up[i] + (q - up[i]) * arm), nh = ha.map((q, i) => nf[i] + (q - fo[i]) * arm), d = nh.map((q, i) => q - ha[i]); J['fo' + s] = nf; J['ha' + s] = nh; for (const k in J) if (/^f\d/.test(k) && k.endsWith(s)) J[k] = J[k].map((q, i) => q + d[i]); } return J; }
function kit(J) {
  const b = new Builder();
  const limb = (a, c, r, color, bone, mat = 5, r1 = r) => { const d = v(c).sub(v(a)), L = d.length(), q = aim(d.toArray()); b.geo(M(new THREE.CylinderGeometry(r1, r, L, 12, 3, true), v(a).lerp(v(c), .5), q), bone, color, mat); b.geo(M(new THREE.SphereGeometry(r, 12, 8), a), bone, color, mat); b.geo(M(new THREE.SphereGeometry(r1, 12, 8), c), bone, color, mat); };
  const ball = (p, r, color, bone, s, mat = 5, q) => b.geo(M(new THREE.SphereGeometry(r, 16, 12), p, q, s || [1, 1, 1]), bone, color, mat);
  const cone = (a, c, r, color, bone, mat = 5, n = 8, flat = 1) => { const d = v(c).sub(v(a)); b.geo(M(new THREE.ConeGeometry(r, d.length(), n), v(a).lerp(v(c), .5), aim(d.toArray()), [1, 1, flat]), bone, color, mat); };
  const barrel = (y0, y1, r0, r1, z, color, bone, mat = 5, sz = 1) => b.geo(M(new THREE.CylinderGeometry(r1, r0, y1 - y0, 18, 4), [0, (y0 + y1) / 2, z], null, [1, 1, sz]), bone, color, mat);
  const box = (w, h, d, p, color, bone, mat = 5, q) => b.geo(M(new THREE.BoxGeometry(w, h, d), p, q), bone, color, mat);
  // a hanging strip of cloth: follows the hips at the top and each leg further down, so that it opens when he steps
  const hy = J.thL[1], ky = J.shL[1];
  const hang = (px, py, pz) => { if (py > hy + .08) return { hips: 1 }; const s = px >= 0 ? 'L' : 'R', side = clamp(Math.abs(px) / .09, .25, 1), t = clamp((hy + .08 - py) / (hy - ky), 0, 1) * .9 * side, low = clamp((ky - py) / .25, 0, 1); return { hips: 1 - t, ['th' + s]: t * (1 - low * .7), ['sh' + s]: t * low * .7 }; };
  /** top [x,y,z] to bottom [x,y,z]; w0/w1 half widths across `side` (unit [x,z]) */
  const panel = (top, bot, w0, w1, color, mat = 5, side = [1, 0], th = .006, weights = hang) => { const rows = 12, g = new THREE.BoxGeometry(1, 1, 1, 2, rows, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = .5 - P.getY(i), a = P.getX(i) * 2, w = w0 + (w1 - w0) * u, z = P.getZ(i) * th; P.setXYZ(i, top[0] + (bot[0] - top[0]) * u + side[0] * a * w - side[1] * z, top[1] + (bot[1] - top[1]) * u, top[2] + (bot[2] - top[2]) * u + side[1] * a * w + side[0] * z); } g.computeVertexNormals(); b.geo(g, weights, color, mat); };
  return { J, b, limb, ball, cone, barrel, box, panel };
}
/** what he holds lies along +y from the palm */
function weapon(build) { const b = new Builder(); const W = { cyl: (r0, r1, y0, y1, color, mat = 5) => b.geo(M(new THREE.CylinderGeometry(r1, r0, y1 - y0, 10), [0, (y0 + y1) / 2, 0]), 'haR', color, mat), box: (w, h, d, p, color, mat = 4, q) => b.geo(M(new THREE.BoxGeometry(w, h, d), p, q), 'haR', color, mat), cone: (a, c, r, color, mat = 4, flat = 1, n = 4) => { const d = v(c).sub(v(a)); b.geo(M(new THREE.ConeGeometry(r, d.length(), n), v(a).lerp(v(c), .5), aim(d.toArray()), [flat, 1, 1]), 'haR', color, mat); }, ball: (r, p, color, mat = 7) => b.geo(M(new THREE.SphereGeometry(r, 10, 8), p), 'haR', color, mat) }; build(W); const a = b.a, f = q => Float32Array.from(q); let y0 = 0, y1 = 0; for (let i = 1; i < a.pos.length; i += 3) { y0 = Math.min(y0, a.pos[i]); y1 = Math.max(y1, a.pos[i]); } return { mesh: { name: 'weapon', P: f(a.pos), N: f(a.nor), S: f(a.sn), C: f(a.col), M: f(a.mat), F: new Float32Array(a.pos.length / 3 * 4), I: Uint32Array.from(a.idx) }, x: { y0: .15, y1 } }; }
async function write(id, K, { scale = x.scale, w, capScale = 1 } = {}) {
  const a = K.b.a, f = q => Float32Array.from(q), n = a.pos.length / 3; mkdirSync(here + 'fighters/' + id, { recursive: true });
  const meshes = [{ name: 'body', P: f(a.pos), N: f(a.nor), S: f(a.sn), C: f(a.col), M: f(a.mat), F: new Float32Array(n * 4), si: Uint8Array.from(a.si), sw: f(a.sw), I: Uint32Array.from(a.idx) }]; if (w) meshes.push(w.mesh);
  await writeModel(here + `fighters/${id}/model.glb`, { J: K.J, meshes, extras: { format: 'vat-fighter/1', scale, lift: x.lift, sho: x.sho, inkBody: .5, capScale, legScale: 1, soft: null, folds: 0, ...(w && { weapon: w.x }) } });
  console.log(id, n, 'vertices', (statSync(here + `fighters/${id}/model.glb`).size / 1e3).toFixed(0), 'kB');
}
/** shared trunk and limbs of a slim body */
function body(K, { skin, dark, chest = .14, waist = .09, limbs = 1, glove = dark, boot = dark }) {
  const { J, limb, ball, barrel } = K, hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
  barrel(hy - .06, hy + h * .25, .115, waist, z, dark, 'hips', 5, .72); barrel(hy + h * .2, hy + h * .55, waist, waist * 1.1, z, skin, 'spine', 5, .72); barrel(hy + h * .5, cy + .02, waist * 1.1, chest, z, skin, 'chest', 5, .68); ball([0, cy + .01, z], chest, skin, 'chest', [1.18, .42, .66]);
  for (const s of ['L', 'R']) { const S = J['up' + s], E = J['fo' + s], H = J['ha' + s], T = J['th' + s], N = J['sh' + s], F = J['ft' + s], toe = J['to' + s];
    ball(S, .062 * limbs, skin, 'up' + s); limb(S, E, .048 * limbs, skin, 'up' + s, 5, .034 * limbs); limb(E, H, .036 * limbs, skin, 'fo' + s, 5, .026 * limbs); ball(H, .036, glove, 'ha' + s, [1.1, .7, 1]);
    limb(T, N, .070 * limbs, dark, 'th' + s, 5, .046 * limbs); limb(N, F, .048 * limbs, boot, 'sh' + s, 5, .036 * limbs); ball(F, .042, boot, 'ft' + s); limb(F, [toe[0], .038, toe[2] + .03], .040, boot, 'ft' + s, 5, .03); }
  limb(J.neck, J.head, .034, skin, 'neck');
}
/** thin clawed fingers carried on past the hand */
function claws(K, color, tip, len = .09, r = .011) { for (const s of ['L', 'R']) { const E = K.J['fo' + s], H = K.J['ha' + s], d = v(H).sub(v(E)).normalize(); for (let i = -1; i <= 2; i++) { const a = v(H).addScaledVector(d, .03).add(v([0, 0, i * .022 - .008])), m = a.clone().addScaledVector(d, len), t = m.clone().addScaledVector(d, len * .65).add(v([0, -.03, .012])); K.limb(a.toArray(), m.toArray(), r, color, 'ha' + s, 5, r * .7); K.cone(m.toArray(), t.toArray(), r * .9, tip, 'ha' + s, 4, 5); } } }

// ---------------------------------------------------------------- Nightslasher, as it forms: a slim black shape in a long coat, a rose face, blue-black hair
async function formless() {
  const J = joints(1.08), K = kit(J), { limb, ball, cone, box, panel } = K, hy = J.thL[1], cy = J.upL[1], z = J.spine[2];
  const B = '#10111c', D = '#0a0a12', BL = '#1d2647', ROSE = '#c4566a', ROSED = '#6e2438';
  body(K, { skin: B, dark: D, chest: .125, waist: .08, limbs: .88 });
  // the long coat: open in front, down to the ankles
  for (const s of [-1, 1]) {
    panel([s * .085, hy + .12, z + .085], [s * .14, .14, z + .10], .045, .062, B);
    panel([s * .128, hy + .12, z], [s * .215, .12, z - .01], .075, .095, B, 5, [0, 1]);
    panel([s * .058, hy + .12, z - .09], [s * .085, .10, z - .16], .062, .095, BL);
    box(.022, .40, .014, [s * .082, cy - .20, z + .104], BL, 'chest', 5, Q([0, 0, 1], -s * .2)); // lapels
    cone([s * .05, cy + .02, z + .03], [s * .10, cy + .15, z - .01], .05, B, 'chest', 5, 4, .4); // standing collar
  }
  for (let i = 0; i < 9; i++) { const y = cy - .06 - i * .052, bone = i < 3 ? 'chest' : i < 6 ? 'spine' : 'hips', zz = z + (i < 3 ? .094 : .075); for (const s of [-1, 1]) box(.046, .011, .012, [s * .019, y, zz], '#39457a', bone, 4, Q([0, 0, 1], s * .55)); } // the column of chevrons down the middle
  // cuffs
  for (const s of ['L', 'R']) { const E = J['fo' + s], H = J['ha' + s]; limb(v(E).lerp(v(H), .55).toArray(), v(E).lerp(v(H), .96).toArray(), .040, D, 'fo' + s, 5, .046); }
  claws(K, D, D, .055, .009);
  // the head: rose face, hollow eyes, a jagged grin, hair falling to the sides
  const hd = J.head, Y = hd[1] + .09, Z = hd[2] + .005;
  ball([0, Y, Z], .092, ROSE, 'head', [.90, 1.12, .92]); cone([0, Y - .05, Z + .025], [0, Y - .14, Z + .035], .052, ROSE, 'head', 5, 8, .7);
  for (const s of [-1, 1]) { ball([s * .034, Y - .002, Z + .074], .024, '#14040a', 'head', [1.25, .65, .6], 0, Q([0, 0, 1], s * .35)); ball([s * .030, Y - .004, Z + .089], .0065, '#ff8a9a', 'head', null, 7); ball([s * .052, Y - .035, Z + .060], .02, ROSED, 'head', [.6, 1.6, .5]); }
  box(.052, .009, .012, [0, Y - .062, Z + .075], '#14040a', 'head', 0); for (let i = -2; i <= 2; i++) cone([i * .012, Y - .058, Z + .078], [i * .012, Y - .072 - (i % 2 ? .006 : 0), Z + .080], .005, '#14040a', 'head', 0, 4);
  ball([0, Y + .035, Z - .022], .103, '#17162e', 'head', [1, 1, 1.02]);
  for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, X = a * .085; cone([X * .6, Y + .105 - Math.abs(a) * .012, Z + .025], [X * 1.35, Y + .025 - Math.abs(a) * .085, Z + .098 - a * a * .03], .026, i % 2 ? '#252152' : '#17162e', 'head', 3, 4, .45); }
  for (let i = 0; i < 16; i++) { const a = .9 + i / 15 * 4.5, s = Math.sin(a), c = Math.cos(a); cone([s * .07, Y + .06, Z - .02 + c * .07], [s * .135, Y - .08 - (i % 3) * .02, Z - .02 + c * .13], .030, i % 3 ? '#17162e' : '#252152', 'head', 3, 4, .5); }
  for (let i = -2; i <= 2; i++) cone([i * .03, Y + .10, Z - .03], [i * .07, Y + .18 - Math.abs(i) * .015, Z - .10], .026, '#17162e', 'head', 3, 4, .5);
  // the black thing that sticks up behind his right shoulder
  const base = [-.15, cy + .02, z - .12]; limb([-.09, cy - .18, z - .12], base, .018, D, 'chest'); limb(base, [-.24, cy + .17, z - .13], .022, D, 'chest', 5, .014);
  for (const [a, b] of [[[-.24, cy + .17], [-.36, cy + .27]], [[-.23, cy + .16], [-.25, cy + .34]], [[-.22, cy + .15], [-.12, cy + .25]], [[-.21, cy + .10], [-.36, cy + .11]]]) cone([a[0], a[1], z - .13], [b[0], b[1], z - .14], .024, D, 'chest', 4, 4, .5);
  return write('nightslasher', K, { scale: x.scale * 1.04, capScale: .9 });
}

// ---------------------------------------------------------------- Nightslasher grown: hooded, black and red, blades behind him and the sword it made
async function bladed() {
  const J = joints(1.1), K = kit(J), { limb, ball, cone, box, panel, barrel } = K, hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
  const R = '#86121c', RD = '#4a0a14', B = '#17101c', D = '#0c0810', P = '#2a1c34', ST = '#8d8798';
  body(K, { skin: B, dark: D, chest: .155, waist: .10 });
  barrel(hy + h * .45, cy + .045, .125, .175, z - .005, B, 'chest', 5, .70); // the wrapped chest
  for (let i = 0; i < 3; i++) box(.30 - i * .02, .034, .022, [0, cy - .12 - i * .085, z + .105 - i * .006], i % 2 ? D : P, i < 2 ? 'chest' : 'spine', 5, Q([0, 0, 1], (i - 1) * .16));
  box(.05, .44, .016, [.05, cy - .16, z + .122], R, 'chest', 5, Q([0, 0, 1], .5)); barrel(hy + .02, hy + .10, .128, .12, z, RD, 'hips', 5, .76);
  // robe to the floor, in hanging strips of uneven length
  const N = 18; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), top = [s * .12, hy + .09, z + c * .09], end = .05 + (i * 7 % 5) * .035 + (c > .9 ? .25 : 0); panel(top, [s * .25, end, z + c * .22 - .02], .030, .048, [B, B, P, B, RD, D][i % 6], 5, [c, -s]); }
  for (const s of [-1, 1]) panel([s * .035, hy + .09, z + .105], [s * .05, .30, z + .15], .022, .032, R);
  // shoulders: a red mantle that ends in points
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); cone([s * .13, cy + .055, z + c * .09], [s * (.25 + (i % 2) * .05), cy - .11 - (i % 3) * .04, z + c * .17], .075, i % 3 ? RD : R, Math.abs(s) > .8 ? (s > 0 ? { chest: .5, upL: .5 } : { chest: .5, upR: .5 }) : 'chest', 5, 4, .45); }
  for (const s of ['L', 'R']) { const E = J['fo' + s], H = J['ha' + s], e = s === 'L' ? 1 : -1;
    limb(v(E).lerp(v(H), .1).toArray(), v(E).lerp(v(H), .9).toArray(), .044, D, 'fo' + s, 4, .038); for (let i = 0; i < 3; i++) { const p = v(E).lerp(v(H), .25 + i * .22); cone([p.x, p.y + .02, p.z - .01], [p.x + e * .06, p.y + .11 - i * .015, p.z - .04], .016, ST, 'fo' + s, 4, 4, .5); }
    for (let i = 0; i < 3; i++) { const p = v(J['up' + s]).lerp(v(E), .5 + i * .24); panel([p.x, p.y - .02, p.z], [p.x + e * .03, p.y - .26 - i * .03, p.z - .03], .04, .012, i % 2 ? RD : B, 5, [1, 0], .006, () => ({ ['up' + s]: 1 })); } }
  claws(K, D, '#b0222c', .06, .011);
  // the hood, deep and peaked, and nothing in it but two red lights and a red glow
  const hd = J.head, Y = hd[1] + .09, Z = hd[2];
  ball([0, Y, Z - .005], .082, '#12060a', 'head', [.95, 1.12, .9], 0);
  // shell of the hood: a sphere with the front cut away
  { const g = new THREE.SphereGeometry(.125, 24, 16, Math.PI / 2 + .95, Math.PI * 2 - 1.9, 0, Math.PI * .78); const inner = g.clone().scale(.93, .93, .93); const ix = inner.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } const n = inner.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); K.b.geo(M(g, [0, Y + .012, Z - .012], null, [1, 1.16, 1.08]), 'head', R, 5); K.b.geo(M(inner, [0, Y + .012, Z - .012], null, [1, 1.16, 1.08]), 'head', '#1c0408', 0); }
  cone([0, Y + .115, Z - .04], [0, Y + .185, Z - .12], .085, R, 'head', 5, 6, .8);
  for (const s of [-1, 1]) { panel([s * .10, Y - .02, Z + .02], [s * .09, cy - .14, z + .13], .038, .014, R, 5, [.3, s * .95], .008, () => ({ head: .35, chest: .65 })); ball([s * .030, Y + .012, Z + .072], .011, '#ff2418', 'head', [1.5, .6, .8], 7); ball([s * .034, Y - .03, Z + .066], .016, '#b01018', 'head', [.5, 1.7, .4], 7); }
  panel([0, Y - .01, Z - .10], [0, cy - .22, z - .15], .09, .045, RD, 5, [1, 0], .01, (px, py) => ({ chest: py > cy ? .5 : 1, head: py > cy ? .5 : 0 }));
  // the sheaf of blades that bristles behind his left side
  const hub = [.10, cy - .20, z - .14]; ball(hub, .06, D, 'chest', [1.2, 1, .8]);
  for (const [dx, dy, L, r] of [[.9, .75, .50, .022], [1, .48, .58, .026], [1, .22, .46, .020], [1, -.05, .55, .024], [.8, -.32, .40, .018], [.55, .95, .44, .018], [1, .62, .34, .016], [.9, -.18, .32, .015]]) { const d = v([dx, dy, -.22]).normalize(), m = v(hub).addScaledVector(d, L * .28), t = v(hub).addScaledVector(d, L); limb(hub, m.toArray(), .009, D, 'chest'); box(.075, .012, .016, m.toArray(), '#3a2c34', 'chest', 4, aim(d.toArray())); cone(m.toArray(), t.toArray(), r, '#4a4452', 'chest', 4, 4, .35); }
  // its own sword: long, straight, a red line down the middle
  const w = weapon(W => { W.cyl(.019, .017, -.20, .10, '#140a0e'); for (let i = 0; i < 5; i++) W.cyl(.022, .022, -.17 + i * .055, -.155 + i * .055, R); W.cone([0, -.19, 0], [0, -.27, 0], .03, ST); W.box(.035, .035, .26, [0, .115, 0], '#2a1c24'); for (const s of [-1, 1]) { W.cone([0, .115, s * .12], [0, .20, s * .19], .022, '#2a1c24'); W.cone([0, .115, s * .06], [0, .03, s * .13], .016, R); }
    W.box(.014, 1.0, .092, [0, .63, 0], '#8f8898'); W.cone([0, 1.13, 0], [0, 1.33, 0], .046, '#8f8898', 4, .21); W.box(.018, .92, .014, [0, .58, 0], '#ff2a20', 7); W.ball(.026, [0, .125, 0], '#ff4a20'); });
  return write('nsblade', K, { scale: x.scale * 1.2, w, capScale: 1 });
}

// ---------------------------------------------------------------- Red Fury: a dark red reptile that walks on two legs
async function redfury() {
  const J = joints(1.16), K = kit(J), { limb, ball, cone, barrel, box } = K, hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
  const R = '#5c0f16', RD = '#2c070c', RL = '#8e1c22', BE = '#43101a', W = '#e8dcc8', BL = '#a0101a';
  body(K, { skin: R, dark: RD, chest: .165, waist: .095, limbs: 1.12, glove: RD, boot: RD });
  ball([0, hy + h * .80, z + .045], .13, BE, 'chest', [1.1, 1.05, .72]); ball([0, hy + h * .42, z + .03], .085, BE, 'spine', [1, 1.5, .75]);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) cone([s * .02, cy - .06 - i * .085, z + .128 - i * .012], [s * (.15 - i * .014), cy - .11 - i * .085, z + .075 - i * .008], .011, RL, i < 2 ? 'chest' : 'spine', 5, 5); // the pale stripes of the flanks
  ball([0, cy - .02, z - .06], .14, RD, 'chest', [1.35, 1, .85]); // hunched back
  for (let i = 0; i < 9; i++) { const y = cy + .09 - i * .075, zz = z - .17 + Math.max(0, i - 2) * .013; cone([0, y, zz + .02], [0, y + .045, zz - .085 + i * .004], .024, i % 2 ? RL : RD, i < 4 ? 'chest' : i < 6 ? 'spine' : 'hips', 4, 4, .5); }
  for (const s of ['L', 'R']) { const e = s === 'L' ? 1 : -1, S = J['up' + s], E = J['fo' + s], N = J['sh' + s], toe = J['to' + s];
    ball(S, .092, R, 'up' + s, [1.1, 1, 1]); cone([S[0], S[1] + .05, S[2]], [S[0] + e * .07, S[1] + .17, S[2] - .06], .026, RD, 'up' + s, 4, 5); cone(E, [E[0] + e * .07, E[1] + .03, E[2] - .13], .022, RD, 'fo' + s, 4, 5); cone(N, [N[0], N[1] + .04, N[2] + .12], .024, RD, 'sh' + s, 4, 5);
    for (let i = -1; i <= 1; i++) { const a = [toe[0] + i * .032, .035, toe[2] + .03], b = [toe[0] + i * .062, .022, toe[2] + .13]; limb(a, b, .018, RD, 'ft' + s, 5, .012); cone(b, [b[0] + i * .008, .004, b[2] + .06], .012, W, 'ft' + s, 4, 5); } }
  claws(K, RD, W, .10, .014);
  // tail, from the small of the back to the floor behind
  { let p = [0, hy + .02, z - .09], r = .075; for (const [y, zz] of [[hy - .14, -.27], [hy - .34, -.42], [hy - .53, -.55], [hy - .66, -.70], [hy - .71, -.88], [hy - .69, -1.02]]) { const q = [0, y, z + zz]; limb(p, q, r, R, 'hips', 5, r * .76); cone([0, (p[1] + q[1]) / 2 + r * .5, (p[2] + q[2]) / 2], [0, (p[1] + q[1]) / 2 + r + .05, (p[2] + q[2]) / 2 - .05], r * .3, RD, 'hips', 4, 4); p = q; r *= .76; } }
  // the head: long snout, a wide grin full of teeth and blood, small pale eyes, horns swept back
  const hd = J.head, Y = hd[1] + .045, Z = hd[2] + .04; limb(J.neck, [0, Y, Z - .03], .062, R, 'neck');
  ball([0, Y + .035, Z], .095, R, 'head', [1.08, .9, 1.05]); limb([0, Y + .03, Z + .05], [0, Y + .005, Z + .20], .060, R, 'head', 5, .032); ball([0, Y + .02, Z + .20], .034, R, 'head', [1.15, .8, 1]);
  limb([0, Y - .065, Z + .02], [0, Y - .085, Z + .17], .038, RD, 'head', 5, .022); box(.078, .030, .13, [0, Y - .038, Z + .095], '#1a0206', 'head', 0, Q([1, 0, 0], .08));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const u = i / 5, X = s * (.052 - u * .030), zz = Z + .05 + u * .15; cone([X, Y - .020 - u * .006, zz], [X * 1.04, Y - .055 - u * .004, zz + .004], .0085, i % 3 === 1 ? BL : W, 'head', 4, 4); cone([X * .9, Y - .062 - u * .012, zz - .008], [X * .94, Y - .032 - u * .012, zz - .006], .0075, i % 3 === 2 ? BL : W, 'head', 4, 4); }
  for (let i = -1; i <= 1; i++) cone([i * .016, Y - .02, Z + .212], [i * .019, Y - .058, Z + .216], .007, W, 'head', 4, 4);
  cone([.012, Y - .075, Z + .17], [.016, Y - .15, Z + .175], .006, BL, 'head', 5, 5);
  for (const s of [-1, 1]) { ball([s * .058, Y + .062, Z + .068], .022, '#120204', 'head', [1, .8, 1], 0); ball([s * .064, Y + .064, Z + .083], .0105, '#ffd9c0', 'head', [1.3, .7, 1], 7); cone([s * .05, Y + .09, Z + .05], [s * .095, Y + .082, Z + .10], .022, RD, 'head', 5, 4);
    cone([s * .06, Y + .08, Z - .01], [s * .12, Y + .16, Z - .17], .030, RD, 'head', 4, 6); cone([s * .085, Y + .02, Z - .02], [s * .17, Y + .03, Z - .13], .022, RD, 'head', 4, 5); ball([s * .014, Y + .045, Z + .225], .007, '#120204', 'head', null, 0); }
  // the blade it attacks with: a narrow hooked blade, held in the right claw
  const w = weapon(W => { W.cyl(.018, .016, -.09, .08, '#1a0a0c'); W.box(.03, .022, .08, [0, .09, 0], RD); W.box(.010, .34, .055, [0, .27, 0], '#6a6470'); W.box(.010, .22, .048, [0, .53, .022], '#6a6470', 4, Q([1, 0, 0], .2)); W.cone([0, .63, .045], [0, .80, .10], .026, '#6a6470', 4, .25); W.box(.012, .30, .010, [0, .30, .030], BL, 7); });
  return write('redfury', K, { scale: x.scale * 1.02, w, capScale: 1.05 });
}
await formless(); await bladed(); await redfury();
