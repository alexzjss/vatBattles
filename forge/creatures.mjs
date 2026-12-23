// The man-shaped creatures of The Hunts, on the same skeleton as everybody else so that they take the clips, the throws and the falls of a fighter. No cloth to sew, so no Blender. usage: node forge/creatures.mjs
import * as THREE from 'three'; import { mkdirSync, statSync } from 'fs';
import { Builder } from './kit/builder.js'; import { writeModel, io } from './kit/glb.js'; import { BONES } from '../src/characters/rig.js';
const here = new URL('..', import.meta.url).pathname;
const src = await (await io()).read(here + 'fighters/shinkai/model.glb'), x = src.getRoot().getDefaultScene().getExtras();
const J0 = {}; for (const n of src.getRoot().listNodes()) if (BONES.includes(n.getName())) J0[n.getName()] = n.getWorldTranslation().slice();
const v = a => new THREE.Vector3(...a), UP = v([0, 1, 0]), Q = (ax, a) => new THREE.Quaternion().setFromAxisAngle(v(ax), a), aim = d => new THREE.Quaternion().setFromUnitVectors(UP, v(d).normalize());
const M = (g, p, q, s = [1, 1, 1]) => g.applyMatrix4(new THREE.Matrix4().compose(Array.isArray(p) ? v(p) : p, q || new THREE.Quaternion(), v(s)));
/** joints with longer or shorter arms: the hand and its fingers move together */
function joints(arm = 1) { const J = {}; for (const k in J0) J[k] = J0[k].slice(); for (const s of ['L', 'R']) { const up = J['up' + s], fo = J['fo' + s], ha = J['ha' + s], nf = fo.map((q, i) => up[i] + (q - up[i]) * arm), nh = ha.map((q, i) => nf[i] + (q - fo[i]) * arm), d = nh.map((q, i) => q - ha[i]); J['fo' + s] = nf; J['ha' + s] = nh; for (const k in J) if (/^f\d/.test(k) && k.endsWith(s)) J[k] = J[k].map((q, i) => q + d[i]); } return J; }
function kit(J) {
  const b = new Builder();
  const limb = (a, c, r, color, bone, mat = 1) => { const d = v(c).sub(v(a)); b.geo(M(new THREE.CapsuleGeometry(r, d.length(), 4, 12, 6), v(a).lerp(v(c), .5), aim(d.toArray())), bone, color, mat); };
  const ball = (p, r, color, bone, s, mat = 1, q) => b.geo(M(new THREE.SphereGeometry(r, 16, 12), p, q, s || [1, 1, 1]), bone, color, mat);
  const cone = (a, c, r, color, bone, mat = 5) => { const d = v(c).sub(v(a)); b.geo(M(new THREE.ConeGeometry(r, d.length(), 8), v(a).lerp(v(c), .5), aim(d.toArray())), bone, color, mat); };
  const barrel = (y0, y1, r0, r1, z, color, bone, mat = 1, sz = 1) => b.geo(M(new THREE.CylinderGeometry(r1, r0, y1 - y0, 18, 6), [0, (y0 + y1) / 2, z], null, [1, 1, sz]), bone, color, mat);
  const torus = (p, r, t, color, bone, q, mat = 5, s) => b.geo(M(new THREE.TorusGeometry(r, t, 6, 24), p, q, s || [1, 1, 1]), bone, color, mat);
  const box = (w, h, d, p, color, bone, mat = 5, q) => b.geo(M(new THREE.BoxGeometry(w, h, d), p, q), bone, color, mat);
  const tube = (pts, r, color, bone, mat = 5) => { for (let i = 0; i < pts.length - 1; i++) { const d = v(pts[i + 1]).sub(v(pts[i])); b.geo(M(new THREE.CylinderGeometry(r * (1 - (i + 1) / pts.length * .7), r * (1 - i / pts.length * .7), d.length(), 7), v(pts[i]).lerp(v(pts[i + 1]), .5), aim(d.toArray())), bone, color, mat); } };
  return { J, b, limb, ball, cone, barrel, torus, box, tube };
}
/** what he holds lies along +y from the palm */
function weapon(build) { const b = new Builder(); const K = { cyl: (r0, r1, y0, y1, color, mat = 5) => b.geo(M(new THREE.CylinderGeometry(r1, r0, y1 - y0, 10), [0, (y0 + y1) / 2, 0]), 'haR', color, mat), box: (w, h, d, y, color, mat = 4, q) => b.geo(M(new THREE.BoxGeometry(w, h, d), [0, y, 0], q), 'haR', color, mat), ball: (r, p, color, mat = 7) => b.geo(M(new THREE.SphereGeometry(r, 10, 8), p), 'haR', color, mat), torus: (y, r, t, color, mat = 4) => b.geo(M(new THREE.TorusGeometry(r, t, 6, 16), [0, y, 0], Q([1, 0, 0], Math.PI / 2)), 'haR', color, mat) }; let y0 = 0, y1 = 0; const r = build(K); const a = b.a, f = q => Float32Array.from(q); for (let i = 1; i < a.pos.length; i += 3) { y0 = Math.min(y0, a.pos[i]); y1 = Math.max(y1, a.pos[i]); } return { mesh: { name: 'weapon', P: f(a.pos), N: f(a.nor), S: f(a.sn), C: f(a.col), M: f(a.mat), F: new Float32Array(a.pos.length / 3 * 4), I: Uint32Array.from(a.idx) }, x: { y0, y1 }, ...r }; }
async function write(id, K, { scale = x.scale, arm, w, capScale = 1 } = {}) {
  const a = K.b.a, f = q => Float32Array.from(q), n = a.pos.length / 3; mkdirSync(here + 'fighters/' + id, { recursive: true });
  const meshes = [{ name: 'body', P: f(a.pos), N: f(a.nor), S: f(a.sn), C: f(a.col), M: f(a.mat), F: new Float32Array(n * 4), si: Uint8Array.from(a.si), sw: f(a.sw), I: Uint32Array.from(a.idx) }]; if (w) meshes.push(w.mesh);
  await writeModel(here + `fighters/${id}/model.glb`, { J: K.J, meshes, extras: { format: 'vat-fighter/1', scale, lift: x.lift, sho: x.sho, inkBody: .5, capScale, legScale: 1, soft: null, folds: 0, ...(w && { weapon: w.x }) } });
  console.log(id, n, 'vertices', (statSync(here + `fighters/${id}/model.glb`).size / 1e3).toFixed(0), 'kB');
}
// ---------------------------------------------------------------- the Wendigo: a starved thing under the antlers of a stag
function wendigo(id, { scale, antler = 1, hide = '#6d5f54', dark = '#3a2f2c', bone = '#d8ccb0', eye = '#ff3a24' }) {
  const J = joints(1.22), K = kit(J), { limb, ball, cone, barrel, torus, tube } = K; const hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
  barrel(hy - .05, hy + h * .25, .11, .075, z - .01, dark, 'hips', 1, .7); barrel(hy + h * .2, hy + h * .55, .062, .078, z - .02, hide, 'spine', 1, .8); barrel(hy + h * .5, cy + .04, .095, .165, z - .01, hide, 'chest', 1, .66);
  for (let i = 0; i < 4; i++) { const y = hy + h * (.58 + i * .11), r = .112 + i * .017; for (const s of [-1, 1]) torus([s * .012, y, z + .006], r * .93, .012, bone, 'chest', Q([1, 0, 0], Math.PI / 2 + .22), 5, [1, .66, 1]); } for (let i = 0; i < 7; i++) { const y = hy + h * (.1 + i * .14); ball([0, y, z - .105 - (i > 3 ? .015 : 0)], .026, bone, i < 2 ? 'hips' : i < 4 ? 'spine' : 'chest', [1, 1, 1.2], 5); }
  limb([-.11, cy - .03, z], [.11, cy - .03, z], .034, hide, 'chest');
  for (const s of ['L', 'R']) { const e = s === 'L' ? 1 : -1, S = J['up' + s], E = J['fo' + s], H = J['ha' + s], T = J['th' + s], N = J['sh' + s], F = J['ft' + s], toe = J['to' + s];
    ball(S, .058, hide, 'up' + s); limb(S, E, .030, hide, 'up' + s); ball(E, .040, dark, 'fo' + s); limb(E, H, .027, hide, 'fo' + s); ball(H, .040, dark, 'ha' + s, [1, .8, 1]);
    const d = v(H).sub(v(E)).normalize(); for (let i = -2; i <= 1; i++) { const a = v(H).addScaledVector(d, .03).add(v([0, 0, i * .022 + .011])), m = a.clone().addScaledVector(d, .11), t = m.clone().addScaledVector(d, .09).add(v([-e * .02, 0, .03])); tube([a.toArray(), m.toArray()], .012, dark, 'ha' + s, 1); cone(m.toArray(), t.toArray(), .011, bone, 'ha' + s); }
    ball(T, .06, dark, 'th' + s); limb(T, N, .040, hide, 'th' + s); ball(N, .046, dark, 'sh' + s); limb(N, F, .030, hide, 'sh' + s); ball(F, .040, dark, 'ft' + s); limb(F, [toe[0], Math.max(.035, toe[1]), toe[2] + .03], .030, dark, 'ft' + s, 1); for (const o of [-.03, .03]) cone([toe[0] + o, .03, toe[2] + .03], [toe[0] + o * 1.5, .012, toe[2] + .13], .016, bone, 'ft' + s); }
  const hd = J.head, hy2 = hd[1] + .07, hz = hd[2]; limb(J.neck, hd, .036, hide, 'neck');
  // the skull: long, with the jaw hanging open
  ball([0, hy2 + .015, hz + .005], .085, bone, 'head', [1, 1.02, 1.05], 5); limb([0, hy2 - .005, hz + .05], [0, hy2 - .065, hz + .17], .034, bone, 'head', 5); limb([0, hy2 - .085, hz + .02], [0, hy2 - .14, hz + .13], .018, bone, 'head', 5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) cone([s * .022, hy2 - .075 - i * .006, hz + .08 + i * .022], [s * .024, hy2 - .115 - i * .006, hz + .082 + i * .022], .0065, '#f2ead2', 'head');
  for (const s of [-1, 1]) { ball([s * .040, hy2 + .012, hz + .072], .027, '#140c0c', 'head', [1, 1.15, .7], 5); ball([s * .040, hy2 + .010, hz + .093], .0095, eye, 'head', null, 7);
    const a = antler, p = (X, Y, Z) => [s * (.045 + X * a), hy2 + .06 + Y * a, hz + Z * a]; tube([p(0, 0, -.01), p(.09, .12, -.05), p(.20, .20, -.07), p(.27, .33, -.02), p(.28, .46, .05)], .024, dark, 'head'); tube([p(.09, .12, -.05), p(.11, .23, .02), p(.09, .31, .07)], .016, dark, 'head'); tube([p(.20, .20, -.07), p(.31, .22, -.10), p(.40, .31, -.08)], .015, dark, 'head'); tube([p(.27, .33, -.02), p(.21, .42, -.08), p(.18, .52, -.09)], .013, dark, 'head'); }
  // moss and dead fur on the shoulders
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = .13 + (i % 3) * .015; const p = [Math.cos(a) * r * 1.15, cy - .01 - (i % 4) * .015, z + Math.sin(a) * r * .72 - .02]; cone(p, [p[0] * 1.2, p[1] - .09 - (i % 5) * .02, p[2] + (p[2] - z) * .3], .022, i % 3 ? '#3d3a2a' : '#57503a', 'chest', 0); }
  return write(id, K, { scale: x.scale * scale, capScale: .9 });
}
// ---------------------------------------------------------------- the Frogman of Loveland, with his rod
function frogman() {
  const J = joints(1.08), K = kit(J), { limb, ball, cone, barrel, torus, box } = K; const hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
  const G = '#5d8a4a', GD = '#3f6438', BL = '#cfd59a', LE = '#6a4a30';
  barrel(hy - .06, hy + h * .3, .15, .165, z, G, 'hips'); barrel(hy + h * .24, hy + h * .6, .165, .17, z + .01, G, 'spine'); barrel(hy + h * .55, cy + .04, .17, .165, z, G, 'chest', 1, .85); ball([0, hy + h * .38, z + .075], .125, BL, 'spine', [1, 1.35, .75]); ball([0, hy + h * .75, z + .06], .11, BL, 'chest', [1.05, 1, .7]);
  torus([0, hy + .02, z], .158, .022, LE, 'hips', Q([1, 0, 0], Math.PI / 2), 20); box(.07, .06, .03, [0, hy + .02, z + .17], '#c9a24e', 'hips', 4); box(.045, .5, .02, [.0, hy + h * .62, z + .16], LE, 'chest', 20, Q([0, 0, 1], .62));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = hy + h * (.1 + (i % 8) * .12); ball([Math.cos(a) * .15, y, z - Math.abs(Math.sin(a)) * .14 - .01], .022 + (i % 3) * .008, GD, y < hy + h * .55 ? 'spine' : 'chest', [1, 1, .6]); }
  for (const s of ['L', 'R']) { const e = s === 'L' ? 1 : -1, S = J['up' + s], E = J['fo' + s], H = J['ha' + s], T = J['th' + s], N = J['sh' + s], F = J['ft' + s], toe = J['to' + s];
    ball(S, .085, G, 'up' + s); limb(S, E, .052, G, 'up' + s); ball(E, .046, GD, 'fo' + s); limb(E, H, .045, G, 'fo' + s); ball(H, .052, GD, 'ha' + s, [1.1, .7, 1.1]); const d = v(H).sub(v(E)).normalize(); for (let i = -1; i <= 1; i++) { const a = v(H).addScaledVector(d, .02), t = a.clone().addScaledVector(d, .13).add(v([0, 0, i * .07])); limb(a.toArray(), t.toArray(), .012, GD, 'ha' + s); ball(t.toArray(), .02, BL, 'ha' + s); } box(.008, .09, .14, v(H).addScaledVector(d, .08).toArray(), '#7aa35e', 'ha' + s, 1, aim(d.toArray()));
    ball(T, .10, G, 'th' + s); limb(T, N, .078, G, 'th' + s); ball(N, .06, GD, 'sh' + s); limb(N, F, .045, G, 'sh' + s); ball(F, .045, GD, 'ft' + s); for (let i = -1; i <= 1; i++) { const t = [toe[0] + i * .085, .02, toe[2] + .14 - Math.abs(i) * .04]; limb(F, t, .016, GD, 'ft' + s); ball(t, .024, BL, 'ft' + s); } box(.17, .012, .12, [toe[0], .02, toe[2] + .05], '#7aa35e', 'ft' + s, 1); }
  const hd = J.head, Y = hd[1] + .05, Z = hd[2] + .02; limb(J.neck, hd, .075, G, 'neck');
  ball([0, Y + .03, Z], .135, G, 'head', [1.32, .78, 1.05]); ball([0, Y - .015, Z + .03], .128, BL, 'head', [1.25, .52, 1.0]); torus([0, Y + .006, Z + .02], .156, .009, '#2a3a22', 'head', Q([1, 0, 0], Math.PI / 2 + .06), 0, [1.02, .84, 1]);
  for (const s of [-1, 1]) { ball([s * .09, Y + .12, Z + .045], .062, G, 'head'); ball([s * .095, Y + .128, Z + .09], .041, '#ffd21a', 'head', null, 7); ball([s * .097, Y + .128, Z + .128], .0125, '#181008', 'head', [1.9, .7, .6], 0); ball([s * .025, Y + .05, Z + .137], .008, '#1c2a18', 'head', null, 0); }
  const w = weapon(W => { W.cyl(.019, .024, -.24, .78, '#7a5230'); W.torus(-.18, .026, .008, '#c9a24e'); W.torus(.1, .025, .007, '#c9a24e'); W.torus(.74, .03, .009, '#8b8f99'); for (const s of [-1, 1]) W.box(.016, .17, .016, .84, '#8b8f99', 4, Q([0, 0, 1], s * .4)); W.ball(.05, [0, .86, 0], '#b48cff'); });
  return write('frogman', K, { scale: x.scale * 1.06, w, capScale: 1.15 });
}
// ---------------------------------------------------------------- the Headless Horseman
function horseman() {
  const J = joints(), K = kit(J), { limb, ball, cone, barrel, torus, box } = K; const hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
  const C = '#23212b', CD = '#15141c', L = '#2e2a30', RD = '#6e1420', ST = '#c9ced8';
  barrel(hy - .05, hy + h * .3, .14, .12, z, C, 'hips', 17); barrel(hy + h * .25, hy + h * .6, .12, .145, z, C, 'spine', 17); barrel(hy + h * .55, cy + .05, .15, .18, z, C, 'chest', 17, .75);
  torus([0, hy + h * .12, z], .128, .018, L, 'hips', Q([1, 0, 0], Math.PI / 2), 20); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) ball([s * .055, hy + h * (.38 + i * .16), z + .133], .014, '#b9a26a', i < 2 ? 'spine' : 'chest', null, 4);
  torus([0, cy + .06, z], .075, .030, C, 'chest', Q([1, 0, 0], Math.PI / 2 - .1), 20); ball([0, cy + .06, z], .064, '#0b080c', 'chest', [1, .3, 1], 0); ball([0, cy + .075, z], .028, '#ff3a18', 'chest', [1, .5, 1], 7);
  // cape and coat tails, in strips
  for (let i = -3; i <= 3; i++) { const u = i / 3; box(.075, .95, .014, [u * .19, hy + h * .5 - .22, z - .16 - (1 - u * u) * .03], i % 2 ? RD : CD, 'chest', 19, Q([1, 0, 0], .14)); box(.07, .46, .016, [u * .16, hy - .2, z - .09], CD, 'hips', 19, Q([1, 0, 0], .08)); }
  for (const s of ['L', 'R']) { const S = J['up' + s], E = J['fo' + s], H = J['ha' + s], T = J['th' + s], N = J['sh' + s], F = J['ft' + s], toe = J['to' + s];
    ball(S, .085, C, 'up' + s, null, 17); limb(S, E, .050, C, 'up' + s, 17); limb(E, H, .044, C, 'fo' + s, 17); torus(v(E).lerp(v(H), .72).toArray(), .048, .016, L, 'fo' + s, aim(v(H).sub(v(E)).toArray()).multiply(Q([1, 0, 0], Math.PI / 2)), 20); ball(H, .046, CD, 'ha' + s, null, 20);
    limb(T, N, .074, L, 'th' + s, 18); limb(N, F, .060, CD, 'sh' + s, 20); torus(v(N).lerp(v(F), .12).toArray(), .064, .018, L, 'sh' + s, Q([1, 0, 0], Math.PI / 2), 20); ball(F, .058, CD, 'ft' + s, null, 20); limb(F, [toe[0], .045, toe[2] + .03], .046, CD, 'ft' + s, 20); }
  const w = weapon(W => { W.cyl(.02, .018, -.16, .06, '#2a1c16'); W.ball(.03, [0, -.18, 0], '#b9a26a', 4); W.box(.24, .03, .045, .075, '#b9a26a'); W.box(.052, .9, .014, .55, ST); W.box(.036, .036, .0135, 1.0, ST, 4, Q([0, 0, 1], Math.PI / 4)); W.box(.008, .82, .018, .53, '#6a7080'); });
  return write('horseman', K, { scale: x.scale * 1.05, w });
}
await wendigo('wendigo', { scale: 1.2 });
await wendigo('wendling', { scale: .7, antler: .45, hide: '#8a7a6a', dark: '#4a3c34' });
await wendigo('primordial', { scale: 1.62, antler: 1.35, hide: '#9aa6b4', dark: '#2a3448', bone: '#e8eef4', eye: '#7fe8ff' });
await frogman(); await horseman();
