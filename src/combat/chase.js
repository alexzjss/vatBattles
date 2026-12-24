// Appel-Kai, second part: the marksman runs across the roofs and the hero goes after him. Leaps over the streets, stacks and low walls, shots turned or dodged, a terrace held by the possessed, and a last great leap to the town hall.
// Chase is a task like Parade (see ritual.js for the names Game calls). The course is world/roofs.js; the hero is held to it by hold(), handed to the arena's track. The numbers are in TUNE.chase.
import { V, clamp, lerp, damp, rand, turnTo } from '../core/math.js'; import { TUNE } from './tuning.js'; import { Squad } from './squad.js'; import { Animator } from '../anim/pose.js'; import { STANCES } from '../anim/playerClips.js'; import { lights } from '../vfx/vfx.js'; import { ROOFS, CHIMNEYS, WALLS, TERRACE, LAST } from '../world/roofs.js'; import { rifle, tip, MOVES } from './marksman.js';
const T = () => TUNE.chase, GOLD = '#ffd27a', RED = '#ff2a3c', DARK = '#7a3cff', JUMPS = ['dodge', 'cdash'];
/** how far down the course, in metres of z, the hero has to be for each thing he does: [z, shots] */
const script = () => [[ROOFS[1].z0 - 2, 'g'], [ROOFS[3].z0 - 2, 'gg'], [ROOFS[4].z0 - 3, 'r'], [ROOFS[6].z0 - 2, 'gr'], [ROOFS[7].z0 - 6, 'rr'], [ROOFS[8].z0 - 3, 'ggg']];
export class Chase {
  constructor(g, leg) { this.g = g; this.label = 'O Atirador'; this.from = leg?.from || ''; this.k = 1; this.state = 'run'; this.text = ''; this.t = 0; this.et = 0; this.done = {}; this.built = false; this.orb = [0, 0]; this.pace = T().pace; this.shots = []; this.queue = []; this.turned = 0; this.falls = 0; this.lesson = null; this.reached = ''; this.prompt = null; this.beat = null; this.sc = null; this.drift = null; g.arena.setPhase(0, true); g.arena.follow(0); }
  get foes() { return this.sq?.live || []; }
  get solo() { return !this.sq?.live.length; }
  get staged() { return true; }
  get entering() { return this.t < .1; }
  once(k, at, fn, t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g, P = g.player; this.built = true; this.lesson = ['Os telhados ficam com você', 'Esquive para fora dos círculos vermelhos, apare os tiros dourados e salte as ruas com uma esquiva na beirada.']; this.sq = new Squad(g, T().pool, { down: B => this.down(B), hit: () => { } });
    const fig = g.figs.marksman; g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; fig.arm('rifle'); const M = this.man = { fig, an: new Animator(STANCES.katana, { freq: 1.9, stride: .42, lean: 16 }), pos: V(1.2, 0, -10), yaw: Math.PI, st: 'run', run: 6, stun: 0 };
    g.arena.holder = p => this.hold(p); this.roof = 0; this.leap = null; this.pit = null; this.list = script(); this.safe = 0; P.pos.set(0, 0, 3); P.yaw = Math.PI; g.camYaw = Math.PI; g.lock = false;
    if (this.from === 'terrace') { this.roof = TERRACE; const r = ROOFS[TERRACE]; P.pos.set(r.x, 0, r.z1 + 3); M.pos.set(ROOFS[TERRACE + 1].x + 1, 0, ROOFS[TERRACE + 1].z0 - 7); this.list = this.list.filter(([z]) => z < r.z1); this.fought = 1; g.hud.phaseCard('Depois do terraço', 'Atrás dele'); }
    else { g.hud.phaseCard('Os telhados de Appel-Kai', 'Não o perca de vista'); this.say('O Atirador', 'Fiquem longe! Não consigo parar!', 3); }
    g.cine = false; g.hud.cine(false); g.input.flush(); this.was = P.pos.z; g.audio.music(3); this.cam(0, true);
  }
  say(who, line, time = 3.5) { this.g.hud.talk(who, line); this.talk = time; }
  // ---- the runner ----
  /** what holds the hero to the roofs. Called at the end of every step of his */
  hold(P) {
    if (this.leap || this.pit || this.g.over) return; const p = P.pos, r = ROOFS[this.roof], next = ROOFS[this.roof + 1], jumping = JUMPS.includes(P.st) || P.st === 'art' && (P.artId === 'hound' || P.artId === 'ventania');
    for (const [x, z, rad] of CHIMNEYS) { const a = p.x - x, b = p.z - z, d = Math.hypot(a, b) || 1e-3; if (d < rad + .35) { p.x += a / d * (rad + .35 - d); p.z += b / d * (rad + .35 - d); } }
    for (const [i, z] of WALLS) if (i === this.roof) { const side = this.was > z ? 1 : -1; if ((p.z - z) * side < .45) { if (jumping) { this.hop = { t: 0, z }; } if (!this.hop || this.hop.z !== z) p.z = z + side * .45; } }
    p.x = clamp(p.x, r.x - r.half, r.x + r.half); p.z = Math.min(p.z, r.z0 - (this.roof ? .35 : 0));
    const edge = r.z1; if (this.roof === LAST) { p.z = Math.max(p.z, edge + 1.2); this.was = p.z; return; }
    if (this.ambush && this.roof === TERRACE) { p.z = Math.max(p.z, edge + .6); this.was = p.z; return; }
    if (this.roof === LAST - 1) { if (p.z < edge + 1.1) { p.z = edge + 1.1; if (!this.beat && !this.sc) this.great(); } this.was = p.z; return; }
    const ahead = P.st === 'dodge' ? P.dd.z < -.3 : P.vel.z < -1;
    if (jumping && ahead && p.z - edge < T().reach) this.jump(next, p.z - edge); else if (p.z < edge - .05) this.fall();
    this.was = p.z;
  }
  jump(next, d) { const g = this.g, P = g.player; this.leap = { from: P.pos.z, to: next.z0 - 1.1, x0: P.pos.x, x1: clamp(P.pos.x, next.x - next.half + .4, next.x + next.half - .4), y: 1.2 }; g.audio.dodge(1); g.fx.dustRing(P.pos, 1.4); }
  fly(dt) {
    const g = this.g, P = g.player, L = this.leap, v = L.v || T().leap, u = clamp((L.from - (P.pos.z - v * dt)) / (L.from - L.to)); P.pos.z = lerp(L.from, L.to, u); P.pos.x = lerp(L.x0, L.x1, u); P.alt = Math.sin(u * Math.PI) * L.y; P.valt = 0; P.vel.set(0, 0, 0); P.inv = Math.max(P.inv, .05); P.yaw = turnTo(P.yaw, Math.PI, 12 * dt);
    if (u >= 1) { this.leap = null; P.alt = 0; this.roof++; this.was = P.pos.z; g.fx.dustRing(P.pos, 2); g.shake(.14); g.audio.noise(.1, .2, 900, 200, { Q: .8 }); if (P.st === 'move') P.vel.set(0, 0, -T().leap * .4); L.then?.(); }
  }
  fall() { const g = this.g, P = g.player; this.pit = { t: 0 }; this.falls++; P.plunge(); P.stats.hits++; g.combo.reset(); g.audio.hurt(); g.audio.noise(.9, .4, 300, 1400, { Q: .8, a: .2 }); g.hud.call('Errou o salto', '#ff8a90', 1); }
  climb(dt) {
    const g = this.g, P = g.player, Q = this.pit; P.vel.set(0, 0, 0); if ((Q.t += dt) < .85) return; this.pit = null; const r = ROOFS[this.roof]; P.pos.set(clamp(P.pos.x, r.x - r.half + .5, r.x + r.half - .5), 0, r.z1 + 2.6); this.was = P.pos.z; P.alt = P.valt = 0; P.toMove(); P.inv = 1.5; P.fig.u.uFace.value = 0; P.yaw = Math.PI; g.fx.puff(P.pos, '#c9bdb4', 8, 1, 3);
    P.damage(T().pit * g.diff.dmg); g.post.fx.red = 1; if (P.hp <= 0) { P.set('dead', 'die'); g.onDeath(); }
  }
  /** the street in front of the town hall: one great leap, taken when the ring closes */
  great() { const g = this.g, P = g.player; for (const s of this.shots) s.line?.end(); this.shots = []; this.queue = []; this.sc = 1; g.cine = true; g.hud.cine(true); P.vel.set(0, 0, 0); P.yaw = Math.PI; P.set('choked'); g.input.flush(); g.slow(.35, 1.2); this.beat = { key: 'dodge', i: 0, t: 0, max: T().ring, gap: .25 }; this.say('', 'Largo demais para passar correndo. Salte quando o anel fechar.', 2); }
  greatStep(dt) {
    const g = this.g, P = g.player, b = this.beat; if (!b) return; if (b.gap > 0) { if ((b.gap -= dt) <= 0) g.input.flush(); return; } b.t += dt; const hit = g.input.buffered('dodge', .1); if (hit) g.input.consume('dodge'); if (!hit && b.t < b.max + .18) return;
    const ok = hit && b.t > b.max * .55; this.beat = null; this.sc = null; g.cine = false; g.hud.cine(false); g.hud.talk(); P.toMove(); if (!ok) { P.pos.z = ROOFS[this.roof].z1 - .3; this.fall(); return; }
    const hr = ROOFS[LAST]; this.leap = { from: P.pos.z, to: hr.z0 - 4, x0: P.pos.x, x1: hr.x, y: 2.8, v: 11 }; g.audio.dodge(1); g.audio.zap(.5); g.fx.dustRing(P.pos, 2.4); g.slow(.45, .8);
  }
  // ---- him ----
  flee(dt) {
    const g = this.g, P = g.player, M = this.man, C = T(), d = P.pos.z - M.pos.z; this.ahead = d; M.stun = Math.max(0, M.stun - dt);
    const hold = this.ambush ? ROOFS[TERRACE + 1].z0 - 7 : ROOFS[LAST].z1 + 3.5, shot = this.shots[0];
    let v = d < C.near ? C.sprint : d < C.far ? C.run : C.wait; if (d < 3) { M.stun = 0; if (shot) { shot.line?.end(); this.shots = []; } } /* never caught before the end: the shot is given up */ else if (shot || M.stun > 0) v = 0; if (M.pos.z <= hold + .05) v = 0;
    const gap = ROOFS.findIndex((r, i) => i < LAST && M.pos.z < r.z1 && M.pos.z > ROOFS[i + 1].z0); if (gap >= 0 && !v) v = C.run;
    M.run = v; M.pos.z = Math.max(hold, M.pos.z - v * dt); const r = ROOFS.find(r => M.pos.z >= r.z1 - r.gap) || ROOFS[LAST]; M.pos.x = damp(M.pos.x, r.x + 1.4, 2.5, dt);
    M.pos.y = gap >= 0 ? Math.sin(clamp((ROOFS[gap].z1 - M.pos.z) / ROOFS[gap].gap) * Math.PI) * (gap === LAST - 1 ? 3 : 1.5) : 0; this.onRoof = gap < 0;
  }
  /** too close to aim from: what rides him throws him further down the course, in black smoke. False if there is no course left */
  blink() {
    const g = this.g, M = this.man; let z = g.player.pos.z - T().blink; const gap = ROOFS.find((r, i) => i < LAST && z < r.z1 + 1.5 && z > ROOFS[i + 1].z0 - 1.5); if (gap) z = gap.z1 - gap.gap - 1.5; z = Math.max(z, ROOFS[LAST].z1 + 3.5); if (g.player.pos.z - z < 11 || z >= M.pos.z) return false;
    const smoke = () => { const p = M.pos.clone().setY(M.pos.y + 1); g.fx.puff(p, '#12081c', 16, 1.4, 2.6, 1.2); g.fx.ring(DARK, p, .2, 2.2, .35, { up: true, face: V(0, 0, 1), w: .2 }); }; smoke(); M.pos.z = z; M.pos.y = 0; M.pos.x = ROOFS.find(r => z >= r.z1 - r.gap).x + 1.4; this.onRoof = true; this.ahead = g.player.pos.z - z; smoke(); g.audio.vanish(); return true;
  }
  muzzle(o = V()) { const F = this.man.fig; return o.set(0, F.w.y1, 0).applyMatrix4(F.rig.weapon.m); }
  shooting(dt) {
    const g = this.g, P = g.player, M = this.man, f = g.fx;
    if (this.queue.length && !this.shots.length && this.onRoof && M.stun <= 0 && !this.leap && !this.pit && !this.sc && (this.wait -= dt) <= 0 && (this.ambush || this.ahead > T().clear || this.blink())) { const red = this.queue.shift() === 'r', A = red ? T().red : T().aim; this.wait = 1.1; this.shots.push({ t: -.3, A, red, first: !this.done[red ? 'red' : 'gold'] }); this.done[red ? 'red' : 'gold'] = 1; }
    for (const s of this.shots) {
      const was = s.t; s.t += dt; if (s.t < 0) continue;
      if (was < 0) { const col = s.red ? RED : GOLD; s.line = f.ray(s.red ? { a: RED, b: '#5a0010', hot: '#ffd0d0', style: 3 } : { a: GOLD, b: '#8a5a10', hot: '#fff2c8', style: 2 }); if (s.red) { s.at = P.pos.clone().setY(0); f.ring(RED, s.at, T().blast, T().blast, s.A, { w: .12, pow: 1.8 }); f.ring(RED, s.at, 0, T().blast, s.A, { w: .5, pow: 1 }); } else s.rings = [f.ring(col, P.pos, 2.4, .7, s.A, { w: .10, pow: 2.4 }), f.ring(col, P.pos, .7, .7, s.A, { w: .16, pow: 1.6 })]; f.glint(this.muzzle(), '#fff2c8', 2.6); g.audio.tell(1); g.audio.tone(s.red ? 320 : 700, s.red ? 180 : 1400, s.A * .9, .07, 'sine', { a: s.A * .5, wet: .5 }); }
      for (const q of s.rings || []) { q.m.position.x = P.pos.x; q.m.position.z = P.pos.z; }
      const m = this.muzzle(), to = s.red ? s.at.clone().setY(.2) : P.rig.world('chest'); s.line.set(m, m.clone().lerp(to, clamp(s.t / .25)), .016 + .014 * s.t / s.A, .85);
      if (s.t >= s.A) { s.done = 1; s.line.end(); this.fire(s, m); }
    }
    this.shots = this.shots.filter(s => !s.done);
  }
  tracer(a, b, col = '#fff2c8') { const g = this.g, r = g.fx.ray({ a: col, b: '#8a5a10', hot: '#ffffff', style: 0 }); let t = 0; r.set(a, b, .09, 1); g.addHaz({ friendly: 1, step: dt => { t += dt; r.set(a.clone().lerp(b, clamp(t / .16 - .2)), b, .09 * (1 - t / .2), 1); return t < .19; }, end: () => r.end() }); }
  fire(s, m) {
    const g = this.g, P = g.player, M = this.man, f = g.fx; f.star(m, '#ffd890', 2.6, .09, 3); f.sparks(m, '#ffd890', 16, 9); lights.flash(m, '#ffc070', 10, .2, 1.2); g.audio.boom(.5); g.audio.noise(.25, .5, 5000, 700, { Q: .7 }); M.an.impulse(-120);
    if (this.leap || this.pit) { this.tracer(m, P.rig.world('chest').setY(3)); return; }
    if (s.red) { const at = s.at.clone().setY(.3); this.tracer(m, at, RED); f.star(at, RED, 3.4, .16, 3); f.ring(DARK, s.at, .3, T().blast * 1.5, .35, { w: .3 }); f.chunks(at, 12, 7, '#8a5a4c'); f.puff(at, '#2a1a34', 10, 1.6, 3, .8, .9); g.audio.boom(.8); g.shake(.3); if (Math.hypot(P.pos.x - s.at.x, P.pos.z - s.at.z) < T().blast + .2) P.receive({ kind: 'r', dmg: T().burst, src: m.clone().setY(1.2), heavy: 1 }); return; }
    this.tracer(m, P.rig.world('chest')); P.receive({ kind: 'p', dmg: T().bullet, src: m.clone().setY(1.6), onParry: () => this.turnBack(P.rig.world('chest')) });
  }
  /** parried: it goes back to him and costs him his footing */
  turnBack(p) {
    const g = this.g, P = g.player, M = this.man, m = this.muzzle(); this.turned++; M.stun = T().stun; M.an.impulse(-280, 140); this.tracer(p.clone(), m, P.pal.a); g.fx.bolt(p, m, P.pal.a, .12, .22, .9); if (P.el === 'Lightning') g.fx.bolt(V(p.x, 12, p.z), p, P.pal.a, .12, .24, 1); if (P.el === 'Corrosion') g.fx.puff(p, '#62c936', 10, 1.2, 3); if (P.el === 'Wind') for (let i = 0; i < 3; i++) g.fx.arc(P.pal, p.clone().setY(.8 + i * .35), P.yaw + i * 2, rand(-.3, .3), 1.6, .35);
    g.fx.star(m, P.pal.a, 3, .16, 3); g.fx.sparks(m, P.pal.a, 24, 12); lights.flash(m, P.pal.a, 12, .35, 1.6); g.audio.zap(.7); if (this.turned === 1) g.hud.call('Ele cambaleia: chegue perto', P.pal.a, 1);
  }
  // ---- the terrace ----
  raid() { const g = this.g; this.ambush = { left: T().terrace, next: 4, gap: 0 }; this.say('O Atirador', 'Eles vieram atrás de vocês. Não sou eu... não sou eu fazendo isso!', 4); g.hud.call('O terraço está tomado', '#ffd890'); g.audio.tell(1); for (let i = 0; i < 3; i++) this.send(); }
  send() { const r = ROOFS[TERRACE], P = this.g.player, s = this.ambush.left % 2 ? 1 : -1, to = V(r.x + s * rand(1.5, 4.5), 0, Math.max(r.z1 + 2, P.pos.z - rand(5, 9))), from = V(r.x + s * (r.half + 1.5), 0, to.z - 2); if (this.sq.send(from, to)) { this.ambush.left--; this.g.fx.puff(from.clone().setY(1.2), '#1a1024', 8, 1.2, 1.6, .5); } }
  down(B) { const g = this.g, p = B.rig.world('head'); g.fx.puff(p, '#12081c', 12, 1.1, 2.2, 1.6); g.fx.ring(DARK, p, .1, 1.5, .4, { up: true, w: .2 }); g.audio.noise(.6, .3, 900, 200, { Q: 2, wet: .7 }); }
  raids(dt) {
    const A = this.ambush, S = this.sq, g = this.g; if (!A) return; const r = ROOFS[TERRACE]; if (A.left > 0 && S.live.length < 3 && (A.gap -= dt) < 0) { A.gap = 2; this.send(); }
    for (const B of S.all) if (!B.out) { B.pos.x = clamp(B.pos.x, r.x - r.half + .3, r.x + r.half + (B.st === 'enter' ? 2 : -.3)); B.pos.z = clamp(B.pos.z, r.z1 + .8, r.z0 - .8); }
    if (!this.shots.length && !this.queue.length && (A.next -= dt) < 0) { A.next = T().crossfire; this.queue.push('g'); }
    if (!A.left && !S.live.length) { this.ambush = null; this.fought = 1; this.queue = []; g.hud.call('O caminho está aberto', GOLD); g.mark = { boss: 'procession', arena: 'roofs', task: Chase, from: 'terrace', retry: 'Tentar de novo a partir de depois do terraço' }; }
  }
  park() { const B = this.g.boss, M = this.man; if (!this.sq.live.length && B.out) { B.pos.set(M.pos.x, 0, M.pos.z); B.vel.set(0, 0, 0); } }
  // ---- the frame of it ----
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player, S = this.sq; this.t += dt; if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk();
    for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } this.park(); S.step(dt); if (g.over) return;
    if (P.st === 'plunge' && !this.pit) this.pit = { t: 0 }; g.lock = S.live.length > 0; if (this.shots.length) S.rest = Math.max(S.rest, .6); S.drill(dt, MOVES);
    if (this.leap) this.fly(dt); if (this.pit) this.climb(dt); this.greatStep(dt); if (this.hop) { const u = (this.hop.t += dt) / .42; if (u >= 1) { this.hop = null; if (!this.leap) P.alt = 0; } else if (!this.leap) { P.alt = Math.sin(u * Math.PI) * .8; P.valt = 0; } }
    if (this.roof === TERRACE && !this.fought && !this.ambush && P.pos.z < ROOFS[TERRACE].z0 - 4) this.raid(); if (this.list.length && P.pos.z < this.list[0][0]) { this.queue.push(...this.list.shift()[1]); this.wait ??= 0; }
    this.flee(dt); this.raids(dt); this.shooting(dt); g.arena.follow(P.pos.z);
    // the prompts of the run
    const r = ROOFS[this.roof], near = P.pos.z - r.z1; this.prompt = null; if (!this.sc && !this.leap && !this.pit) { if (this.roof < LAST - 1 && !this.ambush && near < 4.6) this.prompt = 'dodge|Saltar'; else if (WALLS.some(([i, z]) => i === this.roof && P.pos.z - z > 0 && P.pos.z - z < 2.6)) this.prompt = 'dodge|Pular o muro'; else { const s = this.shots.find(s => s.first && s.t >= 0); if (s) this.prompt = s.red ? 'dodge|Saia do círculo vermelho' : 'parry|Apare quando o anel fechar'; else if (this.t > 1 && P.pos.z > 1 && P.vel.lengthSq() < 1) this.prompt = 'move|Corra atrás dele'; } }
    const d = this.ahead; this.reached = `Telhado ${this.roof + 1} de ${LAST + 1}`; this.k = clamp(1 - (d - 12) / (T().lost - 12)); this.state = this.ambush || d < T().far ? 'run' : 'close'; this.text = this.ambush ? 'Esperando por você' : this.roof === LAST ? 'Encurralado' : `${Math.max(1, Math.round(d))} m à frente`;
    if (!this.ambush && d > T().lost) this.fail(); if (this.roof === LAST && !this.leap && M_DONE(this)) this.win();
  }
  fail() { const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.lesson = ['Ele sumiu', 'Continue correndo. Esquive para saltar as ruas e pular os muros, e apare os tiros dourados: uma bala devolvida o faz tropeçar.']; g.over = 'lose'; g.endT = 0; g.clearHazards(); this.quiet(); g.audio.music(-1); g.audio.bell(); }
  quiet() { for (const s of this.shots) s.line?.end(); this.shots = []; this.queue = []; this.prompt = null; this.beat = null; this.sc = null; this.g.hud.talk(); }
  win() { const g = this.g, P = g.player; this.quiet(); g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; g.hud.cine(true); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.audio.bell(); P.vel.set(0, 0, 0); P.toMove(); P.yaw = Math.atan2(this.man.pos.x - P.pos.x, this.man.pos.z - P.pos.z); }
  hit() { } won() { }
  sweep(...a) { this.sq?.sweep(...a); }
  frame(dt) { const g = this.g; this.et += dt; this.man.run = 0; this.man.pos.y = 0; this.once('him', .8, () => this.say('O Atirador', 'Não há mais para onde ir. Corram, enquanto ainda me deixam falar!', 3.4), this.et); this.once('you', 4.6, () => this.say('', 'Os olhos dele escurecem de novo. Ele ergue o rifle.', 2.6), this.et); if (this.et > 6.6) { g.hud.talk(); g.hud.dark(true); } return this.et > 7.2; }
  get shame() { return this.falls * 5; }
  next() { return { boss: 'marksman', arena: 'belfry', retry: 'Tentar de novo a partir da torre do relógio' }; }
  cam(dt = this.g.rdt, cut = false) {
    const g = this.g, P = g.player, I = g.input, O = this.orb, M = this.man, free = Math.hypot(I.look.x, I.look.y) > .05; if (free) { O[0] = clamp(O[0] - I.look.x * 2.4 * dt, -1.2, 1.2); O[1] = clamp(O[1] + I.look.y * 1.4 * dt, -.5, .8); } else { O[0] *= Math.exp(-1.5 * dt); O[1] *= Math.exp(-1.5 * dt); }
    const yaw = Math.PI + O[0], f = V(Math.sin(yaw), 0, Math.cos(yaw)); g.camYaw = yaw; const x = lerp(ROOFS[this.roof].x, P.pos.x, .7); let pos = V(x - f.x * 6.8, 3.7 + O[1] * 4, P.pos.z - f.z * 6.8), look = V(lerp(x, M.pos.x, .25) + f.x * 6, .9, P.pos.z + f.z * 6), fov = 58, kp = 9;
    if (this.pit) { pos.y += .8; look.set(P.pos.x, Math.max(-3, P.alt) * .5, P.pos.z); }
    if (this.sc || this.leap?.y > 2) { pos = V(P.pos.x + 7.5, 2.6, P.pos.z - 1); look = V(P.pos.x - 1, 1.2, P.pos.z - 4.5); fov = 52; kp = 7; }
    if (g.over === 'exit') { if (this.et < 4.4) { pos = V(M.pos.x - 2.6, 1.9, M.pos.z + 4.6); look = V(M.pos.x, 1.5, M.pos.z); fov = 40; kp = 3; } else { pos = V(M.pos.x + 1.2, 1.7, M.pos.z + 2.6); look = V(M.pos.x, 1.62, M.pos.z); fov = 30; kp = 6; } }
    if (cut) { g.camPos.copy(pos); g.camLook.copy(look); }
    return { pos, look, fov, kp };
  }
  render(dt) {
    const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); const M = this.man, F = M.fig, P = this.g.player;
    const aiming = this.shots.length && !M.run || this.g.over === 'exit' && this.et > 4.6; F.group.visible = true; F.rig.pos.copy(M.pos); M.yaw = turnTo(M.yaw, M.run ? Math.PI : Math.atan2(P.pos.x - M.pos.x, P.pos.z - M.pos.z), 14 * dt); F.rig.yaw = M.yaw; F.act = false; F.rdt = this.g.rdt;
    if (aiming && M.an.clip !== rifle) M.an.play(rifle); else if (!aiming && M.an.clip) M.an.stop(.15); let pose = M.an.update(dt, 0, M.run, 6); if (M.an.clip === rifle) pose = tip(pose, -.03); F.update(dt, pose);
  }
  dispose() { this.quiet(); this.g.cine = false; this.g.hud.cine(false); if (!this.built) return; this.g.arena.holder = null; if (this.g.arenas.roofs) this.g.arenas.roofs.holder = null; this.sq.dispose(); this.man.fig.group.visible = false; this.built = false; }
}
/** he has stopped running: the end of the last roof */
const M_DONE = c => c.man.pos.z <= ROOFS[LAST].z1 + 3.6 && c.g.player.pos.z - c.man.pos.z < 24;
