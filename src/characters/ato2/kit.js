// What the items of Act II share: the geometry helpers (same attributes as characters/props.js, so the cel shader and its ink hull read them),
// and Peca, a thing that can stand in a scene or be put in a fighter's hand. Item space for hand things is the weapon's: palm at the origin, +y to the tip, +z the edge.
import * as THREE from 'three'; import { prep, celChar, outlineChar, charUniforms, NOSELF } from '../../render/cel.js'; import { BI } from '../rig.js'; import { V } from '../../core/math.js';

export const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s));
export const cyl = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b), torus = (R, r, a = 6, b = 20, arc) => new THREE.TorusGeometry(R, r, a, b, arc);
/** round bar through a few points */
export const bar = (pts, r, n = 12, sides = 5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, sides);
/** flat plate cut along an outline of [z, y] points, h half its thickness in x */
export const plate = (pts, h, rim = .006) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: h * 2, bevelEnabled: true, bevelThickness: h * .5, bevelSize: rim, bevelOffset: -rim, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -h); g.deleteAttribute('uv'); return g.rotateY(-Math.PI / 2); };
/** a skin over rings: rows of [centre [x,y,z], half width x, half width z], sides corners each, closed at both ends */
export function loft(rows, sides = 8) {
  const P = [], at = ([c, rx, rz], i) => { const a = i / sides * Math.PI * 2; return [c[0] + Math.sin(a) * rx, c[1], c[2] + Math.cos(a) * rz]; };
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < sides; i++) { const a = at(rows[j], i), b = at(rows[j], i + 1), c = at(rows[j + 1], i + 1), d = at(rows[j + 1], i); P.push(...a, ...b, ...c, ...a, ...c, ...d); }
  for (const [row, f] of [[rows[0], -1], [rows.at(-1), 1]]) for (let i = 0; i < sides; i++) { const a = at(row, i), b = at(row, i + 1); P.push(...row[0], ...(f < 0 ? b : a), ...(f < 0 ? a : b)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
/** one geometry out of [geometry, colour, material, matrix] */
export function build(list) {
  const N = { position: 3, normal: 3, aColor: 3, aMat: 1 }, D = Object.fromEntries(Object.keys(N).map(k => [k, []]));
  for (const [g0, col, mat, m] of list) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m); prep(g, col, mat); for (const k in N) D[k].push(...g.attributes[k].array); }
  const g = new THREE.BufferGeometry(); for (const k in N) g.setAttribute(k, new THREE.Float32BufferAttribute(D[k], N[k])); const n = D.aMat.length;
  const sum = {}, key = i => [0, 1, 2].map(q => Math.round(D.position[i * 3 + q] * 2e4)).join(), S = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = sum[key(i)] ||= [0, 0, 0]; for (let q = 0; q < 3; q++) s[q] += D.normal[i * 3 + q]; } for (let i = 0; i < n; i++) { const s = sum[key(i)], l = Math.hypot(...s) || 1; for (let q = 0; q < 3; q++) S[i * 3 + q] = s[q] / l; }
  g.setAttribute('aSN', new THREE.BufferAttribute(S, 3)); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aArm', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
// the materials of a thing that nobody holds: the same as a weapon's, with no shadow window of its own
let free; const loose = () => { if (!free) { const u = { ...charUniforms(), uReal: { value: 1 }, uSelf: { value: NOSELF.map }, uSelfM: { value: NOSELF.m }, uGloss: { value: .22 }, uRimK: { value: .55 }, uRim2K: { value: .35 }, uPWeap: { value: 1 } }; free = [celChar(u), outlineChar({ ...u, uOut: { value: .0035 } })]; } return free; };
/** body and ink line of one geometry */
export function solid(geo) { const [a, b] = loose(), g = new THREE.Group(); for (const m of [new THREE.Mesh(geo, a), new THREE.Mesh(geo, b)]) { m.frustumCulled = false; g.add(m); } g.children[0].layers.enable(1); g.children[0].layers.enable(2); return g; }

/** where a fighter's palm is, in the world */
export function palm(fig, s = 'R', out = V()) { const { rig } = fig; return out.copy(rig['palm' + s]).applyQuaternion(rig.q[rig.hand[s]]).add(rig.p[BI['ha' + s]]).applyMatrix4(rig.root); }

/** A thing of the story. Add `group` to a scene and place it, or give it to a fighter:
 *  segurar(fig)        in the right hand, in the weapon's frame (his own weapon is put away)
 *  naPalma(fig, s, o)  resting on a hand ('R' or 'L'), upright, turned with him. o: {x,y,z} offset in his frame, {rx,ry,rz}
 *  soltar()            back to the scene. Call update(dt) every frame, after the fighter's own update */
export class Peca {
  constructor(geo, extra) { this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); if (geo) { this.geo = geo; this.body.add(solid(geo)); } this.t = 0; this.hand = null; Object.assign(this, extra); }
  add(geo, parent = this.body) { const s = solid(geo); parent.add(s); return s; }
  segurar(fig) { this.soltar(); this.hand = { fig, mode: 'grip' }; fig.steel?.(false); if (this.hold) { this.old = fig.rig.body.weapon; fig.rig.body = { ...fig.rig.body, weapon: this.hold }; } return this; }
  naPalma(fig, s = 'R', o = {}) { this.soltar(); this.hand = { fig, mode: 'palm', s, o }; return this; }
  soltar() { const h = this.hand; if (!h) return this; if (h.mode === 'grip') { h.fig.steel?.(true); if (this.hold) h.fig.rig.body = { ...h.fig.rig.body, weapon: this.old }; } this.hand = null; this.group.matrixAutoUpdate = true; this.group.position.set(0, 0, 0); this.group.rotation.set(0, 0, 0); this.group.scale.setScalar(1); return this; }
  update(dt) {
    this.t += dt; this.tick?.(dt); const h = this.hand; if (!h) return; const { fig } = h, g = this.group;
    if (h.mode === 'grip') { g.matrixAutoUpdate = false; g.matrix.copy(fig.rig.weapon.m); if (this.gun) this.hip ? fig.sidearm(g.matrix) : fig.upright(g.matrix); g.matrixWorldNeedsUpdate = true; return; }
    const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = h.o, yaw = fig.rig.yaw, k = fig.rig.scale || 1; palm(fig, h.s, g.position).add(V(x, y, z).multiplyScalar(k).applyAxisAngle(V(0, 1, 0), yaw)); g.rotation.set(rx, yaw + ry, rz, 'YXZ'); g.scale.setScalar(k);
  }
  dispose() { this.soltar(); this.group.removeFromParent(); this.group.traverse(o => o.geometry?.dispose()); }
}
