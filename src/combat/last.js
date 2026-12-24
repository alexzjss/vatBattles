// The last breath. A boss whose bar is about to run out does not simply stop: he holds on with nothing left, says one thing, and gives everything in one attack that is only his.
// Whoever lives through it finds him open, and the next blow is the end. Once per fight; the numbers are in TUNE.last.
//   Boss.lastHold(end)   called where the bar would end (boss.js): true keeps him standing and asks for the scene here
//   Last                 g.last: waits until both are free, plays the scene (wake), then the attack (act), then lets him drop (spent)
//   LAST[id]             name, sub: the card. say: his line. clip: what he does while he gathers it. time: length of the attack. run(L, B, g): plans it with L.at(seconds, fn). step(L, B, g, dt): anything that runs all the time
// While it lasts he is in the state 'scene' and cannot be hurt. Gold can be parried and red has to be dodged, like everywhere else.
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, smooth, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { G, NOISE } from '../render/cel.js'; import { fold } from './crono.js'; import { spot } from './guardian.js'; import { JADE } from '../world/rite.js'; import { ROOM } from '../world/parlor.js';
const T = () => TUNE.last, RED = '#ff2a3c', GOLD = '#ffd27a', SALT = '#eef2ff', flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), BUSY = new Set(['phase', 'exec', 'execDown', 'air', 'blown', 'wall', 'down', 'held', 'clash', 'rush', 'burst', 'roused', 'felled', 'scene', 'yield', 'dying', 'kneel', 'depart']), FREE = new Set(['move', 'attack', 'heavy', 'art', 'dodge', 'cdash', 'parry', 'charge', 'hurt', 'fall', 'skill', 'aim', 'beam']);

export class Last {
  constructor(g) { this.g = g; this.reset(); }
  reset() { this.end?.(); this.st = null; this.t = 0; this.plan = []; this.things = []; this.hurt = 0; }
  /** still owed to the hero: this one has not had his last breath yet */
  wants(B) { return B.lasted !== 2 && !!LAST[B.id] && this.g.setup.mode !== 'training' && !(B.id === 'one' && !B.half); }
  /** the scene is running: he belongs to it */
  get on() { return !!this.st; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (!B) return; if (g.over) { if (this.st) this.stop(); return; } if (!this.st) { if (B.lasted === 1 && this.ready(B, P)) this.wake(B); return; }
    this.t += dt; B.vel.set(0, 0, 0); B.inv = true; B.posture = 0; if (B.st !== 'scene') { B.st = 'scene'; B.atk = null; B.execReady = false; } if (this.st === 'wake') return this.waking(dt);
    const L = LAST[B.id]; while (this.plan.length && this.plan[0][0] <= this.t) { this.plan.shift()[1](); if (this.st !== 'act') return; } L.step?.(this, B, g, dt); if (this.t >= L.time) this.spent();
  }
  ready(B, P) { const g = this.g, D = g.duel, K = g.task; return g.state === 'fight' && !g.cine && !D.u && !D.c && !D.r && !D.p && !K?.sc && !K?.dk && !K?.p && !K?.staged && !K?.ph && FREE.has(P.st) && P.alt < .1 && !BUSY.has(B.st) && B.alt < .1 && (B.st !== 'fly') && !(B.beast && B.beast.mnt > 0 && B.beast.mnt < 1); }
  wake(B) {
    const g = this.g, P = g.player, L = LAST[B.id], f = g.fx; this.st = 'wake'; this.t = 0; this.hits = P.stats.hits; g.cine = true; g.hud.cine(true); g.clearHazards(); g.duel.shut(); g.input.flush(); B.settle?.(); B.dead = false; B.seize('scene', L.clip); B.an.rate = .7; B.fig.u.uFace.value = 1; P.pending = null; P.combo = 0; P.toMove(); P.vel.set(0, 0, 0); B.yaw = B.toPlayer(); this.y0 = B.yaw; g.task?.unmark?.();
    g.slow(.3, .5); g.audio.music(-1); g.audio.bell(); g.audio.tone(58, 40, 2.2, .3, 'sawtooth', { a: .5, wet: .6 }); g.impact(.6, B.pal.hot, B.rig.world('chest')); g.shake(.4); f.ring(B.pal.a, B.pos, 6, .4, .9, { w: .16 });
  }
  waking(dt) {
    const g = this.g, B = g.boss, P = g.player, L = LAST[B.id], t = this.t, f = g.fx; P.inv = .3; P.vel.set(0, 0, 0); g.input.flush(); B.yaw = this.y0; if (Math.random() < dt * 60) { const a = rand(TAU), q = B.pos.clone().add(V(Math.sin(a) * 3.4, rand(.1, 2.4), Math.cos(a) * 3.4)); f.add.emit({ p: q, v: B.rig.world('chest').sub(q).multiplyScalar(2.4), life: .4, s: .08, c: Math.random() < .3 ? B.pal.hot : B.pal.a, pow: 2.2 }); }
    if (t > .35 && !this.said) { this.said = 1; g.hud.talk(B.C.name || L.who, L.say); } if (t > T().wake - .9 && !this.card) { this.card = 1; g.hud.talk(); g.hud.phaseCard(L.sub, L.name); g.audio.roar(); g.shake(.6); f.burst(B.rig.world('chest'), B.pal, 2); f.ring(B.pal.a, B.pos, .5, 9, .6, { w: .2 }); f.dustRing(B.pos, 5); lights.flash(B.rig.world('chest'), B.pal.a, 22, .7, 2); }
    if (t < T().wake) return; this.said = this.card = 0; g.cine = false; g.hud.cine(false); g.audio.music(Math.max(3, B.stage + 1)); B.an.rate = 1; this.st = 'act'; this.t = 0; this.plan = []; this.things = []; P.inv = .6; g.input.flush(); L.run(this, B, g); this.plan.sort((a, b) => a[0] - b[0]);
  }
  /** something of the attack that has to be taken away at the end: anything with end() */
  keep(o) { this.things.push(o); return o; }
  at(t, fn) { this.plan.push([t, fn]); }
  tidy() { for (const o of this.things) o.end?.(); this.things = []; this.plan = []; const B = this.g.boss; if (B) { B.alt = B.valt = 0; } }
  /** nothing left: his guard is down until somebody ends it */
  spent() {
    const g = this.g, B = g.boss, P = g.player; this.tidy(); this.st = null; B.lasted = 2; B.inv = false; B.gone = false; g.clearHazards(); B.set('idle'); B.breakGuard(); B.t = -T().open; if (P.stats.hits === this.hits) { P.energy = Math.min(100, P.energy + TUNE.parry.aura); g.hud.call('Nem um arranhão. Termine', GOLD); } else g.hud.call('Ele não tem mais nada. Termine', GOLD);
  }
  /** the hero fell in the middle of it. A partner who takes over faces it again from the start */
  stop() { const g = this.g, B = g.boss, w = this.st === 'wake'; this.tidy(); this.st = null; this.said = this.card = 0; B.inv = false; B.gone = false; B.an.rate = 1; if (B.st === 'scene') B.recover(1); if (w) { g.cine = false; g.hud.cine(false); g.hud.talk(); } }
  end() { this.things?.forEach(o => o.end?.()); this.things = []; this.said = this.card = 0; }
  cam() {
    if (this.st !== 'wake') return null; const B = this.g.boss, z = (B.C.big || 1) * (B.mounted ? 1.7 : 1), u = smooth(0, T().wake, this.t), d = yawDir(this.y0 + .42 - u * .3), q = B.pos.clone().addScaledVector(d, lerp(2.5, 4.4, smooth(.55, .85, u)) * z).setY(lerp(1.0, .8, u) * z); this.g.arena.clampIn?.(q, .4); return { pos: q, look: B.pos.clone().setY(lerp(1.62, 1.35, u) * z), fov: 44, kp: this.t < .05 ? 60 : 8 };
  }

  // ---- what the attacks are made of ----
  /** a blow of his attack aid, its i-th hit, landing lead seconds from now. Gold: parry it */
  blow(aid, i, lead, { dmg = 12, fin = 0, r = 3.5, run = 1 } = {}) {
    const g = this.g, B = g.boss, A = B.C.attacks[aid], h = A.hits[i], clip = B.C.clips[B.mounted && B.C.clips[aid + 'Ride'] ? aid + 'Ride' : aid], f = g.fx, p = V(), z = B.C.big || 1; let t = 0; B.an.play(clip, { t: Math.max(0, h.t - lead), blend: .06, hits: [h.t] }); const o = f.tell(p, fin ? '#ff9a3a' : GOLD, lead, (fin ? 1.4 : 1.1) * z), fn = o.fn, l = f.glint(p, fin ? '#ffb24a' : GOLD, (fin ? 1.2 : .8) * z), ln = l.fn; o.fn = (...a) => { B.handPos(h, p); fn(...a); }; l.fn = (...a) => { B.handPos(h, p); ln(...a); }; g.audio.tell(0); const stop = (g.player.H.stop || 1.6) + B.girth;
    g.addHaz({ t: 0, delay: lead, gold: 1, inside: P => flat(P.pos, B.pos) < r + 1.5, step: dt => { const P = g.player; t += dt; if (this.st !== 'act') return false; B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z); const d = flat(P.pos, B.pos); if (run && t < lead && d > stop) B.pos.addScaledVector(yawDir(B.yaw), Math.min(d - stop, Math.max(5, (d - stop) / Math.max(lead - t, .04)) * dt)); if (t < lead) return true; B.swingFx({ ...h, kind: 'p', s: h.s || { type: 'arc', r, a: 80 }, heavy: fin || h.heavy, fin }); if (flat(P.pos, B.pos) < r + B.girth) P.receive({ kind: 'p', dmg, heavy: fin, fin, src: B.pos.clone(), onParry: () => { B.an.impulse(-160, rand(-90, 90)); B.shakeT = .14; f.star(B.rig.world('chest'), P.pal.a, 1.6, .1); } }); return false; } });
  }
  /** red ground: gone before it opens, or dodge as it does */
  circle(p, r, delay, dmg, boom) { const g = this.g, q = p.clone().setY(0), f = g.fx; f.ring(RED, q, r, r, delay, { w: .12, pow: 1.6 }); f.ring(RED, q, 0, r, delay, { w: .5, pow: .9 }); g.audio.tell(1); const H = g.addHaz({ t: 0, delay, inside: P => flat(P.pos, q) < r, step: dt => { const a = H.t; H.t += dt; if (a < delay && H.t >= delay) boom(q); if (H.t >= delay && !H.done && H.inside(g.player) && g.player.receive({ kind: 'r', dmg, src: q.clone() }) !== 'none') H.done = 1; return H.t < delay + .1; } }); return q; }
  /** a wall that closes in from the edge of the arena. Go through it with a dodge */
  closing(pal, v, dmg, from = this.g.arenaR - .3, to = .7) { const g = this.g, w = g.fx.wall(pal, V()); let r = from, done = 0; g.audio.wave(); const H = g.addHaz({ delay: 0, t: 0, inside: P => Math.abs(P.pos.length() - r) < .9, step: dt => { r -= v * dt; H.t = Math.abs(g.player.pos.length() - r) < .9 ? -.03 : -9; w.set(Math.max(.1, r), clamp((r - to) / 2)); if (!done && Math.abs(Math.hypot(g.player.pos.x, g.player.pos.z) - r) < .45 && g.player.receive({ kind: 'r', dmg, src: V() }) !== 'none') done = 1; return r > to; }, end: () => w.end() }); }
  /** a line of blood through the floor with one gap in it. pts: where it rises, open: the middle of the gap, hit(P): is he on the line, and not in the gap */
  blood(pts, open, r, delay, dmg, hit, mark) { const g = this.g, f = g.fx, W = mark(f, delay); f.ring(SALT, open, r, r * .92, delay, { w: .12, pow: 1.2 }); g.audio.tell(1); g.audio.noise(delay, .2, 260, 620, { Q: 2, a: delay * .8 }); let puff = 0; const H = g.addHaz({ t: 0, delay, inside: hit, step: dt => { const a = H.t; H.t += dt; if (H.t < delay && (puff += dt) > .05) { puff = 0; for (let i = 0; i < 5; i++) { const p = pts[Math.floor(rand(pts.length))]; f.splash(p.clone().setY(.08), 1, 2); } } if (a < delay && H.t >= delay) { for (const p of pts) f.tentacle(p, rand(1.7, 2.5), rand(.17, .24), .55, rand(TAU)); g.audio.splash(.8); g.audio.boom(.3); g.shake(.16); lights.flash(pts[pts.length >> 1].clone().setY(1), PAL.azazel.a, 9, .3, 1.4); } if (H.t >= delay && !H.done && hit(g.player) && g.player.receive({ kind: 'r', dmg, src: g.player.pos.clone().add(V(0, 0, .5)) }) !== 'none') H.done = 1; return H.t < delay + .12; }, end: () => W?.forEach(o => o.end()) }); }
}

/** a black sun over Omega */
function sun(g, pal) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, a: { value: new THREE.Color(pal.a) }, hot: { value: new THREE.Color(pal.hot) } }, vertexShader: 'varying vec3 n,e,p;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);p=position;gl_Position=projectionMatrix*q;}', fragmentShader: `varying vec3 n,e,p;uniform vec3 a,hot;uniform float uTime;${NOISE}void main(){float f=1.-abs(dot(normalize(n),normalize(e)));float w=fbm(vec2(atan(p.x,p.z)*2.2+uTime*.9,p.y*3.-uTime*2.2));float k=f+(w-.5)*.5;vec3 c=vec3(.004,.006,.02);c=mix(c,a*.9,step(.58,k));c=mix(c,a*2.2+hot*.3,step(.72,k));c=mix(c,hot*2.2,step(.88,k));gl_FragColor=vec4(c,1.);}` })); m.scale.setScalar(.01); m.renderOrder = 5; g.scene.add(m); return { m, end() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
const inRoom = (g, p) => { if (g.arena.clampIn) return g.arena.clampIn(p); const l = g.arenaR - 1; if (p.length() > l) p.setLength(l); return p; }, around = (P, a, r) => P.pos.clone().addScaledVector(yawDir(a), r).setY(0);

export const LAST = {
  // the hands of a clock run round the courtyard, faster at every turn; the last stroke is his fist
  cronos: { who: 'Cronos', name: 'A Décima Segunda Badalada', sub: 'Resta uma hora', say: 'Você não mereceu o fim da hora.', clip: 'dial', time: 7.6,
    run(L, B, g) {
      B.blink(V()); B.an.play(B.C.clips.dial, { t: .9 }); g.dial(1, V()); L.keep({ end: () => g.dial(0) }); const a = B.toPlayer(); L.hands = [[a + Math.PI / 2, 15, .8], [a - Math.PI / 2, 15, .8]].map(([a, len, w]) => { const b = L.keep(g.fx.beam(B.pal)); return { a, len, w, b, cd: 0 }; }); L.beat = 0; L.sweep = 1; for (let i = 0, t = .1; i < 11; i++, t += .52 - i * .018) L.at(t, () => { g.audio.bell(); g.fx.ring(B.pal.a, V(), .5, 13, .7, { w: .06 }); });
      L.at(5.6, () => { L.sweep = 0; g.audio.glass(1); g.dial(0); for (const h of L.hands) h.b.end(); L.hands = []; const P = g.player; B.blink(around(P, P.yaw + Math.PI, 5)); g.hud.call('A décima segunda', '#ffd890'); g.audio.bell(); }); L.at(6.25, () => L.blow('lunge', 0, .75, { fin: 1, dmg: 20 }));
    },
    step(L, B, g, dt) { if (!L.sweep) return; const P = g.player, live = L.t > .9, w = live ? .95 + 1.65 * smooth(.9, 5.4, L.t) : 0; B.an.t = Math.min(B.an.t, 3); for (const h of L.hands) { h.a += w * dt; h.b.set(V(), h.a, h.len, h.w * 1.5, live ? 1 : .2); h.cd -= dt; const d = Math.hypot(P.pos.x, P.pos.z), rel = wrap(Math.atan2(P.pos.x, P.pos.z) - h.a); if (!live || h.cd > 0 || d < 1 || Math.abs(rel) > 1 || Math.abs(Math.sin(rel) * d) > h.w * .5 + .2) continue; const q = P.receive({ kind: 'r', dmg: 12, src: V() }); if (q !== 'none') h.cd = .8; } } },
  // everything burns except the ground at his knees, and the wind pushes away from it
  omega: { who: 'Omega', name: 'Sol Negro', sub: 'Ele mesmo abre a porta', say: 'Então que não haja luz nenhuma.', clip: 'mirror', time: 7.0,
    run(L, B, g) {
      B.blink(V()); B.an.play(B.C.clips.mirror, { t: .5 }); L.sun = L.keep(sun(g, B.pal)); L.boom = 0; g.fx.ring(B.pal.a, V(), 3.1, 3.1, 5.75, { w: .10, pow: 2 }); g.hud.hint('Chegue até ele antes que caia', B.pal.a); for (const t of [.5, 1.8, 3.1]) L.at(t, () => { g.shockring(V(), 7.5, 17); g.audio.boom(.5); g.fx.burst(B.rig.world('chest'), B.pal, 1); }); L.at(4.0, () => { g.fx.ring(B.pal.a, V(), 3, 3, 1.75, { w: .10, pow: 2.4 }); g.fx.ring(RED, V(), 3.4, g.arenaR, 1.75, { w: .10, pow: 1.6 }); g.audio.tell(1); g.hud.warn(); });
      L.at(5.75, () => { L.boom = 1; L.sun.m.visible = false; const P = g.player, f = g.fx; for (let i = 0; i < 4; i++) f.ring(i % 2 ? B.pal.hot : B.pal.a, V(), 3, 18 + i * 3, .5 + i * .1, { w: .25 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(5 + i % 3 * 2.6); f.flames(q, 1.8, 8); } f.burst(V(0, 2.4, 0), B.pal, 4); f.crack(V(), 9, 5, B.pal.a); lights.flash(V(0, 3, 0), B.pal.a, 34, .8, 3); g.audio.boom(1.6); g.audio.glass(1.5); g.shake(1); g.impact(1, B.pal.hot, V(0, 2, 0)); g.crackScreen(.8); if (P.pos.length() > 3.1) P.receive({ kind: 'r', dmg: 26, heavy: 1, src: V() }); });
    },
    step(L, B, g, dt) { if (L.boom) return; const u = clamp(L.t / 5.6), P = g.player, m = L.sun.m, r = P.pos.length(); m.position.set(0, 4.6 + Math.sin(L.t * 2) * .12 + (u > .97 ? -30 * (u - .97) : 0), 0); m.scale.setScalar(.15 + 2.1 * smooth(0, 1, u)); B.an.t = Math.min(B.an.t, 2.6); if (L.t > .8 && r > .5 && r < g.arenaR - 1 && P.st === 'move') P.pos.addScaledVector(P.pos.clone().setY(0).normalize(), (1.3 + 1.2 * u) * dt); if (Math.random() < dt * 50) { const a = rand(TAU), q = V(Math.sin(a) * 9, rand(.2, 3), Math.cos(a) * 9); g.fx.add.emit({ p: q, v: m.position.clone().sub(q).multiplyScalar(1.3), life: .7, s: .1, c: B.pal.a, pow: 1.8 }); } g.shake(dt * u * .6); } },
  // the storm walks after the hero, then falls in a star around him
  trovao: { who: 'Trovão Branco', name: 'Julgamento de Babel', sub: 'O céu inteiro, de uma vez', say: 'Charlie. Me dê tudo.', clip: 'judgement', time: 7.4,
    run(L, B, g) {
      B.an.play(B.C.clips[B.mounted ? 'judgementRide' : 'judgement'] || B.C.clips.judgement, { t: .6 }); for (let i = 0, t = .3; i < 11; i++, t += .36) L.at(t, () => { const P = g.player; g.rift(P.pos.clone().addScaledVector(P.vel, i % 3 === 2 ? .7 : .2), 1.9, .8, 11); });
      for (const [t, n, o] of [[4.5, 4, 0], [5.6, 4, Math.PI / 8]]) L.at(t, () => { const p = g.player.pos.clone(), a = rand(TAU) + o; g.audio.thunder(.6); if (o) g.hud.hint('Fique entre as linhas', B.pal.a, 1); for (let i = 0; i < n; i++) g.lane(p, a + i * Math.PI / n, 1.3, 1.05, 14); }); L.at(6.7, () => { g.audio.thunder(1.2); g.skybolt(B.pos, 5); g.shake(.6); });
    } },
  // the serpent closes its circle, and the only way out is through it
  ritual: { who: 'Omega', name: 'A Serpente se Fecha', sub: 'A última página do livro', say: 'Ela morde. Sempre morde.', clip: 'chant', time: 7.2,
    run(L, B, g) {
      B.blink(V()); B.an.play(B.C.clips.chant, { t: .5 }); for (const [t, v] of [[.4, 5.4], [1.9, 6], [3.3, 6.6], [4.5, 7.4]]) L.at(t, () => L.closing(JADE, v, 12)); for (const t of [1.3, 2.7, 4.0]) L.at(t, () => { const P = g.player, a = Math.atan2(P.pos.x, P.pos.z) + Math.PI + rand(-.5, .5), p = V(Math.sin(a) * (g.arenaR - 1.5), 1.4, Math.cos(a) * (g.arenaR - 1.5)); g.fx.glint(p, JADE.a, 1.2); g.serpent(p, Math.atan2(P.pos.x - p.x, P.pos.z - p.z)); }); L.at(5.6, () => { L.closing(JADE, 8, 12); g.shockring(V(), 7, 17); g.audio.roar(); g.shake(.5); });
    }, step(L, B) { B.an.t = Math.min(B.an.t, 3.6); } },
  // blood in rings, each with one gap, from the walls to his feet
  azazel: { who: 'Azazel', name: 'A Última Colheita', sub: 'Tudo o que ele semeou', say: 'Chegue mais perto, cordeirinho. Mais perto.', clip: 'choir', time: 8.0,
    run(L, B, g) {
      B.blink(V()); B.an.play(B.C.clips.choir, { t: .8 }); const R = g.arenaR - 1.2, n = 6, turn = Math.random() < .5 ? 1 : -1; let a = Math.atan2(g.player.pos.x, g.player.pos.z) + .5 * turn; g.hud.hint('Passe pelas brechas', SALT, 1);
      for (let i = 0; i < n; i++) { const r = R - i * (R - 2.6) / (n - 1), w = 1.75 / r, b = a += turn * lerp(.5, .95, i / n), c = V(Math.sin(b) * r, 0, Math.cos(b) * r), m = Math.max(9, Math.round(TAU * r / 1.9)), pts = Array.from({ length: m }, (_, k) => k / m * TAU).filter(q => Math.abs(wrap(q - b)) > w).map(q => V(Math.sin(q) * r, 0, Math.cos(q) * r)); L.at(.25 + i * .84, () => L.blood(pts, c, 1.6, .95, 13, P => Math.abs(P.pos.length() - r) < 1.15 && Math.abs(wrap(Math.atan2(P.pos.x, P.pos.z) - b)) > w, (f, d) => { f.ring(RED, V(), r + .5, r + .5, d, { w: 1 / (r + .5), pow: .8 }); f.ring(RED, V(), r + .1, r + .1, d, { w: .05, pow: 1.6 }); })); }
      L.at(6.3, () => { B.blink(around(g.player, g.player.yaw + Math.PI, 3)); }); L.at(6.6, () => L.blow('claw', 2, .85, { fin: 1, dmg: 20 }));
    }, step(L, B) { if (L.t < 6.3) B.an.t = Math.min(B.an.t, 4); } },
  // the headmaster's room is as much his floor as the tower was
  get headmaster() { return this.azazel; },
  // the whole floor of the house, board by board, and then the light goes out
  reaper: { who: 'Azazel', name: 'Ninguém Sai da Mesa', sub: 'A casa está com fome', say: 'Você chegou como convidado. Fica como o jantar.', clip: 'feast', time: 8.2,
    run(L, B, g) {
      B.blink(V()); B.an.play(B.C.clips.feast, { t: .6 }); g.arena.setPhase(2); const X = ROOM.x - .3, Z = ROOM.z - .6, n = 8, dir = g.player.pos.z > 0 ? 1 : -1; let x = clamp(g.player.pos.x, -4, 4); g.hud.hint('Ache a brecha em cada fileira', SALT, 1); L.keep({ end: () => { g.arena.on = 1; } });
      for (let i = 0; i < n; i++) { const z = dir * (Z - i * 2 * Z / (n - 1)), q = x = clamp(x + (Math.random() < .5 ? -1 : 1) * rand(1.4, 2.6), -X + 1.8, X - 1.8), pts = []; for (let k = -X; k <= X; k += 1.35) if (Math.abs(k - q) > 1.6) pts.push(V(k, 0, z)); L.at(.2 + i * .62, () => L.blood(pts, V(q, 0, z), 1.5, 1.0, 13, P => Math.abs(P.pos.z - z) < 1.2 && Math.abs(P.pos.x - q) > 1.65, f => [[-X, q - 1.6], [q + 1.6, X]].map(([a, c]) => { const b = f.beam({ a: RED, b: '#7a0010', hot: '#ffd0d0', style: 3 }); b.set(V(a, 0, z), Math.PI / 2, c - a, 1.7, .26); return b; }))); }
      L.at(6.1, () => { g.arena.on = .12; B.gone = true; g.fx.puff(B.pos.clone().setY(1), '#2c0410', 14, 1.4, 3, .8); g.audio.vanish(); g.audio.tone(46, 41, 1.4, .25, 'sine', { a: .2 }); }); L.at(6.85, () => { const P = g.player; B.pos.copy(inRoom(g, around(P, P.yaw + Math.PI, 2.4))); B.gone = false; for (const c of B.fig.cloths) c.ready = false; g.audio.tell(0); L.blow('claw', 2, .9, { fin: 1, dmg: 20 }); });
    }, step(L, B) { if (L.t < 6.1) B.an.t = Math.min(B.an.t, 4); } },
  // one eye, and it does not close: the beam follows the hero over the square until he comes down after it
  one: { who: 'The One', name: 'Céu Vermelho', sub: 'O olho não se fecha', say: 'Se eu não posso governar esta cidade, ela não ficará de pé.', clip: 'nova', time: 7.4,
    run(L, B, g) {
      B.an.play(B.C.clips.leapUp); g.fx.dustRing(B.pos, 4); g.audio.boom(.9); L.ray = null; L.up = 1; L.q = null; L.cd = 0; L.mark = 0; L.at(.9, () => { B.an.play(B.C.clips.glare || B.C.clips.gaze); B.burn_ = 6; const p = g.player.pos; L.q = B.pos.clone().lerp(p, .35).setY(0); L.ray = L.keep(g.fx.ray({ a: '#ff2a2a', b: '#7a0008', hot: '#ffe0c8', style: 3 })); g.audio.tell(1); g.hud.hint('Corra', '#ff8a90'); g.audio.tone(300, 620, 4.4, .14, 'sawtooth', { a: .2, wet: .5 }); });
      L.at(5.3, () => { L.ray.end(); L.q = null; B.burn_ = .6; B.an.play(B.C.clips.stomp); L.fall = 0; L.to = L.circle(g.player.pos, 3.8, 1.15, 22, q => { B.pos.copy(q); B.alt = 0; L.up = 0; const f = g.fx; f.crack(q, 5, 6, '#ff2a2a'); f.dustRing(q, 5); f.chunks(q, 34, 13); f.puff(q, '#aab0c4', 18, 2, 8, .6); f.ring('#ffd0c0', q, .5, 9, .5, { w: .25 }); lights.flash(q.clone().setY(1), '#ff2a2a', 26, .6, 2); g.audio.boom(1.6); g.shake(.9); g.impact(.8, '#ffe0c8', q); B.an.play(B.C.clips.slamDown); }); });
    },
    step(L, B, g, dt) {
      const P = g.player, f = g.fx; if (!L.up) return; if (L.to && L.fall != null && L.t > 5.3) { const u = clamp((L.t - 5.3) / 1.15); B.pos.x = damp(B.pos.x, L.to.x, 6, dt); B.pos.z = damp(B.pos.z, L.to.z, 6, dt); B.alt = u < .75 ? damp(B.alt, 7, 4, dt) : 7 * (1 - (u - .75) / .25); B.yaw = B.toPlayer(); return; } B.alt = damp(B.alt, 5, 3, dt); B.yaw = B.toPlayer(); if (!L.q) return;
      const d = P.pos.clone().sub(L.q).setY(0), l = d.length(), v = lerp(3.6, 5.5, smooth(.9, 5, L.t)); L.q.addScaledVector(d.normalize(), Math.min(l, v * dt)); const e = B.eyes()[1]; L.ray.set(e, L.q, .13 + .03 * Math.sin(L.t * 40), 1); if (Math.random() < .5) f.sparks(L.q.clone().setY(.1), '#ff5a3a', 3, 8, { dir: V(0, 1, 0) }); if ((L.mark -= dt) < 0) { L.mark = .11; f.crack(L.q, 1.3, 3, '#ff2a2a'); f.puff(L.q, '#5a3038', 2, .9, 2, .6); lights.flash(L.q.clone().setY(.5), '#ff2a2a', 9, .2, 1.2); } g.shake(dt * .5); if ((L.cd -= dt) < 0 && l < .8) { const q = P.receive({ kind: 'r', dmg: 9, src: L.q.clone() }); if (q !== 'none') L.cd = .7; }
    } },
  // it cuts from six sides, and leaves a red ghost at each: they all strike once more, together
  shade: { who: 'Sombra do Mal', name: 'Seis Sombras', sub: 'Ela nunca esteve sozinha', say: 'Qual de nós projeta o outro?', clip: 'night', time: 7.6,
    run(L, B, g) {
      const a0 = rand(TAU), seen = []; g.task.dim = 1; L.keep({ end: () => { B.gone = false; g.task.dim = 0; } }); for (let i = 0, t = .25; i < 6; i++, t += .92 - i * .05) L.at(t, () => { const P = g.player, a = a0 + i * TAU * .39, p = around(P, a, 2.6); g.fx.puff(B.rig.world('chest'), '#0d0a12', 8, 1.1, 2.4, .5); B.blink(inRoom(g, p)); L.blow('combo', i % 3, .62 - i * .03, { dmg: 9, run: 0 }); const at = B.pos.clone(), yaw = B.yaw; g.addHaz({ friendly: 1, step: (q => dt => { if ((q += dt) < .55) return true; B.fig.ghost('#ff2030', 6.6 - L.t > .4 ? 6.6 - L.t : .4); seen.push({ p: at, yaw }); return false; })(0) }); });
      L.at(5.75, () => { const P = g.player; B.blink(inRoom(g, around(P, a0, 3))); g.hud.call('Todas elas', '#ff9a9a', 1); L.blow('combo', 2, 1.0, { fin: 1, dmg: 20 }); for (const s of seen) { const q = s.p.clone().setY(1.5); g.fx.glint(q, '#ffb24a', 1.2); } g.addHaz({ friendly: 1, step: (q => dt => { if ((q += dt) < 1) return L.st === 'act'; for (const s of seen) { g.fx.arc(B.pal, s.p.clone().setY(1.3), Math.atan2(g.player.pos.x - s.p.x, g.player.pos.z - s.p.z), rand(-.6, .6), 3.4, .3, 1); g.fx.puff(s.p.clone().setY(1), '#0d0a12', 8, 1.2, 2.4, .5); } g.audio.swing(1); g.shake(.5); return false; })(0) }); });
    } },
  // he tears at every chain at once: the four posts answer, then both his fists
  guardian: { who: 'O Guardião', name: 'Todas as Correntes de Uma Vez', sub: 'Ele arrasta o rio consigo', say: 'ME. SOLTEM.', clip: 'wrath', time: 7.6,
    run(L, B, g) {
      const S = g.arena.posts.map(p => p.at.clone().setY(0)), k = Math.floor(rand(4)); for (let i = 0; i < 6; i++) L.at(.5 + i * .72, () => { const p = S[(k + i * (i > 3 ? 2 : 1)) % 4]; B.an.play(B.C.clips.stomp, { t: .45, blend: .1 }); g.fx.crack(p, 3, 4, B.pal.a); g.fx.sparks(p.clone().setY(1.6), B.pal.a, 24, 11); g.fx.chunks(p, 14, 10); g.audio.boom(.7); g.shake(.4); for (let j = 0; j < 5; j++) g.audio.tone(rand(1300, 3400), rand(900, 1500), .1, .06, 'triangle', { at: j * .03, wet: .4 }); g.shockring(p, 8.4, 19); });
      L.at(5.2, () => { B.an.play(B.C.clips.slam, { t: .1, rate: .8 }); g.audio.roar(); spot(g, g.player.pos, { r: 4.4, delay: 1.35, dmg: 24, track: (p, t) => { if (t < .8) p.lerp(g.player.pos, .05); } }); }); L.at(6.55, () => { g.shake(1); g.audio.boom(1.6); B.quake(B.pos.clone().addScaledVector(yawDir(B.yaw), 2.6), 4); });
    }, step(L, B, g, dt) { B.yaw += clamp(wrap(B.toPlayer() - B.yaw), -1.6 * dt, 1.6 * dt); } },
  // there is no distance left at all: gold comes through the air, red opens under the feet
  crono: { who: 'Cronos', name: 'Sem Distância', sub: 'Todo lugar é aqui', say: 'Corra. É tudo o mesmo lugar.', clip: 'six', time: 7.0,
    run(L, B, g) { let t = .2; for (const [i, k] of [...'GGRGRGGR'].entries()) { const lead = .82 - i * .02; L.at(t, () => { const P = g.player; if (k === 'G') { B.an.play(B.C.clips.fold, { t: .1 }); fold(B, g, { delay: lead * B.rate, off: (i % 2 ? -1 : 1) * rand(.4, 1.6), dmg: 10, hand: i % 2 ? 'L' : 'R', free: 1 }); } else g.rift(P.pos.clone().addScaledVector(P.vel, .15), 2.3, lead, 12); }); t += .66; } L.at(5.6, () => { B.blink(around(g.player, g.player.yaw + Math.PI, 3)); g.hud.call('Aqui', B.pal.a, 1); B.yaw = B.toPlayer(); }); L.at(5.75, () => fold(B, g, { delay: .85 * B.rate, off: 0, dmg: 20, hand: 'R', free: 1 })); }, step(L, B) { B.yaw = B.toPlayer(); } },
  // with both hands: the whole city in slices, and one cut he means
  mamon: { who: 'Mamon', name: 'Com as Duas Mãos', sub: 'Ele para de bocejar', say: 'Ah. Aí está você. Tente continuar inteiro.', clip: 'altar', time: 7.4,
    run(L, B, g) {
      B.blink(V()); B.an.play(B.C.clips.altar, { t: .5 }); let a = rand(TAU); for (let i = 0; i < 5; i++) L.at(.3 + i * 1.0, () => { const P = g.player.pos.clone().setY(0); a += i % 2 ? Math.PI / 2 : Math.PI / 4; const s = yawDir(a + Math.PI / 2), o = (Math.random() < .5 ? -1 : 1) * .9; g.audio.swing(1); for (let k = -4; k <= 4; k++) g.lane(P.clone().addScaledVector(s, o + k * 3.3), a, 1.25, .95 - i * .03, 13); if (i === 0) g.hud.hint('Entre as linhas', B.pal.a, 1); });
      L.at(5.75, () => { B.blink(around(g.player, g.player.yaw + Math.PI, 3.4)); L.blow('rend', 2, 1.05, { fin: 1, dmg: 22 }); });
    }, step(L, B) { if (L.t < 5.7) B.an.t = Math.min(B.an.t, 4); } },
};
