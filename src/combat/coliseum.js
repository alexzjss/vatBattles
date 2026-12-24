// Battle 20, the Tournament of the Coliseum (chapter `coliseum`): short bouts, one against one, bare hands on both sides.
// COLISEUM holds one entry of BOSSES per opponent; Bout is the task all of them share.
// The bare-hands rule lives in Bout.bare(): it works on the fighter in the ring and never touches the saved equipment.
import { V, damp, rand, turnTo } from '../core/math.js'; import { Animator } from '../anim/pose.js'; import { PAL, lights } from '../vfx/vfx.js';
import { rayClips, RAS, REF, refClips, cheer, watch, caught } from '../anim/coliseumClips.js'; import { FIGHTERS } from './coliseumFighters.js'; import { bossClips } from '../anim/bossClips.js';
import { parasol, puddle, jar, domain, PUDDLES, JARS, RING_R, DROP } from '../world/coliseum.js'; import { Citizen, LOOKS } from './folk.js'; import { MINDS } from './mind.js';
import { ITEMS, choices, fightingAs } from './gear.js'; import { TUNE } from './tuning.js'; import { dress } from '../characters/roster.js';

/** what has a weapon or a thing in it, and so stays outside the ring. Powers that come out of the body stay */
export const BARRED = {
  acc: ['rifle', 'picareta', 'hook', 'escudo', 'sal'],
  skills: ['disparo', 'brothers', 'azrael'], // a shot, a pair of blades, a blade of light
};
const GOLD = '#ffd27a';

// ---- Ray Dux: champion of the Wind. Kicks, palms and the air he moves. Nothing in his hands
const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a });
const gust = (x, y, k = 1) => (B, g) => { const f = g.fx, c = B.pos.clone().setY(y); for (let i = 0; i < 3; i++) f.arc(B.pal, c.clone().setY(y + i * .18), B.yaw + i * 2.1, (i - 1) * .25, (2.2 + i * .3) * k, .24); f.dustRing(B.pos, 1.6 * k); g.audio.noise(.35, .22, 500, 2600, { Q: 1 }); };
export const RAY_ATTACKS = {
  onetwo: { hits: [{ t: .48, kind: 'p', dmg: 8, hand: 'L', s: arc() }, { t: .90, kind: 'p', dmg: 10, hand: 'R', s: arc() }, { t: 1.66, kind: 'p', dmg: 16, foot: 1, s: arc(3.3, 110), fin: 1, heavy: 1 }], moves: [[.16, .48, 1.75, 9], [.62, .90, 1.75, 9], [1.2, 1.66, 1.8, 9]], range: [0, 6], w: [3] },
  crescents: { hits: [{ t: .62, kind: 'p', dmg: 12, foot: 1, s: arc(3.3, 100) }, { t: 1.20, kind: 'p', dmg: 16, foot: 1, s: arc(3.3, 100), fin: 1, heavy: 1 }], moves: [[.2, .62, 1.9, 9], [.8, 1.20, 1.9, 9]], range: [0, 6], w: [2.4] },
  gale: { hits: [{ t: .90, kind: 'p', dmg: 17, hand: 'R', s: arc(3.2, 60), fin: 1, heavy: 1 }], moves: [[.74, .90, 1.8, 55]], cues: [[.76, gust(0, .9)]], range: [4.5, 30], w: [3], dash: 1 },
  breeze: { hits: [], proj: [{ t: .80, hand: 'R' }], v: 14, range: [5, 30], w: [2] },
  heel: { hits: [{ t: 1.10, kind: 'r', dmg: 19, s: { type: 'circle', r: 3.0 }, heavy: 1 }], leap: [.34, 1.10], rings: [{ t: 1.12, v: 10, max: 15 }], cues: [[1.10, gust(0, .5, 1.6)]], range: [3, 30], w: [1.8], tellAt: .3 },
  cyclone: { hits: [{ t: 1.06, kind: 'r', dmg: 22, s: { type: 'circle', r: 3.6 }, heavy: 1 }], cues: [[.5, (B, g) => g.fx.tornado(B.pal, B.pos.clone(), 3.2, 4.4, .7)], [1.02, gust(0, 1.0, 1.9)]], range: [0, 8], w: [1.2], tellAt: .2 },
};

/** the bouts, in the order they are fought */
export const ORDER = ['colray', 'colkung', 'colallan', 'colconnor', 'colbowie', 'colclint', 'colgracie', 'colazrael'];
const ORDINAL = ['Primeira', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta', 'Sétima'], BOSS = 7; // the eighth is not one of the bouts
const FIRST = {
  name: 'Ray Dux', title: 'Campeão do Vento', clips: { ...bossClips, ...rayClips }, stance: RAS, ring: 0, hp: 3400, rate: 1.04, pal: { a: '#5ff2c0', b: '#0d6a66', hot: '#f2fff9', style: 2 }, vs: '#0f5a55', style: { freq: 1.9, stride: .36, lean: 7 },
  attacks: RAY_ATTACKS, special: 'cyclone', fallback: 'gale',
  mind: { keep: [2.6, 4.6], pace: 3.0, riposte: ['onetwo', 'crescents'], slips: .5, charge: ['gale', 'heel'], whiff: ['onetwo', 'gale'], cast: ['gale', 'breeze'], far: ['gale', 'breeze', 'heel'], wind: ['crescents', 'gale'], corner: ['cyclone', 'gale'], wary: ['heel', 'cyclone'], kill: ['gale', 'onetwo'], follow: { onetwo: ['crescents'], breeze: ['gale'], crescents: ['onetwo'] }, link: .35 },
  lose: 'O dourado se apara: o último chute de uma sequência o deixa aberto. Círculo vermelho quer dizer saia dele.',
};
/** one entry of BOSSES for each. One bar of life; it ends with him on one knee */
const NAMES = { shinkai: 'Shinkai', thomas: 'Thomas', mikhail: 'Mikhail' };
export const COLISEUM = Object.fromEntries(ORDER.map((id, n) => { const F = n ? FIGHTERS[id] : FIRST, last = n === BOSS; PAL[id] = F.pal; MINDS[id] = F.mind; return [id, {
  // solo: the campaign takes one hero to it (ui/front.js)
  battle: 1, solo: 1, arena: 'colosseum', name: F.name, focus: [.5, .12], ring: F.ring, bout: n, girth: F.girth, illusion: F.illusion,
  then: n ? [] : ['colref', 'citizen', 'citizena', ...ORDER.slice(1)],
  attacks: F.attacks, clips: n ? { ...bossClips, ...F.clips } : F.clips, stance: F.stance, style: F.style, special: F.special, fallback: F.fallback, counter: last ? F.specials : Object.keys(F.attacks).slice(1, 3),
  tune: { hp: F.hp, winAt: last ? .1 : 0, steps: last ? [.68, .38] : [], postureDecay: 2.2, strikePosture: F.poise || .5, rate: last ? [1.02, 1.1, 1.16] : [F.rate], gap: last ? [[.5, .85], [.38, .66], [.28, .52]] : [[.55, .95]], brokenFor: 3.4, tell: last ? .42 : .44 },
  opener: F.opener || [[]], aura: last ? [.9, .06, .08] : [.1, .3, .4], warm: last ? '#ffb0a0' : '#fff0d8', eye: last ? 1.9 : 1.75,
  title: 'Torneio do Coliseu', vs: F.vs, win: ['', ''], lose: [last ? 'Tendões e cinzas' : 'Fora do torneio', last ? [F.lose, F.lose, F.lose] : [F.lose]],
  phases: last ? [['Fora da lista', 'Azrael'], ['Ele para de brincar', 'Raio Vermelho'], ['A água lembra da corrente', 'O Dilúvio']] : [[`${ORDINAL[n]} luta de ${BOSS}`, `${F.name}, ${F.title[0].toLowerCase()}${F.title.slice(1)}`]],
}]; }));

/** she takes the arm, he takes the whole body: mash to get out before it gives. how: 'arm' or 'hug' */
function hold(B, g, how) {
  const P = g.player, A = how === 'arm', f = g.fx; let t = 0, k = 0, tick = 0;
  P.set('choked', 'choked'); P.an.play(caught[how]); P.vel.set(0, 0, 0); P.fig.u.uFace.value = 2; P.combo = 0; P.pending = null; g.combo.reset(); g.duel.shut(); g.duel.p?.end(); g.input.flush(); g.audio.guard(); g.audio.hurt(); g.shake(.4); g.input.rumble(.8, .6, 300); P.stats.hits++;
  B.clearHaz(); B.seize('scene', 'hold'); g.hud.call(A ? 'Chave de braço! Aperte sem parar para se soltar' : 'Abraço de urso! Aperte sem parar para se soltar', '#ff9a8a');
  const free = out => {
    P.fig.u.uFace.value = 0; P.hold = 0; if (P.st === 'choked') { P.an.stop(.2); P.toMove(); } if (B.st !== 'scene' || g.over) return;
    const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize();
    if (out) { P.inv = .9; P.vel.addScaledVector(d, 7); B.vel.addScaledVector(d, -5); B.posture = Math.min(99, B.posture + 40); B.recover(.9); g.audio.glass(.5); f.ring('#ffffff', P.chest(), .3, 3, .3, { up: true, face: d, w: .14 }); g.hud.call('Você se soltou', '#ffffff', 1); return; }
    P.hp = Math.max(0, P.hp - (A ? 20 : 22) * g.diff.dmg); g.audio.punch(); g.shake(.6); g.impact(.6, '#ffffff'); f.dustRing(P.pos, 2.6); f.crack(P.pos, 1.8, 3); B.recover(.6);
    if (P.hp <= 0) { P.set('dead', 'die'); g.onDeath(); } else { P.set('fall', 'fall'); P.vel.copy(d).multiplyScalar(9); P.inv = 1.3; }
  };
  g.addHaz({ friendly: 1, step: dt => {
    if (P !== g.player || P.st !== 'choked' || B.st !== 'scene' || g.over) { free(true); return false; }
    t += dt; const y = B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z), want = B.pos.clone().add(V(Math.sin(y), 0, Math.cos(y)).multiplyScalar(A ? .9 : .62)); P.pos.x = damp(P.pos.x, want.x, 14, dt); P.pos.z = damp(P.pos.z, want.z, 14, dt); P.yaw = y + Math.PI; P.inv = Math.max(P.inv, .15); B.wait = B.t + .6;
    if ((tick += dt) > .5) { tick = 0; P.hp = Math.max(1, P.hp - 2 * g.diff.dmg); g.audio.noise(.08, .14, 300, 140); g.shake(.08); }
    for (const b of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(b, .12)) { g.input.consume(b); k += .14; P.shakeT = .08; g.audio.noise(.06, .12, 900, 1600); }
    k = Math.max(0, k - .2 * dt); P.hold = k; if (k >= 1) { free(true); return false; } if (t > 2.8) { free(false); return false; } return true;
  } });
}

/** a knocked-out fighter stays where he knelt: nothing shatters and nobody vanishes */
const BOUT = {
  yield() { const g = this.g, p = this.rig.world('chest'); this.clearHaz(); g.clearHazards(); this.execReady = false; this.atk = null; this.airY = 0; this.alt = 0; this.inv = this.dead = true; this.set('yield', 'yield'); this.vel.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).multiplyScalar(-5); this.fig.u.uFace.value = 2; g.slow(.25, .9); g.impact(1, '#ffffff', p); g.shake(.6); g.audio.punch(); g.audio.break_(); g.fx.ring('#ffffff', p, .3, 4, .4, { w: .12 }); g.onVictory(); },
  leave() { },
  attackStep(dt) {
    const g = this.g, P = g.player, at = this.at + dt * this.rate;
    for (const [i, h] of this.atk.hits.entries()) if (h.grab && !this.fired.has('h' + i) && at >= h.t) { this.fired.add('h' + i); this.swingFx(h); const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z; if (Math.hypot(dx, dz) < h.s.r && Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - this.yaw), Math.cos(Math.atan2(dx, dz) - this.yaw))) < h.s.a * Math.PI / 180 && !P.iframe && P.st !== 'dead' && !g.over) return hold(this, g, h.grab); }
    Object.getPrototypeOf(this).attackStep.call(this, dt);
  },
};

const P0 = g => g.player?.stats.hits || 0;
export class Bout {
  constructor(g, leg) {
    this.g = g; this.t = 0; this.et = 0; this.done = {}; this.ko = 0;
    const A = g.arena; A.ring?.(g.boss.C.ring || 0);
    // the referee, at the edge of the arena, to the left of the way the hero comes in
    const F = g.figs.colref; this.ref = { fig: F, pos: V(-(RING_R - .1), 0, -2.6), an: new Animator(REF, { freq: 1.4, stride: .3, lean: 4 }) }; g.scene.add(F.group); F.group.visible = true; for (const c of F.cloths) c.ready = false; this.sun = parasol(); g.scene.add(this.sun);
    // the closest of the people, standing on the sand round the arena; the rest are up in the stands (world/coliseum.js)
    this.folk = (g.colFolk ||= [-2.25, -1.85, -.95, -.55, .55, 1.0, 1.9, 2.3, 2.85, -2.85].map((a, i) => { const c = new Citizen(g, LOOKS[i % LOOKS.length]), r = RING_R + 2.3 + (i % 3) * .7; c.pos.set(Math.sin(a) * r, -DROP, Math.cos(a) * r); c.yaw = Math.atan2(-c.pos.x, -c.pos.z); c.an.play(watch, { t: rand(3), rate: c.k }); return c; })); for (const c of this.folk) { g.scene.add(c.fig.group); c.cheering = 0; c.an.play(watch, { t: rand(3), rate: c.k }); }
    this.excite = 0; this.bare(); this.hits = P0(g);
    if (g.boss.C.bout === BOSS) this.jars = JARS.map(p => { const m = jar(); m.position.copy(p); g.scene.add(m); return m; });
    // a later bout opens with a short walk up to each other; the first one has the introduction of the game
    this.in = leg ? 0 : -1;
  }
  /** nothing in the hands of either side */
  bare() {
    const g = this.g, P = g.player; if (!P || this.armed === P && P.kit === this.kit && P.empty) return;
    const K = P.kit; if (K) this.kit = P.kit = { ...K, weapon: choices(P.id, 'weapon').find(k => ITEMS[k].prop === 'bare'), skills: K.skills.map(k => BARRED.skills.includes(k) ? null : k), acc: K.acc.map(k => BARRED.acc.includes(k) ? null : k) };
    P.empty = 1; P.fig.arm('bare'); P.fig.strap?.(null); P.fig.wield?.(0); P.restyle(); P.trail.clear(); this.armed = P;
    // a form may lend a skill that is a weapon: the card already equipped in that slot stays instead
    P.slot = i => { const k = P.form?.slots?.[i]; return k && !BARRED.skills.includes(k) ? k : P.kit?.skills[i] || null; };
  }
  get entering() { return this.in >= 0; }
  get staged() { return this.g.over === 'exit' || this.entering; }
  get hush() { return this.g.over === 'exit' || this.entering; }
  get idle() { return true; } // no second bar under the life of the opponent
  once(k, at, t, fn) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  cheer(k) { this.excite = Math.max(this.excite, k); this.g.arena.cheer?.(k); if (k > .5) { this.g.audio.noise(1.5, .10 + .12 * k, 500, 1100, { Q: .5, a: .35 }); this.g.audio.noise(1.2, .06 * k, 1600, 2400, { Q: 1, a: .3 }); } }
  /** the next one steps up: a fresh corner for the hero, the salute, and on */
  enter(dt) {
    const g = this.g, P = g.player, B = g.boss, t = this.in += dt, on = (k, at, fn) => this.once(k, at, t, fn); g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0);
    on('set', 0, () => { P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; P.toMove(); P.used = null; P.hp = P.hpGhost = P.maxHp; B.pos.set(0, 0, -4.5); B.yaw = 0; B.seize('scene', 'intro'); g.audio.music(-1); g.camPos.set(2.6, 1.3, .2); g.camLook.set(0, 1.2, -4.5); });
    const last = B.C.bout === BOSS;
    if (!last) { on('name', .5, () => { g.hud.phaseCard(...B.C.phases[0]); this.cheer(.8); }); on('call', 2.2, () => { this.ref.an.play(refClips.begin); g.hud.talk('Árbitra', 'Lutem!'); g.audio.bell(); }); }
    else {
      on('storm', .3, () => { g.arena.stormTo = .45; g.audio.thunder?.(1); g.shake(.4); g.skybolt(B.pos, 5); });
      on('r1', 1.2, () => g.hud.talk('Árbitra', 'Pare. Você não está na lista.'));
      on('a1', 3.4, () => { g.hud.talk('Azrael', 'Não preciso de lista. Vim por quem ficar de pé.'); B.an.play(B.C.clips.fury, { blend: .2 }); g.fx.burst(B.rig.world('chest'), B.pal, 2); g.audio.zap(1); this.scatter(); });
      on('name', 6.2, () => { g.hud.talk(); B.an.stop(.3); g.hud.phaseCard(...B.C.phases[0]); this.cheer(.5); });
    }
    if (t > (last ? 7.6 : 3.1)) { this.in = -1; this.done.rule = 1; this.t = 1; g.cine = false; g.hud.cine(false); g.lock = true; g.input.flush(); B.queue = []; B.recover(.5); g.audio.music(1); }
  }
  // ---- Azrael: what he does to the floor, and to a body ----
  /** the people nearest to him want to be further away */
  scatter() { for (const c of this.folk) c.scared = 1; }
  /** lightning where the hero stands now: a red circle, then the strike */
  bolt(delay) { const g = this.g, p = g.player.pos.clone().addScaledVector(g.player.vel, .2).setY(0); let t = 0; g.rift(p, 1.9, delay, 14); g.addHaz({ step: dt => { if ((t += dt) < delay) return true; g.fx.bolt(p.clone().add(V(rand(-1, 1), 15, rand(-1, 1))), p.clone().setY(.05), '#ff2a3c', .22, .3, 1.2); g.audio.thunder?.(.4); return false; } }); }
  /** the jars at the edge burst and the water runs */
  flood() {
    if (this.water) return; const g = this.g, f = g.fx; this.water = PUDDLES.map(([x, z, r]) => { const m = puddle(); m.position.set(x, .02 + Math.random() * .004, z); m.scale.set(r, 1, r); g.scene.add(m); return { m, r }; }); this.wet = 0;
    for (const j of this.jars) { if (!j.visible) continue; j.visible = false; const p = j.position.clone().setY(.6); f.chunks(p, 16, 9, '#b86e42'); f.splash?.(p, 20, 9); f.puff(p, '#8fd0f0', 10, 1.3, 3, .7); f.ring('#cfefff', j.position, .3, 3, .5, { w: .2 }); }
    g.audio.glass(1.2); g.audio.splash(1); g.shake(.5); g.hud.call('Os potes estouraram: fique na pedra seca', '#9fd8ff');
  }
  /** his hand on the wet floor: every puddle warns, then carries the current */
  shock(delay) { if (!this.water || this.current) return; this.current = { t: 0, delay, hit: 0 }; this.g.audio.tell(1); this.g.audio.tone(90, 420, delay, .22, 'sawtooth', { a: .3 }); }
  wetStep(dt) {
    const g = this.g, P = g.player, f = g.fx; this.wet = Math.min(1, (this.wet || 0) + dt * 1.2); for (const q of this.water) q.m.userData.u.grow.value = this.wet;
    const C = this.current; if (!C) return; C.t += dt; const live = C.t >= C.delay, k = Math.min(1, C.t / C.delay); for (const q of this.water) { const u = q.m.userData.u; u.warn.value = live ? 0 : k; u.zap.value = live ? 1 : 0; }
    if (!live) return; const inside = q => Math.hypot(P.pos.x - q.m.position.x, P.pos.z - q.m.position.z) < q.r * .98;
    if ((C.f = (C.f || 0) - dt) < 0) { C.f = .08; for (const q of this.water) { const c = q.m.position, a = rand(6.28), e = c.clone().add(V(Math.sin(a) * q.r * .9, .05, Math.cos(a) * q.r * .9)); f.bolt(c.clone().setY(.1), e, rand() < .4 ? '#ffffff' : '#ff2a3c', .05, .12, .5); if (rand() < .3) f.bolt(e, e.clone().setY(rand(.6, 2)), '#ff2a3c', .03, .1, .3); } lights.flash(V(0, .8, 0), '#ff2a3c', 12, .1, 1.2); }
    if (!C.sound) { C.sound = 1; g.audio.zap(1.4); g.audio.thunder?.(.6); g.shake(.4); }
    if (!C.hit && this.water.some(inside) && P.receive({ kind: 'r', dmg: 22, heavy: 1, src: P.pos.clone() }) !== 'none') C.hit = 1;
    if (C.t > C.delay + .5) { this.current = null; for (const q of this.water) { const u = q.m.userData.u; u.warn.value = u.zap.value = 0; } }
  }
  /** a ligament goes: the arm strikes weaker and slower, or the leg drags. It passes on its own */
  tear(part) {
    const g = this.g, P = g.player; this.heal(); const H = P.H, A = H.attr, arm = part === 'arm'; this.torn = { part, t: 9, H };
    P.H = { ...H, ...(arm && { rate: H.rate * .84 }), attr: { ...A, ...(arm ? { power: A.power * .65, post: A.post * .6, ranged: A.ranged * .65 } : { run: A.run * .62, dodge: A.dodge * 1.55 }) } };
    g.hud.call(arm ? 'Ligamento rompido: seu braço enfraqueceu' : 'Ligamento rompido: sua perna arrasta', '#ff9a8a'); g.audio.punch(); g.audio.noise(.18, .5, 900, 200, { Q: 3 }); g.fx.sparks(arm ? P.rig.world('foR') : P.rig.world('shL'), '#ff4a4a', 16, 6); g.input.rumble(1, .8, 400);
  }
  heal(say) { const T = this.torn; if (!T) return; this.torn = null; const P = this.g.player; P.H = T.H; if (say) this.g.hud.call(T.part === 'arm' ? 'O braço voltou a responder' : 'A perna voltou a firmar', '#ffffff', 1); }
  lastStep(dt) {
    const g = this.g, P = g.player, B = g.boss;
    g.arena.stormTo = .45 + B.phase * .27; if (B.phase > 0 && Math.random() < dt * B.phase * .35) { const a = rand(6.28), p = V(Math.sin(a) * 16, 0, Math.cos(a) * 16); g.fx.bolt(p.clone().setY(16), p, '#ff2a3c', .14, .3, 1); g.audio.noise(.5, .14, 120, 60, { Q: 1 }); }
    if (B.phase >= 2 && B.st !== 'phase') this.flood(); if (this.water) this.wetStep(dt);
    const A = B.atk; if (B.st === 'attack' && A?.tear) this.wrench = { part: A.tear, t: .5 }; if (this.wrench) { if (P.stats.hits > this.hits) this.tear(this.wrench.part), this.wrench = null; else if ((this.wrench.t -= dt) <= 0) this.wrench = null; } this.hits = P.stats.hits;
    if (this.torn && (this.torn.t -= dt) <= 0) this.heal(true);
  }
  step(dt) {
    if (this.entering) { this.lay(); return this.enter(dt); }
    const g = this.g, B = g.boss; if (!this.laid) this.lay();
    const P = g.player; this.t += dt; if (g.over) return;
    this.once('rule', .05, this.t, () => { this.ref.an.play(refClips.begin); g.hud.talk('Árbitra', 'Mãos nuas. Sem lâmina, sem tiro. Lutem!'); g.audio.bell(); this.cheer(.8); });
    this.once('hush', 2.6, this.t, () => g.hud.talk());
    if (B.C.bout === BOSS) this.lastStep(dt);
    // Kung Lee trusts his eyes: dodge through one of his blows and he goes on fighting the place where the hero was
    if (B.C.illusion) {
      this.fool = Math.max(0, (this.fool || 0) - dt); if (B.st === 'attack' && P.st === 'dodge' && P.perfDodge && !this.fool && !this.mirage) this.mirage = { t: 0, p: P.pos.clone() };
      const M = this.mirage; if (M) { M.t += dt; if (M.t > .16 && B.st === 'attack') { this.fool = 8; B.clearHaz(); B.atk = null; B.set('fooled', 'palms'); B.yaw = Math.atan2(M.p.x - B.pos.x, M.p.z - B.pos.z); this.shade = M.p; this.mirage = null; this.fooled = 0; g.hud.call('Ele golpeia a sua sombra', '#ffd27a'); g.audio.tone(900, 300, .5, .14, 'sine', { wet: .8 }); } else if (M.t > .6) this.mirage = null; }
      if (B.st === 'fooled') { this.fooled += dt; if (Math.random() < dt * 18) g.fx.puff(this.shade.clone().setY(rand(.4, 1.7)), '#d8d4ff', 1, .5, .6, .5, .5); if (this.fooled > 1.7) B.recover(.3); }
    }
    if (B.st === 'broken' && !this.wasBroken) this.cheer(.85); this.wasBroken = B.st === 'broken';
  }
  lay() { if (this.laid) return; this.laid = 1; Object.defineProperties(this.g.boss, Object.getOwnPropertyDescriptors(BOUT)); }
  hit(d, heavy) { if (heavy && d > 30) this.cheer(.55); }
  /** the last blow has landed (Boss.yield) */
  won() { const g = this.g; if (g.over) return; this.heal(); this.current = null; for (const q of this.water || []) { const u = q.m.userData.u; u.warn.value = u.zap.value = 0; } g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.hud.cine(true); g.hud.talk(); g.audio.music(-1); }
  frame(dt) {
    if (this.g.boss.C.bout === BOSS) return this.finale(dt);
    const g = this.g, P = g.player, t = this.et += dt, on = (k, at, fn) => this.once(k, at, t, fn); P.vel.multiplyScalar(Math.exp(-6 * dt)); P.alt = Math.max(0, P.alt - 9 * dt);
    on('roar', .5, () => this.cheer(1));
    on('stand', 1.4, () => { if (P.st !== 'move') P.toMove(); });
    on('call', 2.0, () => { this.ref.an.play(refClips.point); g.audio.bell(); g.audio.music(4); g.audio.sting('win'); g.hud.talk('Árbitra', `Vencedor da luta: ${NAMES[P.id] || 'o desafiante'}!`); this.cheer(1); P.set('win', 'win'); });
    on('again', 3.6, () => this.cheer(1));
    on('quiet', 5.2, () => g.hud.talk());
    on('dark', 5.3, () => { if (this.next()) g.hud.dark(true); });
    return t > 5.4;
  }
  /** the climax. He gets up, the referee opens the Domain Spell over him, he fights it, and the hero drives him back into it: an indigo ring, pressed as it closes, as often as it takes */
  finale(dt) {
    const g = this.g, P = g.player, B = g.boss, f = g.fx, I = g.input, t = this.et += dt, on = (k, at, fn) => this.once(k, at, t, fn); P.vel.multiplyScalar(Math.exp(-6 * dt)); P.alt = Math.max(0, P.alt - 9 * dt); if (this.water) this.wetStep(dt);
    const D = this.D; if (D) { const u = D.userData.u; u.k.value = damp(u.k.value, this.open || 0, 3, dt); u.bright.value = damp(u.bright.value, 0, 3, dt); D.userData.dome.scale.setScalar(this.size); D.userData.floor.scale.setScalar(this.size); D.position.set(B.pos.x, 0, B.pos.z); }
    on('stand', .4, () => { if (P.st !== 'move') P.toMove(); g.arena.stormTo = 1; });
    on('fury', 2.0, () => { B.an.play(B.C.clips.fury, { blend: .2 }); g.hud.talk('Azrael', 'Acham que um círculo de areia e umas palmas acabam com isto?'); f.burst(B.rig.world('chest'), B.pal, 3); f.crack(B.pos, 5, 8, B.pal.a); g.audio.thunder?.(1); g.audio.roar(); g.shake(.8); this.scatter(); });
    if (t > 2 && t < 6 && Math.random() < dt * 14) { const c = B.rig.world('chest'), a = rand(6.28); f.bolt(c, c.clone().add(V(Math.sin(a) * rand(1, 4), rand(-1, 3), Math.cos(a) * rand(1, 4))), rand() < .3 ? '#ffffff' : '#ff2a3c', .05, .14, .6); }
    on('ref', 4.4, () => { this.ref.an.play(refClips.point); g.hud.talk('Árbitra', 'Feitiço de Domínio: a Corte Azul. Ninguém sai antes que o juiz permita.'); g.audio.bell(); g.audio.tone(220, 880, 1.6, .25, 'sine', { wet: .9, a: .5 }); this.D = domain(); g.scene.add(this.D); this.open = 0; this.size = 3.6; });
    on('rise', 5.4, () => { this.open = 1; g.audio.boom(.8); g.shake(.4); f.ring('#3a8cff', B.pos, .4, 8, .7, { w: .22 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = B.pos.clone().add(V(Math.sin(a) * 3.6, 0, Math.cos(a) * 3.6)); f.bolt(q.clone().setY(9), q, '#7ab8ff', .1, .5, .8); } });
    on('bind', 7.2, () => { B.an.play(B.C.clips.bound, { blend: .3 }); g.hud.talk('Azrael', 'Me. Soltem.'); g.audio.tone(130, 90, 1, .3, 'sawtooth', { wet: .6 }); });
    // chains of blue light from the dome to his wrists
    if (this.done.bind && !this.done.shut) { if ((this.cf = (this.cf || 0) - dt) < 0) { this.cf = .07; for (const [i, bone] of ['haL', 'haR', 'ftL', 'ftR'].entries()) { const h = B.rig.world(bone), a = i * 1.571 + .8, e = B.pos.clone().add(V(Math.sin(a) * this.size, i < 2 ? this.size * .62 : .05, Math.cos(a) * this.size)); f.bolt(e, h, i % 2 ? '#7ab8ff' : '#d8ecff', .035, .1, .15); } } }
    // the last push
    if (this.done.bind && !this.done.strike && t >= 8.6) {
      const R = this.ring ||= { i: 0, t: 0, max: 1.15, key: 'heavy', gap: 0 }; if (!this.asked) { this.asked = 1; I.flush(); g.hud.talk('Árbitra', 'Sozinha ela não segura. Ponha-o de volta lá dentro!'); }
      R.t += dt; this.beat = R; if (R.gap > 0) { R.gap -= dt; if (R.gap <= 0) { R.t = 0; R.i++; I.flush(); } }
      else { const u = R.t / R.max; if (I.buffered(R.key, .1)) { I.consume(R.key); if (u > .62 && u < 1.18) { this.done.strike = t; this.beat = undefined; } else { R.gap = .5; g.audio.ui(2); g.hud.call('Cedo demais', '#d9cfc4', 1); } } else if (u > 1.2) { R.gap = .5; g.audio.ui(2); g.hud.call('De novo', '#d9cfc4', 1); } }
      this.et = Math.min(this.et, 8.7);
    }
    if (this.done.strike) {
      const s = this.et - this.done.strike, at = (k, v, fn) => this.once(k, v, s, fn), d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize();
      at('step', 0, () => { P.pos.copy(B.pos).addScaledVector(d, -1.6); P.yaw = Math.atan2(d.x, d.z); P.fig.ghost(P.pal.a, .5); P.set('riposte', 'riposte'); P.fired = 9; g.audio.dodge(1); });
      at('hit', .16, () => { g.impact(1, '#ffffff', B.rig.world('chest')); g.hitstop(.18); g.shake(.8); g.audio.boom(1.4); g.audio.punch(); f.burst(B.rig.world('chest'), P.pal, 2.4); this.D.userData.u.bright.value = 1; B.an.impulse(-240, 80); });
      at('shut', 1.1, () => { this.done.shut = 1; this.size = 1.25; this.D.userData.u.bright.value = 1; g.audio.glass(1.4); g.audio.tone(1400, 200, 1.2, .3, 'sine', { wet: .9 }); g.shake(.6); f.ring('#bcdcff', B.pos, 4, .5, .5, { w: .25 }); g.hud.talk(); if (P.st !== 'move') P.toMove(); });
      if (this.done.shut) this.size = damp(this.size, s > 3.6 ? .05 : 1.25, s > 3.6 ? 3 : 7, dt); else this.size = 3.6 - 1.4 * Math.min(1, s / 1.1);
      at('a2', 1.9, () => g.hud.talk('Azrael', 'Fiquem com a sua gaiolinha. Vou esperar no fim de tudo isto.'));
      at('gone', 3.9, () => { const c = B.rig.world('chest'); B.gone = true; this.open = 0; f.glass(c, { a: '#7ab8ff', b: '#1c4ad0', hot: '#ffffff', style: 4 }, 70, 9); f.pillar?.(B.pos, { a: '#7ab8ff', b: '#1c4ad0', hot: '#ffffff', style: 4 }, 1.2, 14, .8); g.audio.vanish(); g.audio.boom(1); g.impact(.8, '#bcdcff', c); g.hud.talk(); });
      at('calm', 4.8, () => { g.arena.stormTo = 0; this.cheer(1); g.audio.music(4); g.audio.sting('win'); this.ref.an.play(refClips.point); g.hud.talk('Árbitra', `O Torneio do Coliseu acabou. O campeão: ${NAMES[P.id] || 'o desafiante'}!`); P.set('win', 'win'); });
      at('again', 6.2, () => this.cheer(1)); at('hush', 7.6, () => g.hud.talk());
      return s > 8.4;
    }
    return false;
  }
  finaleCam() {
    const g = this.g, P = g.player, B = g.boss, t = this.et, d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x);
    if (this.done.strike) { const u = t - this.done.strike; if (u < 1.1) return { pos: B.pos.clone().addScaledVector(s, 3.6).addScaledVector(d, 1.2).setY(1.3), look: B.pos.clone().setY(1.2), fov: 44, kp: 40 }; if (u < 4.8) return { pos: B.pos.clone().addScaledVector(d, 5.4 - (u - 1.1) * .4).addScaledVector(s, 2).setY(1.7), look: B.pos.clone().setY(1.3), fov: 48, kp: 5 }; return { pos: P.pos.clone().addScaledVector(V(Math.sin(P.yaw + .5), 0, Math.cos(P.yaw + .5)), 4.2).setY(1.1), look: P.pos.clone().setY(1.35), fov: 50, kp: 4 }; }
    if (t < 4.4) return { pos: B.pos.clone().addScaledVector(d, 3.4 - Math.max(0, t - 2) * .2).addScaledVector(s, 1.4).setY(.6), look: B.pos.clone().setY(1.5), fov: 50, kp: 6 };
    if (t < 5.4) { const R = this.ref.pos; return { pos: V(R.x + 3.4, 1.4, R.z + 1.4), look: V(R.x, 1.55, R.z), fov: 44, kp: 9 }; }
    if (t < 7.2) return { pos: B.pos.clone().addScaledVector(d, 8).addScaledVector(s, 4).setY(4.2), look: B.pos.clone().setY(1.2), fov: 56, kp: 4 };
    return { pos: P.pos.clone().addScaledVector(d, 2.6).addScaledVector(s, 1.9).setY(1.7), look: B.pos.clone().setY(1.5), fov: 50, kp: 5 };
  }
  cam() {
    const g = this.g, P = g.player, B = g.boss, t = this.et;
    if (g.over === 'exit' && B.C.bout === BOSS) return this.finaleCam();
    if (this.entering && B.C.bout === BOSS) { const u = this.in; if (u < 3.4) return { pos: V(3.2, 1.6 - u * .2, -1.2), look: B.pos.clone().setY(1.3), fov: 46, kp: 4 }; if (u < 6.2) return { pos: B.pos.clone().add(V(.9, 1.7, 2.3)), look: B.pos.clone().setY(1.6), fov: 38, kp: 7 }; return null; }
    if (t < 1.9) { const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x); return { pos: B.pos.clone().addScaledVector(d, 2.9).addScaledVector(s, 2.2 - t * .4).setY(1.1), look: B.pos.clone().setY(.9), fov: 46, kp: 6 }; }
    const R = this.ref.pos; if (t < 3.3) return { pos: V(R.x + 3.6, 1.5, R.z + 1.6 - (t - 1.9) * .4), look: V(R.x, 1.55, R.z), fov: 44, kp: 8 };
    // the winner, from the side away from the one on his knees, so that neither stands in the lens
    const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x), u = Math.min(t - 3.3, 2.2); return { pos: P.pos.clone().addScaledVector(s, 3.6 - u * .5).addScaledVector(d, 1.6 + u * .7).setY(1.0), look: P.pos.clone().setY(1.35), fov: 48, kp: 5 };
  }
  /** the next in line, unless that was the last. Duel plays the one bout and stops */
  next() { const id = ORDER[this.g.boss.C.bout + 1]; return id && this.g.setup.mode !== 'duel' ? { boss: id, arena: 'colosseum', retry: `Tentar de novo: a luta com ${COLISEUM[id].name}` } : null; }
  card() {
    const C = this.g.boss.C;
    if (C.bout === BOSS) return { title: 'Azrael está selado', line: 'A corte azul se fecha e o leva junto. Não vai segurar para sempre.', rows: this.g.setup.mode !== 'duel' ? [['Lutas vencidas', BOSS]] : [] };
    return { title: 'A luta é sua', line: `${C.name} se curva sobre um joelho, e cinco arquibancadas se levantam.`, rows: [] };
  }
  render(dt) {
    const g = this.g, R = this.ref, P = g.player, B = g.boss; if (g.state !== 'intro' && g.state !== 'fight' && g.state !== 'end' && g.state !== 'pause') return this.show(false); this.show(true); this.bare();
    // she turns to whoever is in the middle of it
    const at = g.over === 'exit' ? P.pos : V((P.pos.x + B.pos.x) / 2, 0, (P.pos.z + B.pos.z) / 2); R.yaw = turnTo(R.yaw ?? Math.atan2(-R.pos.x, -R.pos.z), Math.atan2(at.x - R.pos.x, at.z - R.pos.z), 3 * dt);
    const F = R.fig; F.rig.pos.copy(R.pos); F.rig.yaw = R.yaw; F.act = false; F.rdt = g.rdt; F.update(dt, R.an.update(dt, 0, 0, 5));
    { const h = F.rig.world('haR'); this.sun.position.copy(h); this.sun.rotation.set(-.10, R.yaw, -.14, 'YXZ'); }
    this.excite = damp(this.excite, 0, .6, dt);
    for (const [i, c] of this.folk.entries()) { const up = !c.scared && this.excite > .25 + (i % 5) * .1; if (up !== !!c.cheering) { c.cheering = up; c.an.play(up ? cheer : watch, { rate: c.k, t: rand(.4) }); c.fig.u.uFace.value = up ? 1 : 0; } c.lag += dt; if (c.lag < .05) continue; const h = Math.min(c.lag, .08); c.lag = 0; c.rig.pos.copy(c.pos); c.rig.yaw = c.yaw; c.fig.act = false; c.fig.rdt = h; c.fig.update(h, c.an.update(h, 0, 0, 5)); }
  }
  show(on) { for (const q of this.water || []) q.m.visible = on; if (this.D) this.D.visible = on; if (!on) for (const j of this.jars || []) j.visible = false; this.ref.fig.group.visible = this.sun.visible = on; for (const c of this.folk) c.fig.group.visible = on && !this.g.skin; /* in a duel moved to another stage they would stand in its floor */ }
  /** the weapon goes back in his hand */
  dispose() {
    const g = this.g, P = this.armed; this.heal(); for (const c of this.folk) c.scared = 0; for (const m of [...(this.water || []).map(q => q.m), ...(this.jars || []), ...(this.D ? this.D.children : [])]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } this.D?.removeFromParent(); this.ref.fig.group.visible = false; g.scene.remove(this.ref.fig.group, this.sun); this.sun.geometry.dispose(); for (const c of this.folk) g.scene.remove(c.fig.group);
    if (!P) return; delete P.slot; P.empty = 0; dress(P.fig, P.id); P.resetKit(); this.armed = null;
  }
}
for (const k in COLISEUM) COLISEUM[k].task = Bout;
