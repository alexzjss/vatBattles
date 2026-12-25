// The life that moves inside the HUD: a tileable cloud of energy made in code for the two bars, and the coloured smoke that rises from
// whatever is ready to be used.
const W = 384, H = 48;
/* value noise that repeats every W pixels, so the sheet can slide for ever without a seam */
const lattice = (cols, rows, seed) => { let s = seed; const g = Array.from({ length: cols * (rows + 1) }, () => (s = (s * 16807) % 2147483647) / 2147483647); const at = (i, j) => g[((i % cols) + cols) % cols + Math.min(rows, Math.max(0, j)) * cols]; const ease = t => t * t * (3 - 2 * t);
  return (x, y) => { const u = x / W * cols, v = y / H * rows, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
function sheet(seed) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), I = x.createImageData(W, H), D = I.data;
  const big = lattice(6, 3, seed), mid = lattice(14, 5, seed * 7), fine = lattice(34, 10, seed * 13), warp = lattice(8, 3, seed * 29);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = (warp(i, j) - .5) * 46, n = big(i + q, j + q * .25) * .55 + mid(i - q, j + q * .3) * .3 + fine(i + q * 2, j) * .15;
    /* bright filaments where the cloud folds, dark pockets where it thins */
    const fil = Math.pow(1 - Math.min(1, Math.abs(n - .52) * 7), 3), cloud = Math.max(0, n - .5) * 2.2, dark = Math.max(0, .46 - n) * 3, k = (j * W + i) * 4, lum = dark > 0 ? 0 : 255;
    D[k] = D[k + 1] = D[k + 2] = lum; D[k + 3] = dark > 0 ? Math.min(150, dark * 255) : Math.min(235, (fil * .75 + cloud * .6) * 255);
  }
  x.putImageData(I, 0, 0); return `url(${c.toDataURL()})`;
}
/* one curl of smoke: folded noise inside a soft round edge, only its alpha matters (the colour comes from the style) */
function puff(seed) {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), I = x.createImageData(N, N), D = I.data;
  const at = (cols, k) => { const n = lattice(cols, cols, seed * k); return (i, j) => n(i / N * W, j / N * H); }, wx = at(4, 3), wy = at(4, 5), a = at(5, 11), b = at(11, 17), d = at(23, 31);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i + (wx(i, j) - .5) * 70, v = j + (wy(i, j) - .5) * 70, n = a(u, v) * .55 + b(u, v) * .3 + d(u, v) * .15, r = Math.hypot(i - N / 2, j - N / 2) / (N / 2), rim = r + (a(j, i) - .5) * .7, fall = Math.max(0, 1 - rim * rim * 1.15) * Math.max(0, Math.min(1, (1 - r) * 4)), k = (j * N + i) * 4;
    D[k] = D[k + 1] = D[k + 2] = 255; D[k + 3] = Math.min(255, Math.pow(Math.max(0, n - .3) * 2.1, 1.5) * fall * 330);
  }
  x.putImageData(I, 0, 0); return `url(${c.toDataURL()})`;
}
/** hands the two sheets and the curls of smoke to the style (status.css slides them over life and aura, and lifts the smoke) */
export function fluid(me) { me.style.setProperty('--flow1', sheet(11)); me.style.setProperty('--flow2', sheet(947)); [5, 71, 233].forEach((s, i) => me.style.setProperty('--puff' + i, puff(s))); }
/** the smoke of one thing: hidden until it is marked ready */
export const smoke = (n = 5) => `<span class="smoke">${Array.from({ length: n }, (_, i) => { const r = k => (Math.sin((i + 1) * k) * 43758.5453 % 1 + 1) % 1, t = 2.2 + r(4.1) * 1.2; return `<i style="--p:var(--puff${i % 3});--x:${((r(12.9) - .5) * 26).toFixed(0)};--dx:${((r(37.7) - .5) * 36).toFixed(0)};--t:${t.toFixed(2)}s;--d:-${(i / n * t).toFixed(2)}s;--turn:${((i % 2 ? 1 : -1) * (50 + r(55.3) * 80)).toFixed(0)}deg"></i>`; }).join('')}</span>`;
