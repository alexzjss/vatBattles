// Module T while nobody has seen him: a black figure with two eyes that watches, follows and rushes out of the dark. Shared by both parts of the Buried Prison.
import { LIT_ADD } from '../render/cel.js';
import * as THREE from 'three'; import { V, clamp, damp, dampAngle, lerp, rand, wrap, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js'; import { Animator, NEUTRAL } from '../anim/pose.js'; import { Chain } from '../world/chain.js'; import { MID, R0, R1 } from '../world/prison.js';
const T = () => TUNE.prison, COLD = '#cfe0ff', SHADE = '#0d0a12';
/** iron on stone: links dragged, or shaken */
export function rattle(au, v = 1, n = 7) { for (let i = 0; i < n; i++) { const at = i * .055 + rand(.05), f = rand(1500, 3600); au.noise(.05, .16 * v, f, f * .7, { Q: 7, at, wet: .8 }); au.tone(f * .8, f * .74, rand(.05, .16), .035 * v, 'triangle', { at, wet: .9 }); } au.noise(.5, .08 * v, 420, 200, { Q: 2, a: .1, wet: .8 }); }
/** nobody sees him yet: a black figure, bent under his own chains, and two eyes */
const BENT = { ...NEUTRAL, h: [0, .74, 0], hr: [18, 0, 0], s: [34, 0, 0], hd: [-34, 0, 0], R: [-.40, .52, .36], L: [.36, .58, .46], Rp: [-.8, .2, -.5], Lp: [.8, .2, -.5], Rg: [.2, -.4, 1], Lg: [-.2, -.4, 1], fR: .35, fL: .35, RF: [-.22, 0, -.22, -18, 14], LF: [.22, 0, .22, 16, 0] };
const KNELT = { ...BENT, h: [0, .40, -.12], hr: [10, 0, 0], s: [30, 0, 0], hd: [24, 0, 0], R: [-.86, 1.02, -.18], L: [.86, 1.02, -.18], RF: [-.20, 0, -.46, -8, 62], LF: [.20, 0, -.40, 8, 62] };
/** a flat black copy of a fighter: only the outline tells who it is */
export function shade(f) { const m = new THREE.MeshBasicMaterial({ color: '#030206', side: THREE.DoubleSide }); f.group.traverse(o => { if (o.isMesh && !f.ghosts.some(q => q.s === o)) { if (o === f.hull || /outline/i.test(o.name) || o === f.wh || o === f.wm) o.visible = false; else o.material = m; } }); f.steel?.(false); f.shaded = 1; return f; }
export class Prowler {
  constructor(g) {
    const f = g.figs.prison; this.g = g; this.fig = shade(new f.constructor(f.D)); this.rig = this.fig.rig; g.scene.add(this.fig.group); this.an = new Animator(BENT, { freq: 2.0, stride: .52, lean: 12 }); this.pos = V(); this.vel = V(); this.yaw = 0; this.alt = 0; this.show = false; this.k = 0; this.glow = 0; this.look = 0;
    const eye = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;vec4 m=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*(.22+.006*-m.z);m.z+=.16;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 v;uniform float k;void main(){vec2 p=v*vec2(1.,2.1-k*.5);float r=length(p);float a=smoothstep(.34,.26,r)*2.6+max(0.,1.-length(v))*.22;gl_FragColor=vec4(vec3(.80,.90,1.15)*a*k,1.);}' });
    this.eyes = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), eye); m.frustumCulled = false; m.renderOrder = 8; g.scene.add(m); return m; }); this.eye = eye; this.chains = [0, 1].map(() => { const c = new Chain(g.arena.scene, 15, COLD, .5); c.visible = false; return c; });
  }
  /** a: where on the stair he stands (or null: beside the hero, on his floor) */
  put(p, yaw, a = null) { this.pos.copy(p); this.yaw = yaw; this.a = a; this.vel.set(0, 0, 0); this.show = true; this.k = 0; for (const c of this.chains) c.ready = false; }
  render(dt) {
    const v = this.show; if (v && this.chains[0].m.parent !== this.g.arena.scene) for (const c of this.chains) { this.g.arena.scene.add(c.m, c.g); c.ready = false; } this.fig.group.visible = v && !this.eyesOnly; this.glow = damp(this.glow, v ? this.look : 0, 9, dt); this.eye.uniforms.k.value = this.glow; for (const e of this.eyes) e.visible = this.glow > .03; for (const c of this.chains) c.visible = v && !this.eyesOnly; if (!v) return;
    this.pos.addScaledVector(this.vel, dt); const y = this.a == null ? 0 : this.g.arena.yAt(this.a), c = Math.cos(this.yaw), s = Math.sin(this.yaw); this.rig.pos.copy(this.pos).setY(y); this.rig.yaw = this.yaw; this.fig.act = false; this.fig.rdt = dt; this.fig.update(dt, this.an.update(dt, this.vel.x * c - this.vel.z * s, this.vel.x * s + this.vel.z * c, 7));
    const h = this.rig.world('head'), f = yawDir(this.yaw), r = V(f.z, 0, -f.x); this.eyes.forEach((e, i) => e.position.copy(h).addScaledVector(f, .10).addScaledVector(r, (i - .5) * .10).add(V(0, .055, 0))); if (this.eyesOnly || !this.fig.group.visible) return; const up = this.g.arena.scene.position.y; this.chains.forEach((q, i) => { const p = this.rig.world(i ? 'haL' : 'haR'); p.y -= up; q.step(dt, p, null, { length: 2.6, floor: y - up + .05 }); });
  }
  /** on his knees, arms spread by the chains */
  kneel(on) { this.an.stance = on ? KNELT : BENT; }
  drop() { this.show = false; this.fig.group.visible = false; for (const e of this.eyes) e.visible = false; for (const c of this.chains) c.visible = false; this.glow = 0; this.look = 0; }
  smoke(n = 8) { const f = this.g.fx, p = this.rig.world('chest'); f.puff(p, SHADE, n, 1.3, 2.4, .7, .8); }
}
/** What every part of this battle with him in the dark has in common: things that happen later, lines on the screen, and his rushes out of the shadows. edge: how far from the middle he waits on open ground, or nothing on the stair */
export class Haunt {
  constructor(g) { this.g = g; this.calls = []; this.done = {}; }
  once(k, fn) { if (!this.done[k]) { this.done[k] = 1; fn(); return true; } }
  /** something that happens a little later */
  later(t, fn) { this.calls.push({ t, fn }); }
  say(who, line, t = 4) { document.querySelector('#talk').classList.add('up'); this.g.hud.talk(who, line); this.sayT = t; }
  get prowler() { return this.pr ||= this.g.prowler ||= new Prowler(this.g); }
  tick(dt) { this.calls = this.calls.filter(c => (c.t -= dt) > 0 || void c.fn()); if (this.sayT && (this.sayT -= dt) <= 0) { this.sayT = 0; this.g.hud.talk(); } }
  /** out of the dark at him: eyes first, then gold when it can be parried. from: in the chamber, the side it comes from */
  strike(delay = 0, o = {}) { if (this.lunge || this.g.over) return; if (this.glimpse) { this.prowler.drop(); this.glimpse = null; } this.lunge = { st: 'wait', t: -delay, ...o }; }
  lungeStep(dt) {
    const g = this.g, P = g.player, w = this.prowler, L = this.lunge, S = T().lunge, tr = this.tr, R = this.edge; L.t += dt;
    if (L.st === 'wait') { if (L.t < 0) return; const f = yawDir(g.camYaw); let p; if (R) { const b = Math.atan2(f.x, f.z) + rand(-.7, .7); p = V(Math.sin(b), 0, Math.cos(b)).multiplyScalar(R); if (p.distanceTo(P.pos) < 5) p.multiplyScalar(-1); w.put(p, 0); } else { const s = f.dot(tr.dir()) >= 0 ? 1 : -1, at = clamp(tr.a + s * S.from / MID, tr.min + .1, tr.max); this.side = at > tr.a ? 1 : -1; w.put(tr.at(at, clamp(tr.r + rand(-.8, .8), R0 + .8, R1 - .8)), 0, at); } L.st = 'aim'; L.t = 0; w.look = 1; w.eyesOnly = false; rattle(g.audio, 1, 8); g.audio.tell(1); return; }
    const d = P.pos.clone().sub(w.pos).setY(0), l = d.length() || .01; d.divideScalar(l);
    if (L.st === 'aim') { w.yaw = Math.atan2(d.x, d.z); w.vel.set(0, 0, 0); if (L.t > S.aim) { L.st = 'run'; L.t = 0; L.dir = d.clone(); L.eta = Math.max(.02, (l - 1.1) / S.v); g.audio.noise(.6, .35, 220, 900, { Q: 1, a: .2 }); } return; }
    if (L.st === 'run') {
      const eta = (l - 1.1) / S.v; if (eta > .16) L.dir.lerp(d, 1 - Math.exp(-9 * dt)).normalize(); if (!L.told && eta < .44) { L.told = 1; const q = V(), at = () => w.rig.world('head', q); at(); const a = g.fx.glint(q, '#ffb24a', 1.2), b = g.fx.tell(q, '#ff9a3a', Math.max(.12, eta), 1.4), F = a.fn, H = b.fn; a.fn = (...z) => { at(); F(...z); }; b.fn = (...z) => { at(); H(...z); }; g.audio.tell(0); }
      w.yaw = Math.atan2(L.dir.x, L.dir.z); if (w.a == null) w.vel.copy(L.dir).multiplyScalar(S.v); else { w.a += clamp(wrap(Math.atan2(w.pos.x + L.dir.x * S.v * dt, w.pos.z + L.dir.z * S.v * dt) - Math.atan2(w.pos.x, w.pos.z)), -.1, .1); w.pos.addScaledVector(L.dir, S.v * dt); w.anV = L.dir.clone().multiplyScalar(S.v); }
      if (!L.hit && l < 1.25) { L.hit = 1; const r = P.receive({ kind: 'p', dmg: S.dmg, heavy: 1, fin: 1, src: w.pos.clone(), onParry: () => this.repel(1) }); if (r === 'perfect') return; if (r !== 'dodge' && r !== 'none') { g.audio.hit(1); g.fx.burst(P.chest(), g.boss.pal, .8); } }
      if (L.hit && L.t > L.eta + .28 || L.t > 1.6) { w.smoke(10); rattle(g.audio, .7, 6); w.drop(); this.lunge = null; this.after(0); } return;
    }
    if (L.st === 'back') { w.vel.multiplyScalar(Math.exp(-3 * dt)); if (L.t > .5) { w.smoke(12); w.drop(); this.lunge = null; this.after(1); } }
  }
  /** parried or struck: it is thrown back into the dark */
  repel(hard) { const L = this.lunge, w = this.prowler, g = this.g; if (!L || L.st === 'back') return; L.st = 'back'; L.t = 0; w.vel.copy(L.dir || V(0, 0, 1)).multiplyScalar(-9); w.look = .4; rattle(g.audio, 1.2, 12); g.audio.noise(.7, .4, 700, 200, { Q: 2, a: .03, wet: .8 }); if (hard) g.hud.call('It backs away', COLD, 1); }
  after(won) { this.fear = won ? 0 : .3; this.rushIn = won ? rand(11, 14) : rand(7.5, 10); }
  sweep(P, dmg, post, heavy, range) { const w = this.prowler, L = this.lunge; if (L && L.st === 'run' && !L.hit && w.pos.distanceTo(P.pos) < range + .5) { L.hit = 1; this.g.fx.star(w.rig.world('chest'), P.pal.a, 1.8, .12); this.g.audio.hit(1, P.el); this.g.hitstop(.06); this.repel(1); } }
  /** the camera on open ground: behind him, turned by the stick, and slowly by where he runs */
  roam(dt) { const g = this.g, P = g.player, I = g.input, look = Math.abs(I.look.x) > .04, run = Math.hypot(P.vel.x, P.vel.z); this.still = look ? 0 : (this.still || 0) + dt; if (!g.cine) g.orb[1] = clamp(g.orb[1] + I.look.y * 1.6 * dt, -.35, .6); g.camYaw -= I.look.x * 3 * dt; if (this.still > .7 && run > 2 && P.st === 'move') g.camYaw = dampAngle(g.camYaw, Math.atan2(P.vel.x, P.vel.z), 1.1, dt); }
}
