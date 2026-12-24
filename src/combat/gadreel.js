// Gadreel, a fallen angel in a forest that has gone to blood. He is small and very fast, fights with the dagger Azazel gave him and throws dark energy, and the tentacles around the clearing are his: they burst out under the hero, take hold of him,
// and from the second phase on whip in from the trees by themselves. Beaten, he does not stay: the fragment of red meteor he carries throws Shinkai's hand off, answers his sword, and leaves with him (Parting, below).
// Entry in the format of bosses.js, which lays it into BOSSES. Same move format as attacks.js, plus cues: [[time, (boss, game) => ...]].
import { V, clamp, lerp, rand, yawDir, TAU, smooth } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { MINDS } from './mind.js'; import { THEMES } from '../audio/score.js';
import { gadreelClips, GD } from '../anim/gadreelClips.js'; import { gadreelFigure } from '../characters/gadreel.js'; import { Lash, Knot, ROOTS } from '../world/bloodwood.js'; import { LAST } from './last.js';
import * as THREE from 'three'; import { celChar, charUniforms, outlineChar } from '../render/cel.js'; import { prop } from '../characters/props.js'; import { dress } from '../characters/roster.js'; import { Actor } from './angel.js'; import { fightingAs } from './gear.js';
import { Animator, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { playerClips, STANCES, STYLE } from '../anim/playerClips.js';
const X = () => TUNE.gadreel, BLUE = '#3aa0ff', RED = '#ff2a3c', GOLD = '#ffd27a', BLOOD = '#c01226', SULFUR = '#b79a2c';
PAL.gadreel = { a: '#a63cff', b: '#14001f', hot: '#f6dcff', style: 1 };
THEMES.gadreel = { ...THEMES.mamon, bpm: [134, 146, 156], roots: [47, 43, 40, 42, 47, 50, 43, 42], thirds: [3, 4, 3, 3, 3, 4, 4, 3], tune: 'devil', lead: 'organ', chant: 1 };
MINDS.gadreel = { keep: [2.2, 4.2], pace: 4.0, riposte: ['step', 'cuts', 'burst'], slips: .6, charge: ['rush', 'ray', 'step'], whiff: ['rush', 'step', 'cuts'], cast: ['rush', 'step', 'ray'], far: ['rush', 'volley', 'ray', 'step'], wind: ['step', 'burst', 'fall'], corner: ['rush', 'roots', 'cuts'], wary: ['volley', 'ray', 'lash'], kill: ['flurry', 'rush', 'step'], follow: { cuts: ['step', 'burst'], rush: ['cuts', 'flurry'], step: ['flurry', 'burst'], volley: ['rush'], ray: ['rush', 'step'], roots: ['step', 'rush'], lash: ['rush', 'step'], snare: ['volley', 'ray'] }, link: .55 };

/** a knot of tentacles bursts from the floor. The ring shows where */
function spike(g, at, { r = X().spike.r, delay = X().spike.delay, dmg = X().spike.dmg } = {}) {
  const f = g.fx, p = at.clone().setY(0), L = g.arenaR - .6, q = Math.hypot(p.x, p.z); if (q > L) p.multiplyScalar(L / q); f.ring(RED, p, r, r, delay, { w: .12, pow: 1.6 }); f.ring(RED, p, 0, r, delay, { w: .5, pow: .9 }); g.audio.tell(1);
  const H = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < r, step: dt => { const a = H.t; H.t += dt; if (a < delay && H.t >= delay) { const n = r > 1.1 ? 4 : 3; for (let i = 0; i < n; i++) { const b = i / n * TAU + rand(1), k = i ? .55 * r : 0; f.tentacle(p.clone().add(V(Math.sin(b) * k, 0, Math.cos(b) * k)), i ? rand(.8, 1.3) : 1.8, i ? .13 : .2, .8, b); } f.chunks(p.clone().setY(.2), 8, 6, '#3a201c'); f.splash(p.clone().setY(.4), 10, 7); f.crack(p, r, 1.6, BLOOD); lights.flash(p.clone().setY(1), '#ff2a30', 8, .25, 1.1); g.audio.splash(.8); g.audio.boom(.3); g.shake(.12); } if (H.t >= delay && !H.done && H.inside(g.player)) { if (g.player.receive({ kind: 'r', dmg, src: p.clone() }) !== 'none') H.done = 1; } return H.t < delay + .09; } });
}
/** one of the big ones at the edge of the clearing rears up, glints and whips at the hero. Parry it and it goes back into him: Gadreel feels it */
export function lash(g, { delay = X().lash.delay } = {}) {
  const T = X().lash, P = g.player, ahead = yawDir(g.camYaw), pool = ROOTS.map((p, i) => [i, p.clone().sub(P.pos).normalize().dot(ahead)]).sort((a, b) => b[1] - a[1]).slice(0, 4).filter(([i]) => !g.haz.some(h => h.lash === i)); if (!pool.length) return;
  const i = pool[Math.random() * pool.length | 0][0], base = ROOTS[i].clone().setY(.2), dir = V(), rear = V(), tip = V(), aim = V(), L = new Lash(g.scene), side = rand(-1.6, 1.6); let locked = 0, told = 0, hit = 0, cut = 0, after = 0; g.audio.noise(delay * .8, .16, 140, 520, { Q: 2, a: delay * .5 });
  const H = g.addHaz({ lash: i, gold: 1, t: 0, delay, inside: Q => !locked || Math.hypot(Q.pos.x - aim.x, Q.pos.z - aim.z) < 1.25,
    step: dt => {
      const t = H.t += dt, Q = g.player; dir.copy(Q.pos).sub(base).setY(0).normalize(); rear.copy(base).addScaledVector(dir, 4.6).add(V(-dir.z * side, 0, dir.x * side)).setY(4.4 + Math.sin(t * 7) * .25);
      if (!told && t > delay - .46) { told = 1; const a = g.fx.glint(rear.clone(), GOLD, 1.5), fn = a.fn; a.fn = (...z) => { fn(...z); z[1].position.copy(tip); }; g.fx.tell(tip.clone(), GOLD, .42, 1.3); g.audio.tell(0); }
      if (t < delay - .16) { const k = smooth(0, .7, t); tip.lerpVectors(base, rear, k).y = lerp(.3, rear.y, k); L.set(base, tip, 2.6 * k, .46 * clamp(t * 3), told, .5); return true; }
      if (!locked) { locked = 1; aim.copy(Q.chest()); rear.copy(tip); g.audio.swing(1); }
      if (t < delay) { tip.lerpVectors(rear, aim, ((t - delay + .16) / .16) ** 2); L.set(base, tip, 2.0, .46, 1, .28); return true; }
      if (!hit) { hit = 1; tip.copy(aim); if (H.inside(Q)) { const res = Q.receive({ kind: 'p', dmg: T.dmg, heavy: 1, src: base.clone().lerp(aim, .85), onParry: () => { cut = 1; H.done = 1; g.fx.sparks(aim, GOLD, 30, 12); const B = g.boss; if (B.hittable) B.damage(T.hurt, T.posture, { quiet: 1 }); g.hud.call('A floresta recua', GOLD, 1); } }); if (res !== 'dodge' && res !== 'none') g.audio.splash(.9); } else { g.fx.chunks(aim.clone().setY(.2), 8, 6, '#3a201c'); g.shake(.1); } }
      after += dt; const k = clamp((after - .08) / (cut ? .3 : .55)); tip.lerpVectors(aim, base, k * k); if (cut) tip.y += Math.sin(k * Math.PI) * 3.5; L.set(base, tip, 2.0 * (1 - k), .46 * (1 - k * .6), 0, cut ? 1.2 : .35); return k < 1;
    }, end: () => L.end() });
}
/** a ring follows the hero; when it shuts, the ground takes hold of him. Dodge as it closes, or tear free */
function snare(B, g) {
  const T = X().snare, f = g.fx, delay = T.delay / B.rate; let done = 0; g.audio.tell(1); g.hud.call('O chão tenta agarrar você', '#ff8a90', 1);
  for (const [r0, r1, w, pw] of [[1.3, 1.3, .12, 1.6], [3.0, .4, .16, 1.5]]) { const o = f.ring(RED, g.player.pos, r0, r1, delay, { w, pow: pw }), fn = o.fn; o.fn = (...a) => { fn(...a); a[1].position.set(g.player.pos.x, .06, g.player.pos.z); }; }
  const H = g.addHaz({ t: 0, delay, inside: () => true, step: dt => {
    H.t += dt; const P = g.player; if (H.t < delay) return B.st === 'attack' && B.aid === 'snare'; if (done === 2) { seize(g, B); return false; }
    if (!done) { const q = P.receive({ kind: 'r', dmg: 0, src: P.pos.clone(), grab: () => { done = 2; } }); if (q === 'dodge' || q === 'none' && H.t > delay + .06) return false; if (q === 'hit') done = 1; } return H.t < delay + .25; } });
}
function seize(g, B) {
  const T = X().snare, P = g.player, f = g.fx, holds = [0, 1, 2].map(i => ({ L: new Lash(g.scene), a: i / 3 * TAU + rand(1) })); let t = 0, k = 0;
  P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.combo = 0; g.combo.reset(); g.duel.shut(); g.input.flush(); g.audio.hurt(); g.audio.splash(1); g.shake(.4); g.input.rumble(.8, .6, 300); P.stats.hits++; B.wait = B.t + T.hold + .5; B.queue = [];
  const free = ok => { if (P.st === 'choked') { P.toMove(); P.inv = .9; } P.hold = 0; if (ok) { f.splash(P.chest(), 16, 8); f.ring(P.pal.a, P.chest(), .3, 3.4, .35, { up: true, face: P.toBoss(), w: .16 }); g.audio.break_(); g.shake(.4); g.hud.call('Você se soltou', P.pal.a); } };
  g.addHaz({ friendly: 1, step: dt => {
    if (P !== g.player || P.st !== 'choked') return false; if (g.over || B.st === 'phase' || B.st === 'broken' || B.dead) { free(1); return false; } t += dt; const n = P.chest(); P.hp = Math.max(1, P.hp - T.drain * g.diff.dmg * dt);
    holds.forEach(({ L, a }, i) => { const from = P.pos.clone().add(V(Math.sin(a) * 1.5, -.1, Math.cos(a) * 1.5)), grab = clamp(t * 5), to = P.pos.clone().add(V(Math.sin(a + 3.6) * .28, .5 + i * .38, Math.cos(a + 3.6) * .28)); L.set(from, from.clone().lerp(to, grab), .9 + .1 * Math.sin(t * 12 + i), .17, 0, .06 + P.shakeT); });
    if (Math.random() < dt * 14) f.splash(n, 1, 2); for (const a of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(a, .12)) { g.input.consume(a); k += T.tap; P.shakeT = .08; g.audio.noise(.06, .12, 900, 1600); }
    if (g.input.buffered('assist0', .12) && g.duel.partners.length && g.duel.cool.a0 <= 0) { g.input.consume('assist0'); free(1); g.duel.assist(0); return false; } k = Math.max(0, k - .2 * dt); P.hold = k; if (k >= 1) { free(1); return false; } if (t > T.hold) { free(0); P.inv = 0; P.takeHit({ dmg: T.dmg, heavy: 1, src: P.pos.clone().add(yawDir(P.yaw)) }); return false; } return true; },
    end: () => { holds.forEach(h => h.L.end()); if (P.st === 'choked') P.toMove(); P.hold = 0; } });
}
/** a ring of them around the hero, and then one in the middle of it: stand, then leave */
function cage(B, g) { const c = g.player.pos.clone(), T = X().cage; g.hud.call('Parado, depois saia', '#ff8a90', 1); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; spike(g, c.clone().add(V(Math.sin(a) * T.ring, 0, Math.cos(a) * T.ring)), { r: T.r, delay: T.delay }); } spike(g, c, { r: T.core, delay: T.delay + T.after }); }
const roots = (B, g) => { const P = g.player, D = X().spike.delay; spike(g, P.pos.clone().addScaledVector(P.vel, D * .8)); if (B.phase) for (const s of [-1, 1]) { const f = yawDir(B.yaw); spike(g, P.pos.clone().add(V(f.z * s * 2.6, 0, -f.x * s * 2.6)), { r: 1.0, delay: D + .14 }); } };
const whip = (B, g) => { lash(g); if (B.phase === 2) lash(g, { delay: X().lash.delay + .3 }); };

/** a line of dark energy from his hand through where the hero stands; in the last phase, three in a fan */
function ray(B, g) { const R = X().ray, yaw = B.toPlayer(); B.yaw = yaw; g.audio.tell(1); for (const off of B.phase === 2 ? [-.34, 0, .34] : [0]) g.lane(B.pos.clone().addScaledVector(yawDir(yaw + off), 16.6), yaw + off, R.w, R.delay, R.dmg); }

const arc = (r = 2.8, a = 78) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.1, 90) };
const near = (a, stop = 1.6, v = 15) => a.map(([x, y]) => [x, y, stop, v]);
export const GADREEL_ATTACKS = {
  cuts: { hits: [h('kesa', .52, 9), h('gyaku', .76, 10), h('kiri', 1.36, 18, fin)], moves: near([[.26, .52], [.56, .76], [1.0, 1.36]]), range: [0, 6.5], w: [3, 2.2, 2] },
  rush: { hits: [h('a5', .70, 17, { ...fin, s: arc(3.3, 55) })], moves: [[.50, .70, 1.5, 90]], range: [3.5, 30], w: [3.4, 2.6, 2.4], dash: 1 },
  flurry: { hits: [h('dou', .50, 6), h('gyaku', .68, 6), h('kesa', .86, 6), h('dou', 1.04, 7), h('kiri', 1.62, 20, fin)], moves: near([[.24, .5], [.54, .68], [.72, .86], [.9, 1.04], [1.28, 1.62]]), range: [0, 7], w: [1.4, 2.8, 2.8] },
  step: { hits: [h('kesa', .64, 11), h('a5', 1.18, 18, fin)], blinks: [.30, .86], moves: near([[.46, .64], [1.0, 1.18]], 1.6, 18), range: [0, 30], w: [1.8, 2.4, 2.8] },
  // dark energy
  volley: { hits: [], proj: [{ t: .56, n: 'kesa' }, { t: .76, n: 'gyaku' }, { t: .96, n: 'dou' }, { t: 1.34, n: 'kiri', big: 1 }], range: [4.5, 30], w: [2.6, 2.2, 1.8], v: 19 },
  burst: { hits: [{ t: .96, kind: 'r', dmg: 20, s: { type: 'circle', r: 3.4 }, heavy: 1 }], rings: [{ t: .98, v: 11, max: 17, p3: 1 }], range: [0, 5], w: [1.6, 2, 2], tellAt: .2 },
  ray: { hits: [], cues: [[.30, ray]], range: [4, 30], w: [2.4, 2.2, 2.2] },
  // the forest
  fall: { hits: [{ t: 1.10, kind: 'r', dmg: 22, s: { type: 'circle', r: 3.2 }, heavy: 1, thorns: 1 }], leap: [.34, 1.10], rings: [{ t: 1.12, v: 10, max: 17, p3: 1 }], range: [3, 30], w: [1.0, 1.2, 1.2], tellAt: .24 },
  roots: { hits: [], cues: [.66, 1.12, 1.58].map(t => [t, roots]), range: [3.5, 30], w: [1.8, 1.4, 1.4] },
  lash: { hits: [], cues: [[.60, whip], [1.26, whip]], range: [3, 30], w: [1.8, 1.2, 1.2] },
  snare: { hits: [], cues: [[.20, snare]], range: [2.5, 30], w: [0, 1.4, 1.2] },
  cage: { hits: [], cues: [[.50, cage]], range: [0, 30], w: [0, 0, 1.8] },
};

/** The fight around him. From the second phase on the forest strikes on its own, and it feeds him: hearts of roots come up in the clearing and while any of them beats he heals.
 *  Cut them all and the healing stops, his guard goes, and the wood needs a while to grow them back. He cannot fall while one of them is alive. When he does, the task ends the story (won, frame, card) */
export class Thicket {
  constructor(g) { this.g = g; this.state = 'close'; this.label = 'Regeneração'; this.k = 0; this.wild = 5; this.t = 0; this.fume = 0; this.knots = []; this.dry = 2.5; this.done = {}; this.out = null; this.staged = false; g.boss.fig.steel?.(true); }
  /** no bar until the forest starts to feed him */
  get idle() { return !this.g.boss.phase || !!this.out; }
  /** where the bot and the hero are wanted: the nearest heart */
  get goal() { const P = this.g.player.pos; let best = null, d = 1e9; for (const k of this.knots) { const q = k.p.distanceTo(P); if (q < d) { d = q; best = k; } } return best && { p: best.p, first: 1 }; }
  once(k, at, fn, t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  sprout() {
    const g = this.g, P = g.player, H = X().heal, a0 = rand(TAU); let n = 0;
    for (let i = 0; i < H.n; i++) { let a = a0 + i / H.n * TAU, p = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(H.at); if (p.distanceTo(P.pos) < 3) p = V(Math.sin(a + .7), 0, Math.cos(a + .7)).multiplyScalar(H.at); const k = new Knot(g.scene, p); k.hp = H.hp; k.hit = (Q, dmg, heavy) => this.cut(k, heavy); g.things.add(Object.assign(k, { r: .7, y: 1.0, first: 1 })); this.knots.push(k); g.fx.splash(p.clone().setY(.5), 22, 8); g.fx.chunks(p.clone().setY(.2), 10, 6, '#3a201c'); g.fx.crack(p, 1.8, 2, BLOOD); n++; }
    g.audio.splash(1.2); g.audio.boom(.5); g.shake(.3); g.arena.surge = 1; g.hud.call('A floresta o alimenta. Corte as raízes', '#ff8a90'); if (!this.told) { this.told = 1; g.hud.talk('Gadreel', 'Corte o quanto quiser. A mata me mantém inteiro.'); this.quiet = this.t + 4; }
  }
  /** a blow on a heart: heavy ones count double */
  cut(k, heavy) {
    const g = this.g, B = g.boss, H = X().heal; if (!this.knots.includes(k)) return; k.hp -= heavy ? 2 : 1; k.shake = .25; g.audio.splash(.7); g.fx.splash(k.core.position, 12, 7); if (k.hp > 0) return;
    this.knots.splice(this.knots.indexOf(k), 1); g.things.drop(k); const p = k.core.position.clone(); g.fx.splash(p, 40, 10); g.fx.ring(GOLD, p, .3, 2.6, .35, { up: true, face: g.player.toBoss(), w: .2 }); lights.flash(p, '#ff6040', 14, .4, 1.4); k.end(); g.audio.break_(); g.shake(.35); g.hitstop(.08);
    if (B.hittable) B.damage(H.hurt, 0, { quiet: 1 });
    if (this.knots.length) return g.hud.call(this.knots.length > 1 ? 'Faltam duas' : 'Falta uma', GOLD, 1);
    this.dry = H.dry; this.warned = 0; g.hud.call('Separado da floresta', GOLD); if (B.hittable && !['broken', 'exec', 'execDown', 'phase'].includes(B.st)) B.breakGuard();
  }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (g.over) return; this.t += dt; const H = X().heal;
    this.once('a', 1.4, () => g.hud.talk('Gadreel', 'Sente esse cheiro? É tudo que sobrou do céu em mim.'), this.t); this.once('b', 5.4, () => g.hud.talk(), this.t); if (this.quiet && this.t > this.quiet) { this.quiet = 0; g.hud.talk(); }
    if ((this.fume -= dt) <= 0 && !B.gone && !B.dead) { this.fume = .07; g.fx.add.emit({ p: B.pos.clone().add(V(rand(-.5, .5), rand(.05, .5), rand(-.5, .5))), v: V(rand(-.2, .2), rand(.5, 1.1), rand(-.2, .2)), life: rand(.7, 1.3), s: rand(.025, .06), c: SULFUR, pow: 1.3, g: -.4 }); }
    const n = this.knots.length; this.state = n ? 'close' : 'run'; this.k = n ? n / H.n : clamp(1 - this.dry / H.dry); this.text = n ? (n > 1 ? `Corte ${n} raízes` : 'Corte 1 raiz') : 'Separado';
    if (!B.phase || g.cine || g.last.on) return;
    if (B.lasted) { this.clear(); return; } /* after the last breath nothing feeds him any more */
    if (!n && B.st !== 'phase' && (this.dry -= dt) <= 0) this.sprout();
    if (n && !['phase', 'broken', 'exec', 'execDown', 'yield', 'dying'].includes(B.st)) { const top = B.T.steps[B.phase - 1] * B.maxHp; if (B.hp < top) { B.hp = Math.min(top, B.hp + H.rate * n * dt); B.hpGhost = Math.max(B.hpGhost, B.hp); if (Math.random() < dt * 9) g.fx.add.emit({ p: B.rig.world('chest').add(V(rand(-.4, .4), rand(-.6, .5), rand(-.4, .4))), v: V(0, rand(.6, 1.4), 0), life: .7, s: .07, c: '#ff3040', pow: 2, g: -1 }); } }
    if (P.st === 'choked' || ['phase', 'exec', 'broken', 'kneel', 'yield', 'dying'].includes(B.st)) return; if ((this.wild -= dt) > 0) return;
    const [a, b] = X().wild[B.phase - 1]; this.wild = rand(a, b); lash(g);
  }
  render(dt) {
    this.scene?.z.render(dt); if (this.out || !this.knots.length) return; const B = this.g.boss; const chest = B.rig.world('chest'); for (const k of this.knots) k.update(dt, chest, k.hp);
  }
  clear() { for (const k of this.knots) { this.g.things.drop(k); k.end(); } this.knots = []; }
  dispose() { this.clear(); this.scene?.dispose(); this.scene = null; this.g.boss?.fig.steel?.(true); }
  resume() { this.done.a = this.done.b = 1; this.wild = 4; this.dry = 3; }
  hit() { }
  /** he is on his knees, but not finished: the fragment throws Shinkai's hand off, answers his sword, and Gadreel takes it into the trees (the master's ending) */
  won() {
    const g = this.g; this.clear(); this.out = 'end'; this.et = 0; this.staged = true; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.hud.talk(); g.audio.music(-1); g.hud.cine(true); document.querySelector('#hud').classList.remove('on'); this.scene = new Parting(g);
  }
  frame(dt) { this.et += dt; return this.scene.step(dt); }
  next() { return null; }
  card() { return { title: 'Gadreel foge', line: GONE }; }
  cam() { return this.scene.cam(); }
}
const GONE = 'O fragmento de meteoro repele a mão de Shinkai e responde ao sabre dele. Gadreel some entre as árvores e leva a pedra vermelha.';

/** the fragment of red meteor, in the world: the model of props.js, held where it is put */
class Shard {
  constructor(scene) {
    const geo = prop('fragmento').geo, u = charUniforms(); this.m = new THREE.Group(); this.m.add(new THREE.Mesh(geo, celChar(u)), new THREE.Mesh(geo, outlineChar({ ...u, uOut: { value: .0045 } }))); this.m.children[0].layers.enable(2); this.m.visible = false; scene.add(this.m); this.u = u;
  }
  end() { this.m.removeFromParent(); this.m.children.forEach(c => c.material.dispose()); }
}

/** the blue that runs over the blade: two shells of light along it, as long as it is */
class Glow {
  constructor(scene) { this.m = [[.024, .9], [.065, .32]].map(([r, a]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10, 1), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData.a = a; m.visible = false; scene.add(m); return m; }); }
  set(a, b, k) { const d = b.clone().sub(a), L = d.length(); for (const m of this.m) { m.visible = k > .01; if (!m.visible || L < .01) continue; m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().divideScalar(L)); m.scale.set(1, L, 1); m.material.opacity = m.userData.a * k; } }
  end() { for (const m of this.m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
}

/** Shinkai's two gestures: the free hand out to take it, and the blade held up before him */
const gesture = (stance, p, T = 9) => clip(stance, [K(0, {}), K(.45, p), K(T, p)], { blend: .12 });

/** The scene after the fight. Shinkai is in it whoever fought: as an actor over his own figure, and if he is the player the player stops drawing himself until the scene is let go */
class Parting {
  constructor(g) {
    this.g = g; this.t = 0; this.done = {}; const B = g.boss, P = g.player;
    // the line they stand on: from Gadreel towards the middle of the clearing, so that nobody ends up in the trees
    const d = V(-B.pos.x, 0, -B.pos.z); if (d.length() < 2.5) d.copy(P.pos).sub(B.pos).setY(0); if (d.lengthSq() < .01) d.set(0, 0, 1); this.d = d.normalize(); this.s = V(-d.z, 0, d.x); this.at = B.pos.clone().setY(0);
    this.mine = P.id === 'shinkai'; const fig = g.figs.shinkai; this.swapped = fig.bare || fig.worn; if (this.swapped) fig.arm(); const mv = this.swapped ? 'katana' : fightingAs('shinkai').moves;
    this.z = new Actor(g, 'shinkai', STANCES[mv], STYLE[mv]); this.clips = playerClips(mv, 'shinkai'); const G_ = STANCES[mv];
    this.reach = gesture(G_, { arm: 1, two: 0, L: [.04, 1.02, .66], fL: 0, R: [-.42, .84, .14], w: [-.3, -.6, .74], h: [0, .80, .12], s: [12, -10, 0] });
    this.raise = gesture(G_, { arm: 1, two: 0, R: [-.08, 1.24, .56], w: [.14, .86, .49], L: [.40, 1.05, .10], fL: .6, h: [0, .80, .02], s: [2, 6, 0], RF: [-.18, 0, -.24, -24, 0], LF: [.16, 0, .26, 8, 0] });
    this.z.put(this.spot(3.1), this.yawTo(-1)); this.z.fig.group.visible = true;
    if (this.mine) { P.render = () => { }; } else { if (P.st !== 'move') P.toMove(); P.pos.copy(this.spot(3.4, 2.5)); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); P.vel.set(0, 0, 0); }
    this.shard = new Shard(g.scene); this.edge = new Glow(g.scene); this.way = ROOTS.reduce((a, q) => q.clone().sub(this.at).normalize().dot(this.d) < a.clone().sub(this.at).normalize().dot(this.d) ? q : a).clone().setY(0);
    this.glow = 0; this.hum = 0; this.beat = 0;
  }
  /** a place k metres along the line from Gadreel, side to the side of it */
  spot(k, side = 0) { return this.at.clone().addScaledVector(this.d, k).addScaledVector(this.s, side).clampLength(0, this.g.arenaR - .6); }
  yawTo(k) { return Math.atan2(this.d.x * k, this.d.z * k); }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** where the stone is: in his free hand */
  stone(o = V()) { return this.g.boss.rig.world('haL', o).add(V(0, .12, 0)); }
  /** a point of the blade, k from the guard (0) to the point (1) */
  blade(k) { const w = this.z.fig.w; return V(0, lerp(w.y0, w.y1, k), 0).applyMatrix4(this.z.rig.weapon.m); }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player, Z = this.z, f = g.fx, t = this.t += dt; if (!this.mine) P.vel.set(0, 0, 0); g.cine = true; g.lock = false; g.combo.reset(); B.fig.u.uDissolve.value = 0; Z.vel.set(0, 0, 0); if (!this.from) B.vel.set(0, 0, 0); /* he stays where the last blow left him */
    this.once('face', .1, () => { B.yaw = this.yawTo(1); });
    this.once('show', 1.4, () => { this.shard.m.visible = true; const p = this.stone(); f.ring(RED, p, .1, 1.3, .4, { up: true, face: this.d, w: .2 }); lights.flash(p, '#ff2020', 12, .6, 2); g.audio.bell(); });
    this.once('ask', 1.7, () => g.hud.talk('Gadreel', 'Ele disse que, com isto, teriam de me aceitar de volta.'));
    // Shinkai walks up and puts his hand out
    if (t > 3.4 && t < 4.7) { const to = this.spot(1.05), u = smooth(3.4, 4.7, t), p = this.spot(3.1).lerp(to, u); Z.vel.copy(p).sub(Z.pos).divideScalar(Math.max(dt, 1e-3)); Z.pos.copy(p); }
    this.once('hush', 3.6, () => g.hud.talk()); this.once('reach', 4.6, () => Z.an.play(this.reach));
    this.once('repel', 5.4, () => {
      const p = this.stone(); Z.an.play(this.clips.hurt); this.glow = 2.2; f.ring(RED, p, .1, 2.6, .35, { up: true, face: this.d, w: .22 }); f.star(p, '#ffb0a0', 1.8, .2, 3); f.sparks(p, RED, 44, 10, { life: .6 }); f.bolt(p, Z.rig.world('haL'), RED, .06, .25, .8); lights.flash(p, '#ff2030', 22, .6, 2); g.audio.break_(); g.audio.boom(.5); g.shake(.55); g.impact(.6, '#ffd0c8', p); g.hud.call('O fragmento repele a mão', '#ff8a90', 1);
    });
    if (t > 5.4 && t < 6.1) { const p = this.spot(lerp(1.05, 2.4, smooth(5.4, 6.0, t))); Z.pos.copy(p); }
    // and the sword answers it
    this.once('raise', 6.4, () => Z.an.play(this.raise));
    this.once('answer', 6.8, () => { const p = this.blade(.6); f.glint(p, BLUE, 1.8); lights.flash(p, BLUE, 16, .7, 2); g.audio.bell(); g.hud.call('O sabre de Shinkai responde', BLUE, 1); });
    const hum = this.hum = smooth(6.6, 7.4, t) * (1 - smooth(10.0, 10.6, t)), W = Z.fig.uW; if (W) W.uAura.value.set(BLUE).multiplyScalar(hum * (1.1 + .35 * Math.sin(t * 14))); this.edge.set(this.blade(0), this.blade(1), hum * (.85 + .15 * Math.sin(t * 14)));
    if (hum > 0) {
      if (Math.random() < dt * 40) { const p = this.blade(rand(.1, 1)); f.add.emit({ p, v: V(rand(-.3, .3), rand(.1, .7), rand(-.3, .3)), life: rand(.3, .7), s: rand(.03, .06), c: BLUE, pow: 2.6 }); }
      if ((this.beat -= dt) <= 0 && t < 9.9) { this.beat = .62; this.glow = 1.3; const a = this.stone(), b = this.blade(.65), face = b.clone().sub(a); f.ring(RED, a, .1, .9, .4, { up: true, face, w: .16 }); f.ring(BLUE, b, .1, .9, .4, { up: true, face, w: .16 }); f.bolt(a, b, RED, .03, .18, .9); f.bolt(b, a, BLUE, .03, .18, .9); lights.flash(b, BLUE, 9, .35, 1.4); g.audio.tone(330, 660, .45, .2, 'triangle', { wet: .6 }); g.audio.tone(220, 165, .45, .16, 'sine', { wet: .6 }); g.shake(.08); }
    }
    // the stone: red all along, brighter when it is answered
    this.glow = Math.max(0, this.glow - dt * 2.2); if (this.shard.m.visible) { const p = this.stone(); this.shard.m.position.copy(p); this.shard.m.rotation.set(.12, t * .7, .08); this.shard.m.scale.setScalar(1 + .06 * this.glow); this.shard.u.uFlashCol.value.set('#ff3020'); this.shard.u.uFlash.value = .10 + .08 * Math.sin(t * 6) + .25 * this.glow; if (Math.random() < dt * (10 + 30 * this.glow)) f.add.emit({ p: p.clone().add(V(rand(-.1, .1), rand(-.2, .2), rand(-.1, .1))), v: V(rand(-.2, .2), rand(.2, .8), rand(-.2, .2)), life: rand(.3, .8), s: rand(.025, .05), c: '#ff3a20', pow: 2.4 }); }
    // he mends, gets up, and the trees take him
    this.once('mend', 9.2, () => { g.hud.talk(); f.splash(B.rig.world('chest'), 18, 6); g.audio.splash(1); g.arena.surge = 1; B.set('idle'); B.an.stop(.5); });
    this.once('turn', 10.2, () => { this.from = B.pos.clone(); B.yaw = Math.atan2(this.way.x - B.pos.x, this.way.z - B.pos.z); g.audio.vanish(); this.lash = new Lash(g.scene); });
    if (this.from && !B.gone) { const u = smooth(10.3, 11.7, t) ** 2, p = this.from.clone().lerp(this.way, u); B.vel.copy(p).sub(B.pos).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 8); B.pos.copy(p); B.pos.y = 0; if (u > 0 && Math.random() < dt * 30) { B.fig.ghost('#a63cff', .3); f.puff(B.pos.clone().setY(.3), '#3a0610', 1, .6, 1, .6); } }
    if (this.lash) { const u = clamp((t - 10.2) / .7), c = B.pos.clone().setY(.9); if (!B.gone) this.lash.set(this.way.clone().setY(.3), this.way.clone().setY(.3).lerp(c, u), 1.8, .34, 0, .1); }
    this.once('gone', 11.8, () => { const p = B.pos.clone().setY(.9); B.gone = true; this.shard.m.visible = false; this.lash.end(); this.lash = null; f.splash(p, 40, 10); f.chunks(p.clone().setY(.2), 10, 6, '#3a201c'); g.audio.splash(1.2); g.shake(.25); });
    this.once('dark', 13.2, () => g.hud.dark(true)); return t > 14;
  }
  cam() {
    const g = this.g, t = this.t, d = this.d, s = this.s, at = (k, side, y) => this.at.clone().addScaledVector(d, k).addScaledVector(s, side).setY(y);
    if (t < 3.4) return { pos: at(3.0 - t * .12, .9, 1.1), look: at(0, 0, .95), fov: 40, kp: t < .1 ? 60 : 4 };
    if (t < 6.4) return { pos: at(1.2, 3.6, 1.3), look: at(1.0, 0, 1.0), fov: 40, kp: 6 };
    if (t < 10.2) return { pos: at(1.3, -3.4 + (t - 6.4) * .12, 1.25), look: at(1.15, 0, 1.05), fov: 42, kp: t < 6.5 ? 60 : 5 };
    return { pos: at(5.0, -1.4, 2.2), look: g.boss.pos.clone().setY(1.0), fov: 46, kp: 3 };
  }
  /** back to how things were: a retry, the menu or the next battle */
  dispose() { const g = this.g, fig = this.z.fig; this.shard.end(); this.edge.end(); this.lash?.end(); if (this.mine) delete g.player.render; else { this.z.hide(); } fig.uW?.uAura.value.setRGB(0, 0, 0); if (this.swapped) dress(fig, 'shinkai'); }
}

/** he cannot fall while the forest holds him up; and when he does, he stays where he fell */
const OWN = {
  lastHold(end) { const T = this.g.task; if (T?.knots?.length) { this.hp = end + 1; if (!T.warned) { T.warned = 1; this.g.hud.call('A floresta o mantém de pé. Corte as raízes', '#ff8a90'); } return true; } if (!this.g.last.wants(this)) return false; this.hp = end + 1; this.lasted = 1; return true; },
  leave() { },
};
/** the last breath (combat/last.js): the cage, the dark, the trees from both sides, and then himself */
LAST.gadreel = { who: 'Gadreel', name: 'Nada Sobrou do Céu', sub: 'Ele devolve tudo', say: 'Se não vão abrir o portão, não saio daqui sozinho.', clip: 'cage', time: 7.8,
  run(L, B, g) {
    g.task.clear(); L.at(.2, () => cage(B, g)); L.at(2.2, () => ray(B, g)); L.at(3.3, () => lash(g)); L.at(3.6, () => lash(g, { delay: 1.5 })); L.at(4.5, () => ray(B, g));
    L.at(5.8, () => { g.hud.call('Apare', GOLD, 1); L.blow('rush', 0, 1.1, { fin: 1, dmg: 22, r: 4 }); });
  } };

/** the dummy stance is not needed: every clip is his own */
export const GADREEL = {
  gadreel: {
    battle: 1, name: 'Gadreel', focus: [.52, .15], figure: gadreelFigure, extras: ['shinkai'], own: OWN, goal: 'Separe-o da floresta', blade: 1, task: Thicket, attacks: GADREEL_ATTACKS, clips: gadreelClips, stance: GD, style: { freq: 1.9, stride: .36, lean: 13 }, tune: TUNE.gadreel, opener: [[], ['lash', 'snare'], ['cage', 'flurry']], special: 'cage', fallback: 'rush', counter: ['step', 'burst', 'step'], aura: [.65, .12, 1.1], glow: .12, warm: '#e2b4ff', eye: 1.45, arena: 'bloodwood',
    title: 'Gadreel', vs: '#2a0a3a', phases: [['Ele guardou o presente', 'Gadreel'], ['A floresta responde a ele', 'O Matagal Vermelho'], ['Nenhum céu o aceita de volta', 'Caído']], win: ['Gadreel foge', GONE], lose: ['Levado pela mata', ['O dourado se apara: o último corte de uma sequência o deixa aberto. Círculos vermelhos, não.', 'Um tentáculo das árvores brilha antes de atacar. Apare e Gadreel sente. Linhas escuras no chão queimam logo depois.', 'As raízes na clareira o alimentam. Corte todas, golpes pesados valem por dois, e a guarda dele cai. Ele não cai enquanto uma pulsar.']],
  },
};
