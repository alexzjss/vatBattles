// Ouroboros (210): the serpent that bites its own tail, a ring of black scales with an ember-coloured belly, horns and a ridge of spines.
// It stands upright behind the angel or lies flat on the floor as the circle of a ritual, and turns slowly on itself.
//   const o = new Ouroboros({ radius: 3, flat: false }); scene.add(o.group); o.rig.pos, o.rig.yaw, o.update(dt)
//   o.spin = turns (rad/s)   o.open = 0 (biting) .. 1 (it lets the tail go and rears the head)   o.state = 'idle' | 'dying'
import * as THREE from 'three';
import { Creature, S } from '../hunts/creature.js'; import { prep, celChar } from '../../render/cel.js'; import { V, clamp, lerp, damp, smooth, rng, TAU } from '../../core/math.js';

const fit = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
const C = { hide: '#19161c', dark: '#0d0b10', scale: '#40302e', edge: '#8a5a22', belly: '#a8481a', belly2: '#d88a2a', horn: '#c9a466', eye: '#ffd060', tooth: '#e8dcc0', mouth: '#4a0e0a' };
/** the body along an arc of the ring, thick at the neck and thin at the tail; a runs from the head (0) towards the tail */
function arc(R, a0, a1, rad, color, { sides = 14, steps = 90, shift = 0, squash = 1, from = 0, to = TAU, m = 5 } = {}) {
  const P = [], I = [], n = steps, k = sides;
  for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), r = rad(u), c = V(Math.sin(a), Math.cos(a), 0); for (let q = 0; q <= k; q++) { const w = lerp(from, to, q / k), o = c.clone().multiplyScalar(R + shift * r + Math.cos(w) * r); P.push(o.x, o.y, Math.sin(w) * r * squash); } }
  for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) { const a = i * (k + 1) + q, b = a + k + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const out = g.toNonIndexed(); out.computeVertexNormals(); return prep(out, color, m);
}
/** one scale: a pointed shield lying on the hide, its point towards the tail */
function shield(color, len, w) { const g = new THREE.BufferGeometry(), P = [], A = [-len * .45, 0, 0], B = [0, w, -.005], C_ = [len * .75, 0, len * .16], D = [0, -w, -.005], E = [0, 0, len * .15]; for (const [p, q] of [[A, B], [B, C_], [C_, D], [D, A]]) P.push(...p, ...E, ...q); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, color, 5); }

export class Ouroboros extends Creature {
  constructor({ radius = 3, flat = false, spin = .12 } = {}) {
    super({ out: .016 }); Object.assign(this.u, { uRimK: { value: .12 }, uRim2K: { value: .08 }, uGloss: { value: .08 } }); this.mat.dispose(); this.mat = celChar(this.u); this.R = radius; this.flat = flat; this.spin = spin; this.open = 0; this.o = 0; this.state = null; this.since = 0; this.was = '';
    const R = radius, k = R / 3, Rn = rng(8), thick = u => k * (u < .08 ? lerp(.30, .42, u / .08) : lerp(.42, .06, smooth(.30, 1, u)));
    this.frame = this.joint(this.body, 0, flat ? .5 * k : R + .55 * k, 0); if (flat) this.frame.rotation.x = -Math.PI / 2; this.wheel = this.joint(this.frame);
    // the body, a full turn: from the neck at the top round to the tail that enters the mouth
    const A0 = .20, A1 = TAU - .02, parts = [arc(R, A0, A1, thick, C.hide), arc(R, A0, A1, u => thick(u) * 1.015, C.belly, { from: Math.PI - .75, to: Math.PI + .75, sides: 8 })];
    for (let i = 0; i < 74; i++) { const u = i / 74, a = lerp(A0, A1, u), r = thick(u); parts.push(arc(R, a, a + .030, () => r * 1.028, i % 2 ? C.belly2 : C.belly, { from: Math.PI - .62, to: Math.PI + .62, sides: 6, steps: 1 })); }
    // scales in rows round both flanks and the back
    const place = (g, a, w, r, lift = 1) => { const c = V(Math.sin(a), Math.cos(a), 0), T = V(Math.cos(a), -Math.sin(a), 0), N = c.clone().multiplyScalar(Math.cos(w)).add(V(0, 0, Math.sin(w))), Bn = N.clone().cross(T).normalize(), m = new THREE.Matrix4().makeBasis(T, Bn, N.clone()).setPosition(c.clone().multiplyScalar(R).addScaledVector(N, r * lift)); return g.applyMatrix4(m); };
    for (let i = 0; i < 118; i++) { const u = i / 118, a = lerp(A0, A1, u), r = thick(u); if (r < .05 * k) continue; for (const w of [-2.1, -1.55, -1.0, -.45, .1, .65, 1.2, 1.75, 2.15]) { const ww = w + (i % 2) * .27; if (Math.abs(ww) > 2.25) continue; parts.push(place(shield(Rn() < .18 ? C.edge : Rn() < .5 ? C.scale : C.dark, r * .55, r * .33), a, ww, r, 1.02)); } }
    // the ridge of spines down the outer edge
    for (let i = 0; i < 46; i++) { const u = i / 46, a = lerp(A0 + .06, A1 - .25, u), r = thick(u), c = V(Math.sin(a), Math.cos(a), 0), T = V(Math.cos(a), -Math.sin(a), 0), base = c.clone().multiplyScalar(R + r * .9), tip = c.clone().multiplyScalar(R + r * (1.55 + (i % 2) * .25)).addScaledVector(T, r * .75); parts.push(S.cone(i % 3 ? C.scale : C.edge, base.toArray(), tip.toArray(), r * .22, 5, 4)); }
    this.part(parts, this.wheel);
    // the head at the top, biting: it looks along the ring towards the tail that comes round (-x)
    this.neck = this.joint(this.wheel); const H = this.hd = this.joint(this.neck, 0, R, 0), s = v => v.map(x => x * k), ball = (c, r, p, sc, m = 5) => S.ball(c, r * k, ...s(p), ...sc, m, 16), rod = (c, a, b, r0, r1, m = 5) => S.rod(c, s(a), s(b), r0 * k, r1 * k, m, 9), cone = (c, a, b, r, m = 5) => S.cone(c, s(a), s(b), r * k, m, 5);
    const skull = [ball(C.hide, .50, [.10, .08, 0], [1.25, .95, .92]), rod(C.hide, [.0, .16, 0], [-.95, .24, 0], .36, .20), ball(C.hide, .20, [-.96, .24, 0], [1.2, .8, 1]), rod(C.dark, [.10, .42, 0], [-.60, .46, 0], .15, .06)];
    for (const z of [1, -1]) skull.push(rod(C.scale, [-.05, .34, z * .36], [-.55, .34, z * .27], .12, .06), rod(C.edge, [.05, .42, z * .34], [-.42, .44, z * .30], .075, .02, 4), ball(C.mouth, .12, [-.22, .20, z * .39], [1.2, .9, .45], 0), ball(C.eye, .085, [-.23, .20, z * .42], [1.25, .75, .45], 7), ball('#1a0604', .05, [-.25, .20, z * .46], [.28, 1.3, .4], 0),
      rod(C.horn, [.28, .40, z * .26], [.95, .80, z * .40], .12, .07), cone(C.horn, [.95, .80, z * .40], [1.55, .88, z * .46], .07), rod(C.horn, [.42, .12, z * .38], [1.05, .28, z * .60], .085, .04), cone(C.horn, [1.05, .28, z * .60], [1.45, .22, z * .70], .04),
      cone(C.scale, [.35, -.05, z * .40], [1.05, -.18, z * .72], .13), cone(C.scale, [.30, -.24, z * .34], [.90, -.52, z * .58], .10), ball(C.dark, .045, [-1.14, .30, z * .10], [1, 1, 1], 0));
    for (let i = 0; i < 7; i++) for (const z of [1, -1]) skull.push(cone(C.tooth, [-.98 + i * .15, .12, z * (.14 + i * .022)], [-.96 + i * .15, -.10 - (i === 1 ? .12 : 0), z * (.15 + i * .022)], i === 1 ? .045 : .030));
    this.part(skull, H);
    const jaw = this.jaw = this.joint(H, .20 * k, -.08 * k, 0); const j = p => [p[0] - .20, p[1] + .08, p[2]];
    const low = [rod(C.hide, j([.20, -.14, 0]), j([-.80, -.42, 0]), .26, .10), ball(C.hide, .11, j([-.80, -.42, 0]), [1.2, .7, 1]), rod(C.belly, j([.18, -.28, 0]), j([-.70, -.50, 0]), .14, .06), rod(C.mouth, j([.10, -.06, 0]), j([-.66, -.34, 0]), .16, .07)];
    for (let i = 0; i < 6; i++) for (const z of [1, -1]) low.push(cone(C.tooth, j([-.78 + i * .15, -.35 + i * .04, z * (.09 + i * .022)]), j([-.77 + i * .15, -.14 + i * .04 + (i === 0 ? .08 : 0), z * (.10 + i * .022)]), i === 0 ? .042 : .026));
    this.part(low, jaw);
    this.point('head', H, -.3 * k, .1 * k, 0); this.point('mouth', H, -.9 * k, -.15 * k, 0); this.point('chest', this.frame, 0, 0, 0);
  }
  animate(dt, B) {
    const st = this.state ?? B?.st ?? 'idle', dead = st === 'dying' || st === 'die' || st === 'yield'; if (st !== this.was) { this.was = st; this.since = 0; } this.since += dt; const t = this.t;
    this.o = damp(this.o, clamp(this.open), 4, dt); const o = this.o, k = this.R / 3, dk = dead ? smooth(0, 2.2, this.since) : 0;
    this.turn = (this.turn || 0) + dt * this.spin * (1 - o) * (1 - dk); const back = o * (((this.turn % TAU) + TAU + Math.PI) % TAU - Math.PI);
    this.wheel.rotation.z = this.turn - back; // letting go, the head comes back to the top
    this.neck.rotation.z = o * .30; this.hd.position.set(0, this.R + o * .7 * k, o * 1.0 * k); this.hd.rotation.set(o * .25, -o * .9, o * .45 + Math.sin(t * 1.4) * .03 * (1 + o));
    this.jaw.rotation.z = .16 + Math.sin(t * .8) * .03 + o * (.45 + Math.sin(t * 7) * .04) + dk * .3;
    this.frame.position.y = (this.flat ? .5 * k : this.R + .55 * k) - dk * (this.flat ? .45 * k : this.R * .85); if (!this.flat) this.frame.rotation.x = dk * -1.2;
  }
  dispose() { this.group.removeFromParent(); this.body.traverse(o => o.geometry?.dispose()); this.mat.dispose(); this.ink.dispose(); }
}
