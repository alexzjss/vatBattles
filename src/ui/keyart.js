// The picture behind the main menu, laid out as the title menu of Breath of the Wild: an ochre ground with curls in it that
// falls into dusk on the right, broad strokes of white paint, and over them the splash art of the three heroes together
// (fighters/menu.webp). The strokes and the curls are painted here; nothing is taken from the game copied.
import { rng } from '../core/math.js';

/** the ground: ochre to dusk, with curls drawn faintly all over it */
function ground(c) {
  const g = c.getContext('2d'), R = rng(7), W = c.width = 1600, H = c.height = 900, l = g.createLinearGradient(0, H * .35, W, H * .65);
  l.addColorStop(0, '#a8936a'); l.addColorStop(.42, '#937d5c'); l.addColorStop(.72, '#6b5a50'); l.addColorStop(1, '#453940'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  for (let y = 0; y < H + 90; y += 66) for (let x = 0; x < W + 90; x += 74) {
    const cx = x + (R() - .5) * 40, cy = y + (R() - .5) * 36, r = 18 + R() * 30, a0 = R() * 6.3, way = R() < .5 ? -1 : 1, turns = 1.3 + R() * 1.2;
    g.strokeStyle = R() < .6 ? 'rgba(255,238,200,.06)' : 'rgba(40,26,20,.07)'; g.lineWidth = 2 + R() * 3; g.beginPath();
    for (let i = 0; i <= 48; i++) { const u = i / 48, a = a0 + way * u * turns * 6.283, rr = r * (1.25 - u); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.stroke();
  }
}

/** one dry stroke of a broad brush from a to b: many bristles, each starting and stopping where it likes */
function stroke(g, R, [ax, ay], [bx, by], width, bow) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const at = (u, o) => { const k = Math.sin(u * Math.PI) * bow + o; return [ax + dx * u + nx * k, ay + dy * u + ny * k]; };
  for (let i = 0; i < 150; i++) {
    const s = i / 149 - .5 + (R() - .5) * .03, edge = Math.abs(s) * 2, u0 = R() * R() * .24 + edge * edge * .08, u1 = 1 - R() * R() * .34 - edge * edge * .1;
    g.strokeStyle = `rgba(255,${250 - R() * 10 | 0},${228 - R() * 24 | 0},${(.66 + R() * .34) * (1 - edge * edge * .45)})`; g.lineWidth = width / 150 * (1.1 + R() * 2.2); g.beginPath();
    for (let j = 0; j <= 14; j++) { const u = u0 + (u1 - u0) * j / 14; g[j ? 'lineTo' : 'moveTo'](...at(u, s * width * (.55 + .45 * Math.sin(Math.min(1, u * 1.15) * Math.PI)))); }
    g.stroke();
  }
}

/** the paint behind the heroes: from the foot on the left up to the right, as a slash */
function paint(c) {
  const g = c.getContext('2d'), R = rng(31); c.width = c.height = 1200; g.lineCap = 'round';
  const j = () => (R() - .5) * 70;
  stroke(g, R, [110 + j(), 960 + j()], [960 + j(), 70 + j()], 400, 34);
  stroke(g, R, [60 + j(), 640 + j()], [590 + j(), 150 + j()], 170, -30);
  stroke(g, R, [400 + j(), 1060 + j()], [1140 + j(), 370 + j()], 200, 26);
  stroke(g, R, [250 + j(), 790 + j()], [860 + j(), 260 + j()], 420, -16);
  stroke(g, R, [330 + j(), 640 + j()], [760 + j(), 250 + j()], 250, 8);
}

/** builds the picture inside the menu's own section, once */
export function keyArt(el) {
  el.insertAdjacentHTML('afterbegin', '<div class="ka" aria-hidden="true"><canvas class="ground"></canvas><div class="hero"><canvas class="paint"></canvas><img src="fighters/menu.webp" alt="" decoding="async"></div></div>');
  ground(el.querySelector('.ground')); paint(el.querySelector('.paint'));
}
