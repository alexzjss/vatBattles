// The stadium of Akademia, under the open gate: the last ground of the battle. Two towers with pupils caged on them to the west and the east, the Hands of the Last Judgement to the north, two lightning rods on the field.
// The task (combat/judgement.js) plays them: rod(i, ready), cage(i) frees a tower, charge(k) feeds the gate, shut() tears it down, ruin(p) is what is left after the school blows up.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box } from './arena.js'; import { cyl, ball, cone, bar, turn, pools, bit } from './kit.js'; import { cageTower, cage, judgementGate, Study } from './study.js'; import { school, S as STONE, D as SHADE, L as PALE, WOOD } from './akademia.js'; import { prop } from '../characters/props.js'; import { peaks } from './vista.js'; import { celEnv, prep, G, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js';
const S = '#6d687c', D = '#4a455a', L = '#8f8aa4', DK = '#24202e', IRON = '#2c2a38', GOLD = '#c9a250';
export const R0 = 16;
/** how high on its mound the book comes to rest */
const BOOK_Y = .34;
/** how far the school comes up for its end */
const NEARER = 26;
/** the foot of each tower, where its lock is, and the two rods */
export const LOCKS = [V(-15.2, 0, -3.5), V(15.2, 0, -3.5)], RODS = [V(-9.5, 0, 8.5), V(9.5, 0, 8.5)];
const TOWER = [[-23, -7], [23, -7]];
export class Stadium {
  constructor(scene) { this.scene = scene; this.build(scene); }
  build(scene) {
    this.R = R0; this.camR = 23; this.dust = '#a89ab8'; this.phase = 0; this.t = 0; this.bolt = 0; this.k = 0; this.gk = 0;
    const mat = this.mat = celEnv(), R = rng(97), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (sh) m.layers.enable(1); scene.add(m); return m; };
    // the field: mown stripes, the running track and the white of the lines
    { const g = [prep(new THREE.CircleGeometry(90, 64).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.04, 0), '#24362c', 1)]; for (let i = -9; i <= 9; i++) { const z = i * 2, w = Math.sqrt(Math.max(0, 19 * 19 - z * z)) * 2; g.push(box(w, .02, 1.98, 0, -.012, z, i % 2 ? '#3c5a42' : '#345038', 1)); }
      const line = (r, w, c, y) => { for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; g.push(box(TAU * r / 90 + .03, .01, w, Math.sin(a) * r, y, Math.cos(a) * r, c, 2, a)); } }; line(4.5, .12, '#d8dce8', .003); line(16.3, .14, '#d8dce8', .004); line(18.2, 2.6, '#7a3a44', .001); line(17, .09, '#e8d8d8', .006); line(19.4, .09, '#e8d8d8', .006); g.push(box(32.4, .01, .12, 0, .005, 0, '#d8dce8', 2)); add(g, false); }
    // the stands: five steps all round, open to the north where the gate is
    { const g = []; for (let k = 0; k < 5; k++) { const r = 27 + k * 2.3, n = 70, y = .8 + k * 1.15; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.cos(a) < -.72) continue; g.push(box(TAU * r / n + .05, y + .6, 2.35, Math.sin(a) * r, y / 2 - .3, Math.cos(a) * r, k % 2 ? S : D, 0, a)); if (k % 2 === 0 && i % 3) g.push(box(TAU * r / n * .7, .18, .5, Math.sin(a) * (r - .5), y + .1, Math.cos(a) * (r - .5), R() < .5 ? '#5a2a3a' : '#2c3a62', 2, a)); } } add(g, false); }
    { const g = []; for (const a of [.7, 2.2, -2.2, -.7]) { const x = Math.sin(a) * 39, z = Math.cos(a) * 39, q = Math.atan2(-x, -z); g.push(cyl(.55, .32, 22, x, 0, z, IRON, 2, 8), ...turn([box(5.4, 2.4, .7, 0, 23, 0, DK, 2), ...Array.from({ length: 10 }, (_, i) => box(.8, .8, .12, -2.1 + (i % 5) * 1.05, 22.45 + (i / 5 | 0) * 1.1, .42, R() < .6 ? '#dfe8ff' : DK, R() < .6 ? 7 : 2))], x, z, q)); } add(g, false); }
    // the two towers; the cages are meshes of their own, to be torn open
    this.cages = TOWER.map(([x, z]) => { add(cageTower(x, z, R, false), false); return add(cage(x, z), false); });
    this.locks = LOCKS.map((p, i) => { const g = [box(1.5, .4, 1.5, 0, .2, 0, D, 0), box(1.1, 1.2, 1.1, 0, .9, 0, S, 0), box(1.3, .25, 1.3, 0, 1.6, 0, L, 0)]; const base = add(g.map(q => q.translate(p.x, 0, p.z))); const s = Math.sign(p.x), top = V(TOWER[i][0] - s * 3, 10.2, TOWER[i][1]); const chain = new THREE.Mesh(mergeGeometries([bar(V(p.x, 1.7, p.z), top, .11, .11, '#8a86a0', 4, 6), ...Array.from({ length: 14 }, (_, k) => bit(new THREE.TorusGeometry(.24, .07, 5, 8), '#6a6680', 4, ...V(p.x, 1.7, p.z).lerp(top, (k + .5) / 14).toArray(), k * 1.3, k * .7))]), mat); scene.add(chain); const orb = new THREE.Mesh(mergeGeometries([ball(.34, 0, 0, 0, '#ff4a6a', 7, 10)]), mat); orb.position.set(p.x, 2.05, p.z); scene.add(orb); const light = pools([[p.x, p.z, 1.9, [.34, .06, .10]]], .03); scene.add(light); return { chain, orb, light }; });
    this.rods = RODS.map(p => { add([cyl(.55, .4, .35, p.x, 0, p.z, D, 0, 10), cyl(.12, .09, 2.6, p.x, .35, p.z, IRON, 4, 8), ...[0, 1, 2, 3, 4].map(k => bit(new THREE.TorusGeometry(.34 - k * .03, .05, 6, 14), GOLD, 4, p.x, .9 + k * .34, p.z, 0, Math.PI / 2))]); const orb = new THREE.Mesh(mergeGeometries([ball(.3, 0, 0, 0, '#c9a2ff', 7, 10)]), mat); orb.position.set(p.x, 3.15, p.z); scene.add(orb); const light = pools([[p.x, p.z, 1.9, [.14, .08, .34]]], .03); scene.add(light); return { orb, light }; });
    { const [g, portal] = judgementGate(); this.gate = new THREE.Group(); const m = new THREE.Mesh(mergeGeometries(g), mat); this.gate.add(m, portal); this.portal = portal; this.gate.position.y = -1; scene.add(this.gate); }
    this.school = add(school(R).map(q => q.translate(0, -4, -24).rotateY(Math.PI).translate(0, 0, 30)), false); add(peaks(9, { n: 20, d: 120, h: 40, c: '#2a2444', snow: '#6a5a8a', y: -6 }), false);
    add(pools([[0, 0, 9, [.07, .05, .12]], [-14, -12, 6, [.05, .03, .08]], [14, -12, 6, [.05, .03, .08]]]), false);
    Study.prototype.sky.call(this); Study.prototype.rain.call(this);
  }
  rod(i, ready) { const r = this.rods[i]; r.orb.visible = r.light.visible = ready; }
  /** tower i is free (on) or locked again */
  cage(i, on = true) { this.cages[i].visible = !on; const l = this.locks[i]; l.chain.visible = l.orb.visible = l.light.visible = !on; }
  charge(k) { this.gk = k; }
  /** the school, far off in the haze during the fight, is brought up close behind the stands to be seen going up */
  near(on = true) { this.school.position.set(0, on ? 3 : 0, on ? -NEARER : 0); }
  /** the school is gone: its stumps burn to the south, its stones lie over the field, and on a mound at p the book. Without p, all is whole again. Gives back where the book lies */
  ruin(p) {
    this.school.visible = !p; if (this.wreck) this.wreck.visible = !!p; if (!p) return; if (!this.wreck) this.wreckage(); this.wreck.visible = true; this.fallen.position.set(p.x, 0, p.z); return V(p.x, BOOK_Y, p.z);
  }
  wreckage() {
    const R = rng(73), G_ = this.wreck = new THREE.Group(), near = this.fallen = new THREE.Group(), put = (to, g) => { const m = new THREE.Mesh(mergeGeometries(g), this.mat); m.frustumCulled = false; to.add(m); return m; };
    const stone = (x, y, z, s, c) => bit(new THREE.BoxGeometry(1, .7, .8), c, 0, x, y, z, (R() - .5) * 1.4, R() * TAU, (R() - .5) * 1.4, s, s, s), beam = (x, y, z, l, c = WOOD) => bit(new THREE.BoxGeometry(.24, .24, 1), c, 2, x, y, z, (R() - .5) * .7, R() * TAU, (R() - .5) * .5, 1, 1, l), tone = () => [STONE, SHADE, PALE][R() * 3 | 0];
    const fires = [], fire = (x, y, z, s) => { for (let i = 0; i < 5; i++) { const a = R() * TAU, r = R() * .5 * s, h = (.5 + R() * .9) * s; fires.push(cone(.22 * s, h, x + Math.cos(a) * r, y, z + Math.sin(a) * r, i % 2 ? '#ff7a1a' : '#ffb640', 7, 6)); } };
    // what still stands of the school: broken walls of uneven height, with the fire behind them
    const walls = []; for (let x = -19; x <= 19; x += 1.7) { const h = 7.5 + R() * R() * 9 * (Math.abs(x) > 6 && Math.abs(x) < 10 ? 1.5 : 1); walls.push(box(1.75, h, 1.4 + R(), x, h / 2 - 4, 78 + R() * 3, tone(), 0), stone(x + R(), h - 4, 78, 1 + R(), tone())); if (R() < .4) fire(x, h - 4.2, 77, 2 + R() * 2); }
    for (let i = 0; i < 90; i++) walls.push(stone((R() - .5) * 44, -3.6 + R() * 3, 62 + R() * 14, 1 + R() * 2.4, tone())); for (let i = 0; i < 18; i++) walls.push(beam((R() - .5) * 36, -1 + R() * 3, 68 + R() * 9, 4 + R() * 6, '#1c141a')); put(G_, walls).position.set(0, 3, -NEARER);
    // over the field, thinner towards the middle: a clear ring is left round the mound
    const rub = []; for (let i = 0; i < 150; i++) { const a = R() * TAU, r = 3 + R() * R() * 12 + R() * 2, s = .15 + R() * R() * 1.1; rub.push(stone(Math.sin(a) * r, s * .22, Math.cos(a) * r, s, tone())); if (i % 7 === 0) rub.push(beam(Math.sin(a) * r, .2 + R() * .4, Math.cos(a) * r, 1.2 + R() * 2.4)); }
    for (let i = 0; i < 46; i++) { const a = R() * TAU, r = i < 12 ? R() * .2 : .2 + R() * .65, s = .14 + R() * .26; rub.push(stone(Math.sin(a) * r, Math.max(.03, (1 - r) * .22), Math.cos(a) * r, i < 12 ? .3 : s, tone())); }
    rub.push(box(.6, .08, .5, 0, BOOK_Y - .075, 0, PALE, 0)); for (const [x, z, s] of [[-7, 5, 1], [6.5, 6, .8], [-4, 11, 1.3], [9, -3, .9]]) { fire(x, .1, z, s); rub.push(beam(x, .2, z, 2.6, '#1c141a'), beam(x, .35, z, 1.8, '#1c141a')); }
    put(near, rub); put(near, fires.splice(fires.length - 20)); put(G_, fires).position.set(0, 3, -NEARER);
    const book = new THREE.Mesh(prop('salomao').geo, this.mat); book.position.set(0, BOOK_Y, 0); book.rotation.set(-Math.PI / 2, 0, .35); book.frustumCulled = false; book.layers.enable(1); near.add(book);
    near.add(pools([[-7, 5, 2.6, [.34, .14, .03]], [6.5, 6, 2.2, [.30, .12, .03]], [-4, 11, 3, [.34, .14, .03]], [9, -3, 2.4, [.28, .11, .03]], [0, 0, 1.1, [.16, .12, .05]]]));
    G_.add(near); this.scene.add(G_);
  }
  /** the gate comes down */
  shut() { this.closing = 1e-4; }
  inside(p, m = 0) { return Math.hypot(p.x, p.z) < R0 - m; }
  setPhase(n) { this.phase = n; this.shadowDirty = true; }
  resetTower() { this.ruin(); this.near(false); this.closing = 0; this.gate.visible = true; this.gate.scale.setScalar(1); this.gate.position.y = -1; this.rods.forEach((_, i) => this.rod(i, true)); this.locks.forEach((_, i) => this.cage(i, false)); this.gk = 0; this.bolt = 0; }
  thunder(v = .5) { this.bolt = Math.max(this.bolt, v); }
  update(dt) {
    this.t += dt; const p = Math.min(1, this.phase || 0), Lp = (u, a, b) => u.value.setRGB(...[0, 1, 2].map(i => lerp(a[i], b[i], p))), k = this.k = damp(this.k, this.gk, 4, dt);
    G.uPhase.value = 0; G.uCrack.value = 0; Lp(G.uSunCol, [.82, .62, .78], [.86, .48, .66]); Lp(G.uShade, [.28, .21, .40], [.27, .14, .34]); Lp(G.uDeep, [.14, .09, .24], [.13, .06, .20]); Lp(G.uRimCol, [1.3, .7, 1.2], [1.7, .35, .8]); Lp(G.uFogCol, [.12, .055, .14], [.15, .030, .10]);
    this.bolt = damp(this.bolt, 0, 6, dt); if (Math.random() < dt * (.12 + k * .5)) this.bolt = .5 + k * .4; this.skyM.uniforms.uBolt.value = this.bolt; this.skyM.uniforms.uRed.value = .55 + .4 * p; this.rainM.uniforms.k.value = .5; this.rainL.visible = true;
    this.portal.material.uniforms.k.value = k; this.portal.scale.setScalar(.82 + .22 * k + .02 * Math.sin(this.t * (4 + 14 * k)));
    for (const [i, r] of this.rods.entries()) r.orb.scale.setScalar(1 + .12 * Math.sin(this.t * 7 + i * 2)); for (const [i, l] of this.locks.entries()) l.orb.scale.setScalar(1 + .15 * Math.sin(this.t * 4 + i * 3));
    if (this.closing) { this.closing += dt; const u = clamp(this.closing / 2.4); this.gate.scale.setScalar(1 - u * .35); this.gate.position.y = -1 - u * u * 40; this.portal.scale.setScalar(Math.max(.01, 1 - u * 1.6)); if (u >= 1) this.gate.visible = false; }
  }
}
