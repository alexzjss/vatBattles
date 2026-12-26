// One square of the tactical map, made off the main thread: the heights of its mesh and the satellite picture laid over it, both read from the ground that is walked (world/wild).
import { ground, beyondEdge, cold, wood, wet, road, WATER, vn, fbm } from '../../world/wild/land.js'; import * as G from '../../world/wild/globe.js'; import { TERRAS } from '../../world/wild/lands.js';

/** muted, as land photographed from very high: [open ground, what patches it, high ground] */
const LAND = { vento: [[86, 88, 58], [112, 102, 70], [96, 84, 66]], metal: [[66, 78, 54], [90, 90, 66], [80, 74, 62]], agua: [[54, 80, 58], [74, 90, 62], [76, 80, 66]], terra: [[122, 100, 70], [104, 76, 54], [102, 76, 58]], natureza: [[60, 80, 46], [86, 92, 52], [86, 80, 58]], fogo: [[78, 58, 48], [56, 46, 44], [72, 48, 42]], gelo: [[160, 170, 176], [190, 196, 202], [120, 124, 132]] };
/** the lands of the Nation of Nature, in the colours of their own earth, put out as the rest is */
const dull = (c, k) => { const v = parseInt(c.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255, m = r * .3 + g * .55 + b * .15; return [r, g, b].map(q => (m + (q - m) * .72) * k); }, OWN = Object.fromEntries(Object.entries(TERRAS).map(([k, l]) => [k, [dull(l.skin[0], .66), dull(l.skin[1], .66), dull(l.skin[1], .8)]]));
const MIXT = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], own = (x, z) => { for (let i = 0; i < 3; i++) for (let c = 0; c < 3; c++) MIXT[i][c] = G.blend(x, z, (T, id) => OWN[id][i][c]); return MIXT; };
const DEEP = [31, 40, 48], SHELF = [52, 70, 78], COAST = [150, 164, 160], ROCK = [96, 90, 82], CRAG = [128, 121, 110], SNOW = [208, 214, 220], WOOD = [30, 48, 32], PINE = [62, 78, 74], ROAD = [178, 162, 128], SAND = [134, 122, 94], LAKE = [40, 62, 74];
const smooth = (a, c, v) => { const t = v <= a ? 0 : v >= c ? 1 : (v - a) / (c - a); return t * t * (3 - 2 * t); };
const hash = (i, j) => { let t = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
const curve = (p0, p1, p2, p3, t) => p1 + .5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));

/** t = { x0, z0, w, h, M: mesh cells, T: picture side } */
function make(t) {
  const { x0, z0, w, h, M, T } = t, sx = w / M, sz = h / M, N = M + 5, size = N * N, m = Math.max(w, h) / (T - 1), fine = m < 20;
  const H = new Float32Array(size), S = new Float32Array(size), C = new Float32Array(size), W = new Float32Array(size);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = j * N + i, x = x0 + (i - 2) * sx, z = z0 + (j - 2) * sz, out = G.outside(x, z), s = out ? G.inland(x, z) : 200;
    S[q] = s; if (s < -160) { H[q] = WATER - 14; continue; }
    H[q] = Math.max(WATER - 14, out ? beyondEdge(x, z) : ground(x, z)); C[q] = cold(x, z); W[q] = wood(x, z);
  }
  // grid coordinates of a point given in texels or vertices: u in [0, 1] across the tile
  const read = (g, u, v) => { const a = Math.max(0, Math.min(N - 1.001, u * M + 2)), b = Math.max(0, Math.min(N - 1.001, v * M + 2)), i = a | 0, j = b | 0, p = a - i, q = b - j, k = j * N + i; return (g[k] * (1 - p) + g[k + 1] * p) * (1 - q) + (g[k + N] * (1 - p) + g[k + N + 1] * p) * q; };
  const bend = (u, v) => { const a = Math.max(1, Math.min(N - 2.001, u * M + 2)), b = Math.max(1, Math.min(N - 2.001, v * M + 2)), i = a | 0, j = b | 0, p = a - i, q = b - j, row = r => { const k = r * N + i; return curve(H[k - 1], H[k], H[k + 1], H[k + 2], p); }; return curve(row(j - 1), row(j), row(j + 1), row(j + 2), q); };
  /** ridges and gullies finer than the grid: strong in the mountains, faint on the plains */
  const detail = (x, z, y, s) => { const high = smooth(16, 62, y); let amp = 1, f = 1 / Math.max(90, m * 22), r = 0; const warp = (fbm(x * .006, z * .006) - .5) * 60; for (let o = 0; o < 5 && 1 / f > m * 2.4; o++) { const v = 1 - Math.abs(vn((x + warp) * f + o * 17, (z - warp) * f - o * 9) * 2 - 1); r += (v * v - .42) * amp; amp *= .55; f *= 2.1; } return r * (1.1 + high * Math.min(17, Math.max(10, m * 1.2))) * smooth(0, 40, s); };
  const dry = (x, z, y, s) => !(s < 0 || !G.outside(x, z) && (y < -2 || wet(x, z) > .5 && y < WATER + .4));

  const heights = new Float32Array((M + 1) * (M + 1));
  for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { const u = i / M, v = j / M, x = x0 + u * w, z = z0 + v * h, s = read(S, u, v); let y = bend(u, v); if (dry(x, z, y, s)) y = Math.max(WATER + .35, y + detail(x, z, y, s)); else y = s < 0 ? WATER : Math.max(WATER, Math.min(y, WATER + .2)); heights[j * (M + 1) + i] = y; }

  // the picture: heights of every texel first (one ring more, for the slopes at the edges)
  const R = T + 2, E = new Float32Array(R * R), sea = new Uint8Array(R * R), green = new Float32Array(R * R), crown = new Float32Array(R * R), px = w / (T - 1), pz = h / (T - 1), tree = Math.max(7, m * 2.6);
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
    const n = j * R + i, u = (i - 1) / (T - 1), v = (j - 1) / (T - 1), x = x0 + u * w, z = z0 + v * h, s = read(S, u, v); let y = bend(u, v);
    if (!dry(x, z, y, s)) { sea[n] = s < 0 ? 1 : 2; E[n] = WATER; continue; }
    y = Math.max(WATER + .35, y + detail(x, z, y, s));
    const wd = smooth(.24, .5, read(W, u, v)) * (1 - smooth(48, 66, y));
    if (wd > 0) {
      green[n] = wd;
      if (fine) { // one crown to a cell, kept in world metres so that neighbouring tiles agree
        const a = x / tree, c = z / tree, ai = Math.floor(a), ci = Math.floor(c); let best = 0;
        for (let p = ai - 1; p <= ai + 1; p++) for (let q = ci - 1; q <= ci + 1; q++) { if (hash(p + 91, q) > wd) continue; const du = a - p - .15 - hash(p, q) * .7, dv = c - q - .15 - hash(q, p + 7) * .7, k = .55 + hash(p + 3, q + 5) * .3, d = (du * du + dv * dv) / (k * k); if (d < 1) best = Math.max(best, 1 - d); }
        crown[n] = best; y += best * tree * .45;
      }
    }
    E[n] = y;
  }
  const rgba = new Uint8ClampedArray(T * T * 4), exag = 2.2 + Math.min(2.5, m / 8), sun = [-.55, -.6, .58];
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const n = (j + 1) * R + i + 1, u = i / (T - 1), v = j / (T - 1), x = x0 + u * w, z = z0 + v * h, s = read(S, u, v), grain = vn(x / (m * 1.7), z / (m * 1.7)) - .5;
    let r, g, b;
    const mix = (c, k) => { if (k <= 0) return; r += (c[0] - r) * k; g += (c[1] - g) * k; b += (c[2] - b) * k; };
    if (sea[n]) {
      if (sea[n] === 1) {
        const d = -s; [r, g, b] = DEEP; mix(SHELF, 1 - smooth(0, 520, d + (fbm(x * .003, z * .003) - .5) * 260));
        // lines of depth round every coast, as on a chart
        if (d < 700) { const k = d / 85, off = Math.abs(k - Math.round(k)) * 85; if (k > .5 && off < m * .7) mix(COAST, .16 * (1 - d / 700)); }
        if (d < Math.max(5, m * 1.5)) mix(COAST, .75);
      } else { [r, g, b] = LAKE; }
      const swell = vn(x / (m * 14) + vn(x / 700, z / 700) * 3, z / (m * 7)) - .5; r += swell * 4 + grain * 3; g += swell * 4 + grain * 3; b += swell * 5 + grain * 3;
    } else {
      const out = G.outside(x, z), nation = out ? G.nationAt(x, z) : 'natureza', [open, patch, high] = G.landOf(x, z) ? own(x, z) : LAND[nation] || LAND.natureza, y = E[n];
      const l = E[n - 1], rt = E[n + 1], up = E[n - R], dn = E[n + R], nx = (l - rt) * exag / (2 * px), ny = (up - dn) * exag / (2 * pz), len = Math.hypot(nx, ny, 1), slope = 1 - 1 / len;
      [r, g, b] = open; mix(patch, smooth(.4, .66, fbm(x * .006, z * .006))); mix(patch.map(c => c * .7), smooth(.54, .74, fbm(x * .021 + 7, z * .021)) * .6); mix(open.map(c => c * 1.28), smooth(.6, .8, fbm(x * .013 + 31, z * .013 + 5)) * .4);
      mix(high, smooth(20, 46, y)); mix(CRAG, smooth(52, 90, y));
      const snow = Math.max(read(C, u, v), smooth(68, 96, y));
      if (green[n]) mix(snow > .5 ? PINE : WOOD, crown[n] ? .9 : green[n] * (fine ? .45 : .7 + grain * .5));
      mix(ROCK, smooth(.2, .52, slope) * (crown[n] ? .2 : .8));
      mix(SNOW, smooth(.3, .85, snow + (fbm(x * .03, z * .03) - .5) * .5 - slope * .65) * (crown[n] ? .5 : .95));
      if (out && s < Math.max(14, m * 3)) mix(SAND, .7 * (1 - smooth(0, Math.max(14, m * 3), s)));
      const lit = (nx * sun[0] + ny * sun[1] + sun[2]) / len - sun[2], wide = 6, hollow = ((E[n - Math.min(i, wide)] + E[n + Math.min(T - 1 - i, wide)] + E[n - Math.min(j, wide) * R] + E[n + Math.min(T - 1 - j, wide) * R]) / 4 - y) / (m * 4 + 3);
      const k = 1 + Math.max(-.5, Math.min(.5, lit * .85)) - Math.max(-.6, Math.min(1, hollow)) * .2;
      const fleck = grain * 16 + (hash(Math.round(x / m), Math.round(z / m)) - .5) * 9; r = r * k + fleck; g = g * k + fleck; b = b * k + fleck;
      if (lit < 0) b += -lit * 12; else { r += lit * 14; g += lit * 9; }
      // height lines
      const step = m < 5 ? 6 : 14, f = y / step, gy = Math.hypot(rt - l, dn - up) / 2; if (m < 30 && gy > .02 && Math.abs(f - Math.round(f)) * step < gy * .55) mix([196, 196, 170], .14);
      const Rd = road(x, z), half = Math.max(Rd.w * .5, m * .55); if (Rd.d < half + m) mix(ROAD, (1 - smooth(half * .6, half + m * .6, Rd.d)) * (m > 20 ? .45 : .85));
    }
    // the squares of the survey
    const gx = Math.abs(x / 256 - Math.round(x / 256)) * 256, gz = Math.abs(z / 256 - Math.round(z / 256)) * 256; if (m < 14 && !sea[n] && (gx < m * .5 || gz < m * .5)) mix([220, 224, 214], .07);
    const q = (j * T + i) * 4; rgba[q] = r; rgba[q + 1] = g; rgba[q + 2] = b; rgba[q + 3] = 255;
  }
  return { heights, rgba };
}
onmessage = e => { const t = e.data, { heights, rgba } = make(t); postMessage({ key: t.key, heights, rgba }, [heights.buffer, rgba.buffer]); };
