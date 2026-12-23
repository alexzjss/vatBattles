// The way down: a wide stair that winds along the inside of the tower wall and falls apart behind the hero.
// He always stays at height 0; it is the tower that slides up past him (scene.position.y), so every effect and hazard near him works as in a flat arena.
// Places on the stair are given as an angle that keeps growing (a, in radians) and a distance from the axis (r).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box, rock } from './arena.js'; import { Spire } from './spire.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, wrap, TAU } from '../core/math.js'; import { coil } from './vista.js';
const S = '#7d84a0', D = '#50566f', L = '#a0a8be', DK = '#2c3146';
export const STAIR = { r0: 8.4, r1: 14.5, mid: 11.4, turns: 3.3, drop: 8.6 }, END = STAIR.turns * TAU;
const STEP = TAU / 72, FROM = -.7, LAND = .75, WALL = 15.3, CHUNK = 4;
/** height of the stair at an angle, counted from the top */
export const stairY = a => -clamp(a, 0, END) / TAU * STAIR.drop;
/** [where a piece of the stair is missing, how wide], in radians */
export const GAPS = [3.1, 6.0, 8.7, 11.2, 13.4, 15.5, 17.5, 19.2].map((a, i) => [a, .25 + (i % 3) * .015]);
const inGap = a => GAPS.some(([g, w]) => a > g && a < g + w);
/** a block of ring: from a0 to a1, r0 to r1, its top at y */
export function wedge(a0, a1, r0, r1, y, h, c, m = 8) {
  const P = [], n = 2, p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < n; i++) { const u = lerp(a0, a1, i / n), v = lerp(a0, a1, (i + 1) / n); q(p(u, r0, y), p(u, r1, y), p(v, r1, y), p(v, r0, y)); q(p(u, r0, y - h), p(u, r0, y), p(v, r0, y), p(v, r0, y - h)); q(p(u, r0, y - h), p(v, r0, y - h), p(v, r1, y - h), p(u, r1, y - h)); } q(p(a0, r1, y - h), p(a0, r1, y), p(a0, r0, y), p(a0, r0, y - h)); q(p(a1, r0, y - h), p(a1, r0, y), p(a1, r1, y), p(a1, r1, y - h));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, m);
}
export class Descent extends Spire {
  build(scene) {
    this.R = 60; this.open = false; this.bare = true; const mat = this.mat = celEnv(), R = rng(83), add = m => { scene.add(m); return m; }, bottom = stairY(END), top = 12;
    this.bits = []; for (let a = FROM; a < END + LAND; a += STEP * CHUNK) { const g = []; for (let k = 0; k < CHUNK; k++) { const b = a + k * STEP; if (b > END + LAND || inGap(b + STEP / 2)) continue; const y = stairY(b + STEP / 2), torn = GAPS.some(([q, w]) => Math.abs(b + STEP / 2 - q) < STEP * 1.2 || Math.abs(b + STEP / 2 - q - w) < STEP * 1.2), n = torn ? 5 : 1; for (let i = 0; i < n; i++) { const u = STAIR.r0 + (STAIR.r1 + .9 - STAIR.r0) * i / n, v = STAIR.r0 + (STAIR.r1 + .9 - STAIR.r0) * (i + 1) / n, e = torn ? (R() - .5) * STEP * .8 : 0; g.push(wedge(b + Math.min(0, e), b + STEP * 1.01 + Math.max(0, e), u, v, y, .75 + R() * .2, torn ? L : '#858ca4')); } if (R() < .5) g.push(box(.5, .22 + R() * .3, .7, Math.sin(b) * (STAIR.r0 + .2), y + .1, Math.cos(b) * (STAIR.r0 + .2), R() < .4 ? L : S, 0, b)); } if (!g.length) continue; const m = add(new THREE.Mesh(mergeGeometries(g), mat)); this.bits.push({ m, a: a + STEP * CHUNK / 2, w: V(R() - .5, (R() - .5) * .5, R() - .5), d: R() * .25 }); }
    { const g = []; for (const [a, w] of GAPS) for (const [q, s] of [[a, -1], [a + w, 1]]) for (let i = 0; i < 9; i++) { const u = lerp(STAIR.r0, STAIR.r1 + .3, i / 9), v = u + (STAIR.r1 + .3 - STAIR.r0) / 9 * .92, b = q + s * (.012 + R() * .010); g.push(wedge(b - .007 - R() * .006, b + .007 + R() * .006, u, v, stairY(q) + .06, .1, '#ff3a22', 7)); } this.lips = add(new THREE.Mesh(mergeGeometries(g), mat)); } // the broken edges burn, so a gap is seen in time
    { const g = [], H = top - bottom + 4, tube = (r, inn, c) => { const q = new THREE.CylinderGeometry(r, r, H, 60, 1, true).toNonIndexed(), p = q.attributes.position, n = q.attributes.normal; if (inn) { for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)], b = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i, ...b); p.setXYZ(i + 1, ...a); } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), n.getY(i), -n.getZ(i)); } return prep(q.translate(0, top - H / 2, 0), c, 0); }; g.push(tube(WALL, 1, S), tube(2.7, 0, D), ...coil(0, 0, 3.35, .85, bottom - 2, top - 3, 5.5, -1, '#5a4c6c', '#ff4a3a'));
      for (let y = top; y > bottom - 4; y -= 4.3) g.push(prep(new THREE.CylinderGeometry(3.05, 3.05, .5, 24).toNonIndexed().translate(0, y, 0), L, 0));
      // windows, pilasters, torn banners and braziers follow the stair
      for (let i = 0; i < STAIR.turns * 12 + 2; i++) { const a = (i + .5) / 12 * TAU, y = stairY(a), s = Math.sin(a), c = Math.cos(a), at = (r, w, h, d, Y, col, m, da = 0) => g.push(box(w, h, d, Math.sin(a + da) * r, y + Y, Math.cos(a + da) * r, col, m, a + da)); if (i % 2) { at(WALL - .02, 2.5, 4.3, .5, 4.3, L, 0); at(WALL - .12, 1.8, 3.6, .5, 4.3, i % 6 === 1 ? '#0c3524' : '#131c36', 7); at(WALL - .22, .14, 3.7, .4, 4.3, DK, 2); at(WALL - .22, 1.9, .14, .4, 4.9, DK, 2); } else { at(WALL - .2, 1.2, 7.6, 1, 3.6, D, 0); at(WALL - .35, 1.6, .5, 1.3, 7.2, L, 0); if (i % 4 === 0) { at(WALL - .95, .5, .24, .5, 2.7, '#2a2d3a', 4); g.push(prep(new THREE.ConeGeometry(.20, .66, 6).toNonIndexed().translate(s * (WALL - .95), y + 3.1, c * (WALL - .95)), '#ff8a2a', 7)); } } }
      g.push(prep(new THREE.CircleGeometry(WALL, 40).toNonIndexed().rotateX(-Math.PI / 2).translate(0, bottom - .9, 0), D, 8), prep(new THREE.CircleGeometry(WALL, 40).toNonIndexed().rotateX(Math.PI / 2).translate(0, top, 0), DK, 2)); add(new THREE.Mesh(mergeGeometries(g), mat)); }
    { // the way out, at the foot: a stone ring with the bunker on the other side
      const a = END + .52, y = bottom, g = [], o = new THREE.Group(); for (let i = 0; i < 20; i++) { const b = i / 20 * TAU; g.push(box(.78, .55, .8, Math.cos(b) * 2.15, 2.1 + Math.sin(b) * 2.15, 0, i % 3 ? S : L, 0, 0, b + Math.PI / 2)); } g.push(box(4.6, .4, 2.2, 0, .1, 0, L, 0)); o.add(new THREE.Mesh(mergeGeometries(g), mat)); this.gate = new THREE.Mesh(new THREE.CircleGeometry(1.95, 40).translate(0, 2.1, 0), portalM()); o.add(this.gate); o.position.set(Math.sin(a) * STAIR.mid, y, Math.cos(a) * STAIR.mid); o.rotation.y = a - Math.PI / 2; add(o); }
    this.sky(); this.embers(); this.rub = []; this.phase = 0; this.t = 0; this.debris = []; this.tw = []; this.rite = { eye: null, show() { }, reset() { } }; this.track = new Track(this);
  }
  wall() { return false; }
  resetTower() { this.track.reset(); this.bits.forEach(b => { b.v = null; b.m.visible = true; b.m.position.set(0, 0, 0); b.m.rotation.set(0, 0, 0); }); this.lift(); }
  collapse() { }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = 2; G.uCrack.value = .3; } }
  /** height of a place as the hero sees it now */
  yAt(a) { return stairY(a) - this.track.y; }
  lift() { this.scene.position.y = -this.track.y; G.uShift.value = -this.track.y; }
  update(dt) {
    this.t += dt; G.uPhase.value = 2; G.uCrack.value = damp(G.uCrack.value, .5, .4, dt); const set = (u, c) => u.value.setRGB(...c); set(G.uSunCol, [.78, .70, .86]); set(G.uShade, [.29, .22, .35]); set(G.uDeep, [.14, .09, .18]); set(G.uRimCol, [1.5, .5, .6]); set(G.uFogCol, [.17, .08, .15]); G.uCrackA.value.setRGB(.8, .03, .07); G.uCrackB.value.setRGB(2.4, .25, .2);
    this.lift(); for (const b of this.bits) if (b.v !== null && b.v !== undefined && b.m.visible) { if ((b.w0 -= dt) > 0) continue; b.v += 19 * dt; b.m.position.y -= b.v * dt; b.m.rotation.x += b.w.x * dt * .16; b.m.rotation.z += b.w.z * dt * .16; if (b.m.position.y < -45) b.m.visible = false; }
  }
  /** everything above this angle comes down */
  crumble(a) { let n = null; for (const b of this.bits) if (b.v == null && b.a < a) { b.v = 0; b.w0 = b.d; n = b; } return n; }
}
export const portalM = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: G.uTime }, vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 v;uniform float uTime;${NOISE}void main(){float r=length(v),a=atan(v.y,v.x);float n=fbm(vec2(a*1.3+r*3.-uTime*1.4,r*3.+uTime*.7)),s=smoothstep(.46,.50,fract((a/6.28318)*3.+r*1.4-uTime*.5+n*.5));vec3 c=mix(vec3(.02,.10,.26),vec3(.10,.55,.95),s*.7+n*.4);c=mix(c,vec3(1.5,2.2,2.6),smoothstep(.42,.0,r+n*.12)+smoothstep(.90,.98,r)*.8);gl_FragColor=vec4(c,1.);}` });
/** Keeps a runner on the stair: turns his position into an angle and a distance, and back. */
export class Track {
  constructor(arena) { this.arena = arena; this.reset(); }
  reset() { this.a = .1; this.y = 0; }
  at(a, r = STAIR.mid, o = V()) { return o.set(Math.sin(a) * r, 0, Math.cos(a) * r); }
  /** which way is down the stair */
  dir(a = this.a) { return V(Math.cos(a), 0, -Math.sin(a)); }
  hold(P) { const r = Math.hypot(P.pos.x, P.pos.z) || 1; this.a = clamp(this.a + clamp(wrap(Math.atan2(P.pos.x, P.pos.z) - this.a), -.2, .2), -.45, END + .5); const q = clamp(r, STAIR.r0 + .55, STAIR.r1 - .35); this.at(this.a, q, P.pos); this.r = q; this.y = stairY(this.a); }
}
