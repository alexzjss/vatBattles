// The Hunter: an ally for one battle. He drops out of the sky on a jet, does one thing and leaves. Against somebody in the air he throws a line and pulls; on foot he rams the guard open with his armour and empties a vial into him.
import { V, clamp, damp, smooth } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { Animator } from '../anim/pose.js'; import { HS, hunterClips } from '../anim/hunterClips.js';
const T = () => TUNE.hunter, JET = '#ffb060', VIAL = '#8dff5a', BUSY = ['phase', 'kneel', 'yield', 'dying', 'exec', 'execDown', 'scene', 'clash', 'rush', 'held', 'burst'];
export class Hunter {
  constructor(g) { this.g = g; this.fig = g.figs.hunter; this.rig = this.fig.rig; this.an = new Animator(HS, { freq: 1.6, stride: .38, lean: 10 }); this.an.size = this.rig.scale; this.pos = V(); this.vel = V(); this.yaw = 0; this.alt = 0; this.on = false; g.scene.add(this.fig.group); this.fig.group.visible = false; }
  get busy() { return this.on; }
  come(at, yaw, act) { this.pos.copy(at); this.yaw = yaw; this.alt = 9; this.t = 0; this.act = act; this.did = {}; this.on = true; this.vel.set(0, 0, 0); this.fig.u.uDissolve.value = 0; for (const c of this.fig.cloths) c.ready = false; this.an.play(hunterClips.drop); this.g.audio.noise(.7, .4, 300, 1400, { Q: 1, a: .1 }); }
  once(k, at, fn) { if (this.t >= at && !this.did[k]) { this.did[k] = 1; fn(); } }
  /** beside the hero, for a word */
  greet(P, B) { const d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(), p = P.pos.clone().addScaledVector(V(-d.z, 0, d.x), -2.6).addScaledVector(d, 1.2); p.clampLength(0, this.g.arenaR - 1.5); this.come(p, Math.atan2(d.x, d.z), 'greet'); }
  /** @returns false if there is nothing he can do right now */
  strike() {
    const g = this.g, B = g.boss, P = g.player; if (this.on || B.dead || B.inv || BUSY.includes(B.st)) return false; const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(-d.z, 0, d.x), up = B.st === 'fly', p = B.pos.clone().addScaledVector(s, up ? 4.6 : 5.2).addScaledVector(d, up ? 2.5 : 1); p.clampLength(0, g.arenaR - 1.2); this.come(p, Math.atan2(B.pos.x - p.x, B.pos.z - p.z), up ? 'line' : 'ram'); this.t = .1; return true;
  }
  step(dt) {
    if (!this.on) return; const g = this.g, f = g.fx, B = g.boss, t = this.t += dt; const face = () => { this.yaw = Math.atan2(B.pos.x - this.pos.x, B.pos.z - this.pos.z); }, jet = () => { if (Math.random() < dt * 70) { const b = this.rig.world('chest'); f.sparks(b.setY(b.y - .3), JET, 2, 7, { dir: V(0, -1, 0), life: .25 }); f.puff(this.pos.clone().setY(this.alt + .4), '#8f97ad', 1, .5, 1, .2, .5); } };
    if (t < .5) { this.alt = 9 * (1 - smooth(0, .45, t)); jet(); this.once('land', .44, () => { this.alt = 0; f.dustRing(this.pos, 2.6); f.crack(this.pos, 1.6, 2); g.audio.boom(.5); g.shake(.2); this.an.play(hunterClips.land); }); }
    if (this.act === 'greet') { face(); if (t > 1.0 && !this.did.say) { this.did.say = 1; g.hud.talk('Caçador', 'Tudo o que voa pode ser derrubado. É só me chamar.'); this.an.play(hunterClips.ready); } this.once('hush', 4.6, () => g.hud.talk()); if (t > T().stay) this.go(dt, jet); return; }
    if (B.dead || g.over) return this.go(dt, jet);
    if (this.act === 'line') {
      face(); this.once('throw', .62, () => { this.an.play(hunterClips.line); g.audio.noise(.25, .4, 2600, 900, { Q: 3 }); this.ray = f.ray(PAL.hunter); }); if (this.ray) { const u = clamp((t - .62) / .16), a = this.rig.world('haL'); this.ray.set(a, a.clone().lerp(B.rig.world('chest'), u), .022, 1); }
      this.once('pull', .98, () => { this.ray?.end(); this.ray = null; if (B.st !== 'fly') return; this.an.play(hunterClips.pull); B.plucked(T().fall); g.hud.call('No chão', PAL.hunter.a); g.shake(.4); }); if (t > 2.1) this.go(dt, jet); return;
    }
    // ram: shoulder first, then the needle
    if (t > .5 && t < .92) { face(); const D = this.pos.distanceTo(B.pos); this.once('dash', .5, () => this.an.play(hunterClips.ram)); this.pos.addScaledVector(V(B.pos.x - this.pos.x, 0, B.pos.z - this.pos.z).normalize(), Math.min(Math.max(0, D - 1.25), 26 * dt)); jet(); f.speedLines(this.rig.world('chest'), V(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), JET, 1); }
    this.once('hit', .86, () => { if (this.pos.distanceTo(B.pos) > 3.2 || B.st === 'fly') { this.missed = 1; return; } this.missed = 0; const d = B.pos.clone().sub(this.pos).setY(0).normalize(), p = B.rig.world('chest'); B.posture = Math.min(99, B.posture + T().posture); B.damage(T().ram, 0, { heavy: 1 }); B.react('break', d, { force: 1 }); f.star(p, '#ffe0a0', 3, .16, 3); f.sparks(p, '#ffd9a0', 34, 13); f.ring('#ffd9a0', p, .3, 3.4, .3, { up: true, face: d, w: .16 }); g.audio.parry(1); g.audio.boom(.7); g.hitstop(.1); g.shake(.5); g.hud.call('Guarda arrombada', PAL.hunter.a); });
    this.once('needle', 1.14, () => { if (this.missed) return; this.an.play(hunterClips.needle); }); if (!this.missed && t > .92 && t < 1.4 && this.pos.distanceTo(B.pos) > 1.25) { face(); this.pos.addScaledVector(V(Math.sin(this.yaw), 0, Math.cos(this.yaw)), 9 * dt); }
    this.once('dose', 1.32, () => { if (this.missed || B.dead) return; const p = B.rig.world('chest'); B.sedate(T().dose); f.sparks(p, VIAL, 24, 6); f.puff(p, '#5ac83a', 6, .8, 2, .8); f.ring(VIAL, B.pos, .4, 3, .5, { w: .2 }); lights.flash(p, VIAL, 10, .4, 1.2); g.audio.splash(.6); g.hud.call('Sedado: mais lento, e não consegue voar', VIAL); }); if (t > 2.0) this.go(dt, jet);
  }
  go(dt, jet) { if (!this.did.up) { this.did.up = 1; this.ray?.end(); this.ray = null; this.an.play(hunterClips.up); this.g.audio.noise(.8, .4, 200, 1700, { Q: 1, a: .3 }); this.rise = 0; this.g.fx.dustRing(this.pos, 2.4); } this.rise += 24 * dt; this.alt += this.rise * dt; jet(); if (this.alt > 12) { this.on = false; this.fig.group.visible = false; } }
  render(dt) { if (!this.on) return; this.fig.group.visible = true; this.rig.pos.copy(this.pos); this.rig.pos.y = this.alt; this.rig.yaw = this.yaw; this.fig.act = true; this.fig.rdt = this.g.rdt; this.fig.still = this.g.freeze > 0; this.fig.update(dt, this.an.update(dt, 0, 0, 5)); }
  dispose() { this.ray?.end(); this.ray = null; this.on = false; this.fig.group.visible = false; }
}
