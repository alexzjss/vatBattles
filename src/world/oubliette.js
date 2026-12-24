// The cell of the Beast in the Cell: a small round room of stone under a trapdoor. Tight on purpose.
// A wall is only drawn while the camera is on the inner side of it (eye). Away from the fight, at LOFT, stands the floor above with the trapdoor itself, seen only as the battle opens.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, box } from './arena.js'; import { Chain } from './chain.js'; import { Torches } from './torch.js'; import { celEnv, prep, G } from '../render/cel.js'; import { V, rng, clamp, damp, lerp, TAU } from '../core/math.js';
const S = '#857a68', D = '#57504a', L = '#a3957a', DK = '#2c2824', IRON = '#34323a', RUST = '#5b3a2c', WOOD = '#4f3827', STRAW = '#8a7436', BONE = '#cfc3a6';
export const R = 7.8;
const WALL = 8.7, H = 6.4, N = 14, HOLE = 1.25;
/** where the chain is bolted to the wall, and where the room above stands */
export const BOLT = V(0, 2.3, -WALL + .35), LOFT = V(60, 0, 0);
export class Oubliette extends Arena {
  build(scene) {
    this.R = R; this.camR = 11.5; this.bare = true; this.open = false; const mat = this.mat = celEnv(), rn = rng(41), add = (g, sh = true, parent = scene) => { const m = new THREE.Mesh(Array.isArray(g) ? mergeGeometries(g) : g, mat); if (sh) m.layers.enable(1); parent.add(m); return m; };
    add([prep(new THREE.CircleGeometry(WALL + .1, 56).toNonIndexed().rotateX(-Math.PI / 2), S, 8)]);
    // fourteen bites of wall: courses of stone, a buttress, and in every other one a barred niche
    const w = TAU / N, seg = 2 * WALL * Math.tan(w / 2) + .06; this.walls = [];
    for (let i = 0; i < N; i++) {
      const a = i * w, g = [], b = (x, y, z, bw, h, d, c, m = 0) => g.push(box(bw, h, d, x, y, z, c, m));
      b(0, H / 2, -.35, seg, H, .3, D);
      for (let row = 0, y = 0; y < H - .1; row++) { const h = .55 + rn() * .18; for (let x = -seg / 2; x < seg / 2 - .05;) { const l = Math.min(seg / 2 - x, .8 + rn() * .9); if (!(i % 2 === 0 && i && Math.abs(x + l / 2) < 1.1 && y > .9 && y < 3.2)) b(x + l / 2, y + h / 2, -.12 + rn() * .07, l - .05, h - .05, .22, rn() < .16 ? L : rn() < .2 ? D : S); x += l; } y += h; }
      b(seg / 2, H / 2, .05, .42, H, .42, D); b(seg / 2, .18, .12, .62, .36, .56, L); b(seg / 2, H - .9, .12, .60, .28, .54, L);
      if (i % 2 === 0 && i) { b(0, 2.1, -.34, 2.3, 2.5, .08, DK, 2); for (let k = -3; k <= 3; k++) b(k * .32, 2.1, -.02, .07, 2.4, .07, IRON, 2); for (const y of [1.2, 3.0]) b(0, y, -.02, 2.3, .08, .09, RUST, 2); b(0, .82, .02, 2.5, .2, .36, L); b(0, 3.42, .02, 2.5, .24, .36, L); }
      else if (i && rn() > .4) { const x = (rn() - .5) * 2; b(x, 2.4, .04, .34, .34, .08, IRON, 2); for (let k = 0; k < 5; k++) b(x + Math.sin(k) * .03, 2.2 - k * .16, .08, .06, .14, .05, RUST, 2); }
      if (!i) { b(0, BOLT.y, .02, .7, .7, .14, IRON, 2); b(0, BOLT.y, .14, .22, .22, .18, RUST, 2); for (let k = 0; k < 4; k++) b(-1.1 + k * .24, 1.5 + (k % 2) * .5, .05, .05, .9 - (k % 3) * .2, .04, DK, 2); } // the bolt, and the marks of claws beside it
      const m = add(g); const x = Math.sin(a) * WALL, z = Math.cos(a) * WALL; m.position.set(x, 0, z); m.rotation.y = a + Math.PI; this.walls.push({ m, n: V(-Math.sin(a), 0, -Math.cos(a)), p: V(x, 0, z) });
    }
    // what a long captivity leaves on the floor
    { const g = []; for (let i = 0; i < 260; i++) { const a = rn() * TAU, r = i < 170 ? 5.6 + rn() * 2.6 : rn() * 7.5; g.push(box(.28 + rn() * .3, .015, .03, Math.sin(a) * r, .012, Math.cos(a) * r, rn() < .5 ? STRAW : '#6e5c2a', 2, rn() * TAU)); }
      for (let i = 0; i < 26; i++) { const a = rn() * TAU, r = 6.4 + rn() * 1.7, x = Math.sin(a) * r, z = Math.cos(a) * r, q = rn() * TAU; g.push(box(.30 + rn() * .2, .07, .07, x, .05, z, BONE, 2, q)); for (const s of [-1, 1]) g.push(box(.10, .10, .10, x + Math.cos(q) * s * .2, .06, z - Math.sin(q) * s * .2, BONE, 2, q)); }
      for (let i = 0; i < 5; i++) { const a = 1.1 + i * 1.35, x = Math.sin(a) * 7.9, z = Math.cos(a) * 7.9; g.push(box(.9, .5 + rn() * .3, .7, x, .28, z, i % 2 ? D : S, 0, rn() * TAU)); }
      add(g); }
    // the vault, with the hole of the trapdoor in it. Only seen from below
    { const g = [prep(new THREE.RingGeometry(HOLE * 1.35, WALL + .6, 48, 1).toNonIndexed().rotateX(Math.PI / 2).translate(0, H, 0), DK, 0)]; for (const [x, z, bw, d] of [[0, HOLE + .12, HOLE * 2 + .5, .24], [0, -HOLE - .12, HOLE * 2 + .5, .24], [HOLE + .12, 0, .24, HOLE * 2], [-HOLE - .12, 0, .24, HOLE * 2]]) g.push(box(bw, .3, d, x, H - .1, z, WOOD, 2)); for (let k = -2; k <= 2; k++) g.push(box(.08, .08, HOLE * 2, k * .46, H + .02, 0, IRON, 2)); for (let y = 2.9; y < H + .4; y += .42) g.push(box(.62, .06, .06, 0, y, HOLE - .1, RUST, 2)); for (const s of [-1, 1]) g.push(box(.06, H - 2.6, .06, s * .31, (H + 2.6) / 2, HOLE - .1, RUST, 2)); add(g, false); }
    // the only light that is not fire: what falls through the trapdoor
    this.shaftM = new THREE.MeshBasicMaterial({ color: '#ffd46a', transparent: true, opacity: .04, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(HOLE * .9, HOLE * 2.3, H, 20, 1, true).translate(0, H / 2, 0), this.shaftM); this.shaft.renderOrder = 5; scene.add(this.shaft);
    { const fires = [], st = []; for (const i of [2, 5, 9, 12]) { const a = (i + .5) * w, r = WALL - .55, P = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], at = (rr, y, bw, h, d, c) => st.push(box(bw, h, d, Math.sin(a) * rr, y, Math.cos(a) * rr, c, 2, a)); at(WALL - .35, 2.6, .1, .1, .5, IRON); at(r, 2.72, .12, .55, .12, WOOD); at(r, 3.0, .26, .15, .26, IRON); fires.push({ a, p: V(Math.sin(a) * r, 3.08, Math.cos(a) * r), s: 1.0, on: 1, lit: 1, on_: [[(u, v) => P(a + u * .20, WALL - .5, 2.8 + v * 2.4), 6, 2], [(u, v) => P(a + u * .24, lerp(WALL - .2, 5.0, (v + 1) / 2), .04), 10, 1]] }); } add(st); this.fire = fires; this.torch = new Torches(scene, fires); }
    this.chain = new Chain(scene, 30, '#ffc860', .78);
    this.loft(scene, mat, add);
    this.embers(); this.em.fragmentShader = this.em.fragmentShader.replace('vC*vA', 'vec3(.55,.43,.20)*vA*.5');
    this.phase = 0; this.t = 0; this.debris = []; this.tw = []; this.rub = []; this.floatK = 0; this.resetTower();
  }
  /** the floor above: planks, the trapdoor, and two eyes in the dark under it */
  loft(scene, mat, add) {
    const G_ = this.above = new THREE.Group(); G_.position.copy(LOFT); scene.add(G_); const g = [], rn = rng(8);
    for (let x = -6; x < 6; x += .5) for (const [z0, z1] of Math.abs(x + .25) < HOLE ? [[-6, -HOLE], [HOLE, 6]] : [[-6, 6]]) g.push(box(.47, .2, z1 - z0, x + .25, -.1, (z0 + z1) / 2, rn() < .3 ? '#41301f' : WOOD, 2));
    for (const [x, z, bw, d] of [[0, HOLE + .1, HOLE * 2 + .4, .2], [0, -HOLE - .1, HOLE * 2 + .4, .2], [HOLE + .1, 0, .2, HOLE * 2], [-HOLE - .1, 0, .2, HOLE * 2]]) g.push(box(bw, .14, d, x, .06, z, IRON, 2));
    g.push(box(12, 7, .3, 0, 3.5, -6, D), box(.3, 7, 12, -6, 3.5, 0, D), box(.3, 7, 12, 6, 3.5, 0, D)); for (const [x, z, s] of [[-3.4, -3.6, 1.2], [-2.2, -4.2, .8], [3.8, -2.8, 1]]) g.push(box(s, s, s, x, s / 2, z, '#5c4028', 2, rn()));
    add(g, false, G_);
    const pit = new THREE.Mesh(new THREE.BoxGeometry(HOLE * 2, 4, HOLE * 2).translate(0, -2.02, 0), new THREE.MeshBasicMaterial({ color: '#000', side: THREE.BackSide })); G_.add(pit);
    this.lid = new THREE.Group(); this.lid.position.set(0, .14, -HOLE); G_.add(this.lid); const l = []; for (let k = 0; k < 5; k++) l.push(box(.48, .12, HOLE * 2, -1.0 + k * .5, 0, HOLE, k % 2 ? WOOD : '#5c4330', 2)); for (const z of [.4, HOLE * 2 - .4]) l.push(box(HOLE * 2, .06, .2, 0, .09, z, IRON, 2)); l.push(box(.3, .1, .3, 0, .14, HOLE * 2 - .25, RUST, 2)); add(l, false, this.lid);
    this.eyeM = new THREE.MeshBasicMaterial({ color: '#000' }); this.eyes = new THREE.Group(); this.eyes.position.set(.15, -.95, .1); G_.add(this.eyes); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 10), this.eyeM); e.scale.set(1.25, .25, .6); e.position.set(s * .34, 0, 0); e.rotation.y = s * -.25; this.eyes.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#120800' })); p.scale.set(.5, 1, 1); p.position.set(s * .34, .045, .02); this.eyes.add(p); }
  }
  /** the trapdoor, 0 shut .. 1 open; the eye, 0 unseen .. 1 wide */
  peek(open, eye, blink = 0) { this.lid.rotation.x = -open * 2.0; const k = eye * (1 - blink); this.eyeM.color.setRGB(3.4 * eye, 2.3 * eye, .25 * eye); this.eyes.scale.set(1, Math.max(.05, k), 1); this.eyes.visible = eye > .01; }
  wall() { return false; } collapse() { } camIn() { }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) this.warm = n ? 1 : 0; }
  resetTower() { for (const f of this.fire) { f.on = f.lit = 1; f.gutter = 0; } this.chain.ready = false; this.collar = null; this.peek(0, 0); }
  update(dt) {
    this.t += dt; const set = (u, c) => u.value.setRGB(...c); this.warm = damp(this.warm ?? 0, this.target ? 1 : 0, 1.2, dt); const k = this.warm, mx = (a, b) => a.map((x, i) => lerp(x, b[i], k));
    G.uPhase.value = 0; G.uCrack.value = 0; set(G.uSunCol, mx([.40, .37, .34], [.52, .42, .24])); set(G.uShade, mx([.20, .17, .19], [.24, .17, .11])); set(G.uDeep, mx([.10, .085, .10], [.12, .08, .05])); set(G.uRimCol, mx([1.3, 1.0, .6], [1.9, 1.25, .35])); set(G.uFogCol, mx([.012, .010, .014], [.045, .028, .006])); G.uFog.value.set(16, 60, .9);
    this.torch.update(dt, this.t); this.shaftM.opacity = .035 + .01 * Math.sin(this.t * .9) + k * .02;
    if (this.eye) for (const w of this.walls) w.m.visible = (this.eye.x - w.p.x) * w.n.x + (this.eye.z - w.p.z) * w.n.z > -.1;
    // the chain hangs from its bolt to the collar, or lies loose on the floor
    this.chain.visible = true; this.chain.step(dt, BOLT, this.collar, { length: 8.6 });
  }
}
