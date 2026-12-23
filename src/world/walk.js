// The way into a battle: a stretch of road with nobody to fight, a few corners off it, and things worth a look. One road per place in roads/, all of them built on what is here.
// walk(Base) keeps the light, the sky and the colours of an arena and puts a road under them instead of its floor. A road gives trail (its shape), finds (what can be examined), lay (its geometry), and pass (what happens as somebody goes by).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, tube, pools } from './kit.js'; import { celEnv, prep, G } from '../render/cel.js'; import { V, rng, clamp, damp, smooth, wrap, yawDir } from '../core/math.js';
/** where every road begins and ends; it runs along -z */
export const START = 56, END = -48;
/** Keeps a walker on the road. mid(z), half(z): its middle and half its width. nooks: [z, side, depth, length], a corner to one side. solids: [x, z, r]. rise(z): height of the road, never under 0
    a: how far he has come, 0 to 1. The hero always stays at height 0: it is the scenery that sinks and climbs */
export class Trail {
  constructor(A, { mid = () => 0, half = () => 2.6, nooks = [], solids = [], rise = () => 0 }) { Object.assign(this, { A, mid, base: half, nooks, solids, rise }); this.reset(); }
  reset() { this.a = 0; this.free = false; }
  // what a walk asks of its road, in road coordinates: z runs from START down to END. SpiralTrail answers the same questions round an axis
  of(p) { return p.z; } point(z) { return V(this.mid(z), 0, z); }
  /** keeps the camera over the road, the walker being at z0. look: what it looks at, which a road may lean */
  camFit(pos, z0) { pos.x = this.fit(pos.x, clamp(pos.z, z0 - 2, z0 + 1.5), -.1); return pos; }
  /** from where the walk is first seen */
  overlook(p) { return V(p.x + 1.4, 5.4, START + 7.5); }
  /** the way out by himself: his velocity and where he faces */
  leaving(p) { return { v: V(clamp((this.mid(END) - p.x) * 2, -1.6, 1.6), 0, -3.4), yaw: Math.PI }; }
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
/** A stair that winds down round an axis at x, z = 0. z is still the way walked, measured along the middle of the stair (radius R); side 1 is the wall, -1 the open shaft.
    drop: how far it goes down from START to END. th0: the angle it starts at. The angle only grows */
export class SpiralTrail extends Trail {
  constructor(A, { R = 9, th0 = 0, drop = 13, half = () => 2.3, nooks = [] }) { super(A, { half, nooks, rise: z => drop * clamp((z - END) / (START - END)) }); Object.assign(this, { Rm: R, th0 }); this.reset(); }
  reset() { super.reset(); this.th = this.th0; this.was = undefined; }
  angle(z) { return this.th0 + (START - z) / this.Rm; }
  radius(z, s, off = 0) { return this.Rm + s * (this.half(z, s) + off); }
  point(z, r = this.Rm) { const a = this.angle(z); return V(Math.sin(a) * r, 0, Math.cos(a) * r); }
  yaw(z) { return wrap(this.angle(z) + Math.PI / 2); }
  /** the turn a point belongs to is the one nearest to the walker's */
  of(p) { return START - (this.th + wrap(Math.atan2(p.x, p.z) - this.th) - this.th0) * this.Rm; }
  /** how high the walker is: two turns share the same ground plan */
  floor() { return this.rise(this.was ?? START); }
  hold(P) {
    const p = P.pos; let z = this.of(p);
    if (!this.free) { const c = clamp(z, END - .5, START + .6), r = Math.hypot(p.x, p.z), q = clamp(r, this.radius(c, -1), this.radius(c, 1)); if (c !== z || q !== r) { const a = this.angle(c); p.x = Math.sin(a) * q; p.z = Math.cos(a) * q; z = c; } this.a = clamp((START - z) / (START - END)); }
    this.th = this.angle(z); this.was = z; this.A.lift(z);
  }
  camFit(pos, z0, look) { const r = Math.hypot(pos.x, pos.z) || 1, q = clamp(r + .9, this.radius(z0, -1, -.1), this.radius(z0, 1, -.1)); pos.x *= q / r; pos.z *= q / r; if (look) { const l = Math.hypot(look.x, look.z) || 1, k = Math.max(3, l - 3.6) / l; look.x *= k; look.z *= k; } return pos; }
  overlook(p) { return V(p.x * .25, 7, p.z * .25); }
  leaving(p) { const z = this.of(p), y = this.yaw(z), r = Math.hypot(p.x, p.z) || 1, k = clamp((this.Rm - r) * 2, -1.6, 1.6) / r, f = yawDir(y); return { v: V(f.x * 3.4 + p.x * k, 0, f.z * 3.4 + p.z * k), yaw: y }; }
}
/** what is laid along an edge of the road: fn(x, z, turn, length, i, height) for every piece. The front of a piece (+z) looks at the road */
export function along(T, s, off, step, fn, a = START + 6, b = END - 4) { const n = Math.round((a - b) / step); for (let i = 0; i < n; i++) { const z0 = a - i * step, z1 = z0 - step, x0 = T.edge(z0, s, off), x1 = T.edge(z1, s, off), dx = x1 - x0, l = Math.hypot(dx, step); fn((x0 + x1) / 2, (z0 + z1) / 2, s > 0 ? Math.atan2(-dx, step) - Math.PI / 2 : Math.PI / 2 + Math.atan2(-dx, step), l, i, T.rise((z0 + z1) / 2)); } }
/** the road itself out of slabs: steps where it climbs. over: how far it goes beyond the edge, h: how thick */
export function deck(T, { step = .5, over = .4, h = .5, c = '#8a92a8', m = 8, a = START + 6, b = END - 5, skip } = {}) { const g = []; for (let z = a; z > b; z -= step) { const q = z - step / 2, l = T.edge(q, -1, -over), r = T.edge(q, 1, over); if (skip?.(q)) continue; g.push(box(r - l, h, step + .01, (l + r) / 2, T.rise(q) - h / 2, q, typeof c === 'function' ? c(q) : c, m)); } return g; }
export const walk = Base => class extends Base {
  build(scene) {
    Object.assign(this, { R: 90, bare: 1, far: 100, rub: [], posts: [], tw: [], debris: [], parts: {}, falls: [], hl: [], toll: 0, bt: 0, next: 9, swell: 0, quake: 0, tear: 0, tearTo: 0, floatK: 0, phase: 0, t: 0, rite: { k: 0, beam: 0, heart: V(), update() { }, reset() { }, show() { } }, bell: new THREE.Object3D(), isles: new THREE.Object3D(), gl: { uniforms: { uCol: { value: new THREE.Color() } } }, view: V(0, 14, -84), accent: '#ffd27a' });
    const mat = this.mat = celEnv(), R = rng(this.seed || 7), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    this.track = this.road(this.trail()); this.shade = V(0, 0, 30); this.sky(); this.lay(add, R, this.track);
    this.finds = this.things(this.track).map(f => ({ ...f, at: V(f.at[0], f.y ?? this.track.rise(f.at[1]), f.at[1]) })); this.marks = this.finds.map(f => { const m = new THREE.Mesh(prep(new THREE.OctahedronGeometry(.13).toNonIndexed().scale(.8, 1.35, .8), this.accent, 7), mat), y = f.at.y + (f.h || 1.7); m.position.set(f.at.x, y, f.at.z); m.userData.y = y; scene.add(m); const c = new THREE.Color(this.accent).multiplyScalar(.5), q = pools([[f.at.x, f.at.z, 1.0, [c.r, c.g, c.b]]], f.at.y + .05); scene.add(q); return [m, q]; });
    this.embers(); this.em.vertexShader = this.em.vertexShader.replace('vec4 m=viewMatrix', 'p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+24.,48.)-24.;vec4 m=viewMatrix'); this.resetTower();
  }
  /** ground on both sides, as far as one can see */
  ground(add, c, m = 8) { return add(new THREE.Mesh(prep(new THREE.CircleGeometry(130, 60).toNonIndexed().rotateX(-Math.PI / 2), c, m), this.mat)); }
  /** drifting smoke all the way along */
  haze(k = 1) { this.smoke(); this.sm.vertexShader = this.sm.vertexShader.replace('vec4 m=viewMatrix', 'c.z*=2.4;vec4 m=viewMatrix'); this.sm.fragmentShader = this.sm.fragmentShader.replace('s*vb.y', `s*vb.y*${k.toFixed(2)}`); }
  road(o) { return new Trail(this, o); } wall() { return false; } trail() { return {}; } things() { return []; } fresh() { } pass() { }
  /** a thing was examined, or none of them yet */
  mark(i, on) { for (const m of this.marks[i]) m.visible = on; }
  lift(z) { const y = this.track.rise(z); this.scene.position.y = -y; G.uShift.value = -y; if (Math.abs(y - (this.at_ ?? 99)) > .3) { this.at_ = y; this.shadowDirty = true; } const s = Math.round((z - 10) / 14) * 14; if (s !== this.shade.z) { this.shade.z = s; this.shadowDirty = true; } }
  resetTower() { this.track.reset(); this.track.was = undefined; this.marks.forEach((_, i) => this.mark(i, true)); this.at_ = undefined; this.fresh(); this.shadowDirty = true; }
  setPhase() { super.setPhase(0, true); }
  update(dt) { super.update(dt); this.marks.forEach(([m, q], i) => { m.position.y = m.userData.y + Math.sin(this.t * 2 + i) * .07; m.rotation.y = this.t * 1.4 + i; q.material.uniforms.k.value = .7 + .3 * Math.sin(this.t * 2.4 + i); }); this.live?.(dt); }
};
/** something that eases from one value to another and can be started over */
export class Ease { constructor(v = 0, r = 4) { this.v0 = v; this.r = r; this.reset(); } reset() { this.v = this.to = this.v0; } step(dt) { return this.v = damp(this.v, this.to, this.r, dt); } }

/** a dragon that goes over a road: its shadow on the ground (A.fly) and the beast itself above (A.beast). top, under, body: its colours. s: its size */
export function dragon(A, add, top, under, body, s = 1.9) {
  const w = [[0, 2.6], [.30, 1.7], [.42, .9], [1.6, 1.5], [3.6, 1.9], [5.4, .9], [4.4, .7], [3.6, -.1], [2.6, .2], [1.7, -.6], [.5, -.3], [.26, -1.6], [.10, -3.6], [0, -4.4]], o = new THREE.Shape(); [...w, ...w.slice(1, -1).reverse().map(([x, y]) => [-x, y])].forEach(([x, y], i) => o[i ? 'lineTo' : 'moveTo'](x, y));
  const m = A.fly = new THREE.Mesh(new THREE.ShapeGeometry(o).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(.12,.09,.18,.46*k);}' })); m.renderOrder = 1; m.visible = false; A.scene.add(m);
  const b = A.beast = add(new THREE.Mesh(mergeGeometries([bit(new THREE.ShapeGeometry(o).rotateX(-Math.PI / 2), top, 2), bit(new THREE.ShapeGeometry(o).rotateX(Math.PI / 2), under, 2, 0, -.05, 0, Math.PI), tube([V(0, 0, 4), V(0, 0, 1), V(0, 0, -2), V(0, .2, -3.6)], t => .1 + .5 * Math.sin(Math.min(1, t * 1.2) * Math.PI * .8), body, 2, 14, 7)]), A.mat), false); b.visible = false; b.scale.setScalar(s); A.size = s;
}
/** nobody over the road yet */
export function calm(A) { A.over_ = 0; A.at = -1; A.felt = 0; if (A.fly) A.fly.visible = A.beast.visible = false; }
/** every time the walker goes past one of the gates (z), it goes over: first the shadow, then the wind */
export function overhead(A, P, g, dt, gates, dust) {
  const z = P.pos.z, s = A.size; if (A.over_ < gates.length && z < gates[A.over_]) { A.over_++; A.at = 0; A.from = z; A.felt = 0; g.audio.roar?.(); }
  if (A.at < 0) return; const t = A.at += dt, u = t / 2.6; if (u > 1) { A.at = -1; A.fly.visible = A.beast.visible = false; return; } const Z = A.from + 24 - u * 62, X = A.track.mid(Z) + Math.sin(u * 3) * 1.5 - 1, y = A.track.rise(clamp(Z, END, START)); A.fly.visible = A.beast.visible = true; A.fly.position.set(X, y + .12, Z); A.fly.scale.setScalar(s * .7); A.fly.material.uniforms.k.value = smooth(0, .15, u) * smooth(1, .8, u); A.beast.position.set(X - 3, y + 15 + Math.sin(u * 5), Z - 5); A.beast.scale.set(s * (.8 + .2 * Math.cos(t * 9)), s, s);
  if (Math.abs(Z - z) < 5 && !A.felt) { A.felt = 1; g.shake(.45); g.audio.noise(.9, .3, 500, 160, { Q: .7, a: .2, wet: .4 }); g.fx.puff(P.pos.clone().setY(.1), dust, 6, .5, 4, .6); }
}
