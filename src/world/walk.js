// The way into a battle: a stretch of road with nobody to fight, a few corners off it, and things worth a look. One road per place in roads/, all of them built on what is here.
// walk(Base) keeps the light, the sky and the colours of an arena and puts a road under them instead of its floor. A road gives trail (its shape), finds (what can be examined), lay (its geometry), and pass (what happens as somebody goes by).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, pools } from './kit.js'; import { celEnv, prep, G } from '../render/cel.js'; import { V, rng, clamp, damp, smooth } from '../core/math.js';
/** where every road begins and ends; it runs along -z */
export const START = 56, END = -48;
/** Keeps a walker on the road. mid(z), half(z): its middle and half its width. nooks: [z, side, depth, length], a corner to one side. solids: [x, z, r]. rise(z): height of the road, never under 0
    a: how far he has come, 0 to 1. The hero always stays at height 0: it is the scenery that sinks and climbs */
export class Trail {
  constructor(A, { mid = () => 0, half = () => 2.6, nooks = [], solids = [], rise = () => 0 }) { Object.assign(this, { A, mid, base: half, nooks, solids, rise }); this.reset(); }
  reset() { this.a = 0; this.free = false; }
  /** from the middle to the edge, on one side */
  half(z, s = 0) { let w = this.base(z); for (const [n, e, d, l] of this.nooks) if (!s || e === s) w = Math.max(w, this.base(z) + d * smooth(l / 2 + .5, l / 2 - .5, Math.abs(z - n)) * (s ? 1 : 0)); return w; }
  edge(z, s, off = 0) { return this.mid(z) + s * (this.half(z, s) + off); }
  yaw(z) { const d = 4; return Math.atan2(this.mid(z - d) - this.mid(z), -d); }
  /** x, held between the two edges at z */
  fit(x, z, off = 0) { return clamp(x, this.edge(z, -1, off), this.edge(z, 1, off)); }
  /** free: a scene moves him, nothing holds him back */
  hold(P) {
    const p = P.pos; if (!this.free) { const z = this.was ?? p.z; p.z = clamp(p.z, END - .5, START + .6); for (const [x, y, r] of this.solids) { const a = p.x - x, b = p.z - y, d = Math.hypot(a, b) || 1e-3; if (d < r) { p.x += a / d * (r - d); p.z += b / d * (r - d); } }
      if (p.x !== this.fit(p.x, p.z) && Math.abs(p.z - z) < 1 && p.x === this.fit(p.x, z)) p.z = z; /* the side wall of a corner stops him, it does not push him out */ p.x = this.fit(p.x, p.z); this.was = p.z; this.a = clamp((START - p.z) / (START - END)); } this.A.lift(p.z);
  }
}
/** what is laid along an edge of the road: fn(x, z, turn, length, i, height) for every piece. The front of a piece (+z) looks at the road */
export function along(T, s, off, step, fn, a = START + 6, b = END - 4) { const n = Math.round((a - b) / step); for (let i = 0; i < n; i++) { const z0 = a - i * step, z1 = z0 - step, x0 = T.edge(z0, s, off), x1 = T.edge(z1, s, off), dx = x1 - x0, l = Math.hypot(dx, step); fn((x0 + x1) / 2, (z0 + z1) / 2, s > 0 ? Math.atan2(-dx, step) - Math.PI / 2 : Math.PI / 2 + Math.atan2(-dx, step), l, i, T.rise((z0 + z1) / 2)); } }
/** the road itself out of slabs: steps where it climbs. over: how far it goes beyond the edge, h: how thick */
export function deck(T, { step = .5, over = .4, h = .5, c = '#8a92a8', m = 8, a = START + 6, b = END - 5, skip } = {}) { const g = []; for (let z = a; z > b; z -= step) { const q = z - step / 2, l = T.edge(q, -1, -over), r = T.edge(q, 1, over); if (skip?.(q)) continue; g.push(box(r - l, h, step + .01, (l + r) / 2, T.rise(q) - h / 2, q, typeof c === 'function' ? c(q) : c, m)); } return g; }
export const walk = Base => class extends Base {
  build(scene) {
    Object.assign(this, { R: 90, bare: 1, far: 100, rub: [], posts: [], tw: [], debris: [], parts: {}, falls: [], hl: [], toll: 0, bt: 0, next: 9, swell: 0, quake: 0, tear: 0, tearTo: 0, floatK: 0, phase: 0, t: 0, rite: { k: 0, beam: 0, heart: V(), update() { }, reset() { }, show() { } }, bell: new THREE.Object3D(), isles: new THREE.Object3D(), gl: { uniforms: { uCol: { value: new THREE.Color() } } }, view: V(0, 14, -84), accent: '#ffd27a' });
    const mat = this.mat = celEnv(), R = rng(this.seed || 7), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    this.track = new Trail(this, this.trail()); this.shade = V(0, 0, 30); this.sky(); this.lay(add, R, this.track);
    this.finds = this.things(this.track).map(f => ({ ...f, at: V(f.at[0], this.track.rise(f.at[1]), f.at[1]) })); this.marks = this.finds.map(f => { const m = new THREE.Mesh(prep(new THREE.OctahedronGeometry(.13).toNonIndexed().scale(.8, 1.35, .8), this.accent, 7), mat), y = f.at.y + (f.h || 1.7); m.position.set(f.at.x, y, f.at.z); m.userData.y = y; scene.add(m); const c = new THREE.Color(this.accent).multiplyScalar(.5), q = pools([[f.at.x, f.at.z, 1.0, [c.r, c.g, c.b]]], f.at.y + .05); scene.add(q); return [m, q]; });
    this.embers(); this.em.vertexShader = this.em.vertexShader.replace('vec4 m=viewMatrix', 'p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+24.,48.)-24.;vec4 m=viewMatrix'); this.resetTower();
  }
  /** ground on both sides, as far as one can see */
  ground(add, c, m = 8) { return add(new THREE.Mesh(prep(new THREE.CircleGeometry(130, 60).toNonIndexed().rotateX(-Math.PI / 2), c, m), this.mat)); }
  /** drifting smoke all the way along */
  haze(k = 1) { this.smoke(); this.sm.vertexShader = this.sm.vertexShader.replace('vec4 m=viewMatrix', 'c.z*=2.4;vec4 m=viewMatrix'); this.sm.fragmentShader = this.sm.fragmentShader.replace('s*vb.y', `s*vb.y*${k.toFixed(2)}`); }
  wall() { return false; } trail() { return {}; } things() { return []; } fresh() { } pass() { }
  /** a thing was examined, or none of them yet */
  mark(i, on) { for (const m of this.marks[i]) m.visible = on; }
  lift(z) { const y = this.track.rise(z); this.scene.position.y = -y; G.uShift.value = -y; if (Math.abs(y - (this.at_ ?? 99)) > .3) { this.at_ = y; this.shadowDirty = true; } const s = Math.round((z - 10) / 14) * 14; if (s !== this.shade.z) { this.shade.z = s; this.shadowDirty = true; } }
  resetTower() { this.track.reset(); this.track.was = undefined; this.marks.forEach((_, i) => this.mark(i, true)); this.at_ = undefined; this.fresh(); this.shadowDirty = true; }
  setPhase() { super.setPhase(0, true); }
  update(dt) { super.update(dt); this.marks.forEach(([m, q], i) => { m.position.y = m.userData.y + Math.sin(this.t * 2 + i) * .07; m.rotation.y = this.t * 1.4 + i; q.material.uniforms.k.value = .7 + .3 * Math.sin(this.t * 2.4 + i); }); this.live?.(dt); }
};
/** something that eases from one value to another and can be started over */
export class Ease { constructor(v = 0, r = 4) { this.v0 = v; this.r = r; this.reset(); } reset() { this.v = this.to = this.v0; } step(dt) { return this.v = damp(this.v, this.to, this.r, dt); } }
