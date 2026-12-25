// The end of the tutorial, staged like an anime: the lock and the quarrel, Orion's cut, his vow, his last rush, the red answer that takes his
// sword, a memory of the two on a mountain before a golden tree (shown as an old television would), the golden cut at his neck, and black.
// Treino (tutorial.js) starts it when the fight is won and calls step/cam; it ends at the title screen.
import { V, clamp, lerp, smooth, rand, TAU } from '../core/math.js'; import { PAL, lights } from '../vfx/vfx.js'; import { LUZ } from './solar.js'; import { shots } from './ultimates.js';
import { Memoria, AT } from '../world/memoria.js'; import { clear } from '../campaign.js';

const RED = { a: '#ff3a2c', b: '#5a0408', hot: '#ffd8cc', style: 1 };
// the line between them: Kaizer at +z, Orion beyond him towards the moon
const D = V(0, 0, -1), S = V(1, 0, 0), at = (fwd, side = 0, y = 0) => V(side, y, -fwd), yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const MARK = { lines: 6.4, cut: 8.6, vow: 10.2, rush: 19.6, parry: 21.0, neck: 23.0, memory: 26.0, back: 40.4, black: 41.9, end: 43.6 };

/** the picture of an old set: lines, grain, a rolling band, rounded dark corners, washed colour. Nothing bends the image */
function television() {
  const el = document.createElement('div'); el.id = 'tv';
  el.innerHTML = `<style>#tv{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;overflow:hidden}
#tv i{position:absolute;inset:0;display:block}
#tv .l{background:repeating-linear-gradient(0deg,rgba(0,0,0,.34) 0 1px,transparent 1px 3px);mix-blend-mode:multiply}
#tv .n{inset:-60px;opacity:.16;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .9 0 0 0 0 .9 0 0 0 0 .85 0 0 0 1.4 -.4'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");animation:tvn .28s steps(4) infinite}
#tv .r{height:22%;bottom:auto;background:linear-gradient(transparent,rgba(255,250,235,.09),transparent);animation:tvr 3.1s linear infinite}
#tv .v{box-shadow:inset 0 0 14vmin 6vmin rgba(0,0,0,.85);border-radius:6vmin;border:2.2vmin solid #07060a;animation:tvf .11s steps(2) infinite}
@keyframes tvn{0%{transform:translate(0,0)}33%{transform:translate(-37px,21px)}66%{transform:translate(29px,-33px)}100%{transform:translate(-13px,-17px)}}
@keyframes tvr{from{transform:translateY(-100%)}to{transform:translateY(560%)}}
@keyframes tvf{50%{background:rgba(255,244,214,.035)}}</style><i class="l"></i><i class="n"></i><i class="r"></i><i class="v"></i>`;
  document.body.appendChild(el); return el;
}
function veil() { const el = document.createElement('div'); el.id = 'veil'; el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;background:#000'; document.body.appendChild(el); return el; }

export class Despedida {
  constructor(g) {
    this.g = g; this.t = 0; this.i = 0; this.tv = television(); this.veil = veil(); this.hold = 0; this.shake = 0;
    const P = g.player, B = g.boss;
    g.clearHazards(); B.clearHaz(); g.duel.reset(); g.cena?.end(); g.cena = null; g.shot = null; g.cine = true; g.hud.cine(true); g.hud.talk(); g.input.flush();
    P.zen = 0; P.zenReady = false; P.energy = 0; B.atk = null; B.inv = B.dead = true; B.execReady = false; B.airY = 0; B.set('yield', 'yield'); P.set('ult'); P.alt = 0; P.pending = null; P.hp = Math.max(P.hp, 1);
    this.mem = new Memoria(g.scene); this.p = at(-.62); this.b = at(.62); this.pa = V(); this.ba = V(); this.eye = 0; this.sword = null;
    this.ev = this.script().sort((a, c) => a[0] - c[0]); this.shots = shots(this.takes(), MARK.end); g.audio.music(0);
    g.audio.glass(1); g.impact(1, '#ffffff', P.chest()); g.slow(.4, .4);
  }
  /** move who to a point over s seconds */
  go(who, to, s) { this['m' + who] = { from: this[who].clone(), to, t: 0, s: Math.max(.01, s) }; }
  say(who, line) { this.g.hud.talk(who, line); }
  script() {
    const g = this.g, P = g.player, B = g.boss, f = g.fx, A = g.audio;
    const pose = (name, o) => { const c = B.C.clips?.[name]; if (c) B.an.play(c, o); }, me = (name, o) => { const c = P.clips[name]; if (c) P.an.play(c, o); };
    const clash = () => V(0, 1.3, (this.p.z + this.b.z) / 2), spark = (n, col = '#ffd9a0') => { const c = clash(); f.sparks(c, col, n, 9); lights.flash(c, col, 10, .2, 5); };
    const ev = [
      // I. the lock: blade against blade, neither gives
      [0, () => { me('parry', { blend: .02 }); pose('clash', { blend: .02 }); spark(50); f.ring('#ffffff', clash(), .2, 3.2, .35, { up: true, face: D, w: .1 }); A.hit(1); g.shake(.7); f.dustRing(V(0, 0, 0), 3); }],
      ...[...Array(26)].map((_, i) => [.25 + i * .23, () => { spark(5 + (i % 4) * 3, i % 2 ? PAL.orion.a : LUZ.a); if (i % 5 === 0) { A.swing(0); g.shake(.08); } }]),
      [.9, () => this.say('Kaizer', 'Você já não tem solução!')],
      [3.5, () => this.say('Orion', 'Uma hora ou outra... Você vai acabar aceitando, a verdade!')],
      // II. the lock breaks, one quick cut, and Kaizer reels
      [MARK.lines, () => { this.say(); this.go('b', at(1.25), .16); this.go('p', at(-.75), .16); pose('recoil', { blend: .03 }); me('parryHit', { blend: .03 }); spark(70, '#ffffff'); A.glass(.8); g.shake(.6); }],
      [MARK.lines + .55, () => { pose('dash', { t: .2, blend: .05 }); this.go('b', at(-.2, .35), .12); A.dodge(1); B.fig.ghost(PAL.orion.a, .45); }],
      [MARK.cut - 1.45, () => { pose('combo', { t: .3, blend: .03 }); const c = P.chest(); f.arc(PAL.orion, c, yawTo(this.b, this.p), .5, 2.6, .34); f.speedLines(c, D.clone().negate(), PAL.orion.a, 26); f.sparks(c, PAL.orion.a, 30, 12); A.swing(1); A.hit(1); g.hitstop(.14); g.shake(.55); g.impact(.6, PAL.orion.hot, c); me('hurt', { blend: .02 }); this.go('p', at(-2.4, -.15), .55); }],
      [MARK.cut - .7, () => { f.dustRing(this.p, 1.8); A.noise?.(.5, .18, 200, 900, {}); this.go('b', at(.7), .7); pose('yield', { t: 1.1, blend: .2 }); }],
      // III. the vow
      [MARK.vow, () => this.say('Orion', 'Mesmo que eu não atinja a vida eterna...')],
      [MARK.vow + 3.4, () => { this.say('Orion', 'Minha vontade será tão grande que eu não poderei desaparecer deste mundo.'); A.tone(70, 140, 4.5, .12, 'sawtooth', { a: 2, wet: .6 }); }],
      ...[...Array(30)].map((_, i) => [MARK.vow + 3.4 + i * .18, () => { const q = this.b.clone().add(V(rand(-.8, .8), rand(0, .4), rand(-.8, .8))); f.puff(q, '#1a0b33', 1, rand(.5, .9), 1.2, .55, 1); f.sparks(q.setY(rand(.2, 1.8)), PAL.orion.a, 2, 1.2, { life: .8, g: -3 }); }]),
      // IV. the last rush
      [MARK.rush, () => { this.say(); pose('dash', { t: 0, rate: .35, blend: .12 }); f.dustRing(this.b, 2); A.tone(200, 80, .5, .16, 'triangle'); }],
      [MARK.rush + .85, () => { pose('dash', { t: .28, blend: .03 }); this.go('b', at(-1.15), .28); A.dodge(1); A.swing(1); f.dustRing(this.b, 2.6); f.speedLines(B.rig.world('chest'), D.clone().negate(), PAL.orion.a, 30); }],
      ...[0, 1, 2, 3].map(i => [MARK.rush + .87 + i * .07, () => B.fig.ghost(PAL.orion.a, .5)]),
      // V. the answer: red bursts out of him, the sword goes flying
      [MARK.parry, () => {
        me('parry', { t: .05, blend: .01 }); const c = P.chest(), h = c.clone().add(V(0, 0, -.55));
        f.pillar(this.p.clone(), RED, 1.6, 7, .6); f.burst(c, RED, 1.7); f.chao(this.p, '#ff3a2c', 9, 1.2, 1.8); f.ring('#ffd8cc', c, .3, 6, .45, { w: .22 }); f.ring(RED.a, c, .3, 9, .7, { up: true, face: D, w: .12 }); f.dustRing(this.p, 5); f.crack(this.p, 3.5, 6, RED.a); f.sparks(h, RED.a, 90, 16); f.chunks(this.p, 18, 8); lights.flash(c, RED.a, 34, .8, 12);
        A.boom(1.4); A.glass(1.2); A.thunder(.35); g.hitstop(.18); g.shake(1); g.impact(1, '#ff6a50', h); g.fov(8); this.disarm(); pose('recoil', { blend: .02 }); this.go('b', at(.55), .3);
      }],
      [MARK.parry + .5, () => { pose('broken', { blend: .25 }); me('ultRaise', { blend: .12 }); }],
      // VI. the blade at his neck, the breath before
      [MARK.neck, () => { me('l2', { t: 0, rate: 0, blend: .2 }); A.tone(90, 60, 3, .2, 'sine', { a: .4, wet: .8 }); this.go('p', at(-.35, -.3), 2.2); }],
      [MARK.neck + 1.5, () => { const tip = P.tip(); f.brilho(tip, LUZ.a, 1.3, .5, 1.4); A.tone(1400, 2100, .5, .14, 'sine', { wet: .9 }); }],
      [MARK.memory - .25, () => { g.impact(1, '#fff6e0'); A.bell(); }],
      // VII. the memory
      [MARK.memory, () => { this.remember(true); }],
      [MARK.memory + 3.3, () => this.say('Kaizer', 'Você não deve se perder, não agora.')],
      [MARK.memory + 6.6, () => this.say('Orion', 'Gosto das nossas batalhas, irmão. Ninguém mais é capaz de lutar assim comigo...')],
      [MARK.memory + 11.0, () => this.say('Kaizer', 'É assim que os Aurakin devem lutar.')],
      // VIII. back, and the golden cut
      [MARK.back, () => { this.say(); this.remember(false); me('l2', { t: 0, rate: 0, blend: .01 }); pose('broken', { t: 1, blend: .01 }); g.impact(.9, '#fff6e0'); A.glass(.7); }],
      [MARK.back + .75, () => {
        me('l2', { t: .08, blend: .01 }); this.go('p', at(.05, -.55), .1); const neck = B.rig.world('chest').add(V(0, .34, 0));
        f.arc(LUZ, neck, yawTo(this.p, this.b), .04, 3.2, .5, -1); f.arc({ ...LUZ, a: '#fff2b0' }, neck, yawTo(this.p, this.b), .04, 2.4, .5, -1); f.relampago(neck.clone().addScaledVector(S, -4), neck.clone().addScaledVector(S, 4), .07, .45, { amp: .01, branch: 0, halo: '#ffb020', core: '#fffbe0' });
        f.brilho(neck, LUZ.hot, 5, .5, 2); f.sparks(neck, LUZ.a, 70, 14); P.fig.flash(LUZ.hot, .5, 3); lights.flash(neck, LUZ.a, 40, .9, 14); A.swing(1); A.hit(1); A.elem('Light', 'heavy'); g.hitstop(.2); g.shake(.9); g.impact(1, '#ffe27a', neck);
      }],
      [MARK.black, () => { this.veil.style.opacity = 1; g.hud.talk(); A.boom(.8); }],
      [MARK.end, () => this.leave()],
    ];
    return ev;
  }
  /** the camera, one take after another; each change is a clean cut */
  takes() {
    const P = this.g.player, B = this.g.boss, h = who => who.rig.world('head', V()), mid = y => V(0, y, (this.p.z + this.b.z) / 2), M = AT;
    const cam = (pos, look, fov) => ({ pos, look, fov });
    return [
      // the lock: low and close, turning round the crossed blades
      [0, u => { const a = .35 + u * .5; return cam(V(Math.cos(a) * (2.2 - u * .3), .75 + u * .2, mid(0).z + Math.sin(a) * 2.2), mid(1.25), 46); }],
      [.9, u => cam(h(B).clone().addScaledVector(D, .62).addScaledVector(S, .62 - u * .08).add(V(0, .05, 0)), h(P).add(V(0, -.04, 0)), 34)],
      [3.5, u => cam(h(P).clone().addScaledVector(D, -.62).addScaledVector(S, -.62 + u * .08).add(V(0, .05, 0)), h(B).add(V(0, -.04, 0)), 34)],
      // the break and the cut, from the side
      [MARK.lines, u => cam(V(4.4 - u * .5, 1.05, mid(0).z), mid(1.1), 46)],
      [MARK.cut - 1.45, u => cam(this.p.clone().add(V(-2.1 - u * .3, 1.55, 1.9 + u * .5)), h(P).lerp(h(B), .4), 46)],
      [MARK.cut - .7, u => cam(this.p.clone().add(V(2.3, .55, .7)), this.p.clone().add(V(-.2, 1.1, -.5)), 44)],
      // the vow: from low, the moon behind his head, the lens drawing in
      [MARK.vow, u => cam(this.b.clone().add(V(-1.55 + u * .25, .75, 3.0 - u * .7)), h(B).add(V(0, .05, 0)), 40)],
      [MARK.vow + 3.4, u => cam(this.b.clone().add(V(.45 - u * .15, .95, 2.2 - u * .75)), h(B).add(V(0, .03, -u * .1)), 36 - u * 4)],
      // the rush: over Kaizer's shoulder, then from the flank as it arrives
      [MARK.rush, u => cam(this.p.clone().add(V(.75, 1.75, 1.35 - u * .2)), h(B).add(V(0, -.35, 0)), 40)],
      [MARK.rush + .85, u => cam(V(3.6, 1.0, this.p.z - 1.2), this.p.clone().add(V(0, 1.1, -.6)), 52)],
      // the red burst, wide and from below
      [MARK.parry, u => cam(this.p.clone().add(V(3.0 + u * 1.1, 1.0, 1.6 + u * .6)), this.p.clone().add(V(-.1, 1.35, -.5)), 56)],
      [MARK.parry + .95, u => cam(this.b.clone().add(V(-2.0, .5, -1.5)), this.p.clone().add(V(0, 1.55, 0)), 44)],
      // his eyes; then what they are on
      [MARK.neck, u => cam(h(P).clone().addScaledVector(D, .78 - u * .12).addScaledVector(S, .22).add(V(0, .02, 0)), h(P).add(V(0, .01, 0)), 26)],
      [MARK.neck + 1.5, u => cam(h(B).clone().addScaledVector(D, -.12).addScaledVector(S, -1.55 + u * .25).add(V(0, .16, 0)), h(B).add(V(0, -.14, .12)), 32)],
      // the memory: the two of them small before the tree; then close; then wide again
      [MARK.memory, u => cam(M.clone().add(V(-1.6 + u * .7, 2.1, 8.6 - u * 1.4)), M.clone().add(V(0, 2.5, -5)), 46)],
      [MARK.memory + 3.3, u => cam(M.clone().add(V(-2.5 + u * .25, 1.55, -.5)), M.clone().add(V(.25, 1.55, 1.1)), 34)],
      [MARK.memory + 6.6, u => cam(M.clone().add(V(-1.0 + u * .2, 1.66, -1.15 + u * .1)), M.clone().add(V(.72, 1.68, 1.2)), 28)],
      [MARK.memory + 11.0, u => cam(M.clone().add(V(u * .3, 1.35 + u * 1.3, 5.0 + u * 2.6)), M.clone().add(V(0, 2.3 + u * .6, -5)), 44)],
      // and back: the edge at his neck, then the stroke across the whole picture
      [MARK.back, u => cam(h(B).clone().addScaledVector(D, -.55).addScaledVector(S, 1.0 - u * .2).add(V(0, .1, 0)), h(B).add(V(0, -.12, 0)), 32)],
      [MARK.back + .75, u => cam(V(.6, 1.15, this.b.z + 3.1 - u * .3), V(0, 1.45, this.b.z), 48)],
    ];
  }
  /** Orion's sword leaves his hand, turns in the air and stands in the ground */
  disarm() {
    const fig = this.g.boss.fig, w = fig.wm; if (!w) return; const m = w.clone(false); w.updateWorldMatrix(true, false); w.matrixWorld.decompose(m.position, m.quaternion, m.scale); m.visible = true; this.g.scene.add(m); fig.steel(false);
    // the long axis of the blade and how far its point lies along it, so that it lands standing on its point
    m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, size = bb.getSize(V()), k = size.x > size.y && size.x > size.z ? 'x' : size.y > size.z ? 'y' : 'z', sign = Math.abs(bb.max[k]) > Math.abs(bb.min[k]) ? 1 : -1;
    const tip = V(); tip[k] = sign; this.sword = { m, v: V(3.0, 6.0, -2.0), spin: V(1, 0, .4).normalize(), t: 0, tip, reach: Math.abs(sign > 0 ? bb.max[k] : bb.min[k]) * m.scale[k] };
  }
  /** to the mountain and back */
  remember(on) {
    const g = this.g; this.inMemory = on; this.mem.show(on, g.arena); this.tv.style.opacity = on ? 1 : 0; g.renderer.domElement.style.filter = on ? 'sepia(.34) saturate(.82) contrast(1.08) brightness(1.04)' : '';
    g.player.fig.steel(!on); g.boss.fig.steel(!on && !this.sword); if (this.sword) this.sword.m.visible = !on; g.fx.clear(); g.hud.talk();
    if (on) { this.keep = [this.p.clone(), this.b.clone()]; this.mp = this.mb = null; g.player.set('move'); g.player.an.stop(.01); g.player.energy = 0; g.boss.set('idle'); g.boss.wait = 1e9; g.boss.an.stop(.01); g.audio.tone(520, 520, 6, .04, 'sine', { a: 1.5, wet: .9 }); }
    else if (this.keep) { [this.p, this.b] = this.keep; g.player.set('ult'); g.boss.set('yield', 'yield'); }
  }
  step(dt) {
    const g = this.g, P = g.player, B = g.boss, I = g.input; this.t += dt; this.mem.update(this.t);
    // holding the dodge button for a moment goes straight to the title
    this.hold = I.held('dodge') && this.t > 1 ? this.hold + dt : 0; if (this.hold > 1 && this.t < MARK.black) { this.t = MARK.black; this.i = this.ev.length - 2; this.remember(false); }
    I.press = {}; while (this.i < this.ev.length && this.ev[this.i][0] <= this.t) { this.ev[this.i++][1](); if (this.done) return; }
    for (const k of ['p', 'b']) { const m = this['m' + k]; if (m) { m.t += dt; const u = smooth(0, 1, m.t / m.s); this[k].lerpVectors(m.from, m.to, u); if (m.t >= m.s) this['m' + k] = null; } }
    const s = this.sword; if (s && !s.stuck) { s.t += dt; s.v.y -= 16 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotateOnWorldAxis(s.spin, -17 * dt); const floor = s.reach - .12; if (s.v.y < 0 && s.m.position.y <= floor) { s.stuck = 1; s.m.position.y = floor; s.m.quaternion.setFromUnitVectors(s.tip, V(.2, -1, .08).normalize()); g.fx.sparks(s.m.position.clone().setY(.05), '#d8c8ff', 16, 6); g.audio.hit(0); } }
    this.place();
  }
  /** where the two are: the fight's line, or the mountain */
  place() {
    const P = this.g.player, B = this.g.boss, M = AT; let p = this.p, b = this.b, py = yawTo(this.p, this.b), by = yawTo(this.b, this.p);
    if (this.inMemory) { const k = this.t - MARK.memory; p = M.clone().add(V(-.72, 0, 1.2)); b = M.clone().add(V(.72, 0, 1.2)); /* both facing the tree; they turn to each other when they speak */ const turn = smooth(3.0, 4.2, k) * (1 - smooth(11.6, 12.8, k)); py = lerp(Math.PI, Math.PI - 1.15, turn); by = lerp(Math.PI, Math.PI + 1.15, turn) ; }
    P.pos.set(p.x, p.y, p.z); P.vel.set(0, 0, 0); P.yaw = py; P.alt = 0; B.pos.set(b.x, b.y, b.z); B.vel.set(0, 0, 0); B.yaw = by; B.airY = 0;
  }
  cam() { return this.shots(this.t); }
  leave() { if (this.done) return; this.done = 1; const g = this.g; clear('tutorial'); this.dispose(true); g.cine = false; g.hud.cine(false); g.toMenu('title'); g.audio.music(0); }
  dispose(leaving) {
    if (this.gone) return; this.gone = 1; const g = this.g; g.renderer.domElement.style.filter = ''; this.tv.remove(); this.mem.end(); if (this.sword) g.scene.remove(this.sword.m); g.player.fig.steel(true); g.boss.fig.steel(true); g.hud.talk(); g.cine = false; g.hud.cine(false);
    const v = this.veil; if (leaving) { v.style.transition = 'opacity 1.6s ease .4s'; requestAnimationFrame(() => v.style.opacity = 0); setTimeout(() => v.remove(), 2600); } else v.remove();
  }
}
