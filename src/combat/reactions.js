// What a combo does to a boss: he flinches, folds, flies, hits the walls, falls, and breaks free when it goes on too long.
import { V, clamp, damp, rand, yawDir } from '../core/math.js';
import { lights, Trail, PAL } from '../vfx/vfx.js';
import { TUNE } from './tuning.js';
export const REACT = new Set(['stagger', 'crumple', 'air', 'blown', 'wall', 'down', 'held', 'daze', 'burst', 'scene', 'clash', 'rush']);
const FIXED = new Set(['phase', 'kneel', 'exec', 'execDown', 'yield', 'dying', 'depart', 'intro', 'burst', 'scene', 'clash', 'rush']);
const G = 24, POISE = 4, CRUSH = 3.5, IRON = 3, WALL = 8;
export const Reactions = {
  /** free to be thrown around: on foot, alive and not in a scripted moment */
  get movable() { return !this.dead && !this.inv && !this.huge && !FIXED.has(this.st); },
  /** all blows of the current attack are spent, or it has barely begun */
  get open() { if (this.st !== 'attack') return true; const A = this.atk; if (A.inv || A.center) return false; const last = Math.max(0, ...A.hits.map(h => h.t), ...(A.proj || []).map(h => h.t), A.fan?.t || 0, ...(A.rifts || [])), first = A.hits[0]?.t ?? A.proj?.[0]?.t ?? 9; return this.at > last + .06 || this.at < first - .34; },
  get airborne() { return this.st === 'air' || this.st === 'blown'; },
  /** @returns true if the reaction happened */
  react(kind, dir, o = {}) {
    if (!this.movable || !kind) return false; const st = this.st, loose = REACT.has(st);
    // right after an explosion nothing but a throw, a launch in the air or a finisher moves him: it is his turn
    if (this.iron > 0 && !o.force && !loose && st !== 'broken') return false;
    // under a trance light blows do not wake him; anything that throws him does
    if (st === 'daze' && (kind === 'light' || kind === 'poke' || kind === 'pop')) return false;
    if (kind === 'daze') return this.daze(o.trance, dir);
    // his guard is not crushed, nor his legs swept, twice in a row
    if ((kind === 'break' || kind === 'trip') && !o.force && this.crush > 0 && st !== 'air') { kind = 'light'; o = { ...o, basic: 1 }; }
    // plain cuts do not interrupt him: a nudge, except in the air, and he holds his ground instead of stepping back. The last cut of a chain staggers, but only once every POISE seconds.
    if (o.basic && kind === 'light' && this.poise > 0 && !loose) kind = 'poke'; if (o.basic || kind === 'poke') this.brace = .6; if (kind === 'poke') { if (st === 'air') kind = 'light'; else { if (!loose && st !== 'broken') this.vel.addScaledVector(dir, .5); return false; } } if (st !== 'broken') this.juice = (this.juice || 0) + (kind === 'light' ? 1 : 1.6);
    if (st === 'broken' && this.t < .3 && !o.force) return false;
    if (kind === 'light' || kind === 'pop') { if (st === 'air') { this.valt = kind === 'pop' ? 1.6 : 2.4; this.hang = .5; return true; } if (this.st === 'broken' || st === 'blown' || st === 'wall' || st === 'down') return false; if (!this.open && !o.force) return false; if (!this.C.still && this.juice > this.T.burst) return this.burst(), false; this.flip = !this.flip; this.cut(); if (o.basic) this.poise = o.poise || POISE; this.set('stagger', this.how()); this.vel.copy(dir).multiplyScalar(o.push ?? 2.6); return true; }
    if (!this.open && !loose && !o.force && this.posture < 45) return false;
    if (!this.C.still && this.juice > this.T.burst && !o.force && !this.airborne) return this.burst(), false; const g = this.g; const face = () => { this.yaw = Math.atan2(-dir.x, -dir.z); };
    if (kind === 'break') { if (st === 'broken' || this.airborne) return false; this.cut(); face(); this.set('crumple', this.blow?.side ? this.own('crumpleS', 'crumple') : 'crumple'); this.crush = CRUSH; this.vel.copy(dir).multiplyScalar(6); return true; }
    if (kind === 'launch') { if (!o.force && !loose && st !== 'broken' && st !== 'recoil' && this.posture < 40) { this.g.hud.call('Ele não arreda o pé', '#d9cfc4', 1); return this.react('break', dir, o); } this.cut(); face(); this.set('air', this.own('airSpin', 'air')); this.valt = 9.4; this.alt = Math.max(this.alt, .1); this.hang = 0; this.vel.copy(dir).multiplyScalar(1.2); g.fx.dustRing(this.pos, 2.4); g.fx.puff(this.pos, '#c9bdb4', 8, 1.1, 4, .8); return true; }
    if (kind === 'trip') { if (this.airborne) return false; this.cut(); face(); this.set('down', 'trip'); this.crush = CRUSH; this.vel.copy(dir).multiplyScalar(3); return true; }
    if (kind === 'spike') { this.cut(); face(); this.set('air', 'air'); this.valt = -34; this.hang = 0; this.spiked = o.dmg || 40; return true; }
    if (kind === 'blast' || kind === 'throw') { this.cut(); face(); this.set('blown', this.blow?.side ? this.own('blownSpin', 'blown') : 'blown'); this.skipped = 0; this.valt = 5.4; this.alt = Math.max(this.alt, .35); this.vel.copy(dir).setY(0).normalize().multiplyScalar(o.speed || 21); this.hang = 0; this.thrown = kind === 'throw'; g.fx.dustRing(this.pos, 2); return true; }
    return false;
  },
  /** paralysed, stunned or out cold (combat/signature.js): time on his feet or on the floor; hold: the pose freezes there, rate: it crawls on */
  daze(T, dir) { this.cut(); this.yaw = Math.atan2(-dir.x, -dir.z); const c = this.C.clips[T.clip] ? T.clip : this.C.clips.stagA ? 'stagA' : 'crumple'; this.trance = T; this.set('daze', c); if (T.rate) this.an.rate = T.rate; this.vel.set(0, 0, 0); return true; },
  /** which way the last blow bends him: see B.blow in player.js */
  how() { const b = this.blow || {}, c = b.up > 0 ? 'stagUp' : b.up < 0 ? 'stagDown' : b.low ? 'stagLeg' : b.straight ? this.flip ? 'stagHead' : 'stagGut' : b.side ? b.side > 0 ? 'stagA' : 'stagB' : null; return this.C.clips[c] ? c : this.flip ? 'stagA' : 'stagB'; },
  own(a, b) { return this.C.clips[a] ? a : b; },
  /** drop whatever he was doing */
  cut() { this.clearHaz(); this.want = null; if (this.st === 'attack' || this.st === 'broken') this.g.dial(0); if (this.st === 'broken') { this.posture = 0; this.execReady = false; } this.atk = null; this.airY = 0; },
  burst() { const g = this.g; this.cut(); this.juice = 0; this.iron = IRON; this.set('burst', 'burst'); this.vel.set(0, 0, 0); this.inv = true; g.audio.tell(1); if (TUNE.tells) { g.fx.ring('#ff2a3c', this.pos, 4.2, 4.2, .46, { w: .12, pow: 1.6 }); g.fx.ring('#ff2a3c', this.pos, 0, 4.2, .46, { w: .5, pow: .9 }); } /* his gathering himself is the only warning */ this.blew = 0; },
  /** scripted moments: he belongs to the scene until free() */
  seize(st, clip) { this.cut(); this.execReady = false; this.vel.set(0, 0, 0); if (this.mounted) { this.st = st; this.t = 0; this.an.stop(.1); } else this.set(st, clip); this.set2 = 0; },
  land(hard) { const g = this.g, f = g.fx, p = this.pos; this.alt = 0; this.valt = 0; f.crack(p, hard ? 3.6 : 1.8, 4); f.dustRing(p, hard ? 4 : 2); f.puff(p, '#c9bdb4', hard ? 14 : 6, 1.4, hard ? 6 : 3, .5); f.chunks(p, hard ? 22 : 6, hard ? 10 : 5); g.audio.boom(hard ? 1.1 : .5); g.shake(hard ? .6 : .22); if (hard) { g.hitstop(.08); lights.flash(p.clone().setY(.6), g.player.pal.a, 14, .4, 1.6); this.damage(hard, 6, { heavy: 1 }); if (!REACT.has(this.st)) return; } if (this.st === 'blown') this.furrow(); const w = this.skipped; this.skipped = 0; this.set('down', 'down', w ? { t: .2 } : undefined); if (w) this.t = .2; /* the bounce already took its time */ this.vel.multiplyScalar(hard ? 0 : .35); },
  /** thrown hard enough, he touches the floor once, bounces, and flies on */
  skip() { const g = this.g, f = g.fx, p = this.pos; this.skipped = 1; this.alt = .02; this.valt = 3.1; this.vel.multiplyScalar(.62); this.furrow(); f.crack(p, 1.6, 3); f.dustRing(p, 2.2); f.puff(p, '#c9bdb4', 7, 1.3, 4, .7); f.chunks(p, 9, 7); g.audio.boom(.6); g.shake(.2, this.vel.clone().normalize()); },
  /** the line his back leaves on the floor */
  furrow() { const v = this.vel, L = Math.hypot(v.x, v.z); if (L < 2) return; const yaw = Math.atan2(v.x, v.z); this.g.fx.scar('groove', this.pos.clone().addScaledVector(v, .7 / L), clamp(L * .11, .9, 1.9), this.g.player.pal, yaw); },
  /** in flight: a band of his enemy's colour, rings of parted air, and dust sucked up from the floor under him */
  flightFx(dt) { const g = this.g, f = g.fx, pal = g.player.pal, c = this.rig.world('chest'), v = this.vel.clone().normalize(); if (Math.random() < .3) f.speedLines(c, v, pal.a, 2); if (Math.random() < .1) this.fig.ghost(pal.b, .22); if ((this.fT = (this.fT || 0) - dt) < 0) { this.fT = .075; const L = this.vel.length(); if (L > 9) f.ring((this.fN = !this.fN) ? '#ffffff' : pal.a, c, .3, 1.1 + L * .03, .24, { up: true, face: v, w: .16 }); if (this.alt < 1.7) { const q = this.pos.clone().setY(.05), s = V(v.z, 0, -v.x); for (const k of [-1, 1]) f.nrm.emit({ p: q.clone().addScaledVector(s, k * .3), v: s.clone().multiplyScalar(k * 2.6).addScaledVector(v, 3).setY(.7), life: rand(.4, .7), s: .25, s1: rand(.7, 1.1), d: 2.6, c: '#d2c6bc', pow: .85, t: 1, w: k }); } } },
  /** the band itself, drawn every frame */
  flightTrail(dt) { const on = this.st === 'blown', T = this.flight; if (!on && !T?.h.length) return; const t = this.flight ||= Object.assign(new Trail(this.g.scene, PAL.cronos, 26, 3), { life: .42 }); t.tint(this.g.player.pal); const c = this.rig.world('chest'), h = .42 * (this.C.big ? 1.6 : 1); t.update(dt, on, c.clone().add(V(0, -h, 0)), c.clone().add(V(0, h, 0))); },
  reactStep(dt) {
    const g = this.g, f = g.fx, st = this.st, t = this.t;
    if (st === 'air' || st === 'blown') {
      if (this.hang > 0) { this.hang -= dt; this.valt = damp(this.valt, 0, 9, dt); } else this.valt -= (st === 'blown' ? 13 : G) * dt; this.alt += this.valt * dt; if (st === 'air') this.vel.multiplyScalar(Math.exp(-3 * dt)); else { this.flightFx(dt); }
      if (this.alt <= 0 && this.valt < 0) { const h = this.spiked; this.spiked = 0; if (st === 'blown' && !h && !this.skipped && this.vel.lengthSq() > 40) return this.skip(); return this.land(h); }
      if (st === 'blown') { const r = Math.hypot(this.pos.x, this.pos.z), out = this.pos.x * this.vel.x + this.pos.z * this.vel.z > 0; if (r > g.arenaR - .85 && out) this.crash(); } return;
    }
    this.vel.multiplyScalar(Math.exp(-(st === 'crumple' ? 9 : 7) * dt));
    const q = Math.min(1, 1.1 - .09 * this.juice), k = Math.max(.5, q), slow = Math.max(.7, q); // the longer it goes on, the sooner he is back
    if (st === 'stagger' && t > .7 * k) this.stand(.12); else if (st === 'crumple' && t > k) this.stand(.1); else if (st === 'wall') { this.alt = Math.max(0, this.alt - 3 * dt); if (t > 1.15 * slow) this.stand(.1); } else if (st === 'down' && t > 1.08 * slow) this.stand(.05);
    else if (st === 'held' && t > 2) this.stand(0);
    else if (st === 'daze') { const T = this.trance; if (T.hold && t > T.hold) this.an.rate = 0; if (Math.random() < .1) f.sparks(this.rig.world('head'), T.name === 'Desorientado' ? '#7dff3a' : '#ff5a7a', 2, 2, { g: -2, life: .5 }); if (t > T.time) { this.an.rate = 1; this.stand(.15); } }
    else if (st === 'burst') { if (!this.blew && t > .46) { this.blew = 1; const P = g.player, p = this.rig.world('chest'); f.burst(p, this.pal, 2); f.ring(this.pal.a, this.pos, .5, 7, .45, { w: .25 }); f.dustRing(this.pos, 4.4); f.chunks(this.pos, 16, 9); lights.flash(p, this.pal.a, 18, .5, 1.8); g.audio.roar(); g.audio.boom(1); g.shake(.6); g.impact(.6, this.pal.hot, p); for (const a of new Set([P, ...(g.trio?.standing || g.task?.standing || []), ...(g.trio?.real ? [g.trio.real] : [])])) if (Math.hypot(a.pos.x - this.pos.x, a.pos.z - this.pos.z) < 4.3) a.receive({ kind: 'r', dmg: 9, heavy: 1, src: this.pos.clone() }); } if (t > 1.0) { this.inv = false; this.stand(-.2); } }
  },
  /** back on his feet; a full posture bar is settled now */
  stand(extra) { this.hang = 0; this.recover(extra); this.wait = Math.min(this.wait, .55) + Math.max(0, extra); if (this.posture >= 100) this.breakGuard(); else this.slipOut(); },
  /** a second trip to the wall in a short time: he is ready for it, catches himself and is gone */
  rebound() { const g = this.g; this.alt = this.valt = 0; this.vel.set(0, 0, 0); g.duel.shut(); g.shake(.3); this.damage(15, 0); if (!REACT.has(this.st)) return; g.combo.hit(15); this.recover(0); if (!this.slipOut()) this.wait = .3; },
  crash() { if (this.walled > 0 && this.mind && !this.huge) return this.rebound(); this.walled = WALL; if (this.g.arena.open && !this.g.arena.wall(Math.atan2(this.pos.x, this.pos.z)) && !this.g.ruins.near(Math.atan2(this.pos.x, this.pos.z), .2)) return this.brink(); const g = this.g, f = g.fx, d = this.pos.clone().setY(0).normalize(), p = this.pos.clone().setY(1.3 + this.alt), fast = this.vel.length() > 11, broke = g.ruins?.smash(this.pos, f); this.yaw = Math.atan2(-d.x, -d.z); this.set('wall', 'wall'); this.skipped = 0; this.vel.set(0, 0, 0); if (fast) f.dome(p, g.player.pal, 2.5, { scar: false }); f.puff(p, '#c9bdb4', 16, 1.6, 5, .5); f.chunks(p.clone().setY(.5), broke ? 34 : 14, 10); f.ring('#ffe0b0', p, .4, 4.4, .35, { up: true, face: d, w: .16 }); f.crack(this.pos, 3, 5); g.audio.boom(broke ? 1.3 : .9); if (broke) g.audio.break_(); g.shake(.7); g.hitstop(.1); g.impact(.6, '#fff0d8', p); this.damage(broke ? 60 : 40, 8, { heavy: 1 }); g.combo.hit(broke ? 60 : 40); g.duel.shut(); },
  /** thrown over an open rim: he goes through a pane of air and comes back inside, on his knees */
  brink() { const g = this.g, q = this.pos.clone().setY(0); this.vel.set(0, 0, 0); this.alt = this.valt = 0; this.blink(q.clone().multiplyScalar(.55)); this.set('crumple', 'crumple'); g.shake(.4); g.hitstop(.06); this.damage(40, 8, { heavy: 1 }); g.combo.hit(40); g.duel.shut(); },
  alive(dt) { this.mindTimers(dt); this.poise = Math.max(0, (this.poise || 0) - dt); this.crush = Math.max(0, (this.crush || 0) - dt); this.brace = Math.max(0, (this.brace || 0) - dt); if (!REACT.has(this.st)) { if (this.alt > 0) { this.valt = Math.min(0, this.valt || 0) - G * dt; this.alt = Math.max(0, this.alt + this.valt * dt); } this.juice = Math.max(0, (this.juice || 0) - (this.st === 'attack' ? 2.4 : 1.4) * dt); } else if (this.st === 'down' || this.st === 'wall') this.juice = Math.max(0, this.juice - .8 * dt); },
};
