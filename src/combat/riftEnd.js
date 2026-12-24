// Breach of the Eclipse, what it costs. Both are for the task in rift.js.
//   Ward  the last phase: the Sorcerer raises a barrier. Inside it the breach cannot drag, the cold lets go and the frozen splinters are swallowed. The Hooded One gets to him, and it goes with him
//   Last  after the last blow: the camp is destroyed, then a wall of ice bursts, Touha, what Touha says, a green beam, a sphere turning round the two, the snow gone, and the breach opens
import * as THREE from 'three'; import { V, clamp, lerp, rand, smooth, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { LIT_ADD } from '../render/cel.js'; import { Actor } from './cataclysm.js'; import { Animator, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { CS, folkClips } from '../anim/guardClips.js'; import { playerClips, STANCES, STYLE } from '../anim/playerClips.js'; import { fightingAs } from './gear.js'; import { BREACH, FOOT, TOWER, TENTS, FIRES } from '../world/camp.js';
const W_ = () => TUNE.hooded.ward, ICE = '#8ff0ff', RUBY = '#e0203a', GREEN = '#6dff8e', JADE = { a: '#6dff8e', b: '#147a3a', hot: '#f0fff2', style: 3 }, ARC = { a: '#ffd890', b: '#8a5a18', hot: '#fff6e0', style: 3 }, FROST = { a: '#7fe0ff', b: '#1c5a9a', hot: '#f0fcff', style: 4 };
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** the staff planted and held: both hands forward, and he does not move from it */
const HELD = clip(CS, [K(0, { R: [-.22, 1.30, .42], L: [.16, 1.22, .46], h: [0, .86, -.04], s: [8, 0, 0], hd: [-4, 0, 0], RF: [-.20, 0, -.22, -18, 0], LF: [.18, 0, .28, 10, 0] }), K(.7, { R: [-.22, 1.36, .44], h: [0, .85, -.04] }), K(1.4, { R: [-.22, 1.30, .42], h: [0, .86, -.04] })], { loop: true, blend: .25 });
const actor = (g, id, clips = folkClips) => new Actor(g, g.figs[id], clips, CS, { freq: 1.8, stride: .36, lean: 8 });
/** a half bubble: only its rim and the lines on it can be seen */
const bubble = () => new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float k,t;varying vec3 n,v,p;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float a=atan(p.z,p.x);float l=step(.93,fract(p.y*5.-t*.35))+step(.96,fract(a*2.55+t*.08));float base=step(p.y,.035);float al=(pow(f,3.)*.7+l*.22+base*.8+.05)*k;gl_FragColor=vec4(mix(vec3(1.,.72,.30),vec3(1.,.95,.80),f),al);}' }));
export class Ward {
  constructor(task) { this.task = task; this.g = task.g; this.B = task.B; this.st = 'none'; this.t = 0; this.k = 0; this.p = FOOT.clone().multiplyScalar(.36); }
  shelters(q) { return this.st === 'up' && near(q, this.p) < W_().r; }
  get pos() { return this.a?.pos; }
  raise() {
    const g = this.g, a = this.a = actor(g, 'feiticeiro'); this.st = 'up'; this.t = 0; a.pos.copy(this.p); a.yaw = Math.atan2(BREACH.x - this.p.x, BREACH.z - this.p.z); a.fig.u.uDissolve.value = 0; a.an.play(HELD); const m = this.m = bubble(); m.position.copy(this.p); m.renderOrder = 5; g.scene.add(m);
    g.fx.ring(ARC.a, this.p, .4, W_().r, .6, { w: .2 }); g.fx.puff(this.p, '#efe9df', 9, 1.2, 2.5, .7); lights.flash(this.p.clone().setY(2), ARC.a, 16, .6, 1.6); g.audio.bell(); g.hud.talk('O Feiticeiro', 'Para dentro. A fenda não passa por aqui.'); g.hud.hint('A barreira do Feiticeiro segura a fenda', ARC.a);
  }
  step(dt) {
    const { g, B, task } = this, P = g.player;
    if (this.st === 'none') { if (B.phase === B.final && B.st !== 'phase' && !task.H) this.raise(); return; }
    if (this.W) return this.strike(dt); // he finishes the blow even though the man is already down
    if (this.st === 'fallen') return; const t = this.t += dt; if (t > 2.8 && !this.quiet) { this.quiet = 1; g.hud.talk(); }
    if (this.shelters(P.pos)) task.frost.k = Math.max(0, task.frost.k - W_().melt * dt);
    const free = B.st === 'idle' && !task.M && !task.S && !task.H && !g.duel.u && !g.duel.c && !g.duel.r && P.st !== 'ult' && P.st !== 'exec';
    if (t > 3 && free && (B.hp <= B.maxHp * W_().falls || t > W_().time)) this.go();
  }
  /** the Hooded One leaves the hero alone for a moment and goes for the man holding the door */
  go() {
    const { g, B } = this, back = yawDir(this.a.yaw + Math.PI); g.duel.shut(); g.clearHazards(); this.W = { t: 0 }; B.atk = null; B.set('scene', 'hold'); B.inv = true; B.vel.set(0, 0, 0); g.audio.vanish(); g.fx.puff(B.pos.clone().setY(1), '#1c1638', 12, 1.2, 2.4, .7); B.blink(this.p.clone().addScaledVector(back, 1.3)); B.yaw = this.a.yaw; g.hud.call('Ele foi atrás do Feiticeiro', '#ff8a90');
  }
  strike(dt) {
    const { g, B } = this, W = this.W, t = W.t += dt; B.vel.set(0, 0, 0); B.pos.copy(this.p).addScaledVector(yawDir(this.a.yaw + Math.PI), t < 1.3 ? 1.3 : 1.0); B.yaw = this.a.yaw;
    if (t > .35 && !W.a) { W.a = 1; g.audio.tone(1750, 1700, .05, .22, 'square', { wet: .35 }); }
    if (t > .8 && !W.b) { W.b = 1; g.audio.tone(2300, 2200, .05, .22, 'square', { wet: .35 }); }
    if (t > 1.3 && !W.c) { W.c = 1; this.fall(); }
    if (t > 2.2) { this.W = null; B.inv = false; B.blink(B.pos.clone().multiplyScalar(.4)); B.recover(.5); B.queue = ['cross']; this.task.dragT = 1.2; g.hud.talk(); }
  }
  fall() {
    const { g } = this, a = this.a, f = g.fx, c = a.rig.world('chest'); this.st = 'fallen'; a.an.play(folkClips.fall);
    f.splash(c, 30, 6); f.star(c, RUBY, 2.4, .2); for (let i = 0; i < 26; i++) { const r = rand(.2, 1.5), q = rand(TAU); f.nrm.emit({ p: V(this.p.x + Math.sin(q) * r, .04, this.p.z + Math.cos(q) * r), v: V(0, 0, 0), life: rand(5, 8), s: rand(.05, .14), s1: .05, c: i % 3 ? '#a00d20' : RUBY, t: 1 }); }
    this.shatter(); g.audio.hurt(); g.shake(.5); g.slow(.3, .5); g.hud.call('A barreira caiu', '#ff8a90');
  }
  shatter() { const g = this.g, r = W_().r; if (!this.m) return; this.m.removeFromParent(); this.m.material.dispose(); this.m.geometry.dispose(); this.m = null; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.fx.glass(V(this.p.x + Math.sin(a) * r * .9, rand(.6, 2.6), this.p.z + Math.cos(a) * r * .9), ARC, 7, 6); } g.audio.glass(1.4); g.audio.boom(.8); }
  /** the battle was won before the Hooded One got to him: he falls with the last blow all the same */
  lose() { if (this.st === 'none') return; this.W = null; if (this.st === 'up') this.fall(); }
  render(dt) { if (!this.a || this.st === 'none') return; if (this.m) { this.k = Math.min(1, this.k + dt * 2.5); const u = this.m.material.uniforms; u.k.value = this.k; u.t.value += dt; this.m.scale.setScalar(W_().r * smooth(0, 1, this.k)); } this.a.render(dt); }
  end() { if (this.m) { this.m.removeFromParent(); this.m.material.dispose(); this.m.geometry.dispose(); this.m = null; } this.a?.hide(); this.a = null; this.W = null; this.st = 'none'; this.k = this.t = 0; this.quiet = 0; }
}
/** blocks of ice in a row, taller than a man, that come up out of the snow and then burst. Clear in the middle, bright where they turn away from the eye, with cracks inside */
const ice = () => new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec3 n,v,p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,v,p;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),2.),l=max(0.,dot(N,normalize(vec3(.4,.7,.6)))),c=vn(vec2((p.x+p.z)*5.,p.y*1.6)),crack=smoothstep(.06,.0,abs(c-.5));vec3 col=mix(vec3(.16,.36,.55),vec3(.62,.82,.94),l*.7+vn(p.xy*2.3)*.3);col+=vec3(.55,.75,.90)*(f*.8+crack*.45)+vec3(.25)*pow(l,8.);gl_FragColor=vec4(col,.72+f*.25+crack*.2);}' });
const wall = () => { const g = new THREE.Group(), m = ice(); for (let i = 0; i < 11; i++) { const h = 2.5 + Math.sin(i * 7.3) * .5 + (i % 3) * .25, geo = new THREE.CylinderGeometry(.05, .36, h, 5).toNonIndexed().translate(0, h / 2, 0); geo.computeVertexNormals(); const s = new THREE.Mesh(geo, m); s.position.set((i - 5) * .42, 0, Math.sin(i * 2.1) * .14); s.rotation.set(Math.sin(i * 5) * .09, i, Math.sin(i * 3) * .12); g.add(s); } return g; };
/** takes the wall out of the scene and gives its memory back */
const drop = w => { w.removeFromParent(); w.children[0].material.dispose(); for (const s of w.children) s.geometry.dispose(); };
const column = () => new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 30, 24, 1, true).translate(0, 15, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 p,n,v;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float k,t;varying vec3 p,n,v;void main(){float c=abs(dot(normalize(n),normalize(v)));float s=.75+.25*sin(p.y*3.-t*22.+atan(p.z,p.x)*3.);gl_FragColor=vec4(mix(vec3(.10,.85,.35),vec3(.85,1.,.90),pow(c,5.))*s,(.18+c*c*.82)*k*smoothstep(30.,12.,p.y));}' }));
/** how long the camp takes to fall, before the rest begins at t = 0 */
const RUIN = 3.6;
export class Last {
  constructor(sc) {
    this.sc = sc; const g = this.g = sc.g, P = g.player; this.t = -RUIN; this.did = {};
    // the two stand facing the camp; Touha is between them and it, the breach at their backs
    this.d = sc.d.clone(); this.s = sc.s.clone(); this.p = sc.p.clone(); this.wallAt = this.p.clone().addScaledVector(this.d, -2.1); this.tp = this.p.clone().addScaledVector(this.d, -4.4);
    const other = { mikhail: 'thomas', thomas: 'mikhail' }[P.id]; if (other) { const mv = fightingAs(other).moves; this.o = new Actor(g, g.figs[other], playerClips(mv, other), STANCES[mv], STYLE[mv], PAL[other]); this.o.pos.copy(this.p).addScaledVector(this.s, 1.15); this.o.yaw = Math.atan2(-this.d.x, -this.d.z); this.o.fig.u.uDissolve.value = 0; }
    this.mid = this.p.clone(); if (this.o) this.mid.addScaledVector(this.s, .57);
  }
  once(k, at, fn) { if (this.t >= at && !this.did[k]) { this.did[k] = 1; fn(); } }
  step(dt) {
    const { g, sc } = this, P = g.player, A = g.arena, f = g.fx, t = this.t += dt, d = this.d; P.vel.set(0, 0, 0);
    this.once('wave', -RUIN + .2, () => { g.audio.boom(1.4); g.shake(.7); f.ring(ICE, BREACH, .5, 24, .9, { w: .12 }); A.tearTo = 1.25; });
    this.once('camp', -RUIN + .7, () => { A.destroy(); g.hud.call('O acampamento é destruído', '#ff8a90'); g.audio.boom(1.8); g.audio.break_(); g.shake(1); for (const c of sc.task.folk) if (!c.lost) c.do('cower'); for (const q of [...TENTS, ...FIRES]) { const c = q.clone().setY(.8); f.puff(c, '#4a3a34', 14, 1.8, 3, 1.2, 1.2); f.chunks(c, 18, 9, '#7a5640'); f.dustRing(q, 2.6); } });
    for (const [i, at] of [1.3, 2.0, 2.6].entries()) this.once('hit' + i, -RUIN + at, () => { const q = [TOWER, TENTS[1], TENTS[0]][i].clone().setY(1.5); f.burst(q, ARC, 2.6); f.chunks(q, 26, 11, '#dfe8f6'); g.audio.boom(1.1); g.shake(.6); });
    this.once('open', .1, () => { if (P.st !== 'move') P.toMove(); A.tearTo = 1; A.pull = .6; g.audio.noise(2.5, .25, 120, 700, { Q: 1, a: .6, wet: .6 }); });
    if (t > .6) { P.pos.lerp(this.p, 1 - Math.exp(-6 * dt)); P.yaw = Math.atan2(-d.x, -d.z); }
    this.once('rise', .9, () => { const w = this.w = wall(); w.position.copy(this.wallAt); w.rotation.y = Math.atan2(d.x, d.z); w.scale.y = .02; g.scene.add(w); g.audio.glass(1.1); g.audio.boom(.7); g.shake(.4); f.dustRing(this.wallAt, 3); f.puff(this.wallAt, '#dfe8f6', 14, 1.6, 2.5, .8); });
    if (this.w) this.w.scale.y = smooth(.9, 1.25, t);
    this.once('burst', 2.7, () => {
      drop(this.w); this.w = null; for (let i = -5; i <= 5; i++) { const q = this.wallAt.clone().addScaledVector(this.s, i * .42).setY(rand(.3, 2.4)); f.glass(q, FROST, 10, 9); } f.chunks(this.wallAt.clone().setY(1), 40, 11, '#dfe8f6'); f.puff(this.wallAt.clone().setY(1), '#eaf6ff', 18, 2, 4, .9); lights.flash(this.wallAt.clone().setY(1.5), ICE, 20, .6, 1.6); g.audio.glass(1.6); g.audio.boom(1.3); g.shake(.8); g.impact(.6, '#ffffff', this.wallAt.clone().setY(1.5));
      const a = this.a = actor(g, 'touha'); a.pos.copy(this.tp); a.yaw = Math.atan2(d.x, d.z); a.fig.u.uDissolve.value = 0; for (const c of a.fig.cloths) c.ready = false;
    });
    this.once('say1', 4.0, () => { g.hud.talk('Touha', 'Eles são o futuro...'); g.audio.music(-1); });
    this.once('say2', 6.2, () => g.hud.talk('Touha', 'São a luz no fim de um túnel de tristeza...'));
    this.once('beam', 9.0, () => { g.hud.talk(); const c = this.c = column(); c.position.copy(this.tp); g.scene.add(c); f.ring(GREEN, this.tp, .3, 6, .6, { w: .25 }); lights.flash(this.tp.clone().setY(2), GREEN, 30, 1.4, 2); g.audio.thunder?.(1); g.audio.boom(1.4); g.audio.tone(220, 880, 1.6, .16, 'sawtooth', { a: .4, wet: .7 }); g.shake(.7); });
    if (this.c) { const u = t - 9, m = this.c.material.uniforms; m.t.value += dt; m.k.value = clamp(u * 4) * clamp((14.5 - t) / 2); const r = .18 + .75 * smooth(0, 1.4, u); this.c.scale.set(r, 1, r); if (this.a) this.a.fig.u.uDissolve.value = clamp((u - .5) / 1.6); if (u < 2.4 && Math.random() < dt * 40) f.glint(this.tp.clone().add(V(rand(-.6, .6), rand(.2, 3), rand(-.6, .6))), GREEN, .7); }
    this.once('gone', 11.2, () => { this.a?.hide(); this.a = null; });
    this.once('sphere', 10.4, () => { this.r = f.rasen(JADE); g.audio.noise(5, .3, 200, 1600, { Q: .8, a: .8, wet: .6 }); });
    if (this.r) { const u = t - 10.4, k = clamp(u * 1.6) * clamp((16.2 - t) / .8); this.r.set(this.mid.clone().setY(1.05), lerp(.3, this.o ? 1.75 : 1.35, smooth(0, 1.2, u)), k * .8); if (Math.random() < dt * 14 * k) f.ring(GREEN, this.mid.clone().setY(1.05), 1.9, 2.1, .5, { up: true, face: V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), w: .05 }); }
    this.once('green', 11.8, () => { A.greenTo = 1; A.eTo = 1.62; A.pull = 0; g.audio.bell(); lights.flash(V(0, 5, 0), '#d8ffd0', 14, 2, 2); for (let i = 0; i < 3; i++) f.ring(GREEN, this.mid, 1, 14 + i * 5, 1.4 + i * .3, { w: .12 }); });
    if (t > 11.8 && t < 15 && Math.random() < dt * 30) { const a = rand(TAU), r = rand(2, 13); f.glint(V(Math.sin(a) * r, rand(.05, .6), Math.cos(a) * r), GREEN, .45); }
    this.once('breach', 16.2, () => { A.tearTo = 1.55; A.pull = 1; const c = BREACH.clone().setY(3); f.burst(c, JADE, 3); f.ring(GREEN, c, .4, 10, .8, { up: true, face: this.d.clone().negate(), w: .18 }); lights.flash(c, '#d8ffd0', 30, 1.2, 2); g.audio.glass(1.6); g.audio.boom(1.6); g.shake(1); g.hud.call('A brecha se abre', GREEN); });
    this.once('dark', 18.6, () => g.hud.dark(true));
    return t > 19.6;
  }
  render(dt) { this.o?.render(dt); this.a?.render(dt); }
  cam() {
    const { t, d, s, p, tp, mid } = this, at = (from, f, side, y) => from.clone().addScaledVector(d, f).addScaledVector(s, side).setY(y);
    if (t < 0) { const u = smooth(-RUIN, 0, t); return { pos: V(lerp(4.5, 2.5, u), lerp(3.2, 4.4, u), lerp(5.0, 7.5, u)), look: TOWER.clone().add(BREACH).multiplyScalar(.4).setY(1.8), fov: 62, kp: 4 }; }
    if (t < 2.7) return { pos: at(mid, 3.6, 2.6, 1.8), look: at(this.wallAt, 0, 0, 1.2), fov: 54, kp: 5 };
    if (t < 4.0) return { pos: at(mid, 2.8, -1.6, 1.6), look: at(tp, 0, 0, 1.2), fov: 50, kp: 6 };
    if (t < 9.0) return { pos: at(tp, lerp(2.6, 1.9, smooth(4, 9, t)), -.7, 1.55), look: at(tp, 0, 0, 1.45), fov: 40, kp: 5 };
    if (t < 11.4) return { pos: at(mid, 4.4, -2.8, 2.0), look: at(tp, 0, 0, 2.2), fov: 56, kp: 4 };
    if (t < 16.0) { const u = smooth(12, 15.5, t); return { pos: at(mid, lerp(-4.2, -7.5, u), lerp(2.0, 3.4, u), lerp(1.7, 4.2, u)), look: at(mid, lerp(.6, 3, u), 0, lerp(1.1, .9, u)), fov: lerp(52, 60, u), kp: 3.5 }; }
    return { pos: at(p, -5.5, 2.2, 2.4), look: BREACH.clone().setY(2.8), fov: 56, kp: 3.5 };
  }
  end() { if (this.w) drop(this.w); this.w = null; this.a?.hide(); this.a = null; this.o?.hide(); this.o = null; if (this.c) { this.c.removeFromParent(); this.c.material.dispose(); this.c.geometry.dispose(); this.c = null; } this.r?.end(); this.r = null; }
}
