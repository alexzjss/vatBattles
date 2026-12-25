// Every map of the game is painted here, from the ground itself: the coasts, hills, woods, snow, roads and places are the ones walked on (world/wild).
// The campaign atlas (ui/atlas.js) and the map of the open world (ui/wild.js) only choose what part of the world to show.
import { ground, beyondEdge, cold, wood, wet, beyond, WATER, ROADS as OLD_ROADS, RIVER, LAKES, BARRIER, PLACE, NAMES, vn, fbm } from '../world/wild/land.js'; import * as G from '../world/wild/globe.js';

/** the colours of the sheet: land seen from high up, lit from the north-west */
const S = {
  sea: [46, 92, 118], deep: [16, 36, 66], shallow: [86, 146, 146], foam: [206, 222, 214], sand: [190, 174, 128], ink: '#0e1016',
  rock: [122, 112, 100], crag: [158, 148, 134], snow: [232, 238, 244], wood: [34, 62, 34], pine: [30, 52, 44], road: '#cbb287', peak: '#a8a296', peakD: '#4a4640', tree: '#2e5030', treeD: '#16301c',
  // for each nation: its open ground, the other growth that patches it, its high ground
  land: { vento: [[128, 134, 74], [164, 150, 90], [130, 112, 78]], metal: [[92, 108, 70], [126, 122, 84], [106, 96, 80]], agua: [[70, 112, 74], [96, 128, 78], [98, 104, 82]], terra: [[170, 134, 84], [146, 100, 64], [140, 98, 70]], natureza: [[82, 116, 54], [118, 132, 62], [112, 100, 70]], fogo: [[104, 70, 54], [72, 54, 50], [94, 56, 46]], gelo: [[196, 208, 214], [226, 232, 238], [144, 148, 156]] },
};
const hex = c => `rgb(${c.map(Math.round).join(',')})`;
/** height as the map needs it, without making any of the ground that is walked */
const height = (x, z) => G.outside(x, z) ? beyondEdge(x, z) : ground(x, z);
const shore = (x, z) => G.outside(x, z) ? G.inland(x, z) : 200; // the old land is all inland; its lakes and gulfs are drawn over

/** the ground of bounds b = { x0, z0, x1, z1 } on a canvas W by H */
function raster(x, W, H, b) {
  const mx = (b.x1 - b.x0) / W, mz = (b.z1 - b.z0) / H, m = Math.max(mx, mz), K = 4, gw = Math.ceil(W / K) + 3, gh = Math.ceil(H / K) + 3;
  // the heavy questions are asked on a coarse grid
  const hs = new Float32Array(gw * gh), ss = new Float32Array(gw * gh), cs = new Float32Array(gw * gh), ws = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const q = j * gw + i, wx = b.x0 + (i - 1) * K * mx, wz = b.z0 + (j - 1) * K * mz; ss[q] = shore(wx, wz); const far = ss[q] < -120; hs[q] = far ? -8 : height(wx, wz); cs[q] = far ? 0 : cold(wx, wz); ws[q] = far ? 0 : wood(wx, wz); }
  const read = (g, i, j) => { const u = Math.max(0, Math.min(gw - 1.001, i / K + 1)), v = Math.max(0, Math.min(gh - 1.001, j / K + 1)), a = u | 0, c = v | 0, p = u - a, q = v - c, k = c * gw + a; return (g[k] * (1 - p) + g[k + 1] * p) * (1 - q) + (g[k + gw] * (1 - p) + g[k + gw + 1] * p) * q; };
  // heights are read along a curve, so that the light does not show the grid
  const curve = (p0, p1, p2, p3, t) => p1 + .5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  const smooth4 = (i, j) => { const u = Math.max(1, Math.min(gw - 2.001, i / K + 1)), v = Math.max(1, Math.min(gh - 2.001, j / K + 1)), a = u | 0, c = v | 0, p = u - a, q = v - c, row = r => { const k = r * gw + a; return curve(hs[k - 1], hs[k], hs[k + 1], hs[k + 2], p); }; return curve(row(c - 1), row(c), row(c + 1), row(c + 2), q); };
  const smooth = (a, c, v) => { const t = Math.max(0, Math.min(1, (v - a) / (c - a))); return t * t * (3 - 2 * t); };
  const hash = (i, j) => { let t = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  const N = W * H, E = new Float32Array(N), sea = new Float32Array(N), snowy = new Float32Array(N), green = new Float32Array(N), crowns = new Float32Array(N), sunk = new Uint8Array(N), wild = new Uint8Array(N);
  const crown = Math.max(3.4, 8 / m); // the size of a tree on the sheet, in pixels
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const n = j * W + i, wx = b.x0 + (i + .5) * mx, wz = b.z0 + (j + .5) * mz, s = read(ss, i, j), out = G.outside(wx, wz); let h = smooth4(i, j);
    sea[n] = s; wild[n] = out ? 1 : 0;
    if (s < 0 || !out && (h < -2 || wet(wx, wz) > .5 && h < WATER + .4)) { sunk[n] = 1; E[n] = h; continue; }
    // ridges and gullies finer than the grid, strong in the mountains and faint on the plains
    const high = smooth(16, 62, h); let amp = 1, f = 1 / Math.max(90, m * 26), r = 0, warp = (fbm(wx * .006, wz * .006) - .5) * 60;
    for (let o = 0; o < 5 && 1 / f > m * 2.5; o++) { const v = 1 - Math.abs(vn((wx + warp) * f + o * 17, (wz - warp) * f - o * 9) * 2 - 1); r += (v * v - .4) * amp; amp *= .55; f *= 2.1; }
    h += r * (1.2 + high * Math.max(20, m * 2.4)) * smooth(0, 40, s);
    snowy[n] = Math.max(read(cs, i, j), Math.min(1, Math.max(0, (h - 66) / 26)));
    const wd = smooth(.26, .5, read(ws, i, j)) * (1 - smooth(48, 66, h));
    if (wd > 0) {
      // one crown to a cell, moved off its middle; the woods thin out at their edges
      const u = i / crown, v = j / crown, a = Math.floor(u), c = Math.floor(v); let best = 0;
      for (let p = a - 1; p <= a + 1; p++) for (let q = c - 1; q <= c + 1; q++) { if (hash(p + 91, q) > wd) continue; const du = u - p - .15 - hash(p, q) * .7, dv = v - q - .15 - hash(q, p + 7) * .7, size = .55 + hash(p + 3, q + 5) * .3, d = (du * du + dv * dv) / (size * size); if (d < 1) best = Math.max(best, 1 - d); }
      crowns[n] = best; green[n] = wd; h += best * m * 1.7;
    }
    E[n] = h;
  }
  // how much lower a point lies than its surroundings: valleys gather shadow
  const sum = new Float64Array((W + 1) * (H + 1)); for (let j = 0; j < H; j++) { let row = 0; for (let i = 0; i < W; i++) { row += E[j * W + i]; sum[(j + 1) * (W + 1) + i + 1] = sum[j * (W + 1) + i + 1] + row; } }
  const mean = (i, j, r) => { const a = Math.max(0, i - r), c = Math.max(0, j - r), d = Math.min(W, i + r), e = Math.min(H, j + r); return (sum[e * (W + 1) + d] - sum[c * (W + 1) + d] - sum[e * (W + 1) + a] + sum[c * (W + 1) + a]) / ((d - a) * (e - c)); };
  const I = x.createImageData(W, H), D = I.data, G1 = 256, noise = Float32Array.from({ length: G1 * G1 }, (_, n) => vn((n % G1) * .71, (n / G1 | 0) * .71) - .5 + (hash(n, 3) - .5) * .5);
  const exag = 1.5 + Math.min(3, m / 9), sun = [-.55, -.6, .58];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const n = j * W + i, wx = b.x0 + (i + .5) * mx, wz = b.z0 + (j + .5) * mz, s = sea[n], grain = noise[(j & 255) * 256 + (i & 255)]; let c;
    const mix = (to, k) => { c = [c[0] + (to[0] - c[0]) * k, c[1] + (to[1] - c[1]) * k, c[2] + (to[2] - c[2]) * k]; };
    if (sunk[n]) {
      const d = Math.max(0, -s);
      c = S.sea.slice(); mix(S.deep, smooth(0, 900, d + (fbm(wx * .002, wz * .002) - .5) * 500));
      if (s < 0) { mix(S.shallow, 1 - smooth(0, Math.max(60, m * 16), d)); if (d < m * 1.6) mix(S.foam, .65 * (1 - d / (m * 1.6))); }
      else mix(S.shallow, smooth(-4, 0, E[n]) * .7); // lakes and gulfs of the old land
      const swell = vn(wx / (m * 9) + vn(wx / (m * 30), wz / (m * 30)) * 3, wz / (m * 4)) - .5; c = c.map(v => v + swell * 9 + grain * 5);
    } else {
      const nation = wild[n] ? G.nationAt(wx, wz) : 'natureza', [open, patch, high] = S.land[nation] || S.land.natureza;
      const l = i > 0 ? E[n - 1] : E[n], r = i < W - 1 ? E[n + 1] : E[n], u = j > 0 ? E[n - W] : E[n], d = j < H - 1 ? E[n + W] : E[n];
      const nx = (l - r) * exag / (2 * mx), ny = (u - d) * exag / (2 * mz), len = Math.hypot(nx, ny, 1), slope = 1 - 1 / len, h = E[n];
      c = open.slice(); mix(patch, smooth(.38, .66, fbm(wx * .006, wz * .006))); mix(patch.map(v => v * .72), smooth(.55, .75, fbm(wx * .021 + 7, wz * .021)) * .55);
      mix(high, smooth(20, 46, h)); mix(S.crag, smooth(52, 84, h));
      if (green[n]) mix(snowy[n] > .5 ? S.pine : S.wood, crowns[n] ? .85 : green[n] * .45);
      mix(S.rock, smooth(.18, .5, slope) * (crowns[n] ? .2 : .85));
      mix(S.snow, smooth(.3, .85, snowy[n] + (fbm(wx * .03, wz * .03) - .5) * .5 - slope * .6) * (crowns[n] ? .55 : .95));
      if (s < m * 5) mix(S.sand, .8 * (1 - smooth(0, m * 5, s)));
      const lit = (nx * sun[0] + ny * sun[1] + sun[2]) / len - sun[2], hollow = Math.max(-1, Math.min(1, (mean(i, j, 7) - h) / (m * 5 + 3)));
      const k = 1 + Math.max(-.62, Math.min(.55, lit * 1.05)) - hollow * .22;
      c = c.map(v => v * k + grain * 13); if (lit < 0) { c[2] += -lit * 22; } else { c[0] += lit * 20; c[1] += lit * 12; }
      if (!wild[n] && beyond(wx, wz) > -6) mix([128, 74, 190], beyond(wx, wz) < 8 ? .9 : .42);
    }
    const q = n * 4; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = 255;
  }
  x.putImageData(I, 0, 0);
}
const path = (x, pts, close) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (close) x.closePath(); };
const line = (x, c, w, dash = []) => { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.stroke(); x.setLineDash([]); };
const fill = (x, c) => { x.fillStyle = c; x.fill(); };

/** what each kind of place looks like from above, s: its size */
export function emblem(x, kind, a, b, s) {
  const ink = S.ink, wall = '#ead9b4', roof = '#8e3a2c', w = Math.max(1, s * .14);
  const box = (l, t, r, d, c) => { path(x, [[a + l * s, b + t * s], [a + r * s, b + t * s], [a + r * s, b + d * s], [a + l * s, b + d * s]], 1); fill(x, c); line(x, ink, w); };
  const tri = (pts, c) => { path(x, pts.map(([p, q]) => [a + p * s, b + q * s]), 1); fill(x, c); line(x, ink, w); };
  x.save(); x.lineJoin = 'round';
  x.beginPath(); x.ellipse(a, b + s * .7, s * 1.25, s * .4, 0, 0, 7); fill(x, 'rgba(30,16,20,.28)');
  if (kind === 'castle') { for (const k of [-.85, .85]) { box(k - .28, -.5, k + .28, .65, wall); tri([[k - .4, -.5], [k, -1.15], [k + .4, -.5]], '#4c4466'); } box(-.6, -.15, .6, .65, wall); box(-.3, -.8, .3, -.15, wall); tri([[-.45, -.8], [0, -1.55], [.45, -.8]], '#4c4466'); box(-.16, .2, .16, .65, ink); }
  else if (kind === 'tower') { box(-.3, -.9, .3, .7, wall); tri([[-.5, -.9], [0, -1.7], [.5, -.9]], roof); box(-.1, -.5, .1, -.2, ink); }
  else if (kind === 'town') { for (const [k, t] of [[-.75, .1], [.7, .05], [0, -.35]]) { box(k - .36, t, k + .36, t + .6, wall); tri([[k - .48, t], [k, t - .55], [k + .48, t]], roof); } }
  else if (kind === 'house') { box(-.55, -.1, .55, .65, wall); tri([[-.75, -.1], [0, -.85], [.75, -.1]], roof); box(-.14, .25, .14, .65, ink); }
  else if (kind === 'church') { box(-.5, -.2, .5, .65, wall); tri([[-.65, -.2], [0, -.95], [.65, -.2]], '#4c4466'); path(x, [[a, b - s * 1.55], [a, b - s * .9]]); line(x, ink, w * 1.4); path(x, [[a - s * .25, b - s * 1.3], [a + s * .25, b - s * 1.3]]); line(x, ink, w * 1.4); }
  else if (kind === 'graves') for (const [k, t] of [[-.65, .15], [.1, -.25], [.75, .2]]) { path(x, [[a + k * s, b + (t + .5) * s], [a + k * s, b + (t - .45) * s]]); line(x, ink, w * 2); path(x, [[a + (k - .28) * s, b + (t - .15) * s], [a + (k + .28) * s, b + (t - .15) * s]]); line(x, ink, w * 2); }
  else if (kind === 'cave') { x.beginPath(); x.arc(a, b + s * .6, s * .95, Math.PI, 0); x.closePath(); fill(x, S.peak); line(x, ink, w); x.beginPath(); x.arc(a, b + s * .6, s * .48, Math.PI, 0); x.closePath(); fill(x, ink); }
  else if (kind === 'peak') { tri([[-1, .65], [-.1, -1.1], [1, .65]], S.peak); tri([[-.45, -.42], [-.1, -1.1], [.3, -.45], [0, -.6]], '#f4f6fa'); }
  else if (kind === 'lake') { x.beginPath(); x.ellipse(a, b, s, s * .6, 0, 0, 7); fill(x, hex(S.sea)); line(x, ink, w); path(x, [[a - s * .5, b], [a - s * .2, b - s * .15], [a + s * .1, b]]); line(x, '#eef4f6', w); }
  else if (kind === 'forest') for (const [k, t] of [[-.6, .15], [.6, .2], [0, -.35]]) { x.beginPath(); x.arc(a + k * s, b + t * s, s * .48, 0, 7); fill(x, S.tree); line(x, ink, w); }
  else if (kind === 'arena') { x.beginPath(); x.ellipse(a, b, s * 1.05, s * .72, 0, 0, 7); fill(x, wall); line(x, ink, w); x.beginPath(); x.ellipse(a, b, s * .55, s * .34, 0, 0, 7); fill(x, S.peakD); line(x, ink, w); }
  else if (kind === 'port') { x.beginPath(); x.arc(a, b - s * .75, s * .24, 0, 7); line(x, ink, w * 1.5); path(x, [[a, b - s * .5], [a, b + s * .65]]); line(x, ink, w * 1.6); x.beginPath(); x.arc(a, b + s * .05, s * .65, .25, Math.PI - .25); line(x, ink, w * 1.6); path(x, [[a - s * .4, b - s * .25], [a + s * .4, b - s * .25]]); line(x, ink, w * 1.3); }
  else if (kind === 'pyramid') { tri([[-.35, .65], [.62, -.2], [1.25, .65]], '#b48e5a'); tri([[-1.15, .65], [-.2, -1], [.7, .65]], '#e2c48c'); tri([[-.2, -1], [.1, .65], [.7, .65]], '#a98450'); }
  else if (kind === 'forge') { tri([[-1.2, .65], [-.45, -.85], [.45, -.85], [1.2, .65]], S.peakD); tri([[-.42, -.85], [0, .1], [.42, -.85]], '#e8672a'); box(-.55, .18, .5, .4, wall); box(-.2, .4, .2, .65, wall); }
  else { for (const [k, h] of [[-.6, .9], [0, 1.3], [.6, .6]]) box(k - .16, .65 - h, k + .16, .65, wall); box(-.85, .55, .85, .75, wall); }
  x.restore();
}
const KIND = { farm: 'house', castle: 'castle', city: 'town', snow: 'town', tower: 'tower', oak: 'forest', shrine: 'church', tree: 'forest', start: 'peak' };
/** every point a map marks: { x, z, kind, name, id (as the flags of what was visited know it) } */
export const points = () => [...Object.entries(PLACE).map(([n, p]) => ({ x: p.x, z: p.z, kind: KIND[n], name: NAMES[n], id: n })), ...G.PLACES.filter(p => !p.old).map(p => ({ x: p.x, z: p.z, kind: p.kind, name: p.nome, id: 'g:' + p.cod })), ...Object.values(G.PORTS).map(p => ({ x: p.x, z: p.z, kind: 'port', name: NAMES['p:' + p.id], id: 'p:' + p.id }))];
/** a point at rest: as small as can still be seen */
export function dot(x, a, b, fill_ = '#f3e9da', r = 3) { x.beginPath(); x.arc(a, b, r, 0, 7); x.strokeStyle = 'rgba(14,16,22,.85)'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = fill_; x.fill(); }
/** a point under the mouse or the finger: its mark and its name. u: how many sheet pixels one screen pixel takes */
export function badge(x, a, b, kind, name, u) {
  const r = 17 * u; x.save(); x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = '#efe4cc'; x.fill(); x.lineWidth = 2.5 * u; x.strokeStyle = '#14121a'; x.stroke(); emblem(x, kind, a, b + u, 9 * u);
  if (name) { x.font = `600 ${18 * u}px 'Barlow Condensed',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(name).width + 14 * u, W = x.canvas.width, c = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, a)), d = b + r + 15 * u > x.canvas.height - 12 * u ? b - r - 15 * u : b + r + 15 * u; x.fillStyle = 'rgba(20,18,26,.92)'; x.fillRect(c - w / 2, d - 12 * u, w, 24 * u); x.fillStyle = '#f3e9da'; x.fillText(name, c, d + u); }
  x.restore();
}
const cache = new Map();
/** the painted sheet of bounds b on a canvas W by H. key: under which it is kept. o: { marks, roads, frame, bare } */
export function chart(key, W, H, b, o = {}) {
  let c = cache.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), at = (wx, wz) => [(wx - b.x0) / (b.x1 - b.x0) * W, (wz - b.z0) / (b.z1 - b.z0) * H], px = (b.x1 - b.x0) / W;
  x.lineJoin = x.lineCap = 'round';
  const gk = 'ground:' + key.replace('bare:', ''), under = cache.get(gk); if (under) x.drawImage(under, 0, 0); else { raster(x, W, H, b); const keep = document.createElement('canvas'); keep.width = W; keep.height = H; keep.getContext('2d').drawImage(c, 0, 0); cache.set(gk, keep); }
  // water that lies within the old land
  if (px < 9) { path(x, RIVER.map(([a, c2]) => at(a, c2))); line(x, 'rgba(190,174,128,.8)', 9 / px + 2); line(x, hex(S.sea), 9 / px); for (const [a, c2, r] of LAKES) { const [u, v] = at(a, c2); x.beginPath(); x.arc(u, v, r / px, 0, 7); fill(x, hex(S.sea)); line(x, 'rgba(190,174,128,.8)', 1.5); } }
  if (!o.bare) {
    // roads: a worn track with its own shadow
    if (o.roads !== false) for (const R of [...OLD_ROADS, ...G.ROADS]) { path(x, R.p.map(([a, c2]) => at(a, c2))); line(x, 'rgba(20,16,12,.45)', Math.max(2.6, 4.6 / px)); line(x, S.road, Math.max(1.1, 2.6 / px)); }
    if (BARRIER) { path(x, BARRIER.map(([a, c2]) => at(a, c2))); line(x, 'rgba(150,90,220,.85)', Math.max(3, 8 / px)); line(x, '#e8d8ff', Math.max(1, 2 / px)); }
    if (px < 6) for (const p of G.PLACES) if (p.great) plan(x, p, at, px);
    if (o.marks !== false) for (const p of points()) { const [u, v] = at(p.x, p.z); if (u > 0 && v > 0 && u < W && v < H) dot(x, u, v); }
  }
  if (o.frame !== false && !o.bare) {
    const g = x.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, W * .72); g.addColorStop(0, 'rgba(6,10,20,0)'); g.addColorStop(1, 'rgba(6,10,20,.4)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = S.ink; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6); x.lineWidth = 1.5; x.strokeStyle = '#d8b878'; x.strokeRect(8, 8, W - 16, H - 16);
  }
  if (cache.size > 16) cache.delete(cache.keys().next().value); cache.set(key, c); return c;
}
/** what is built at a great place (world/wild/great.js), as seen from above */
function plan(x, p, at, px) {
  const g = p.great, to = (a, b) => at(p.x + a, p.z + b), area = (pts, c, w = 1) => { path(x, pts.map(q => to(...q)), 1); fill(x, c); line(x, S.ink, w); };
  for (const D of g.decks) {
    if (D.k === 'pyr') { const { x: a, z: b, b: r } = D, C = [[a - r, b - r], [a + r, b - r], [a + r, b + r], [a - r, b + r]]; ['#e6cc98', '#a98450', '#8a6a40', '#cdae76'].forEach((c, i) => area([C[i], C[(i + 1) % 4], [a, b]], c, .8)); }
    else if (D.part === 'bridge' || D.part === 'planks' || D.part === 'pier') { const [u, v] = D.k === 'arc' && !D.side || D.k === 'box' ? [D.hw, D.hd] : [D.hd, D.hw]; area([[D.x - u, D.z - v], [D.x + u, D.z - v], [D.x + u, D.z + v], [D.x - u, D.z + v]], '#cdbd9c', .8); }
    else if (D.k === 'bowl') { const [u, v] = to(D.x, D.z); x.beginPath(); x.ellipse(u, v, (D.rx + D.wide) / px, (D.rz + D.wide) / px, 0, 0, 7); fill(x, '#b8ad98'); line(x, S.ink, 1); x.beginPath(); x.ellipse(u, v, D.rx / px, D.rz / px, 0, 0, 7); fill(x, '#5f8246'); }
    else if (D.k === 'disc') { const [u, v] = to(D.x, D.z); x.beginPath(); x.arc(u, v, D.r / px, 0, 7); fill(x, '#5a6274'); line(x, S.ink, 1); }
  }
  for (const run of g.walls || []) { path(x, run.map(q => to(...q))); line(x, S.ink, Math.max(2, 5 / px)); line(x, '#cfc5b2', Math.max(1, 3 / px)); }
  for (const [a, b, c, d] of g.rooms) { area([[a, b], [c, b], [c, d], [a, d]], '#4a5468'); path(x, c - a > d - b ? [to(a, (b + d) / 2), to(c, (b + d) / 2)] : [to((a + c) / 2, b), to((a + c) / 2, d)]); line(x, '#8c96a8', 1); }
  for (const [a, b, rx, rz] of g.pools || []) { const [u, v] = to(a, b); x.beginPath(); x.ellipse(u, v, rx / px, rz / px, 0, 0, 7); fill(x, '#e8672a'); line(x, S.ink, 1); }
}
/** a rose of the winds */
export function rose(x, a, b, s) {
  x.save(); x.translate(a, b); x.beginPath(); x.arc(0, 0, s * .66, 0, 7); line(x, S.ink, 2); x.beginPath(); x.arc(0, 0, s * .74, 0, 7); line(x, '#d8b878', 1.4);
  for (let i = 0; i < 8; i++) { const l = i % 2 ? .52 : 1; x.save(); x.rotate(i * Math.PI / 4); path(x, [[0, -s * l], [s * .12, -s * .12], [0, 0]], 1); fill(x, S.ink); path(x, [[0, -s * l], [-s * .12, -s * .12], [0, 0]], 1); fill(x, '#f3e9da'); path(x, [[0, -s * l], [s * .12, -s * .12], [0, 0], [-s * .12, -s * .12]], 1); line(x, S.ink, 1.2); x.restore(); }
  x.font = `600 ${s * .42}px 'Grenze Gotisch',serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; [['N', 0, -1], ['L', 1, 0], ['S', 0, 1], ['O', -1, 0]].forEach(([t, u, v]) => { x.lineWidth = 4; x.strokeStyle = '#f3e9da'; x.strokeText(t, u * s * 1.3, v * s * 1.3); x.fillStyle = S.ink; x.fillText(t, u * s * 1.3, v * s * 1.3); }); x.restore();
}
/** bounds round a set of places, of the given shape (width over height) */
export function around(list, shape, pad = .12, least = 900) {
  const X = list.map(p => p.x), Z = list.map(p => p.z), cx = (Math.min(...X) + Math.max(...X)) / 2, cz = (Math.min(...Z) + Math.max(...Z)) / 2; let w = Math.max(least, (Math.max(...X) - Math.min(...X)) * (1 + pad * 2)), h = Math.max(least / shape, (Math.max(...Z) - Math.min(...Z)) * (1 + pad * 2));
  if (w / h < shape) w = h * shape; else h = w / shape; return { x0: cx - w / 2, z0: cz - h / 2, x1: cx + w / 2, z1: cz + h / 2 };
}
