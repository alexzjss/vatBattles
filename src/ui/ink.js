// The interactions of a fight painted with a brush: the ring of a grab and the two inks of a clash of powers, on one
// canvas over the picture. No glow: dark ink under, the colour of whoever it belongs to over it, dry at the edges, and
// drops thrown off at every press. Reads g.struggle (combat/struggle.js) and g.duel.c.
import { paintKbd } from './glyph.js';
import { LABELS } from '../core/input.js';
import { PAL } from '../vfx/vfx.js';
import { TUNE } from '../combat/tuning.js';

const INK = '#0c0910', PAPER = '#efe7d8', TAU = Math.PI * 2;
/** the same bristles every frame: a stroke must not boil */
const noise = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (i, s) => { const n = Math.floor(i), f = i - n, u = f * f * (3 - 2 * f); return noise(n, s) * (1 - u) + noise(n + 1, s) * u; };
/** a brush stroke along at(u) -> [x, y, nx, ny], u from a to b: many hairs, thinning where the brush lands and lifts */
export function brush(c, at, a, b, width, color, seed, alpha = 1, hairs = 16) {
  if (b - a < .004) return; const steps = Math.max(8, Math.ceil((b - a) * 72)); c.strokeStyle = color; c.lineCap = 'round';
  for (let h = 0; h < hairs; h++) {
    const off = (h / (hairs - 1) - .5) + (noise(h, seed) - .5) * .12, edge = Math.abs(off) * 2, start = a + noise(h, seed + 1) * .03 * edge, end = b - noise(h, seed + 2) * .09 * edge; if (end <= start) continue;
    c.globalAlpha = alpha * (edge > .7 ? .55 + noise(h, seed + 3) * .25 : .92); c.lineWidth = width / hairs * (edge > .7 ? 1.1 : 2.1); c.beginPath(); let down = false;
    for (let i = 0; i <= steps; i++) {
      const u = start + (end - start) * i / steps, v = i / steps; if (edge > .55 && smooth(u * 34, seed + h * 7) < (edge - .55) * 1.1) { down = false; continue; } // dry brush
      const [x, y, nx, ny] = at(u), w = off * width * (.55 + .45 * Math.min(1, v * 7)) * (1 - .35 * Math.max(0, v - .8) * 5) + (smooth(u * 18, seed + h) - .5) * width * .12;
      if (down) c.lineTo(x + nx * w, y + ny * w); else c.moveTo(x + nx * w, y + ny * w); down = true;
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}
const ring = (x, y, r, from = -Math.PI / 2) => u => { const a = from + u * TAU, q = r * (1 + .035 * Math.sin(a * 2 + 1.7) + .02 * Math.sin(a * 5)); return [x + Math.cos(a) * q, y + Math.sin(a) * q, Math.cos(a), Math.sin(a)]; };

export class Ink {
  constructor(g, hud) {
    this.g = g; this.hud = hud; this.marks = []; this.cuts = []; this.drops = []; this.n = 0; this.bump = 0; this.burst = null; this.last = null; this.seed = 1;
    hud.insertAdjacentHTML('beforeend', '<canvas id="ink"></canvas><div id="mash"><kbd></kbd><span></span></div>'); this.cv = hud.querySelector('#ink'); this.c = this.cv.getContext('2d'); this.btn = hud.querySelector('#mash');
  }
  label(t) { const e = this.btn.lastChild; if (e.textContent !== t) e.textContent = t; }
  splash(x, y, color, n, speed, size = 4) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = speed * (.35 + Math.random()); this.drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: size * (.35 + Math.random() * Math.random() * 1.6), t: 0, life: .28 + Math.random() * .3, color: Math.random() < .3 ? INK : color }); } }
  /** a contest ended: the winner's ink across the middle of it */
  verdict(color) { this.burst = { t: 0, color, x: .5, y: .2, win: true, wide: true }; }
  /** a press judged, on a ring that closes: the ring flies apart in the hero's colour, or breaks in the enemy's */
  hit(ok, color, y = .73) { const g = this.g; color ||= (ok ? PAL[g.player.id]?.a : g.boss.pal?.a) || '#c8324a'; this.marks.push({ t: 0, ok, color, y }); this.splash(innerWidth / 2, innerHeight * y, color, ok ? 26 : 12, ok ? 480 : 240, ok ? 5 : 4); }
  /** a blow of an execution, drawn across the whole picture; 2 is the last one */
  slash(color, i) { const big = i === 2; this.cuts.push({ t: 0, color, big, a: [-.42, .5, -.16][i] ?? 0, y: [.42, .56, .5][i] ?? .5 }); this.splash(innerWidth * [.56, .44, .5][i], innerHeight * .5, color, big ? 50 : 16, big ? 900 : 520, big ? 7 : 4); }
  draw(dt, dev) {
    const g = this.g, c = this.c, W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); const fight = g.state === 'fight' && !g.over, s = fight && g.struggle && g.time - g.struggle.at < .12 && g.time >= g.struggle.at ? g.struggle : null, C = fight ? g.duel.c : null, L = fight ? g.duel.b : null, Q = fight ? g.duel.r || g.task?.beat : null, E = fight && g.player.st === 'exec';
    if (!s && this.last) { if (fight) { const won = this.last.k >= .9 || this.last.s.saved; this.burst = { t: 0, color: won ? this.last.color : this.last.foe, x: .5, y: this.last.y, win: won }; this.splash(W / 2, H * this.last.y, won ? this.last.color : this.last.foe, 46, 620, 6); } this.last = null; this.n = 0; }
    if (!!(s || L) !== this.btn.classList.contains('on')) this.btn.classList.toggle('on', !!(s || L));
    if (!s && !C && !L && !E && !(Q && Q.gap <= 0) && !this.burst && !this.drops.length && !this.marks.length && !this.cuts.length) { if (this.dirty) { c.clearRect(0, 0, this.cv.width, this.cv.height); this.dirty = false; } return; }
    if (this.cv.width !== Math.round(W * d) || this.cv.height !== Math.round(H * d)) { this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); this.dirty = true;
    const me = PAL[g.player.id]?.a || '#8fd0ff', foe = g.boss.pal?.a || '#c8324a', k_ = Math.max(.6, Math.min(1.25, H / 700));
    this.bump = Math.max(0, this.bump - dt * 7);
    if (s) {
      const y = .83, cx = W / 2, cy = H * y, R = 50 * k_ * (1 + .09 * this.bump) * (s.squeeze > 0 ? .88 : 1), w = 17 * k_, q = s.squeeze > 0 ? Math.random() * 3 - 1.5 : 0;
      this.last = { s, k: s.k, color: me, foe, y }; if (s.n !== this.n) { if (s.n > this.n) { this.bump = 1; const [x, yy] = ring(cx, cy, R)(s.k); this.splash(x, yy, me, 7, 230, 3.4 * k_); } this.n = s.n; }
      const shade = c.createRadialGradient(cx, cy, 0, cx, cy, R * 2); shade.addColorStop(0, 'rgba(8,6,12,.72)'); shade.addColorStop(1, 'rgba(8,6,12,0)'); c.fillStyle = shade; c.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
      brush(c, ring(cx + q, cy, R), 0, .985, w * 1.05, INK, 3, .9); // the hold
      brush(c, ring(cx + q, cy, R), 0, .97, w * .28, PAPER, 11, .22, 6);
      brush(c, ring(cx + q, cy, R), 0, Math.min(1, s.k), w, me, 5); // what he has broken of it
      if (s.left !== null) brush(c, ring(cx + q, cy, R + w * .95), 0, s.left, w * .3, s.left < .3 ? foe : PAPER, 17, s.left < .3 ? 1 : .6, 7); // time
      if (s.squeeze > 0) for (let i = 0; i < 3; i++) brush(c, ring(cx + q, cy, R * .93, i * 2.1 + g.time * 5), 0, .2, w * .8, foe, 23 + i, .95, 9); // he tightens
      if (s.down) { const v = c.createRadialGradient(cx, H * .5, H * .2, cx, H * .5, Math.max(W, H) * .65); v.addColorStop(0, 'rgba(20,0,6,0)'); v.addColorStop(1, `rgba(20,0,6,${.85 * (1 - s.k * .7)})`); c.fillStyle = v; c.fillRect(0, 0, W, H); }
      const b = this.btn; this.label(s.label || 'Aperte sem parar'); b.style.top = `${cy}px`; if (b._d !== dev) { b._d = dev; paintKbd(b.firstChild, LABELS[dev].light, dev); }
      b.classList.toggle('tight', s.squeeze > 0); b.firstChild.style.transform = `scale(${1 - .14 * this.bump})`;
    }
    if (L) { // blade lock: a pulse closes on the mark, and the bar under it says who is giving ground
      const cx = W / 2, cy = H * .81, R = 40 * k_, X = TUNE.lock, u = L.u, near = u >= X.from && !L.used, k = Math.max(0, Math.min(1, L.k)), half = 150 * k_, y = cy - R - 24 * k_;
      brush(c, ring(cx, cy, R), 0, .985, 11 * k_, INK, 61, .9); brush(c, ring(cx, cy, R), 0, .98, 5 * k_, near ? me : PAPER, 67, near ? 1 : .45, 7);
      if (!L.used) { const q = R * (1 + 1.5 * Math.max(0, 1 - u)); brush(c, ring(cx, cy, q, u * 2), 0, .97, 7 * k_, PAPER, 71, Math.min(1, .25 + u), 8); }
      const line = v => [cx - half + v * half * 2, y + Math.sin(v * 4) * 2, 0, 1];
      brush(c, line, -.03, 1.03, 22 * k_, INK, 73, .9, 16); brush(c, v => line(1 - v), 0, 1 - k, 13 * k_, foe, 79); brush(c, line, 0, k, 13 * k_, me, 83);
      const b = this.btn; this.label('Aperte no ritmo'); b.style.top = cy + 'px'; if (b._d !== dev) { b._d = dev; paintKbd(b.firstChild, LABELS[dev].light, dev); } b.classList.toggle('tight', !L.good && L.n > 0); b.firstChild.style.transform = `scale(${L.used ? .86 : 1})`;
    }
    if (Q && Q.gap <= 0 && !L && !s) { // the ring of a scene or of an exchange: it closes on the button
      const cx = W / 2, cy = H * .73, R = 46 * k_, u = Q.t / Q.max, q = R * (1 + 1.6 * Math.max(-.12, 1 - u));
      const sh = c.createRadialGradient(cx, cy, R * .6, cx, cy, R * 2.2); sh.addColorStop(0, 'rgba(8,6,12,.6)'); sh.addColorStop(1, 'rgba(8,6,12,0)'); c.fillStyle = sh; c.fillRect(cx - R * 2.2, cy - R * 2.2, R * 4.4, R * 4.4);
      brush(c, ring(cx, cy, R), 0, .985, 13 * k_, INK, 89, .92); brush(c, ring(cx, cy, R), 0, .97, 4 * k_, me, 97, .9, 6);
      brush(c, ring(cx, cy, q, -Math.PI / 2 + u * 2.4), 0, .93, 13 * k_, INK, 101, .7, 10); brush(c, ring(cx, cy, q, -Math.PI / 2 + u * 2.4), 0, .92, 8 * k_, PAPER, 103, 1, 10);
    }
    this.marks = this.marks.filter(m => (m.t += dt) < .42);
    for (const m of this.marks) {
      const t = m.t / .42, cx = W / 2, cy = H * m.y, R = 46 * k_, a = 1 - t * t;
      if (m.ok) { brush(c, ring(cx, cy, R * (1 + t * 1.5), t * 3), 0, .9, 18 * k_ * (1 - t * .6), m.color, 107, a, 14); brush(c, u => [cx - R * 2.4 + u * R * 4.8, cy + R * (.9 - u * 1.8), .35, 1], Math.max(0, t * 2 - 1), Math.min(1, t * 4), 12 * k_, PAPER, 109, a, 10); }
      else for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + .7; brush(c, ring(cx + Math.cos(an) * t * 40, cy + Math.sin(an) * t * 40 + t * t * 60, R, an + t * 1.4), 0, .17, 12 * k_, i % 2 ? m.color : INK, 113 + i, a, 9); }
    }
    if (E) { const v = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, Math.max(W, H) * .7); v.addColorStop(0, 'rgba(8,5,10,0)'); v.addColorStop(1, 'rgba(8,5,10,.75)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
    this.cuts = this.cuts.filter(m => (m.t += dt) < (m.big ? .6 : .26));
    for (const m of this.cuts) { // the stroke crosses the picture at once and then thins away
      const t = m.t / (m.big ? .6 : .26), len = W * .72, dx = Math.cos(m.a), dy = Math.sin(m.a), cx = W / 2, cy = H * m.y, line = u => { const v = (u - .5) * len, bow = Math.sin(u * Math.PI) * 18; return [cx + dx * v - dy * bow, cy + dy * v + dx * bow, -dy, dx]; };
      const to = Math.min(1, t * 6), from = Math.max(0, t * 1.5 - .5), w = (m.big ? 58 : 22) * k_ * (1 - t * .7);
      brush(c, line, from, to, w * 1.5, INK, 127, .8 * (1 - t), 20); brush(c, line, from, to, w, m.color, 131, 1 - t * t, 18); brush(c, line, from, to, w * .22, PAPER, 137, 1 - t, 6);
    }
    if (C) {
      const half = Math.min(330, W * .37), x0 = W / 2 - half, y = (this.bar ||= this.c.canvas.parentNode.querySelector('#clash div')).getBoundingClientRect().top + 11, w = 28 * k_, line = u => [x0 + u * half * 2, y + Math.sin(u * 5) * 2 - u * 6, 0, 1], k = Math.max(0, Math.min(1, C.k)), m = k + Math.sin(C.t * 37) * .004;
      if (C.n !== this.cn) { if (C.n > this.cn) { this.bump = 1; this.splash(line(k)[0], line(k)[1], me, 6, 300, 4); } this.cn = C.n; }
      brush(c, line, -.02, 1.02, w * 1.55, INK, 29, .88, 22);
      brush(c, u => line(1 - u), 0, 1 - m, w, foe, 31); brush(c, line, 0, m, w * (1 + .12 * this.bump), me, 37);
      const [mx, my] = line(m), tooth = u => [mx + (smooth(u * 9, Math.floor(C.t * 14)) - .5) * 16, my + (u - .5) * w * 2.2, 1, 0];
      brush(c, tooth, 0, 1, 9 * k_, PAPER, 41, .95, 8);
      if (C.surge > 0) { brush(c, u => line(1 - u * (1 - m)), 0, 1, w * 1.5, foe, 43 + Math.floor(C.t * 20), .5, 12); this.splash(mx, my, foe, 2, 340, 3.5); }
      if (Math.random() < dt * 30) this.splash(mx, my, Math.random() < .5 ? me : foe, 1, 260, 3);
    } else this.cn = 0;
    const B = this.burst;
    if (B) {
      B.t += dt; const t = B.t / .55, cx = W * B.x, cy = H * B.y, a = Math.max(0, 1 - t * t);
      if (B.win) { const half = (B.wide ? Math.min(420, W * .46) : 150 * k_) * Math.min(1, .35 + t * 2.4); brush(c, u => [cx - half + u * half * 2, cy + (.5 - u) * 26, 0, 1], 0, Math.min(1, t * 3.2), 42 * k_, B.color, 47, a, 24); }
      else for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + .4, o = 50 * k_ + t * 90; brush(c, ring(cx + Math.cos(an) * t * 50, cy + Math.sin(an) * t * 50 + t * t * 70, o * (1 - t * .5), an + t), 0, .1, 15 * k_, i % 2 ? B.color : INK, 53 + i, a, 9); } // the ring breaks
      if (t >= 1) this.burst = null;
    }
    this.drops = this.drops.filter(p => (p.t += dt) < p.life);
    for (const p of this.drops) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-5 * dt); p.vy = p.vy * Math.exp(-5 * dt) + 700 * dt; const a = Math.atan2(p.vy, p.vx), l = 1 + Math.min(2.4, Math.hypot(p.vx, p.vy) / 260), r = p.r * (1 - p.t / p.life * .6); c.fillStyle = p.color; c.globalAlpha = 1 - (p.t / p.life) ** 3; c.beginPath(); c.ellipse(p.x, p.y, r * l, r, a, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
}
