// Demonstração: folhas de animação desenhadas por código (8 quadros numa grade 4x2). Fora do jogo publicado.
import * as THREE from 'three';
const S = 256, INK = '#140c08';
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function sheet(draw) {
  const c = document.createElement('canvas'); c.width = S * 4; c.height = S * 2; const x = c.getContext('2d'); x.lineJoin = 'miter'; x.miterLimit = 3;
  for (let i = 0; i < 8; i++) { x.save(); x.beginPath(); x.rect((i % 4) * S, (i >> 2) * S, S, S); x.clip(); x.translate((i % 4) * S + S / 2, (i >> 2) * S + S / 2); draw(x, i / 7, i, rng(77 + i * 131)); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; return t;
}
const poly = (x, P, fill, line) => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); if (line) { x.strokeStyle = INK; x.lineWidth = line; x.stroke(); } x.fillStyle = fill; x.fill(); };
const star = (r, n, out, inn) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * 6.283 + (r() - .5) * .18, d = i % 2 ? inn * (.7 + r() * .6) : out * (.45 + r() * .55); return [Math.cos(a) * d, Math.sin(a) * d]; });
/** o golpe: clarão, estrela farpada, oco que se abre e se despedaça */
const impacto = (x, k, i, r) => {
  const R = 124 * (1 - Math.pow(1 - Math.min(1, .25 + k * 1.2), 3));
  if (i < 5) { const n = 11 + i; poly(x, star(r, n, R, R * .34), '#c8741a', 9); poly(x, star(r, n, R * .8, R * .28), '#ffc62e'); poly(x, star(r, n, R * .55, R * .22), '#fff3b0'); if (i < 3) poly(x, star(r, 7, R * .34, R * .16), '#ffffff'); if (i > 1) { x.globalCompositeOperation = 'destination-out'; poly(x, star(r, 9, R * (i - 1) * .22, R * (i - 1) * .1), '#000'); x.globalCompositeOperation = 'source-over'; } }
  else for (let j = 0; j < 26 - i * 2; j++) { const a = r() * 6.283, d = 40 + k * 60 + r() * 20, L = (30 + r() * 40) * (1.25 - k), w = (4 + r() * 8) * (1.2 - k), C = Math.cos(a), N = Math.sin(a); poly(x, [[C * d, N * d], [C * (d + L * .4) - N * w, N * (d + L * .4) + C * w], [C * (d + L), N * (d + L)], [C * (d + L * .4) + N * w * .3, N * (d + L * .4) - C * w * .3]], j % 3 ? '#ffc62e' : '#fff3b0', 4); }
};
/** o raio: cada quadro é um desenho novo, com galhos que afinam */
const raio = (x, k, i, r) => {
  const branch = (a, b, w, d) => {
    const P = [a], n = 6; for (let j = 1; j < n; j++) { const t = j / n, o = (r() - .5) * 62 * (d ? .5 : 1); P.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / 240 * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / 240 * o]); } P.push(b);
    const L = [], R = []; P.forEach((p, j) => { const q = P[Math.min(j + 1, P.length - 1)], o = P[Math.max(j - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1, t = j / (P.length - 1), h = w * Math.sin(Math.PI * (.12 + t * .88)) * (j % 2 ? 1.35 : .8) + .5; L.push([p[0] - dy / m * h, p[1] + dx / m * h]); R.unshift([p[0] + dy / m * h, p[1] - dx / m * h]); });
    poly(x, [...L, ...R], '#ffc62e', 8); x.beginPath(); P.forEach(([u, v], j) => j ? x.lineTo(u, v) : x.moveTo(u, v)); x.strokeStyle = '#fffbe0'; x.lineWidth = w * .75; x.stroke();
    if (d < 1) for (let j = 0; j < 2; j++) { const p = P[2 + j * 2]; branch(p, [p[0] + 30 + r() * 30, p[1] + (r() - .5) * 120], w * .5, d + 1); }
  };
  const w = 9 * (1 - k * .55); if (i % 2) branch([-118, (r() - .5) * 60], [112, (r() - .5) * 60], w, 0); else { branch([-110, -30 + r() * 30], [100, 40], w, 0); branch([-60, 60], [80, -70], w * .6, 1); }
};
/** poeira: blocos redondos em dois tons e contorno, que se abrem em buracos e somem */
const fumaca = (x, k, i, r0) => {
  const r = rng(5), g = .45 + Math.sqrt(k) * .6, B = Array.from({ length: 11 }, () => { const a = r() * 6.283, d = r() * 62; return [Math.cos(a) * d * g, (Math.sin(a) * d * .7 + 18 - k * 34) * g, (26 + r() * 30) * g * (1 - k * k * .35)]; });
  const disc = (u, v, s, c) => { x.beginPath(); x.arc(u, v, Math.max(1, s), 0, 6.283); x.fillStyle = c; x.fill(); };
  for (const [u, v, s] of B) disc(u, v, s + 5, INK); for (const [u, v, s] of B) disc(u, v, s, '#6f625c'); for (const [u, v, s] of B) disc(u - s * .14, v - s * .2, s * .78, '#a4938a'); for (const [u, v, s] of B.slice(0, 6)) disc(u - s * .3, v - s * .42, s * .34, '#cdbfb2');
  x.globalCompositeOperation = 'destination-out'; for (let j = 0; j < i * i * .75; j++) disc((r() - .5) * 190 * g, (r() - .5) * 150 * g, 6 + r() * 17 * k, '#000');
};
export const folhas = () => ({ impacto: sheet(impacto), raio: sheet(raio), fumaca: sheet(fumaca) });
