// Ways of getting about the open world that are states of the hero: riding a horse (combat/wild/horses.js owns the animal) and Mikhail's glide on the wind when he falls from high. Mixed into Player.
import { V, clamp, damp, rand, turnTo, wrap, yawDir } from '../core/math.js';

/** fall: how far down the ground has to be for the wind to take him. speed, sink: metres a second, level / diving / braking */
export const GLIDE = { fall: 4.5, ahead: 14, speed: [11, 16, 6.5], sink: [2.3, 6, 1.4], turn: 1.9 };
export const RIDE = { walk: 9.5, gallop: 15.5, turn: 2.7, jump: 9, seat: 1.38 };
const HIP = .9;

export const Travel = {
  // ---- the glide ----
  /** true when the air under him, or just ahead, is deep enough */
  get deepFall() { const A = this.g.arena, T = A.tr; if (this.alt > GLIDE.fall) return true; const f = yawDir(this.yaw); return this.alt - A.y(this.pos.x + f.x * GLIDE.ahead, this.pos.z + f.z * GLIDE.ahead) > GLIDE.fall && this.alt - A.y(this.pos.x + f.x * 3, this.pos.z + f.z * 3) > 1; },
  tryGlide() {
    if (this.id !== 'mikhail' || !this.open || this.g.cine || this.noGlide || this.alt < .4 || !(this.valt < -3.5) || !['move', 'hop', 'drop'].includes(this.st) || !this.deepFall) return false;
    const g = this.g, f = g.fx; this.set('glide', 'glideOpen'); this.fly = { t: 0, pitch: 20, roll: 0, sp: Math.max(GLIDE.speed[0] * .7, Math.hypot(this.vel.x, this.vel.z)), gust: 0, loop: 0 }; this.pending = null; this.riposteT = 0;
    g.hud.call('Asas do Vento', this.pal.a, 1); g.audio.noise(.9, .34, 350, 2600, { Q: 1, a: .25 }); f.ring(this.pal.a, this.pos.clone().setY(this.alt + 1), .3, 2.8, .4, { w: .14 }); for (let i = 0; i < 14; i++) this.seed(this.pos.clone().setY(this.alt + 1.1), 3); return true;
  },
  glideStep(dt) {
    const g = this.g, f = g.fx, G = this.fly, T = g.arena.tr, I = g.input, lean = this.wish.lengthSq() > .05 ? this.wish : null;
    let turn = 0, k = 0; if (lean) { const want = Math.atan2(lean.x, lean.z), off = wrap(want - this.yaw); if (Math.abs(off) > 2.4) k = 2; /* pulling back: he sits up into the wind */ else { turn = clamp(off * 3, -GLIDE.turn, GLIDE.turn); if (Math.abs(off) < 1 && I.move.y > .5) k = 1; } }
    this.yaw = wrap(this.yaw + turn * dt); G.t += dt; G.sp = damp(G.sp, GLIDE.speed[k], 2.2, dt); this.vel.copy(yawDir(this.yaw)).multiplyScalar(G.sp);
    this.valt = damp(this.valt, -GLIDE.sink[k], 3.5, dt); this.alt += this.valt * dt; G.pitch = damp(G.pitch, [58, 78, 34][k], 3.5, dt); G.roll = damp(G.roll, -turn * 17, 5, dt); T.peak = T.h + this.alt; /* what the wind carries lands softly */
    if (!G.loop && this.an.done) { G.loop = 1; this.an.play(this.clips.glide, { blend: .25 }); }
    if ((G.gust -= dt) < 0) { G.gust = rand(.5, .8); g.audio.noise(.7, .1 + G.sp * .007, 500, rand(1100, 1900), { Q: .8, a: .3 }); }
    if (Math.random() < dt * 24) { const h = this.rig.world(Math.random() < .5 ? 'haL' : 'haR'); f.speedLines(h, yawDir(this.yaw).negate(), this.pal.a, 1); if (Math.random() < .4) this.seed(h, .8); }
    if (this.alt <= .02) return this.glideEnd(true);
  },
  glideEnd(landed) {
    const g = this.g; this.fly = null; this.fig.steel(); if (landed) { this.alt = this.valt = 0; this.an.stop(.12); this.st = 'move'; this.t = 0; this.an.land(.55); this.vel.multiplyScalar(.6); g.fx.dustRing(this.pos, 1.8); g.fx.puff(this.pos, '#c9bdb4', 5, .9, 2.6, .35); g.audio.noise(.2, .25, 500, 160, { Q: .8 }); return; }
    this.noGlide = 1; this.set('hop', 'jumpFall'); this.falling = true; g.audio.noise(.15, .2, 1600, 500, { Q: 1 });
  },

  // ---- the horse ----
  mount(horse) {
    const g = this.g; this.horse = horse; horse.rider = this; this.set('ride', 'ride'); this.pace_ = 0; this.gait_ = 0; this.pos.copy(horse.pos); this.vel.set(0, 0, 0); this.alt = this.valt = 0; this.pending = null; this.riposteT = 0; for (const c of this.fig.cloths) c.ready = false;
    g.audio.noise(.25, .3, 300, 120, { Q: 1 }); g.fx.dustRing(this.pos, 1.4); g.hud.call('Montado', this.pal.a, 1);
  },
  /** off the horse. thrown: it was not his idea */
  dismount(thrown) {
    const H = this.horse; if (!H) return; const g = this.g; this.horse = null; H.release(this); this.fig.steel(); for (const c of this.fig.cloths) c.ready = false;
    if (thrown) return; const r = V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); this.pos.addScaledVector(r, 1.1); g.arena.tr.push(this.pos, .42, g.arena.tr.h + this.alt); this.vel.set(0, 0, 0); this.toMove(); g.audio.noise(.15, .22, 400, 140, { Q: 1 }); g.fx.dustRing(this.pos, 1);
  },
  rideKeys(I) {
    if (I.buffered('light', .15)) { I.consume('light'); if (this.alt <= .05) { this.dismount(); return true; } }
    if (I.buffered('jump') && this.alt <= 0) { I.consume('jump'); this.valt = RIDE.jump; this.alt = .02; this.g.fx.dustRing(this.pos, 1.6); this.g.audio.noise(.2, .25, 250, 600, { Q: 1 }); }
    return false;
  },
  rideStep(dt) {
    const g = this.g, I = g.input, H = this.horse; if (!H) return this.toMove(); const w = this.wish, on = w.lengthSq() > .06, fast = on && (I.held('sprint') || I.device !== 'kb' && I.held('dodge'));
    // a horse turns in a curve and takes a few strides to get going and to stop
    if (on) { const want = Math.atan2(w.x, w.z), off = wrap(want - this.yaw); this.yaw = turnTo(this.yaw, want, RIDE.turn * (this.pace_ > 11 ? .7 : 1) * dt); if (Math.abs(off) > 2.2) this.pace_ = damp(this.pace_, 1.5, 5, dt); }
    const top = on ? (fast ? RIDE.gallop : RIDE.walk * clamp(w.length())) : 0; this.pace_ = damp(this.pace_, top, top > this.pace_ ? 1.5 : 2.8, dt); if (this.pace_ < .05) this.pace_ = 0;
    this.vel.copy(yawDir(this.yaw)).multiplyScalar(this.pace_); const T = g.arena.tr; if (g.arena.track && T.push(this.pos, .95, T.h + this.alt)) { this.pace_ = damp(this.pace_, 2, 4, dt); }
  },

  // ---- drawing ----
  /** after the hero is placed: the saddle under him, or the whole body laid out on the wind */
  travelPose(P, dt) {
    if (this.st === 'glide' && this.fly) {
      const G = this.fly, k = clamp(G.t / .45), a = G.pitch * k, b = G.roll * k, s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180), side = Math.sin(b * Math.PI / 180), f = yawDir(this.yaw), R = this.rig.pos; this.rig.adrift = true;
      // the body turns about its feet: put the hips back where they were
      R.addScaledVector(f, -HIP * s); R.y += HIP * (1 - c) + Math.sin(G.t * 2.6) * .08; R.x += Math.cos(this.yaw) * HIP * side; R.z -= Math.sin(this.yaw) * HIP * side;
      this.fig.wm.visible = this.fig.wh.visible = false; return { ...P, tilt: [a, b] };
    }
    if (this.st === 'ride' && this.horse) {
      const H = this.horse; H.ride(this, dt); this.rig.pos.y = this.alt + H.seat - .86 * this.rig.scale; this.rig.pos.addScaledVector(yawDir(this.yaw), -.08);
      const g = this.pace_ > 11.5 ? 2 : this.pace_ > 4 ? 1 : 0; if (g !== this.gait_) { this.gait_ = g; this.an.play(this.clips[['ride', 'rideTrot', 'rideGallop'][g]], { blend: .3 }); }
      this.fig.wm.visible = this.fig.wh.visible = false; return P;
    }
    return P;
  },
  travelCheck() {
    if (this.horse && this.st !== 'ride') this.dismount(true); if (this.fly && this.st !== 'glide') { this.fly = null; this.fig.steel(); }
    if (this.noGlide && this.alt <= 0) this.noGlide = 0;
  },
};
