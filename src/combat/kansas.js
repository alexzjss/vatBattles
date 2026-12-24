// The House in Kansas, first part: through a forest without branches, between eighteen stakes, to a house that somebody sealed from the inside. Nobody to fight yet.
// Approach is a task like Ritual (see ritual.js) and, like Escape, it keeps the camera. After it comes the room with the long table.
import { V, clamp, damp, lerp, rand, smooth, yawDir, wrap } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { Seeker } from './journey.js'; import { lights } from '../vfx/vfx.js'; import { START, FRONT, PORCH, HALL, STAKES } from '../world/woods.js';
const T = () => TUNE.kansas, SALT = '#eef2ff';
/** how he walks when there is nobody to fight: upright, arms down, the weapon pointing at the ground */
const CALM = { h: [0, .90, 0], hr: [0, 0, 0], s: [4, 0, 0], hd: [0, 0, 0], R: [-.31, .84, .10], L: [.29, .84, .06], Rp: [-.6, -.2, -.75], Lp: [.6, -.2, -.75], w: [-.16, -.62, .77], e: [0, -.78, -.62], two: 0, RF: [-.12, 0, -.05, -12, 0], LF: [.12, 0, .06, 10, 0] };
/** lets a hero lower his guard; returns how to raise it again */
export function ease(P) { const A = P.an, { stance, style } = A, { R, w, e, ...body } = CALM; A.stance = { ...stance, ...(P.fig.worn ? body : CALM) }; A.style = { ...style, freq: 1.35, lean: 5 }; return () => { A.stance = stance; A.style = style; }; }
/** what he thinks on the way: [how deep in, line] */
const LINES = [[8.6, 'Dezoito estacas. Nove de cada lado.'], [-9.4, 'Um banco. Ninguém nele.'], [-18.6, 'Sal.']];
/** white grains that jump where a foot, or a door, comes down */
export function grains(g, p, n = 16, v = 3) { for (let i = 0; i < n; i++) g.fx.nrm.emit({ p: p.clone().add(V(rand(-.3, .3), .06, rand(-.2, .2))), v: V(rand(-1, 1) * v * .5, rand(.4, 1) * v, rand(-1, 1) * v * .5), life: rand(.4, .8), s: rand(.03, .07), s1: .02, g: 13, c: SALT, t: 2, floor: true }); }
/** what lies along the way, and what it says about whoever sits at the table */
const FINDS = [
  { at: V(-1.25, 0, 14.6), h: 1.5, name: 'Um fio de latas', text: 'Amarrado de um lado a outro do caminho, na altura do tornozelo. Alguém queria ouvir quem chegava. Ou não ser ouvido por ninguém.', hint: 'Quando ele escuta, fique parado. No escuro, dê alguns passos e pare: ele ataca onde ouviu você por último.' },
  { at: V(1.25, 0, -4.2), h: 1.4, name: 'Uma cadeira de jantar', text: 'Saiu pela janela do andar de cima com a lâmpada ainda amarrada. Quem a jogou estava vencendo, por um momento.', hint: 'O botão de agarrar arremessa cadeiras e lâmpadas, e vira a mesa comprida enquanto ele escuta. Nenhuma fileira sobe atrás dela.' },
  { at: V(-1.7, 0, -16.6), h: 1.4, name: 'Um círculo de sal', text: 'Escuro em volta, limpo por dentro. Três anéis, um depois do outro, e dois deles rompidos.', hint: 'Fique sobre o sal quando o sangue subir: ele se quebra ali. Cada anel aguenta três vezes.' }];
export class Approach {
  constructor(g) { this.g = g; this.solo = this.hush = this.unarmed = true; this.staged = true; this.pace = T().pace; this.k = 0; this.t = 0; this.done = {}; this.orb = [0, 0]; this.bang = 1.4; this.open = .42; this.path = g.arena.track; this.said = 0; this.steps = 0; this.et = 0; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  say(line, s = 2.6) { this.g.hud.talk(HEROES[this.g.player.id].name, line); this.hold = s; }
  /** metal on metal; v falls with the distance */
  clang(v) { const A = this.g.audio; A.noise(.10, .5 * v, 1900, 500, { Q: .7, wet: .5 }); A.tone(88, 52, .5, .55 * v, 'sine', { wet: .4 }); for (const [f, q] of [[211, .16], [347, .12], [589, .08], [853, .05]]) A.tone(f, f * .985, 1.1, q * v, 'triangle', { wet: .7 }); }
  place() { const g = this.g, P = g.player, B = g.boss; B.gone = true; B.inv = true; B.seize('scene'); g.lock = false; g.cine = true; g.hud.cine(true); P.pos.set(this.path.mid(START), 0, START); P.yaw = g.camYaw = this.path.yaw(START); P.vel.set(0, 0, 0); g.audio.music(-1); this.guard = ease(P); this.seek = new Seeker(g, FINDS, 'reaper', (i, on) => g.arena.mark(i, on)); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); }
  /** the door beats in the wind until he is there */
  wind(dt) { const g = this.g, A = g.arena; this.bang -= dt; const b = this.bang; if (b > .22) { this.open = damp(this.open, .55, 1.1, dt); } else this.open = Math.max(0, this.open - dt * 3.6); if (b < .22 && this.open <= 0 && !this.shut) { this.shut = 1; const d = Math.abs(g.player.pos.z - FRONT); this.clang(clamp(1.05 - d / 75, .22, .9)); } if (b <= 0) { this.bang = rand(2.6, 4.2); this.shut = 0; } A.swing(this.open); }
  step(dt) {
    const g = this.g, P = g.player, B = g.boss; this.once('place', 0, () => this.place()); const t = this.t += dt; B.gone = true; if (B.st !== 'scene') B.seize('scene'); if (g.over) return; B.pos.set(this.path.mid(P.pos.z - 3), 0, P.pos.z - 3); B.alt = 0; g.lock = false; if (this.hold > 0 && (this.hold -= dt) <= 0) g.hud.talk();
    if (this.at !== undefined) return this.enter(dt); this.wind(dt); if (this.seek.step(dt)) return this.skip(); if (t < T().look) return; this.once('go', 0, () => { g.cine = false; g.input.flush(); });
    const z = P.pos.z, v = Math.hypot(P.vel.x, P.vel.z); this.k = this.path.a; this.idle = v > .6 ? 0 : (this.idle || 0) + dt; this.prompt = this.seek.prompt || (this.idle > 1.6 && !this.moved ? 'move|Vá até a casa' : null); if (this.k > .06) this.moved = 1;
    if ((this.steps += v * dt) > 1.25) { this.steps = 0; g.audio.noise(.09, .075, 1500, 420, { Q: .8 }); if (Math.random() < .4) g.audio.noise(.04, .05, 4200, 2200, { Q: 2, at: .05 }); }
    LINES.forEach(([d, l], i) => { if (z < d && this.said === i) { this.said++; if (this.seek.on === undefined) this.say(l); } });
    // every pair of stakes answers as he goes by
    STAKES.forEach((s, i) => { if (i % 2 === 0 && z < s.z && !this.done['s' + i]) { this.done['s' + i] = 1; g.audio.tone(64 + i * 1.5, 58, .7, .13, 'sawtooth', { a: .2, wet: .7 }); g.audio.noise(.22, .05, 700, 360, { Q: 9, a: .05, wet: .4 }); } });
    // upstairs somebody comes to the window, looks, and puts out the light
    if (z < 4.5 && !this.gone_) { this.seen = (this.seen || 0) + dt; const u = this.seen; g.arena.window(u < 3.4, u < 1.2 ? lerp(-1.4, 0, smooth(0, 1.2, u)) : 0); this.once('look', 0, () => g.audio.tone(49, 47, 2.6, .20, 'sine', { a: .8, wet: .6 })); if (u > 3.4) { this.gone_ = 1; g.audio.noise(.05, .16, 2600, 900, { Q: 3, wet: .6 }); } }
    if (z < PORCH + .1) { this.at = 0; this.from = P.pos.clone(); g.cine = true; g.hud.cine(true); this.prompt = null; this.seek.end(); this.path.free = true; g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); }
  }
  examine() { if (!this.g.cine) this.seek?.use(); }
  /** straight to the table */
  skip() { const g = this.g; this.at = 0; this.gone = 1; this.prompt = null; this.seek.end(); g.cine = true; g.hud.dark(true); }
  /** through the door. It shuts behind him by itself */
  enter(dt) {
    const g = this.g, P = g.player, A = g.arena, t = this.at += dt; if (this.gone) { P.vel.set(0, 0, 0); if (t > .75) { g.over = 'exit'; g.endT = 0; } return; } const once = (k, at, fn) => this.once('e' + k, at, fn, t), stop = HALL + 7.4; if (P.st !== 'move') P.toMove(); P.alt = 0;
    const slam = 4.05, a = t < 1.5 ? lerp(this.open, 1.35, smooth(.1, 1.4, t)) : 1.35 * (1 - smooth(slam - .55, slam, t) ** 2); A.swing(a); once('creak', .1, () => { g.audio.noise(1.1, .10, 420, 760, { Q: 12, a: .3, wet: .5 }); g.audio.tone(116, 171, 1.1, .05, 'sawtooth', { a: .3, wet: .5 }); });
    const z = P.pos.z, near = clamp((z - stop) / 1.2), v = t < .35 ? 1.2 : 2.9 * smooth(0, 1, near); if (t < slam + .35) { const to = V(0, 0, z - 2.2).sub(P.pos), k = z > stop + .05 ? v : 0; P.vel.set(clamp(to.x * 1.6, -1.6, 1.6) * (k ? 1 : 0), 0, -k); P.yaw = P.yaw + wrap(Math.PI - P.yaw) * Math.min(1, dt * 7); P.pos.z = Math.max(P.pos.z, stop); } else P.vel.set(0, 0, 0);
    if (z < FRONT - .3 && !A.inside) { A.inside = 1; } if (z < FRONT - 1.2) once('salt', 0, () => { grains(g, P.pos, 22, 2.4); g.audio.noise(.25, .12, 6200, 3600, { Q: 1.5, wet: .4 }); lights.flash(P.pos.clone().setY(.5), SALT, 4, .5, .7); });
    if (z < HALL + 11 && (this.lampT = (this.lampT || 0) - dt) < 0 && A.under.visible) { this.lampT = .25; lights.flash(V(0, .5, HALL + 1.0), '#ff9a3c', 5.5, .55, rand(.55, .7)); }
    once('slam', slam, () => { this.clang(1.5); g.audio.boom(1.5); g.shake(.85); g.impact(.5, '#dfe8ff', V(0, 1.4, FRONT)); g.input.rumble(1, .7, 320); g.fx.puff(V(0, .3, FRONT - .6), '#a9a6b4', 14, 1.0, 3.4, .5, 1); for (let i = 0; i < 5; i++) grains(g, V(rand(-.9, .9), 0, FRONT - 1.25), 12, 3.6); });
    const turn = smooth(slam + .15, slam + .55, t) * (1 - smooth(slam + 2.0, slam + 2.6, t)); if (t > slam + .1) P.yaw = Math.PI * (1 - turn);
    once('back', slam + .5, () => g.hud.phaseCard('A porta não vai abrir de novo', 'Dentro da casa')); once('dark', slam + 4.0, () => { A.under.visible = false; g.audio.noise(.06, .2, 2400, 800, { Q: 3, wet: .6 }); g.audio.tone(41, 38, 2.4, .3, 'sine', { a: .3, wet: .5 }); }); once('go', slam + 5.0, () => g.hud.dark(true)); once('end', slam + 5.9, () => { g.over = 'exit'; g.endT = 0; });
  }
  /** back on guard */
  dispose() { this.guard?.(); this.seek?.end(); this.g.hud.skip(0); this.g.hud.cine(false); this.g.hud.talk(); }
  won() { } hit() { } frame() { return true; } next() { return { boss: 'reaper', arena: 'parlor', retry: 'Tentar de novo a partir da mesa comprida' }; }
  cam() {
    const g = this.g, P = g.player, dt = g.rdt, t = this.t, I = g.input; if (this.at === undefined && t < T().look) { const u = smooth(0, T().look, t); return { pos: V(lerp(-1.6, -.5, u), lerp(3.6, 2.7, u), lerp(19, 13.5, u)), look: V(0, lerp(5.6, 5.0, u), FRONT), fov: 44, kp: 60 }; }
    if (this.gone) return { pos: g.camPos.clone(), look: g.camLook.clone(), fov: 54, kp: 3 }; if (this.at !== undefined) { const e = this.at, z = P.pos.z; if (z > FRONT - .1 && e < 3) return { pos: V(1.1, 1.75, Math.max(z + 3.6, FRONT + 2)), look: V(0, 1.45, FRONT - 1), fov: 52, kp: 4 }; const s = 4.05; if (e < s + 2.0) return { pos: V(1.15, 1.25, HALL + 3.3), look: V(-.1, 1.45, FRONT), fov: 50, kp: this.in ? 6 : (this.in = 1, 400) }; return { pos: V(.95, 1.7, HALL + 10.4), look: V(-.15, 1.15, HALL), fov: 48, kp: this.out ? 3 : (this.out = 1, 400) }; }
    const free = Math.hypot(I.look.x, I.look.y) > .05, go = Math.hypot(P.vel.x, P.vel.z) > 1, O = this.orb; if (free) { O[0] = clamp(O[0] - I.look.x * 2.8 * dt, -2.2, 2.2); O[1] = clamp(O[1] + I.look.y * 1.8 * dt, -.42, .6); } else if (go) { O[0] = damp(O[0], 0, .9, dt); O[1] = damp(O[1], 0, .9, dt); }
    this.way = this.way === undefined ? this.path.yaw(P.pos.z) : this.way + wrap(this.path.yaw(P.pos.z) - this.way) * (1 - Math.exp(-2.4 * dt)); const y = g.camYaw = this.way + O[0], f = yawDir(y), r = V(-f.z, 0, f.x), pos = P.pos.clone().addScaledVector(f, -3.7).addScaledVector(r, .55); pos.y = 1.8 + O[1] * 2.6; const m = this.path.mid(pos.z), h = this.path.half(pos.z) + .25; pos.x = clamp(pos.x, m - h, m + h); return this.seek.look({ pos, look: P.pos.clone().addScaledVector(f, 5).setY(1.75 - O[1] * 5), fov: 54, kp: this.back ? 8 : (this.back = 1, 400) });
  }
}
