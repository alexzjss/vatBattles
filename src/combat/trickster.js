// The Trickster, the secret opponent of the Duel. Pure Toon Force: he never stands still, pulls a different weapon out of nowhere every other attack
// (every one there is in the game), and between blows he plays with you: moves you, freezes you, turns your controls round, shrinks you, drops things.
import { show, wrench } from './struggle.js';
import * as THREE from 'three';
import { V, clamp, lerp, rand, pick, smooth, yawDir } from '../core/math.js';
import { clip, NEUTRAL } from '../anim/pose.js'; import { playerClips, STANCES } from '../anim/playerClips.js'; import { AT } from '../anim/strikes.js'; import { bossClips } from '../anim/bossClips.js'; import { trovaoClips } from '../anim/trovaoClips.js';
import { prop } from '../characters/props.js'; import { celEnv, prep } from '../render/cel.js'; import { lights } from '../vfx/vfx.js'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** what he can pull out. of: whose model carries it (loaded with him), or id of props.js; mv: how it is swung; more: what else it does besides cutting */
export const TOYS = [
  { name: 'Marreta que Apita', own: 1, mv: 'maul', more: 'squeak' }, { name: 'Katana', of: 'shinkai', mv: 'katana' }, { name: 'Lança', of: 'thomas', mv: 'rapier' }, { name: 'Faca Longa', of: 'mikhail', mv: 'sword' },
  { name: 'Odachi', of: 'omega', mv: 'katana' }, { name: 'Sabre Escarlate', of: 'shade', mv: 'sword' }, { name: 'Presa do Dragão', of: 'trovao', mv: 'hatchet' }, { name: 'Cassetete', of: 'guard', mv: 'sword' },
  { name: 'Injetor', of: 'hunter', mv: 'rapier', more: 'shoot' }, { name: 'Sabre de Trent', of: 'trent', mv: 'rapier' },
  { name: 'Escudo Azul', prop: 'shield', mv: 'brawl', more: 'toss' }, { name: 'Escudo de Metal', prop: 'buckler', mv: 'brawl', more: 'toss' }, { name: 'Espada Rubra', prop: 'rubra', mv: 'sword' }, { name: 'Rapieira', prop: 'rapier', mv: 'rapier' },
  { name: 'Machadinha de Combate', prop: 'hatchet', mv: 'hatchet', more: 'toss' }, { name: 'Perfuradora', prop: 'drill', mv: 'drill' }, { name: 'Mãos Nuas', prop: 'bare', mv: 'karate' }, { name: 'Sambo', prop: 'bare', mv: 'sambo' },
  { name: 'Marreta', prop: 'maul', mv: 'maul' }, { name: 'Corda com Gancho', prop: 'hook', mv: 'hatchet', more: 'yank' }, { name: 'Picareta', prop: 'picareta', mv: 'hatchet', more: 'toss' }, { name: 'Retalhadora de Nuvens', prop: 'retalhadora', mv: 'katana' },
  { name: 'Starcutter', prop: 'starcutter', mv: 'sword' }, { name: 'Rifle', prop: 'rifle', mv: 'rapier', more: 'shoot' },
];
const STYLES = [...new Set(TOYS.map(t => t.mv))], HEAVY = new Set(['maul', 'drill']), CONFETTI = ['#5ef0d0', '#ff3b4a', '#4fd0ff', '#6cff6a', '#ff8ad8'];

/* ---------- clips: the heroes' own strikes, slowed until they can be read ---------- */
/** strikes of a style laid one after another, strike i landing at T[i] */
function chain(C, names, T) {
  const K = []; names.forEach((n, i) => { const c = C[n], at = AT[n], start = i ? T[i - 1] + .08 : 0, end = i < names.length - 1 ? T[i] + .08 : Infinity; for (const k of c.K) { const t = k.t <= at ? start + k.t * (T[i] - start) / at : T[i] + (k.t - at); if (t <= end && (!K.length || t > K[K.length - 1].t + .005)) K.push({ ...k, t }); } });
  const last = names.length - 1, limb = C[names[last]].limb;
  return { K, dur: K[K.length - 1].t, blend: .12, loop: false, trail: [T[0] - .12, T[last] + .1], limb: typeof limb === 'string' ? limb : null };
}
const BASE = STANCES.sword, K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) }), c = (keys, o) => clip(BASE, keys, o);
const aim = { two: 0, R: [-.16, 1.36, .66], w: [0, .02, 1], L: [.14, 1.3, .46], hr: [2, -18, 0], s: [4, -10, 0], h: [0, .82, 0] };
const OWN = {
  shoot: c([K(0, {}), K(.45, aim, 'out'), K(.8, { ...aim, R: [-.16, 1.44, .5] }, 'snap'), K(.98, aim), K(1.15, { ...aim, R: [-.16, 1.44, .5] }, 'snap'), K(1.33, aim), K(1.5, { ...aim, R: [-.16, 1.5, .42], s: [-8, -10, 0] }, 'snap'), K(1.85, aim), K(2.2, { ...BASE })]),
  yank: c([K(0, {}), K(.6, { R: [-.4, 1.5, -.12], w: [-.3, .7, -.6], s: [-8, -30, 0], hr: [0, -30, 0], h: [0, .8, -.05] }), K(.85, { R: [-.05, 1.3, .7], w: [0, .1, 1], s: [10, 10, 0], h: [0, .76, .15] }, 'snap'), K(1.15, { R: [-.34, 1.15, -.1], s: [-6, -24, 0] }, 'out'), K(1.45, { R: [-.33, 1.6, .05], w: [0, .5, -.85] }), K(1.6, { R: [-.05, 1.05, .7], w: [0, -.3, .95], s: [20, 6, 0], h: [0, .7, .2] }, 'lin'), K(2.2, { ...BASE })]),
  // the laugh: bent back, holding his belly
  taunt: c([K(0, { two: 0 }), K(.2, { hr: [-14, 0, 0], s: [-18, 0, 0], hd: [-22, 0, 0], L: [.1, 1.05, .26], R: [-.5, 1.6, .1], w: [-.2, .9, .2] }, 'out'), K(.4, { s: [-4, 6, 0], hd: [-8, 0, 0] }), K(.6, { s: [-20, -6, 0], hd: [-26, 0, 0] }), K(.8, { s: [-4, 4, 0], hd: [-8, 0, 0] }), K(1.2, { ...BASE })], { blend: .08 }),
  // the toon jump: knees to the chest
  tuck: c([K(0, { two: 0, h: [0, .62, 0], s: [24, 0, 0], L: [.4, .9, -.1] }), K(.14, { h: [0, .9, 0], s: [-6, 0, 0], hd: [-10, 0, 0], RF: [-.2, .42, .1, -10, 20], LF: [.2, .36, -.06, 10, 30], L: [.5, 1.55, .1], R: [-.5, 1.55, .1], w: [-.3, .9, .1] }, 'out'), K(.45, { RF: [-.22, .3, .2, -10, -10], LF: [.22, .48, -.1, 10, 40] }), K(.62, { h: [0, .6, 0], s: [18, 0, 0], RF: [-.2, 0, .05, -20, 0], LF: [.2, 0, -.05, 20, 0] }, 'in'), K(.8, { ...BASE })], { blend: .05 }),
};
export const tricksterClips = (() => {
  const o = { ...bossClips, yield: trovaoClips.yield, ...OWN };
  for (const mv of STYLES) { const C = playerClips(mv); o[mv + '_c'] = chain(C, ['l1', 'l2', 'l3'], [.66, 1.08, 1.54]); o[mv + '_h'] = chain(C, ['heavy'], [1.0]); o[mv + '_t'] = chain(C, ['l1'], [.72]); }
  return o;
})();

/* ---------- attacks: the same three shapes for every style, plus the tricks of a few toys ---------- */
const arc = (r, a) => ({ type: 'arc', r, a }), W = { w: [1, 1, 1], range: [0, 99] };
export const TRICKSTER_ATTACKS = {
  shoot: { ...W, hits: [], proj: [{ t: .8 }, { t: 1.15 }, { t: 1.5, big: 1 }] },
  yank: { ...W, hits: [{ t: 1.6, kind: 'p', dmg: 13, hand: 'R', s: arc(2.7, 80), heavy: 1, fin: 1 }], cues: [[.3, (B, g) => g.task?.mark?.(g.player.pos, 1.2, .55)], [.85, (B, g) => g.task?.yank?.()]] },
};
for (const mv of STYLES) {
  TRICKSTER_ATTACKS[mv + '_c'] = { ...W, hits: [{ t: .66, kind: 'p', dmg: 7, hand: 'R', s: arc(2.7, 70) }, { t: 1.08, kind: 'p', dmg: 7, hand: 'L', s: arc(2.7, 70) }, { t: 1.54, kind: 'p', dmg: 11, hand: 'R', s: arc(2.9, 75), fin: 1 }], moves: [[.05, .6, 1.7, 13], [.8, 1.05, 1.6, 8], [1.25, 1.5, 1.6, 9]] };
  const slam = HEAVY.has(mv);
  TRICKSTER_ATTACKS[mv + '_h'] = { ...W, leap: slam ? [.2, 1.0] : undefined, moves: slam ? undefined : [[.55, .98, 1.8, 17]], hits: [slam ? { t: 1.0, kind: 'r', dmg: 17, hand: 'R', s: { type: 'circle', r: 2.8 }, heavy: 1 } : { t: 1.0, kind: 'p', dmg: 15, hand: 'R', s: arc(3.1, 95), heavy: 1, fin: 1 }] };
  TRICKSTER_ATTACKS[mv + '_t'] = { ...W, hits: [], cues: [[.3, (B, g) => g.audio.tell(0)], [.72, (B, g) => g.task?.toss?.()]] };
}
TRICKSTER_ATTACKS.squeak = { ...W, leap: [.2, 1.0], hits: [{ t: 1.0, kind: 'r', dmg: 12, hand: 'R', s: { type: 'circle', r: 3.0 }, heavy: 1 }], cues: [[1.12, (B, g) => { g.audio.tone(1500, 500, .3, .3, 'square'); if (g.player.st === 'fall') g.task?.flatten?.(3); }]] };
tricksterClips.squeak = tricksterClips.maul_h;

/* ---------- methods laid over Boss ---------- */
export const TRICKSTER = {
  /** a new toy out of thin air */
  draw(toy) {
    const g = this.g, F = this.fig, src = toy.of && g.figs[toy.of]?.D; if (toy.of && !src?.parts?.weapon) return false;
    if (!F.kit) F.arm(); const next = toy.own ? F.own : toy.of ? (toy.made ||= { geo: src.parts.weapon.geo, w: src.x.weapon, hold: src.body.weapon }) : prop(toy.prop);
    F.kit[0] = next; F.wielding = -1; F.wield(0); this.toy = toy; this.an.stance = STANCES[toy.mv]; return true;
  },
  swap() {
    const bag = TOYS.filter(t => t !== this.toy && !this.used?.includes(t)); let toy = pick(bag.length ? bag : TOYS);
    if (!this.draw(toy)) this.draw(toy = TOYS[0]); (this.used ||= []).push(toy); if (this.used.length > 12) this.used.shift(); this.swings = Math.random() < .45 ? 2 : 1;
    const g = this.g, p = this.rig.world('chest'); g.fx.puff(p, '#f4f0ff', 5, .8, 2.4, .6, .45); g.task?.confetti?.(p, 14); g.audio.tone(220, 760, .18, .22, 'sine'); g.hud.call(toy.name, '#5ef0d0', 1);
  },
  pick() {
    if (!this.toy || --this.swings < 0) this.swap(); const t = this.toy, d = this.dist(), more = t.more;
    if (more === 'shoot' && (d > 3 || Math.random() < .5)) return 'shoot';
    if (more === 'yank' && d > 2.5 && Math.random() < .75) return 'yank';
    if (more === 'toss' && (d > 3.5 || Math.random() < .4)) return t.mv + '_t';
    if (more === 'squeak' && Math.random() < .55) return 'squeak';
    return t.mv + (Math.random() < .62 ? '_c' : '_h');
  },
  handPos(h, o = V()) { return this.fig.bare ? this.rig.world(h.hand === 'L' ? 'haL' : 'haR', o) : o.set(0, this.fig.w.y1 * .72, 0).applyMatrix4(this.rig.weapon.m); },
  /** beaten, he simply leaves, the way a cartoon does */
  leave() { const g = this.g, p = this.rig.world('chest'); this.gone = true; for (let i = 0; i < 3; i++) g.fx.puff(p, '#f4f0ff', 9, 1.3, 3.5, 1, .9); g.task?.confetti?.(p, 80); g.audio.tone(180, 1400, .5, .3, 'sine'); g.hud.talk('O Trapaceiro', 'Amanhã, mesma hora? Tchauzinho!'); g.later = setTimeout(() => g.hud.talk(), 2600); },
};

/* ---------- the pranks ---------- */
const solid = list => { const m = new THREE.Mesh(mergeGeometries(list.map(([g, col, k = 0]) => prep(g.index ? g.toNonIndexed() : g, col, k))), celEnv()); m.layers.enable(1); m.frustumCulled = false; return m; };
const banana = () => solid([0, 1, 2, 3].map(i => [new THREE.ConeGeometry(.085, .5, 6).translate(0, .25, 0).rotateZ(1.42).rotateY(i * 1.57 + .3).translate(0, .06, 0), i % 2 ? '#f4d21f' : '#e9bd14']).concat([[new THREE.SphereGeometry(.1, 8, 6).scale(1, .7, 1).translate(0, .09, 0), '#f4d21f']]));
const anvil = () => solid([[new THREE.BoxGeometry(1.5, .38, .72).translate(0, .93, 0), '#3b3f4a', 4], [new THREE.ConeGeometry(.2, .75, 10).rotateZ(Math.PI / 2).translate(-1.1, .93, 0), '#3b3f4a', 4], [new THREE.BoxGeometry(.6, .42, .48).translate(0, .53, 0), '#2a2d36', 4], [new THREE.BoxGeometry(1.15, .32, .68).translate(0, .16, 0), '#32353f', 4]]);

export class Mischief {
  constructor(game) {
    this.g = game; const B = game.boss, P = game.player; this.scale = P.rig.scale; this.things = []; this.marks = []; this.next = 6; this.hop = 1.5; this.held = 0; this.turned = 0; this.small = 0; this.flat = 0; this.deck = []; this.pace = 1; this.idle = true; /* no goal of its own on the HUD */
    B.used = []; B.toy = null; B.swings = 0; B.draw(TOYS[0]); B.swings = 1; this.seen = null; clearTimeout(game.later);
  }
  hit() { if (this.hopping && Math.random() < .2) this.say('Ai! No ar não vale!'); }
  say(line, s = 1.8) { this.g.hud.talk('O Trapaceiro', line); this.said = s; }
  confetti(p, n) { const f = this.g.fx; for (let i = 0; i < CONFETTI.length; i++) f.sparks(p, CONFETTI[i], Math.ceil(n / CONFETTI.length), 7, { g: 9, s: .07, life: .9 }); }
  boing() { this.g.audio.tone(140, 560, .28, .24, 'sine'); }
  somewhere(far) { const P = this.g.player.pos, R = this.g.arenaR - 2; let q; for (let i = 0; i < 24; i++) { const a = rand(6.283), d = Math.sqrt(Math.random()) * R; q = V(Math.sin(a) * d, 0, Math.cos(a) * d); if (q.distanceTo(P) > far) break; } return q; }
  poof(p) { const f = this.g.fx, q = p.clone().setY(1); f.puff(q, '#f4f0ff', 8, 1, 2.6, .6, .5); this.confetti(q, 20); this.g.audio.vanish(); }
  /** a red circle on the floor: something is coming */
  mark(pos, r, life) { const f = this.g.fx, p = pos.clone().setY(0); f.ring('#ff2a3c', p, r, r, life, { w: .12, pow: 1.6 }); f.ring('#ff2a3c', p, 0, r, life, { w: .5, pow: .9 }); this.g.audio.tell(1); }
  add(mesh, pos) { mesh.position.copy(pos); this.g.scene.add(mesh); return mesh; }
  drop(t) { this.g.scene.remove(t.mesh); t.gone = 1; }

  /* --- what the attacks ask for --- */
  toss() {
    const g = this.g, B = g.boss, F = B.fig; if (F.bare) return; const spin = this.add(new THREE.Group(), B.pos), m = new THREE.Mesh(F.wm.geometry, celEnv()); m.position.y = -(F.w.y0 + F.w.y1) / 2; const tilt = new THREE.Group(); tilt.add(m); tilt.rotation.z = Math.PI / 2; spin.add(tilt); F.steel(false); this.confetti(B.rig.world('haR'), 8);
    g.wave(B.pos.clone().addScaledVector(yawDir(B.yaw), 1.1), B.yaw, 13, false, { dmg: 12, turn: 1.5, turnFor: .8, make: () => ({ set: p => { spin.visible = true; spin.position.copy(p); spin.rotation.y += .22; }, end: () => { g.scene.remove(spin); F.steel(true); } }) });
  }
  yank() {
    const g = this.g, P = g.player, B = g.boss, to = () => B.pos.clone().addScaledVector(yawDir(B.yaw), 1.8); g.fx.bolt(B.handPos({ hand: 'R' }).clone(), P.pos.clone().setY(1.1), '#5ef0d0', .04, .25, 0); g.audio.noise(.25, .4, 500, 2600, { Q: 3 });
    if (B.dist() < 16) P.receive({ kind: 'r', dmg: 0, boss: true, by: B, src: B.pos.clone(), grab: Q => { this.poof(Q.pos); Q.pos.copy(to()); Q.vel.set(0, 0, 0); this.say('Vem cá, você!', 1.2); } });
  }
  flatten(s) { this.flat = s; this.g.hud.call('Achatado!', '#5ef0d0', 1); }

  /* --- the pranks of his own --- */
  freeze() { const g = this.g, P = g.player; this.held = 2.6; this.poked = 0; P.set('choked'); P.vel.set(0, 0, 0); P.fig.flash('#9fe4ff', 1, .5); g.fx.ring('#9fe4ff', P.pos, 2.2, .3, .4, { w: .2 }); g.audio.tone(1800, 1800, .5, .2, 'triangle'); g.audio.tone(2400, 1200, .6, .14, 'sine', { at: .08 }); g.hud.call('Congelado! Aperte ataque sem parar', '#9fe4ff'); g.boss.wait = g.boss.t + 3; this.hopNear(P.pos, 1.5); }
  thaw() { const P = this.g.player; this.held = 0; if (P.st === 'choked') { P.toMove(); this.g.fx.glass(P.pos.clone().setY(1), { a: '#8fe6ff', b: '#2a6cff', hot: '#f4fdff', style: 4 }, 18, 7); } }
  teleport() { const g = this.g, P = g.player; this.poof(P.pos); P.pos.copy(this.somewhere(7)); P.vel.set(0, 0, 0); this.poof(P.pos); this.say('Surpresa! Agora você está ali.'); }
  trade() { const g = this.g, P = g.player, B = g.boss, p = P.pos.clone(); this.poof(P.pos); this.poof(B.pos); P.pos.copy(B.pos); B.pos.copy(p); P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); this.say('Troca-troca!'); }
  turn() { this.turned = 5; this.g.hud.call('Controles invertidos', '#ff8ad8'); this.say('Esquerda é direita e em cima é embaixo. Boa sorte!'); this.g.audio.tone(900, 180, .5, .22, 'square'); }
  shrink() { const P = this.g.player; this.small = 7; this.poof(P.pos); this.g.hud.call('Encolhido', '#6cff6a'); this.say('Ownn. Olha só. Que miudinho!'); this.g.audio.tone(400, 2200, .4, .2, 'sine'); }
  peel() { const g = this.g, P = g.player, d = P.pos.clone().sub(g.boss.pos).setY(0).normalize(); for (const k of [-1, 0, 1]) { const p = P.pos.clone().addScaledVector(yawDir(Math.atan2(-d.x, -d.z) + k * .9), 1.9); if (Math.hypot(p.x, p.z) > g.arenaR - .8) p.multiplyScalar((g.arenaR - .8) / Math.hypot(p.x, p.z)); this.things.push({ kind: 'peel', mesh: this.add(banana(), p), t: 0 }); } this.boing(); this.say('Cuidado, o chão está escorregadio!'); }
  anvil() { const p = this.g.player.pos.clone().setY(0); this.mark(p, 1.4, 1.1); this.things.push({ kind: 'anvil', mesh: this.add(anvil(), p.clone().setY(14)), t: 0, p }); this.g.audio.tone(1900, 300, 1.1, .16, 'sine'); this.say('Olha a cabeça!'); }
  prank() {
    const all = ['teleport', 'freeze', 'peel', 'anvil', 'turn', 'shrink', 'trade']; if (!this.deck.length) this.deck = all.map(x => [Math.random(), x]).sort().map(x => x[1]);
    const id = this.deck.pop(); this.g.boss.an.play(this.g.boss.C.clips.taunt); this.g.fx.star(this.g.boss.rig.world('haR'), '#5ef0d0', 1.8, .2); this[id]();
  }

  /* --- the toon jumps --- */
  jump(to, h = 2.6, dur = .62) { const B = this.g.boss, R = this.g.arenaR - 1, q = to.clone().setY(0); if (q.length() > R) q.setLength(R); this.hopping = { from: B.pos.clone(), to: q, t: 0, dur, h }; B.set('hopping', 'tuck'); B.vel.set(0, 0, 0); this.boing(); this.g.fx.dustRing(B.pos, 1.4); }
  hopNear(p, d) { const a = rand(6.283); this.jump(p.clone().add(V(Math.sin(a) * d, 0, Math.cos(a) * d)), 2.2); }
  leapAbout() {
    const g = this.g, P = g.player, r = Math.random();
    if (r < .3) { const d = P.pos.clone().sub(g.boss.pos).setY(0).normalize(); this.jump(P.pos.clone().addScaledVector(d, 3), 3.4, .72); } // clean over your head
    else if (r < .65) this.hopNear(P.pos, rand(2.6, 5)); else this.jump(this.somewhere(4), rand(2, 4), .68);
  }

  use(I) {
    const P = this.g.player; if (this.turned > 0 && P.wish) P.wish.negate();
    if (this.held > 0 && I) { const sh = show(this.g, 1 - this.held / 2.6); for (const k of ['light', 'heavy', 'dodge', 'parry']) if (I.buffered(k)) { I.consume(k); this.held -= .14; wrench(this.g, sh); } }
    return false;
  }
  restore() {
    const P = this.g.player; if (this.held > 0) this.thaw(); this.turned = 0; this.small = this.flat = 0; P.rig.scale = this.scale; P.rig.tall = 1; this.pace = 1;
    for (const t of this.things) this.drop(t); this.things = [];
  }
  dispose() { this.restore(); this.g.boss.alt = 0; this.g.hud.talk(); }

  step(dt) {
    const g = this.g, P = g.player, B = g.boss; if (this.said > 0 && (this.said -= dt) <= 0) g.hud.talk();
    const J = this.hopping;
    if (J) { if (B.st !== 'hopping' || B.dead) { this.hopping = null; B.alt = 0; } else { J.t += dt; const k = clamp(J.t / J.dur); B.pos.lerpVectors(J.from, J.to, k); B.alt = Math.sin(k * Math.PI) * J.h; B.yaw = B.toPlayer(); if (k >= 1) { this.hopping = null; B.alt = 0; B.set('idle'); B.an.stop(.15); B.wait = Math.max(this.held > 0 ? 3 : .12, 0); g.fx.dustRing(B.pos, 1.6); g.audio.footfall(1.2); if (this.held > 0 && !this.poked) this.poke(); } } }
    if (B.dead || g.over || g.cine || P.st === 'dead') { if (this.held > 0 || this.turned > 0 || this.small > 0 || this.flat > 0 || this.things.length) this.restore(); return; }

    // what is still going on
    if (this.held > 0) { this.held -= dt; if (P.st !== 'choked') this.held = 0; else { P.inv = Math.max(P.inv, .15); P.vel.set(0, 0, 0); if (this.held <= 0) this.thaw(); } }
    if (this.turned > 0 && (this.turned -= dt) <= 0) g.hud.call('De volta ao normal', '#f3e9da', 1);
    if (this.small > 0 && (this.small -= dt) <= 0) this.poof(P.pos); if (this.flat > 0) this.flat -= dt;
    P.rig.scale = this.scale * (this.small > 0 ? .55 : 1); P.rig.tall = this.flat > 0 ? .45 : 1; this.pace = this.flat > 0 ? .6 : 1;
    for (const t of this.things) {
      t.t += dt;
      if (t.kind === 'peel') { if (t.t > .5 && Math.hypot(P.pos.x - t.mesh.position.x, P.pos.z - t.mesh.position.z) < .6 && (P.st === 'move' || P.st === 'attack')) { P.set('fall', 'fall'); P.vel.copy(yawDir(P.yaw)).multiplyScalar(7); P.inv = Math.max(P.inv, 1); g.audio.tone(1200, 200, .35, .24, 'sine'); g.fx.puff(P.pos.clone().setY(.3), '#f4d21f', 6, .8, 3, .6); this.say('Uhuuu!', 1); this.drop(t); } else if (t.t > 14) { this.poof(t.mesh.position); this.drop(t); } }
      else { const fall = .95; if (t.t < fall) t.mesh.position.y = Math.max(0, 14 * (1 - (t.t / fall) ** 2)); else if (!t.down) { t.down = 1; t.mesh.position.y = 0; g.audio.boom(.9); g.audio.tone(900, 880, .7, .22, 'triangle'); g.shake(.5); g.fx.dustRing(t.p, 2.6); g.fx.chunks(t.p, 10, 7); lights.flash(t.p.clone().setY(1), '#ffffff', 8, .3); if (Math.hypot(P.pos.x - t.p.x, P.pos.z - t.p.z) < 1.4) { const q = P.receive({ kind: 'r', dmg: Math.min(8, Math.max(0, P.hp - 1)), heavy: 1, src: t.p.clone().add(V(0, 0, .1)) }); if (q === 'hit') this.flatten(3.5); } } else if (t.t > 2.4) { this.poof(t.p); this.drop(t); } }
    }
    this.things = this.things.filter(t => !t.gone);

    // jumping about
    const free = B.st === 'idle' && B.t > .1 && !this.hopping;
    if (P.st !== this.seen) { this.seen = P.st; if ((P.st === 'attack' || P.st === 'heavy') && free && B.dist() < 3.4 && Math.random() < .2 + B.phase * .06) { this.hopNear(P.pos, 4.2); if (Math.random() < .3) this.say('Nem me pegou!', 1); } }
    if ((this.hop -= dt) <= 0 && free && !this.held) { this.hop = rand(1.4, 2.8) - B.phase * .25; this.leapAbout(); }
    if ((this.next -= dt) <= 0 && B.st === 'idle' && !this.hopping && P.st === 'move' && this.held <= 0) { this.next = rand(7, 10) - B.phase * 1.4; B.wait = B.t + 1.1; this.prank(); }
  }
  /** he has you where he wants you, and all he does is bop your nose */
  poke() { const g = this.g, P = g.player; this.poked = 1; g.boss.an.play(g.boss.C.clips.taunt); g.boss.yaw = g.boss.toPlayer(); g.audio.tone(1300, 1900, .09, .3, 'square'); g.audio.tone(1900, 900, .12, .2, 'square', { at: .1 }); g.fx.star(P.pos.clone().setY(1.55 * P.rig.scale), '#5ef0d0', 1.4, .2); this.confetti(P.pos.clone().setY(1.6), 12); g.hud.call('Plim.', '#5ef0d0', 1); }
}
