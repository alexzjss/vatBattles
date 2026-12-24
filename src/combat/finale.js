// The end of the game. The Dark Enemy goes down but does not stop; Shinkai takes what Azrael left him, turns gold, and finishes it with a cannon of light.
// What is left is a heap of machine and a ring of black metal with a name cut into it. Then the morning, and the list of everything that happened on the way here.
// Finale is run by Tower (combat/blackring.js) while the fight is still "on", so the prompt to fire can be shown.
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, smooth, turnTo, yawDir, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { celEnv, prep } from '../render/cel.js'; import { CHAPTERS } from '../campaign.js'; import { azraelClips } from '../anim/angelClips.js';
const G = '#ffd03c', GOLD = { a: '#ffd03c', b: '#ff8a10', hot: '#fff7d2', style: 0 }, SPARK = '#9fd8ff', UP = V(0, 1, 0);

/** the cannon: a barrel of gold light along +z, the grip at the origin */
function cannon() {
  const mat = celEnv(), g = new THREE.Group(), add = (geo, c, m, z) => { const o = new THREE.Mesh(prep(geo.toNonIndexed().rotateX(Math.PI / 2), c, m), mat); o.position.z = z; o.frustumCulled = false; g.add(o); return o; };
  add(new THREE.CylinderGeometry(.13, .15, .70, 12), '#c8901c', 4, .28); add(new THREE.CylinderGeometry(.20, .13, .34, 12, 1, true), '#e8b83a', 4, .76); add(new THREE.CylinderGeometry(.085, .085, 1.0, 10), '#fff2b0', 7, .46); for (const z of [.06, .30, .54]) add(new THREE.CylinderGeometry(.175, .175, .045, 14), '#ffd864', 7, z); add(new THREE.CylinderGeometry(.09, .12, .22, 10), '#8a6414', 4, -.16); g.visible = false; return g;
}
/** what he was made of: plates, rods and toothed wheels */
function parts(scene, at, n = 46) {
  const mat = celEnv(), R = () => rand(-1, 1), wheel = () => { const s = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = i % 2 ? .11 : .082; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const h = new THREE.Path(); h.absarc(0, 0, .03, 0, TAU, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); };
  const kinds = [prep(wheel().toNonIndexed(), '#7a7688', 4), prep(new THREE.BoxGeometry(.20, .05, .14).toNonIndexed(), '#24222c', 5), prep(new THREE.CylinderGeometry(.018, .018, .30, 7).toNonIndexed(), '#8a8698', 4), prep(new THREE.BoxGeometry(.07, .06, .07).toNonIndexed(), '#1c1a22', 5), prep(new THREE.SphereGeometry(.045, 8, 6).toNonIndexed(), '#ff1a2c', 7)];
  return Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(kinds[i % 9 === 8 ? 4 : i % 4], mat); m.frustumCulled = false; m.layers.enable(1); m.position.copy(at).add(V(R() * .35, rand(-.8, .8), R() * .35)); m.rotation.set(R() * 3, R() * 3, R() * 3); const s = rand(.8, 1.5); m.scale.setScalar(s); scene.add(m); return { m, v: V(R() * 3.6, rand(1, 6.5), rand(-4.5, 1.5)), w: V(R() * 9, R() * 9, R() * 9) }; });
}
/** a band of black metal, the name cut into it twice */
function ring() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#15141b'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#4a4756'; x.fillRect(0, 6, 1024, 5); x.fillRect(0, 117, 1024, 5);
  x.font = '900 70px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const u of [256, 768]) { x.fillStyle = '#000'; x.fillText('BLACK', u - 2, 62); x.fillStyle = '#f2eefc'; x.fillText('BLACK', u + 1, 66); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const g = new THREE.Group(), R = .17, W = .12, dark = new THREE.MeshBasicMaterial({ color: '#1c1b23', side: THREE.BackSide }), rim = new THREE.MeshBasicMaterial({ color: '#6a6678' });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, W, 48, 1, true), new THREE.MeshBasicMaterial({ map: t })), new THREE.Mesh(new THREE.CylinderGeometry(R - .006, R - .006, W, 48, 1, true), dark)); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.TorusGeometry(R - .003, .007, 6, 48).rotateX(Math.PI / 2), rim); o.position.y = s * W / 2; g.add(o); } g.traverse(o => { o.frustumCulled = false; }); return g;
}
/** the list of where the hero has been, rolling over the morning */
function credits() {
  const d = document.createElement('div'); d.id = 'the-end'; d.style.cssText = 'position:fixed;inset:0;z-index:30;overflow:hidden;pointer-events:none;text-align:center;color:#fff4e0;font-family:"Barlow Condensed",system-ui,sans-serif;text-shadow:0 2px 8px #000,0 0 3px #000;background:linear-gradient(#0000 0,#1a0c1455 50%,#0000 100%)';
  const names = CHAPTERS.map(c => `<div style="font-size:clamp(20px,3.4vmin,30px);margin:1.1vmin 0">${c.name}</div>`).join('');
  d.innerHTML = `<div style="position:absolute;left:0;right:0;top:100%;will-change:transform"><div style="font-family:'Grenze Gotisch',Georgia,serif;font-size:clamp(34px,8vmin,72px);line-height:1.05;margin:0 4vw">Vínculos Além do Tempo</div><div style="opacity:.75;font-size:clamp(16px,2.6vmin,22px);margin:6vmin 0 2vmin;letter-spacing:.2em">THE ROAD TO THIS MORNING</div>${names}<div style="margin:8vmin 0 2vmin;font-size:clamp(20px,3.4vmin,30px)">Shinkai &middot; Thomas &middot; Mikhail</div><div style="opacity:.75;font-size:clamp(16px,2.6vmin,22px)">and Azrael, who did not finish his sentence</div><div style="font-family:'Grenze Gotisch',Georgia,serif;font-size:clamp(46px,11vmin,110px);margin:14vmin 0 40vh">The End</div></div>`;
  document.body.append(d); return d;
}

export class Finale {
  constructor(g, task) {
    this.g = g; this.task = task; this.B = g.boss; this.t = 0; this.done = {}; this.step_ = 'down'; this.st = 0; this.bits = []; this.cannon = null; this.ring = null; this.roll = null; this.ch = 0;
    const B = this.B; g.duel.reset(); g.last.reset(); g.clearHazards(); g.duel.p?.end(); g.duel.p = null; g.cine = true; g.execCam = 0; g.hud.cine(true); g.input.flush(); g.audio.music(-1); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.combo.reset(); const P = g.player; if (P.st !== 'move') P.toMove(); P.vel.set(0, 0, 0); P.alt = 0; P.pending = null; P.inv = 99;
    B.pos.set(0, 0, -3.2); B.yaw = 0; B.seize('scene', 'broken'); P.pos.set(0, 0, 4.2); P.yaw = Math.PI; g.slow(.3, 1); g.impact(1, '#ffffff', B.rig.world('chest')); g.shake(.7); g.audio.break_(); g.fx.chunks(B.pos.clone().setY(1.2), 24, 9, '#2a2834');
    this.shinkai = P.id === 'shinkai';
  }
  once(k, at, fn) { if (this.st >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  to(s) { this.step_ = s; this.st = 0; this.done = {}; }
  say(who, line) { this.g.hud.talk(who, line); }
  step(dt) {
    const g = this.g, B = this.B, f = g.fx; let P = g.player; this.t += dt; this.st += dt; g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); g.hud.cine(true); P.inv = 9; const S = this.step_;
    if (S !== 'ring' && S !== 'dawn' && S !== 'blast' && Math.random() < dt * 14) { const p = B.rig.world(['chest', 'shL', 'shR', 'hips'][Math.floor(rand(4))]); f.sparks(p, SPARK, 8, 5, { life: .4, s: .04 }); f.bolt(p, p.clone().add(V(rand(-.5, .5), rand(-.5, .5), rand(-.5, .5))), SPARK, .022, .1, .3); }
    if (S === 'down') {
      this.once('b', .8, () => g.audio.noise(1.2, .4, 800, 120, { Q: 8, a: .1 })); this.once('s1', 1.6, () => this.say('Dark Enemy', 'You cannot... cut away... what you are made of.')); this.once('up', 3.6, () => { B.seize('scene', 'recoil'); g.shake(.25); g.audio.boom(.4); }); this.once('end', 6.2, () => { g.hud.talk(); this.to(this.shinkai ? 'gift' : 'swap'); });
    } else if (S === 'swap') { // the blow is not for them to give
      this.once('call', .3, () => this.say(HEROES[P.id].name, 'Shinkai. This one carries your name.')); this.once('tag', 2.4, () => { g.hud.talk(); const at = V(0, 0, 4.2); f.puff(at, '#efe9df', 9, 1, 2, .6); g.audio.vanish(); g.mkPlayer('shinkai', g.figs.shinkai); P = g.player; P.pos.copy(at); P.yaw = Math.PI; P.inv = 9; g.hud.hero('shinkai'); g.hud.cutin('shinkai', 'Shinkai'); }); this.once('end', 4.2, () => this.to('gift'));
    } else if (S === 'gift') { // Azrael's light finds him
      this.once('in', 0, () => { this.orb = f.orb(GOLD); g.audio.bell(); }); if (this.orb) { const u = smooth(.3, 3.0, this.st), p = P.pos.clone().add(V(-1.3, 3.0, 1.6)).lerp(P.chest(), u); this.orb.set(p, .24 + .08 * Math.sin(this.st * 12), 1); if (Math.random() < dt * 60) f.add.emit({ p, v: V(rand(-.5, .5), rand(-.4, .6), rand(-.5, .5)), life: rand(.5, 1), s: .06, c: '#ffd86a', pow: 2.4 }); }
      this.once('word', 1.0, () => this.say('Azrael', 'Take it. Finish what I was saying.')); this.once('got', 3.0, () => { this.orb?.end(); this.orb = null; f.ring(G, P.chest(), .2, 3, .5, { up: true, face: V(0, 0, 1), w: .2 }); lights.flash(P.chest(), G, 20, .9, 2.2); g.audio.parry(1); g.hud.talk(); });
      this.once('go', 3.8, () => { g.hud.talk(); P.energy = 100; this.gold = P.startAwaken() ? 1 : 0; this.to('gold'); });
    } else if (S === 'gold') { // the transformation is the player's own; this task sleeps while it runs
      this.once('end', .2, () => { P.awake = Math.max(P.awake, 30); P.tint?.(); this.arm(); });
    } else if (S === 'aim') {
      P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); if (P.an.t > .55) P.an.rate = 0; this.ch = Math.min(1, this.ch + dt / 2.4); const m = this.muzzle(); this.orb.set(m, .10 + .30 * this.ch + .02 * Math.sin(this.st * 30), 1); g.shake(.01 + .03 * this.ch); lights.flash(m, G, 5 + 10 * this.ch, .12, 1); if (Math.random() < dt * 70) { const q = m.clone().add(V(rand(-1.6, 1.6), rand(-1.2, 1.4), rand(-1.6, 1.6))); f.add.emit({ p: q, v: m.clone().sub(q).multiplyScalar(2.6), life: .36, s: .06, c: Math.random() < .3 ? '#ffffff' : G, pow: 2.2 }); }
      if (this.st > 1.2) { this.task.prompt = 'heavy|Fire'; let go = this.st > 9; for (const a of ['heavy', 'light']) if (g.input.buffered(a, .15)) { g.input.consume(a); go = true; } if (go) this.fire(); }
    } else if (S === 'blast') this.blast(dt);
    else if (S === 'ring') this.ringStep(dt);
    else if (S === 'dawn') this.dawnStep(dt);
    this.physics(dt);
  }
  /** the cannon forms in his hands */
  arm() {
    const g = this.g, P = g.player, f = g.fx; this.cannon ||= cannon(); g.scene.add(this.cannon); this.cannon.visible = true; this.cannon.scale.setScalar(.01); P.set('cannon', 'kame'); this.orb = f.orb(GOLD); const p = P.chest(); f.sparks(p, G, 50, 8, { life: .7 }); f.ring(G, p, 2.2, .2, .4, { up: true, face: P.toBoss(), w: .16 }); g.audio.tone(120, 620, 2.2, .3, 'sawtooth', { a: 1.6, wet: .4 }); g.audio.noise(2.2, .3, 300, 2400, { Q: 1, a: 1.8 }); this.ch = 0; this.to('aim'); g.input.flush();
  }
  aimDir() { return V(this.B.pos.x - this.g.player.pos.x, 0, this.B.pos.z - this.g.player.pos.z).normalize(); }
  muzzle() { const P = this.g.player, a = P.rig.world('haL'), b = P.rig.world('haR'); return a.lerp(b, .5).addScaledVector(this.aimDir(), 1.0); }
  fire() {
    const g = this.g, P = g.player, B = this.B, f = g.fx; this.task.prompt = null; P.an.rate = 1; this.orb?.end(); this.orb = null; this.ray = f.ray(GOLD); this.to('blast'); g.audio.boom(1.5); g.audio.zap(1.4); g.audio.noise(2.0, .8, 1600, 200, { Q: .6 }); g.shake(1); g.impact(1, '#fff7d2', B.rig.world('chest')); g.input.rumble(1, 1, 1200); g.hud.stroke('Golden Cannon', GOLD);
  }
  blast(dt) {
    const g = this.g, P = g.player, B = this.B, f = g.fx, t = this.st, d = this.aimDir(), m = this.muzzle(), end = B.pos.clone().addScaledVector(d, 30).setY(1.3);
    if (this.ray) { const u = clamp(t / 2.2), w = t < .12 ? t / .12 * 1.3 : 1.3 * (1 - u * u * u) + .03 * Math.sin(t * 50); this.ray.set(m, end, Math.max(.001, w), 1 - u * u); g.shake(.06 * (1 - u)); lights.flash(B.pos.clone().setY(1.3), G, 24 * (1 - u), .1, 2); if (Math.random() < dt * 60) f.sparks(B.pos.clone().setY(rand(.4, 1.9)), Math.random() < .5 ? '#fff7d2' : G, 8, 14, { dir: d, life: .5 }); if (u >= 1) { this.ray.end(); this.ray = null; } }
    B.fig.u.uDissolve.value = clamp((t - .35) / .9); this.once('apart', .7, () => { B.gone = true; const c = B.pos.clone().setY(1.2); this.bits = parts(g.scene, c); f.burst(c, GOLD, 2.4); f.chunks(c, 30, 14, '#2a2834'); f.crack(B.pos, 5, 8, G); f.dustRing(B.pos, 4); g.audio.break_(); g.audio.glass(1.2); });
    this.once('down', 2.6, () => { this.cannon.visible = false; P.awake = 0; P.tint?.(); P.toMove(); g.hud.hero(P.id); f.sparks(P.chest(), G, 40, 4, { life: 1.2, g: -1 }); }); this.once('end', 4.4, () => this.to('ring'));
  }
  /** out of the heap it rolls, and stops at his feet */
  ringStep(dt) {
    const g = this.g, P = g.player, t = this.st, o = this.ring ||= (() => { const r = ring(); g.scene.add(r); return r; })(), from = this.B.pos.clone().add(V(.3, 0, .2)), to = P.pos.clone().add(V(0, 0, -.9)), u = smooth(.2, 3.2, t), r = .17;
    const p = from.lerp(to, u); p.x += Math.sin(u * 7) * .35 * (1 - u); const roll = V(to.x - this.B.pos.x, 0, to.z - this.B.pos.z).length() * u / r, fall = smooth(3.0, 3.9, t), wob = t > 3.9 ? Math.sin((t - 3.9) * 22) * .25 * Math.exp(-(t - 3.9) * 3) : 0;
    // on its edge while it rolls, then flat on the floor, the name turned up to the lens
    o.position.set(p.x, lerp(r, .062, fall), p.z); o.rotation.set(0, 0, 0); o.rotateY(Math.atan2(to.x - this.B.pos.x, to.z - this.B.pos.z) + Math.PI / 2); o.rotateZ(wob); o.rotateX((1 - fall) * Math.PI / 2); o.rotateY(roll); if (fall > 0) o.quaternion.slerp(this.rest ||= new THREE.Quaternion().setFromAxisAngle(UP, -Math.PI / 2), fall); // the first cut of the name ends towards the lens
    this.once('tick', 3.6, () => { g.audio.glass(.5); g.audio.tone(900, 500, .25, .18, 'triangle', { wet: .6 }); }); this.once('look', 4.6, () => { P.st = 'cannon'; P.an.play(azraelClips.kneel); }); this.once('s1', 5.6, () => this.say(HEROES[P.id].name, '"Black."')); this.once('s2', 8.2, () => this.say(HEROES[P.id].name, 'That is my name. Why was it wearing my name?')); this.once('s3', 11.6, () => this.say(HEROES[P.id].name, '...Keep the answer. I will come and ask.')); this.once('end', 14.8, () => { g.hud.talk(); this.to('dawn'); });
  }
  dawnStep(dt) {
    const g = this.g, P = g.player, t = this.st; this.once('sun', 0, () => { g.arena.dawnTo = 1; P.an.stop(.4); P.toMove(); P.yaw = Math.PI; g.audio.music(4); g.audio.bell(); }); this.once('roll', 4.0, () => { this.roll = credits(); this.rollT = 0; });
    if (this.roll) { const el = this.roll.firstElementChild, H = el.offsetHeight, V_ = innerHeight, T = TUNE.blackring.credits; this.rollT += dt; const skip = this.rollT > 1.5 && ['light', 'heavy', 'parry', 'dodge'].some(a => g.input.buffered(a, .15)); const u = skip ? 1 : clamp(this.rollT / T); el.style.transform = `translateY(${-u * (V_ + H - V_ * .62)}px)`; if (skip || this.rollT > T + 2.5) this.finish(); }
  }
  finish() { const g = this.g; this.roll?.remove(); this.roll = null; g.input.flush(); this.task.prompt = null; g.over = 'exit'; g.endT = 0; this.to('over'); }
  physics(dt) {
    for (const b of this.bits) { if (b.rest) continue; b.v.y -= 16 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += b.w.x * dt; b.m.rotation.y += b.w.y * dt; b.m.rotation.z += b.w.z * dt; const l = Math.hypot(b.m.position.x, b.m.position.z), L = this.g.arenaR; if (l > L) { b.m.position.x *= L / l; b.m.position.z *= L / l; b.v.x *= -.3; b.v.z *= -.3; }
      if (b.m.position.y < .05) { b.m.position.y = .05; if (b.v.y < -2) { b.v.y *= -.3; b.v.x *= .55; b.v.z *= .55; b.w.multiplyScalar(.5); if (Math.random() < .2) this.g.audio.noise(.05, .1, 2600, 900, { Q: 3 }); } else { b.rest = 1; b.m.rotation.x = Math.PI / 2; } } }
  }
  render() {
    const c = this.cannon; if (!c?.visible) return; const P = this.g.player, a = P.rig.world('haL'), b = P.rig.world('haR'), d = this.aimDir(); c.position.copy(a.lerp(b, .5)); c.quaternion.setFromUnitVectors(V(0, 0, 1), d); c.scale.setScalar(damp(c.scale.x, 1, 6, this.g.rdt));
  }
  cam() {
    const g = this.g, P = g.player, B = this.B, t = this.st, S = this.step_, d = this.aimDir(), s = V(-d.z, 0, d.x);
    if (P.transforming) return P.awakenCam();
    if (S === 'down') return t < 3.4 ? { pos: B.pos.clone().add(V(1.6, .9, 2.6)), look: B.pos.clone().setY(1.0), fov: 40, kp: t < .1 && this.t < .2 ? 60 : 3 } : { pos: B.pos.clone().add(V(-2.4, 1.6, 3.6)), look: B.pos.clone().setY(1.3), fov: 44, kp: 3 };
    if (S === 'swap' || S === 'gift') return { pos: P.pos.clone().add(V(1.5, 1.6, -2.7)), look: P.pos.clone().setY(1.45), fov: 40, kp: t < .1 ? 60 : 3 };
    if (S === 'gold') return { pos: P.pos.clone().add(V(1.2, 1.4, -2.4)), look: P.pos.clone().setY(1.3), fov: 42, kp: 4 };
    if (S === 'aim') return { pos: P.pos.clone().addScaledVector(d, -2.3).addScaledVector(s, 1.25).setY(1.75), look: B.pos.clone().setY(1.25), fov: 46 - 8 * this.ch, kp: t < .1 ? 60 : 4 };
    if (S === 'blast') return t < 2.4 ? { pos: P.pos.clone().lerp(B.pos, .5).addScaledVector(s, 7.5).setY(1.9), look: B.pos.clone().lerp(P.pos, .35).setY(1.2), fov: 50, kp: t < .1 ? 60 : 3 } : { pos: B.pos.clone().add(V(2.8, 2.4, 3.6)), look: B.pos.clone().setY(.2), fov: 44, kp: 3 };
    if (S === 'ring') { const o = this.ring?.position || B.pos; if (t < 4.4) return { pos: o.clone().add(V(1.0, .55, 1.0)), look: o.clone(), fov: 36, kp: t < .1 ? 60 : 6 }; if (t < 8) return { pos: o.clone().add(V(0, .34, .66)), look: o.clone(), fov: 30, kp: 3 }; return { pos: P.pos.clone().add(V(1.3, 1.1, -2.3)), look: P.pos.clone().setY(1.0), fov: 40, kp: t < 8.1 ? 60 : 3 }; }
    const u = smooth(0, 14, t); return { pos: P.pos.clone().add(V(lerp(1.8, 4.2, u), lerp(1.2, 3.4, u), lerp(2.8, 6.5, u))), look: V(0, lerp(1.8, 3.2, u), -10), fov: 46, kp: S === 'over' ? 2 : 3 };
  }
  end() { this.roll?.remove(); this.roll = null; this.ray?.end(); this.orb?.end(); this.orb = null; if (this.cannon) this.cannon.visible = false; if (this.ring) this.g.scene.remove(this.ring); this.ring = null; for (const b of this.bits) this.g.scene.remove(b.m); this.bits = []; }
}
