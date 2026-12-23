// The training dummy: straw and wood on the same skeleton as everybody else, so it can be hit, launched and thrown. usage: node forge/dummy.mjs
import * as THREE from 'three';
import { Builder } from './kit/builder.js'; import { writeModel, io } from './kit/glb.js'; import { BONES } from '../src/characters/rig.js';
const here = new URL('..', import.meta.url).pathname;
// joints and proportions come from a finished fighter, so the dummy stands exactly as tall
const src = await (await io()).read(here + 'fighters/shinkai/model.glb'), x = src.getRoot().getDefaultScene().getExtras();
const J = {}; for (const n of src.getRoot().listNodes()) if (BONES.includes(n.getName())) J[n.getName()] = n.getWorldTranslation().slice();
const b = new Builder(), v = a => new THREE.Vector3(...a), straw = '#d9a85c', wood = '#8a5a34', rope = '#4a3222', cloth = '#efe4cc', red = '#c2303a';
const at = (g, p, q) => g.applyMatrix4(new THREE.Matrix4().compose(p, q || new THREE.Quaternion(), new THREE.Vector3(1, 1, 1))), UP = v([0, 1, 0]);
const limb = (a, c, r, color, bone) => { const d = v(c).sub(v(a)), L = d.length(); b.geo(at(new THREE.CapsuleGeometry(r, L, 4, 14, 8), v(a).lerp(v(c), .5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())), bone, color); };
const ring = (a, c, t, r, bone) => { const d = v(c).sub(v(a)).normalize(); b.geo(at(new THREE.TorusGeometry(r, .011, 6, 20), v(a).lerp(v(c), t), new THREE.Quaternion().setFromUnitVectors(v([0, 0, 1]), d)), bone, rope); };
const ball = (p, r, color, bone) => b.geo(at(new THREE.SphereGeometry(r, 16, 12), v(p)), bone, color);
const barrel = (y0, y1, r0, r1, z, color, bone) => b.geo(at(new THREE.CylinderGeometry(r1, r0, y1 - y0, 20, 8), v([0, (y0 + y1) / 2, z])), bone, color);
const hy = J.thL[1], cy = J.upL[1], h = cy - hy, z = J.spine[2];
barrel(hy - .06, hy + h * .24, .13, .115, z, wood, 'hips'); barrel(hy + h * .2, hy + h * .56, .11, .125, z, straw, 'spine'); barrel(hy + h * .52, cy + .05, .13, .155, z, straw, 'chest');
for (const [y, r, bone] of [[hy + h * .2, .12, 'hips'], [hy + h * .54, .132, 'spine'], [cy - .02, .158, 'chest']]) b.geo(at(new THREE.TorusGeometry(r, .016, 6, 28), v([0, y, z]), new THREE.Quaternion().setFromAxisAngle(v([1, 0, 0]), Math.PI / 2)), bone, rope);
// target on the chest
[[.095, red], [.064, cloth], [.032, red]].forEach(([r, c], i) => b.geo(at(new THREE.CylinderGeometry(r, r, .012, 24), v([0, hy + h * .72, z + .146 + i * .006]), new THREE.Quaternion().setFromAxisAngle(v([1, 0, 0]), Math.PI / 2)), 'chest', c));
for (const s of ['L', 'R']) {
  const S = J['up' + s], E = J['fo' + s], H = J['ha' + s], T = J['th' + s], K = J['sh' + s], F = J['ft' + s], Toe = J['to' + s];
  ball(S, .072, wood, 'up' + s); limb(S, E, .05, straw, 'up' + s); ball(E, .046, wood, 'fo' + s); limb(E, H, .042, straw, 'fo' + s); ball(v(H).lerp(v(E), -.16).toArray(), .05, cloth, 'ha' + s); ring(S, E, .7, .053, 'up' + s); ring(E, H, .8, .045, 'fo' + s);
  ball(T, .085, wood, 'th' + s); limb(T, K, .072, straw, 'th' + s); ball(K, .058, wood, 'sh' + s); limb(K, F, .052, wood, 'sh' + s); ball(F, .056, rope, 'ft' + s); limb(F, [Toe[0], Math.max(.04, Toe[1]), Toe[2]], .046, rope, 'ft' + s); ring(T, K, .75, .076, 'th' + s);
}
const hd = J.head; limb(J.neck, hd, .045, wood, 'neck'); ball([0, hd[1] + .095, hd[2] + .01], .118, cloth, 'head'); b.geo(at(new THREE.TorusGeometry(.06, .016, 6, 20), v([0, hd[1] + .002, hd[2]]), new THREE.Quaternion().setFromAxisAngle(v([1, 0, 0]), Math.PI / 2)), 'head', rope);
for (const s of [1, -1]) for (const r of [.78, -.78]) b.geo(at(new THREE.BoxGeometry(.05, .01, .008), v([s * .043, hd[1] + .11, hd[2] + .122]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * .36, r))), 'head', rope);
const a = b.a, f = q => Float32Array.from(q), n = a.pos.length / 3;
await writeModel(here + 'fighters/dummy/model.glb', { J, meshes: [{ name: 'body', P: f(a.pos), N: f(a.nor), S: f(a.sn), C: f(a.col), M: f(a.mat), F: new Float32Array(n * 4), si: Uint8Array.from(a.si), sw: f(a.sw), I: Uint32Array.from(a.idx) }], extras: { format: 'vat-fighter/1', scale: x.scale, lift: x.lift, sho: x.sho, inkBody: .5, capScale: 1, legScale: 1, soft: null, folds: 0 } });
console.log('dummy', n, 'vertices');
