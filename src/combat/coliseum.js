// Battle 20, the Tournament of the Coliseum (chapter `coliseum`): short bouts, one against one, bare hands on both sides.
// COLISEUM holds one entry of BOSSES per opponent; Bout is the task all of them share.
// The bare-hands rule lives in Bout.bare(): it works on the fighter in the ring and never touches the saved equipment.
import { V, damp, rand, turnTo } from '../core/math.js'; import { Animator } from '../anim/pose.js'; import { PAL, lights } from '../vfx/vfx.js';
import { rayClips, RAS, REF, refClips, cheer, watch } from '../anim/coliseumClips.js'; import { bossClips } from '../anim/bossClips.js';
import { parasol, RING_R, DROP } from '../world/coliseum.js'; import { Citizen, LOOKS } from './folk.js'; import { MINDS } from './mind.js';
import { ITEMS, choices } from './gear.js'; import { dress } from '../characters/roster.js';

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

const bout = o => ({ battle: 1, arena: 'colosseum', tune: o.tune, opener: [[]], aura: [.1, .5, .4], warm: '#fff0d8', eye: 1.75, ...o });
export const COLISEUM = {
  colray: bout({
    name: 'Ray Dux', focus: [.48, .12], ring: 0, then: ['colref', 'citizen', 'citizena'], task: null, attacks: RAY_ATTACKS, clips: { ...bossClips, ...rayClips }, stance: RAS, style: { freq: 1.9, stride: .36, lean: 7 },
    tune: { hp: 3400, winAt: 0, steps: [], postureDecay: 2.2, strikePosture: .5, rate: [1.04], gap: [[.55, .95]], brokenFor: 3.4, tell: .44 }, special: 'cyclone', fallback: 'gale', counter: ['crescents', 'heel'],
    title: 'Tournament of the Coliseum', vs: '#0f5a55', phases: [['First bout', 'Ray Dux, champion of the Wind']], win: ['', ''], lose: ['Out of the tournament', ['Gold can be parried: the last kick of a string leaves him open. A red circle means get out of it.']],
    call: ['Ray Dux', 'Champion of the Wind'],
  }),
};
PAL.colray = { a: '#5ff2c0', b: '#0d6a66', hot: '#f2fff9', style: 2 };
MINDS.colray = { keep: [2.6, 4.6], pace: 3.0, riposte: ['onetwo', 'crescents'], slips: .5, charge: ['gale', 'heel'], whiff: ['onetwo', 'gale'], cast: ['gale', 'breeze'], far: ['gale', 'breeze', 'heel'], wind: ['crescents', 'gale'], corner: ['cyclone', 'gale'], wary: ['heel', 'cyclone'], kill: ['gale', 'onetwo'], follow: { onetwo: ['crescents'], breeze: ['gale'], crescents: ['onetwo'] }, link: .35 };

/** a knocked-out fighter stays where he knelt: nothing shatters and nobody vanishes */
const BOUT = {
  yield() { const g = this.g, p = this.rig.world('chest'); this.clearHaz(); g.clearHazards(); this.execReady = false; this.atk = null; this.airY = 0; this.alt = 0; this.inv = this.dead = true; this.set('yield', 'yield'); this.vel.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).multiplyScalar(-5); this.fig.u.uFace.value = 2; g.slow(.25, .9); g.impact(1, '#ffffff', p); g.shake(.6); g.audio.punch(); g.audio.break_(); g.fx.ring('#ffffff', p, .3, 4, .4, { w: .12 }); g.onVictory(); },
  leave() { },
};

export class Bout {
  constructor(g) {
    this.g = g; this.t = 0; this.et = 0; this.done = {}; this.ko = 0;
    const A = g.arena; A.ring?.(g.boss.C.ring || 0);
    // the referee, at the edge of the arena, to the left of the way the hero comes in
    const F = g.figs.colref; this.ref = { fig: F, pos: V(-(RING_R - .1), 0, -2.6), an: new Animator(REF, { freq: 1.4, stride: .3, lean: 4 }) }; g.scene.add(F.group); F.group.visible = true; for (const c of F.cloths) c.ready = false; this.sun = parasol(); g.scene.add(this.sun);
    // the closest of the people, standing on the sand round the arena; the rest are up in the stands (world/coliseum.js)
    this.folk = [-2.25, -1.85, -.95, -.55, .55, 1.0, 1.9, 2.3, 2.85, -2.85].map((a, i) => { const c = new Citizen(g, LOOKS[i % LOOKS.length]), r = RING_R + 2.3 + (i % 3) * .7; c.pos.set(Math.sin(a) * r, -DROP, Math.cos(a) * r); c.yaw = Math.atan2(-c.pos.x, -c.pos.z); c.an.play(watch, { t: rand(3), rate: c.k }); c.cheering = 0; return c; });
    this.excite = 0; this.bare();
  }
  /** nothing in the hands of either side */
  bare() {
    const g = this.g, P = g.player; if (!P || this.armed === P && P.kit === this.kit && P.empty) return;
    const K = P.kit; if (K) this.kit = P.kit = { ...K, weapon: choices(P.id, 'weapon').find(k => ITEMS[k].prop === 'bare'), skills: K.skills.map(k => BARRED.skills.includes(k) ? null : k), acc: K.acc.map(k => BARRED.acc.includes(k) ? null : k) };
    P.empty = 1; P.fig.arm('bare'); P.fig.strap?.(null); P.fig.wield?.(0); P.restyle(); P.trail.clear(); this.armed = P;
    // a form may lend a skill that is a weapon: the card already equipped in that slot stays instead
    P.slot = i => { const k = P.form?.slots?.[i]; return k && !BARRED.skills.includes(k) ? k : P.kit?.skills[i] || null; };
  }
  get staged() { return this.g.over === 'exit'; }
  get idle() { return true; } // no second bar under the life of the opponent
  once(k, at, t, fn) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  cheer(k) { this.excite = Math.max(this.excite, k); this.g.arena.cheer?.(k); if (k > .5) { this.g.audio.noise(1.5, .10 + .12 * k, 500, 1100, { Q: .5, a: .35 }); this.g.audio.noise(1.2, .06 * k, 1600, 2400, { Q: 1, a: .3 }); } }
  step(dt) {
    const g = this.g, B = g.boss; if (!this.laid) { this.laid = 1; Object.defineProperties(B, Object.getOwnPropertyDescriptors(BOUT)); }
    this.t += dt; if (g.over) return;
    this.once('rule', .05, this.t, () => { this.ref.an.play(refClips.begin); g.hud.talk('Referee', 'Bare hands. No steel, no shot. Begin!'); g.audio.bell(); this.cheer(.8); });
    this.once('hush', 2.6, this.t, () => g.hud.talk());
    if (B.st === 'broken' && !this.wasBroken) this.cheer(.85); this.wasBroken = B.st === 'broken';
  }
  hit(d, heavy) { if (heavy && d > 30) this.cheer(.55); }
  /** the last blow has landed (Boss.yield) */
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.hud.cine(true); g.hud.talk(); g.audio.music(-1); }
  frame(dt) {
    const g = this.g, P = g.player, t = this.et += dt, on = (k, at, fn) => this.once(k, at, t, fn); P.vel.multiplyScalar(Math.exp(-6 * dt)); P.alt = Math.max(0, P.alt - 9 * dt);
    on('roar', .5, () => this.cheer(1));
    on('stand', 1.4, () => { if (P.st !== 'move') P.toMove(); });
    on('call', 2.0, () => { this.ref.an.play(refClips.point); g.audio.bell(); g.audio.music(4); g.audio.sting('win'); g.hud.talk('Referee', `The winner of the bout: ${({ shinkai: 'Shinkai', thomas: 'Thomas', mikhail: 'Mikhail' })[P.id] || 'the challenger'}!`); this.cheer(1); P.set('win', 'win'); });
    on('again', 3.6, () => this.cheer(1));
    on('quiet', 5.2, () => g.hud.talk());
    return t > 5.4;
  }
  cam() {
    const g = this.g, P = g.player, B = g.boss, t = this.et;
    if (t < 1.9) { const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x); return { pos: B.pos.clone().addScaledVector(d, 2.9).addScaledVector(s, 2.2 - t * .4).setY(1.1), look: B.pos.clone().setY(.9), fov: 46, kp: 6 }; }
    const R = this.ref.pos; if (t < 3.3) return { pos: V(R.x + 3.6, 1.5, R.z + 1.6 - (t - 1.9) * .4), look: V(R.x, 1.55, R.z), fov: 44, kp: 8 };
    // the winner, from the side away from the one on his knees, so that neither stands in the lens
    const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x), u = Math.min(t - 3.3, 2.2); return { pos: P.pos.clone().addScaledVector(s, 3.6 - u * .5).addScaledVector(d, 1.6 + u * .7).setY(1.0), look: P.pos.clone().setY(1.35), fov: 48, kp: 5 };
  }
  next() { return null; }
  card() { const C = this.g.boss.C; return { title: 'The bout is yours', line: `${C.name} bows from one knee, and five arenas are on their feet.`, rows: [] }; }
  render(dt) {
    const g = this.g, R = this.ref, P = g.player, B = g.boss; if (g.state !== 'intro' && g.state !== 'fight' && g.state !== 'end' && g.state !== 'pause') return this.show(false); this.show(true); this.bare();
    // she turns to whoever is in the middle of it
    const at = g.over === 'exit' ? P.pos : V((P.pos.x + B.pos.x) / 2, 0, (P.pos.z + B.pos.z) / 2); R.yaw = turnTo(R.yaw ?? Math.atan2(-R.pos.x, -R.pos.z), Math.atan2(at.x - R.pos.x, at.z - R.pos.z), 3 * dt);
    const F = R.fig; F.rig.pos.copy(R.pos); F.rig.yaw = R.yaw; F.act = false; F.rdt = g.rdt; F.update(dt, R.an.update(dt, 0, 0, 5));
    { const h = F.rig.world('haR'); this.sun.position.copy(h); this.sun.rotation.set(-.10, R.yaw, -.14, 'YXZ'); }
    this.excite = damp(this.excite, 0, .6, dt);
    for (const [i, c] of this.folk.entries()) { const up = this.excite > .25 + (i % 5) * .1; if (up !== !!c.cheering) { c.cheering = up; c.an.play(up ? cheer : watch, { rate: c.k, t: rand(.4) }); c.fig.u.uFace.value = up ? 1 : 0; } c.lag += dt; if (c.lag < .05) continue; const h = Math.min(c.lag, .08); c.lag = 0; c.rig.pos.copy(c.pos); c.rig.yaw = c.yaw; c.fig.act = false; c.fig.rdt = h; c.fig.update(h, c.an.update(h, 0, 0, 5)); }
  }
  show(on) { this.ref.fig.group.visible = this.sun.visible = on; for (const c of this.folk) c.fig.group.visible = on && !this.g.skin; /* in a duel moved to another stage they would stand in its floor */ }
  /** the weapon goes back in his hand */
  dispose() {
    const g = this.g, P = this.armed; this.ref.fig.group.visible = false; g.scene.remove(this.ref.fig.group, this.sun); this.sun.geometry.dispose(); for (const c of this.folk) g.scene.remove(c.fig.group);
    if (!P) return; delete P.slot; P.empty = 0; dress(P.fig, P.id); P.resetKit(); this.armed = null;
  }
}
for (const k in COLISEUM) COLISEUM[k].task = Bout;
