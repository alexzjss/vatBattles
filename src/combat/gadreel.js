// Gadreel, a fallen angel in a forest that has gone to blood. He is small and very fast, fights with the dagger Azazel gave him and throws dark energy, and the tentacles around the clearing are his: they burst out under the hero, take hold of him,
// and from the second phase on whip in from the trees by themselves. Entry in the format of bosses.js, which lays it into BOSSES. Same move format as attacks.js, plus cues: [[time, (boss, game) => ...]].
import { V, clamp, lerp, rand, yawDir, TAU, smooth } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { MINDS } from './mind.js'; import { THEMES } from '../audio/score.js';
import { gadreelClips, GD } from '../anim/gadreelClips.js'; import { gadreelFigure } from '../characters/gadreel.js'; import { Lash, Knot, ROOTS } from '../world/bloodwood.js'; import { LAST } from './last.js';
const X = () => TUNE.gadreel, RED = '#ff2a3c', GOLD = '#ffd27a', BLOOD = '#c01226', SULFUR = '#b79a2c';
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
      if (!hit) { hit = 1; tip.copy(aim); if (H.inside(Q)) { const res = Q.receive({ kind: 'p', dmg: T.dmg, heavy: 1, src: base.clone().lerp(aim, .85), onParry: () => { cut = 1; H.done = 1; g.fx.sparks(aim, GOLD, 30, 12); const B = g.boss; if (B.hittable) B.damage(T.hurt, T.posture, { quiet: 1 }); g.hud.call('The forest recoils', GOLD, 1); } }); if (res !== 'dodge' && res !== 'none') g.audio.splash(.9); } else { g.fx.chunks(aim.clone().setY(.2), 8, 6, '#3a201c'); g.shake(.1); } }
      after += dt; const k = clamp((after - .08) / (cut ? .3 : .55)); tip.lerpVectors(aim, base, k * k); if (cut) tip.y += Math.sin(k * Math.PI) * 3.5; L.set(base, tip, 2.0 * (1 - k), .46 * (1 - k * .6), 0, cut ? 1.2 : .35); return k < 1;
    }, end: () => L.end() });
}
/** a ring follows the hero; when it shuts, the ground takes hold of him. Dodge as it closes, or tear free */
function snare(B, g) {
  const T = X().snare, f = g.fx, delay = T.delay / B.rate; let done = 0; g.audio.tell(1); g.hud.call('The ground reaches for you', '#ff8a90', 1);
  for (const [r0, r1, w, pw] of [[1.3, 1.3, .12, 1.6], [3.0, .4, .16, 1.5]]) { const o = f.ring(RED, g.player.pos, r0, r1, delay, { w, pow: pw }), fn = o.fn; o.fn = (...a) => { fn(...a); a[1].position.set(g.player.pos.x, .06, g.player.pos.z); }; }
  const H = g.addHaz({ t: 0, delay, inside: () => true, step: dt => {
    H.t += dt; const P = g.player; if (H.t < delay) return B.st === 'attack' && B.aid === 'snare'; if (done === 2) { seize(g, B); return false; }
    if (!done) { const q = P.receive({ kind: 'r', dmg: 0, src: P.pos.clone(), grab: () => { done = 2; } }); if (q === 'dodge' || q === 'none' && H.t > delay + .06) return false; if (q === 'hit') done = 1; } return H.t < delay + .25; } });
}
function seize(g, B) {
  const T = X().snare, P = g.player, f = g.fx, holds = [0, 1, 2].map(i => ({ L: new Lash(g.scene), a: i / 3 * TAU + rand(1) })); let t = 0, k = 0;
  P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.combo = 0; g.combo.reset(); g.duel.shut(); g.input.flush(); g.audio.hurt(); g.audio.splash(1); g.shake(.4); g.input.rumble(.8, .6, 300); P.stats.hits++; B.wait = B.t + T.hold + .5; B.queue = [];
  const free = ok => { if (P.st === 'choked') { P.toMove(); P.inv = .9; } P.hold = 0; if (ok) { f.splash(P.chest(), 16, 8); f.ring(P.pal.a, P.chest(), .3, 3.4, .35, { up: true, face: P.toBoss(), w: .16 }); g.audio.break_(); g.shake(.4); g.hud.call('Broke free', P.pal.a); } };
  g.addHaz({ friendly: 1, step: dt => {
    if (P !== g.player || P.st !== 'choked') return false; if (g.over || B.st === 'phase' || B.st === 'broken' || B.dead) { free(1); return false; } t += dt; const n = P.chest(); P.hp = Math.max(1, P.hp - T.drain * g.diff.dmg * dt);
    holds.forEach(({ L, a }, i) => { const from = P.pos.clone().add(V(Math.sin(a) * 1.5, -.1, Math.cos(a) * 1.5)), grab = clamp(t * 5), to = P.pos.clone().add(V(Math.sin(a + 3.6) * .28, .5 + i * .38, Math.cos(a + 3.6) * .28)); L.set(from, from.clone().lerp(to, grab), .9 + .1 * Math.sin(t * 12 + i), .17, 0, .06 + P.shakeT); });
    if (Math.random() < dt * 14) f.splash(n, 1, 2); for (const a of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(a, .12)) { g.input.consume(a); k += T.tap; P.shakeT = .08; g.audio.noise(.06, .12, 900, 1600); }
    if (g.input.buffered('assist0', .12) && g.duel.partners.length && g.duel.cool.a0 <= 0) { g.input.consume('assist0'); free(1); g.duel.assist(0); return false; } k = Math.max(0, k - .2 * dt); P.hold = k; if (k >= 1) { free(1); return false; } if (t > T.hold) { free(0); P.inv = 0; P.takeHit({ dmg: T.dmg, heavy: 1, src: P.pos.clone().add(yawDir(P.yaw)) }); return false; } return true; },
    end: () => { holds.forEach(h => h.L.end()); if (P.st === 'choked') P.toMove(); P.hold = 0; } });
}
/** a ring of them around the hero, and then one in the middle of it: stand, then leave */
function cage(B, g) { const c = g.player.pos.clone(), T = X().cage; g.hud.call('Stand, then get out', '#ff8a90', 1); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; spike(g, c.clone().add(V(Math.sin(a) * T.ring, 0, Math.cos(a) * T.ring)), { r: T.r, delay: T.delay }); } spike(g, c, { r: T.core, delay: T.delay + T.after }); }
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
  constructor(g) { this.g = g; this.state = 'close'; this.label = 'Regeneration'; this.k = 0; this.wild = 5; this.t = 0; this.fume = 0; this.knots = []; this.dry = 2.5; this.done = {}; this.out = null; this.staged = false; g.boss.fig.steel?.(true); }
  /** no bar until the forest starts to feed him */
  get idle() { return !this.g.boss.phase || !!this.out; }
  /** where the bot and the hero are wanted: the nearest heart */
  get goal() { const P = this.g.player.pos; let best = null, d = 1e9; for (const k of this.knots) { const q = k.p.distanceTo(P); if (q < d) { d = q; best = k; } } return best && { p: best.p, first: 1 }; }
  once(k, at, fn, t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  sprout() {
    const g = this.g, P = g.player, H = X().heal, a0 = rand(TAU); let n = 0;
    for (let i = 0; i < H.n; i++) { let a = a0 + i / H.n * TAU, p = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(H.at); if (p.distanceTo(P.pos) < 3) p = V(Math.sin(a + .7), 0, Math.cos(a + .7)).multiplyScalar(H.at); const k = new Knot(g.scene, p); k.hp = H.hp; k.hit = (Q, dmg, heavy) => this.cut(k, heavy); g.things.add(Object.assign(k, { r: .7, y: 1.0, first: 1 })); this.knots.push(k); g.fx.splash(p.clone().setY(.5), 22, 8); g.fx.chunks(p.clone().setY(.2), 10, 6, '#3a201c'); g.fx.crack(p, 1.8, 2, BLOOD); n++; }
    g.audio.splash(1.2); g.audio.boom(.5); g.shake(.3); g.arena.surge = 1; g.hud.call('The forest feeds him. Cut the roots', '#ff8a90'); if (!this.told) { this.told = 1; g.hud.talk('Gadreel', 'Cut me all you like. The wood keeps me whole.'); this.quiet = this.t + 4; }
  }
  /** a blow on a heart: heavy ones count double */
  cut(k, heavy) {
    const g = this.g, B = g.boss, H = X().heal; if (!this.knots.includes(k)) return; k.hp -= heavy ? 2 : 1; k.shake = .25; g.audio.splash(.7); g.fx.splash(k.core.position, 12, 7); if (k.hp > 0) return;
    this.knots.splice(this.knots.indexOf(k), 1); g.things.drop(k); const p = k.core.position.clone(); g.fx.splash(p, 40, 10); g.fx.ring(GOLD, p, .3, 2.6, .35, { up: true, face: g.player.toBoss(), w: .2 }); lights.flash(p, '#ff6040', 14, .4, 1.4); k.end(); g.audio.break_(); g.shake(.35); g.hitstop(.08);
    if (B.hittable) B.damage(H.hurt, 0, { quiet: 1 });
    if (this.knots.length) return g.hud.call(this.knots.length > 1 ? 'Two more' : 'One more', GOLD, 1);
    this.dry = H.dry; this.warned = 0; g.hud.call('Cut off from the forest', GOLD); if (B.hittable && !['broken', 'exec', 'execDown', 'phase'].includes(B.st)) B.breakGuard();
  }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (g.over) return; this.t += dt; const H = X().heal;
    this.once('a', 1.4, () => g.hud.talk('Gadreel', 'Do you smell that? It is all that is left of heaven on me.'), this.t); this.once('b', 5.4, () => g.hud.talk(), this.t); if (this.quiet && this.t > this.quiet) { this.quiet = 0; g.hud.talk(); }
    if ((this.fume -= dt) <= 0 && !B.gone && !B.dead) { this.fume = .07; g.fx.add.emit({ p: B.pos.clone().add(V(rand(-.5, .5), rand(.05, .5), rand(-.5, .5))), v: V(rand(-.2, .2), rand(.5, 1.1), rand(-.2, .2)), life: rand(.7, 1.3), s: rand(.025, .06), c: SULFUR, pow: 1.3, g: -.4 }); }
    const n = this.knots.length; this.state = n ? 'close' : 'run'; this.k = n ? n / H.n : clamp(1 - this.dry / H.dry); this.text = n ? (n > 1 ? `Fed by ${n} roots: cut them` : 'Fed by one root: cut it') : 'Cut off';
    if (!B.phase || g.cine || g.last.on) return;
    if (B.lasted) { this.clear(); return; } /* after the last breath nothing feeds him any more */
    if (!n && B.st !== 'phase' && (this.dry -= dt) <= 0) this.sprout();
    if (n && !['phase', 'broken', 'exec', 'execDown', 'yield', 'dying'].includes(B.st)) { const top = B.T.steps[B.phase - 1] * B.maxHp; if (B.hp < top) { B.hp = Math.min(top, B.hp + H.rate * n * dt); B.hpGhost = Math.max(B.hpGhost, B.hp); if (Math.random() < dt * 9) g.fx.add.emit({ p: B.rig.world('chest').add(V(rand(-.4, .4), rand(-.6, .5), rand(-.4, .4))), v: V(0, rand(.6, 1.4), 0), life: .7, s: .07, c: '#ff3040', pow: 2, g: -1 }); } }
    if (P.st === 'choked' || ['phase', 'exec', 'broken', 'kneel', 'yield', 'dying'].includes(B.st)) return; if ((this.wild -= dt) > 0) return;
    const [a, b] = X().wild[B.phase - 1]; this.wild = rand(a, b); lash(g);
  }
  render(dt) {
    if (this.out || !this.knots.length) return; const B = this.g.boss; const chest = B.rig.world('chest'); for (const k of this.knots) k.update(dt, chest, k.hp);
  }
  clear() { for (const k of this.knots) { this.g.things.drop(k); k.end(); } this.knots = []; }
  dispose() { this.clear(); this.g.boss?.fig.steel?.(true); }
  resume() { this.done.a = this.done.b = 1; this.wild = 4; this.dry = 3; }
  hit() { }
  /** he is on his knees: the gift breaks and the wood lets go */
  won() {
    const g = this.g; this.clear(); this.out = 'end'; this.et = 0; this.staged = true; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.hud.talk(); g.audio.music(-1); g.hud.cine(true); document.querySelector('#hud').classList.remove('on'); this.from = g.player.pos.clone().sub(g.boss.pos).setY(0).normalize();
  }
  frame(dt) {
    const g = this.g, B = g.boss, t = this.et += dt, once = (k, at, fn) => this.once('x' + k, at, fn, t);
    once('ask', 1.6, () => g.hud.talk('Gadreel', 'He said that with this they would have to take me back.'));
    once('crack', 4.4, () => { const p = B.rig.world('haR'); B.fig.steel(false); g.hud.talk(); g.fx.glass(p, B.pal, 30, 7); g.fx.star(p, '#ffffff', 2.2, .2); lights.flash(p, B.pal.a, 20, .6, 2); g.audio.glass(1.4); g.audio.break_(); g.shake(.5); g.impact(.8, '#e8d0ff', p); });
    once('loose', 5.4, () => { g.arena.calm = 1; g.audio.bell(); g.audio.vanish(); });
    once('clean', 7.6, () => g.hud.talk('Gadreel', '...Oh. It only smells of rain.'));
    once('dark', 11, () => { g.hud.talk(); g.hud.dark(true); }); return t > 11.8;
  }
  next() { return null; }
  card() { return { title: 'The forest lets go', line: 'The gift of Azazel breaks in his hand. Gadreel stays on his knees, and for the first time in a long while he does not smell of sulfur.' }; }
  cam() {
    const g = this.g, B = g.boss, d = this.from, s = V(-d.z, 0, d.x), t = this.et;
    if (t < 3.6) return { pos: B.pos.clone().addScaledVector(d, 3.0 - t * .12).addScaledVector(s, .9).setY(1.0), look: B.pos.clone().setY(.95), fov: 42, kp: 4 };
    if (t < 5.4) return { pos: B.pos.clone().addScaledVector(d, 1.9).addScaledVector(s, -.9).setY(1.05), look: B.pos.clone().setY(.8), fov: 38, kp: 7 };
    return { pos: B.pos.clone().addScaledVector(d, 5.5 + (t - 5.4) * .8).addScaledVector(s, 1.4).setY(1.4 + (t - 5.4) * .35), look: B.pos.clone().setY(1.6 + (t - 5.4) * .3), fov: 52, kp: 2.2 };
  }
}

/** he cannot fall while the forest holds him up; and when he does, he stays where he fell */
const OWN = {
  lastHold(end) { const T = this.g.task; if (T?.knots?.length) { this.hp = end + 1; if (!T.warned) { T.warned = 1; this.g.hud.call('The forest holds him up. Cut the roots', '#ff8a90'); } return true; } if (!this.g.last.wants(this)) return false; this.hp = end + 1; this.lasted = 1; return true; },
  leave() { },
};
/** the last breath (combat/last.js): the cage, the dark, the trees from both sides, and then himself */
LAST.gadreel = { who: 'Gadreel', name: 'Nothing Left of Heaven', sub: 'He gives everything back', say: 'If they will not open the gate, I will not leave here alone.', clip: 'cage', time: 7.8,
  run(L, B, g) {
    g.task.clear(); L.at(.2, () => cage(B, g)); L.at(2.2, () => ray(B, g)); L.at(3.3, () => lash(g)); L.at(3.6, () => lash(g, { delay: 1.5 })); L.at(4.5, () => ray(B, g));
    L.at(5.8, () => { g.hud.call('Parry', GOLD, 1); L.blow('rush', 0, 1.1, { fin: 1, dmg: 22, r: 4 }); });
  } };

/** the dummy stance is not needed: every clip is his own */
export const GADREEL = {
  gadreel: {
    battle: 1, name: 'Gadreel', focus: [.52, .15], figure: gadreelFigure, own: OWN, goal: 'Cut him off from the forest', blade: 1, task: Thicket, attacks: GADREEL_ATTACKS, clips: gadreelClips, stance: GD, style: { freq: 1.9, stride: .36, lean: 13 }, tune: TUNE.gadreel, opener: [[], ['lash', 'snare'], ['cage', 'flurry']], special: 'cage', fallback: 'rush', counter: ['step', 'burst', 'step'], aura: [.65, .12, 1.1], glow: .12, warm: '#e2b4ff', eye: 1.45, arena: 'bloodwood',
    title: 'Gadreel', vs: '#2a0a3a', phases: [['He kept the gift', 'Gadreel'], ['The forest answers him', 'The Red Thicket'], ['No heaven will take him back', 'Fallen']], win: ['The forest lets go', 'The gift of Azazel breaks in his hand. Gadreel stays on his knees, and for the first time in a long while he does not smell of sulfur.'], lose: ['Taken by the wood', ['Gold can be parried: the last cut of a chain leaves him open. Red circles cannot.', 'A tentacle from the trees glints before it strikes. Parry it and Gadreel feels it. Dark lines on the floor burn a moment later.', 'The roots in the clearing feed him. Cut all of them, heavy blows count twice, and his guard goes. He cannot fall while one beats.']],
  },
};
