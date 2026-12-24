// The interactions of a fight painted with a brush: the ring of a grab and the two inks of a clash of powers, on one
// canvas over the picture. No glow: dark ink under, the colour of whoever it belongs to over it, dry at the edges, and
// drops thrown off at every press. Reads g.struggle (combat/struggle.js) and g.duel.c.
import { paintKbd } from './glyph.js';
import { LABELS } from '../core/input.js';
import { PAL } from '../vfx/vfx.js';

const INK = '#0c0910', PAPER = '#efe7d8', TAU = Math.PI * 2;
/** the same bristles every frame: a stroke must not boil */
const noise = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (i, s) => { const n = Math.floor(i), f = i - n, u = f * f * (3 - 2 * f); return noise(n, s) * (1 - u) + noise(n + 1, s) * u; };
/** a brush stroke along at(u) -> [x, y, nx, ny], u from a to b: many hairs, thinning where the brush lands and lifts */
function brush(c, at, a, b, width, color, seed, alpha = 1, hairs = 16) {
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
    this.g = g; this.hud = hud; this.drops = []; this.n = 0; this.bump = 0; this.burst = null; this.last = null; this.seed = 1;
    hud.insertAdjacentHTML('beforeend', '<canvas id="ink"></canvas><div id="mash"><kbd></kbd><span>Aperte sem parar</span></div>'); this.cv = hud.querySelector('#ink'); this.c = this.cv.getContext('2d'); this.btn = hud.querySelector('#mash');
  }
  splash(x, y, color, n, speed, size = 4) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = speed * (.35 + Math.random()); this.drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: size * (.35 + Math.random() * Math.random() * 1.6), t: 0, life: .28 + Math.random() * .3, color: Math.random() < .3 ? INK : color }); } }
  /** a contest ended: the winner's ink across the middle of it */
  verdict(color) { this.burst = { t: 0, color, x: .5, y: .2, win: true, wide: true }; }
  draw(dt, dev) {
    const g = this.g, c = this.c, W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); const fight = g.state === 'fight' && !g.over, s = fight && g.struggle && g.time - g.struggle.at < .12 && g.time >= g.struggle.at ? g.struggle : null, C = fight ? g.duel.c : null;
    if (!s && this.last) { if (fight) { const won = this.last.k >= .9 || this.last.s.saved; this.burst = { t: 0, color: won ? this.last.color : this.last.foe, x: .5, y: this.last.y, win: won }; this.splash(W / 2, H * this.last.y, won ? this.last.color : this.last.foe, 46, 620, 6); } this.last = null; this.n = 0; }
    if (!!s !== this.btn.classList.contains('on')) this.btn.classList.toggle('on', !!s);
    if (!s && !C && !this.burst && !this.drops.length) { if (this.dirty) { c.clearRect(0, 0, this.cv.width, this.cv.height); this.dirty = false; } return; }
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
      const b = this.btn; b.style.top = `${cy}px`; if (b._d !== dev) { b._d = dev; paintKbd(b.firstChild, LABELS[dev].light, dev); }
      b.classList.toggle('tight', s.squeeze > 0); b.firstChild.style.transform = `scale(${1 - .14 * this.bump})`;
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
