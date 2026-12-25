// Every map of the game is painted here, from the ground itself: the coasts, hills, woods, snow, roads and places are the ones walked on (world/wild).
// The campaign atlas (ui/atlas.js) and the map of the open world (ui/wild.js) only choose what part of the world to show.
import { ground, beyondEdge, cold, wood, wet, beyond, WATER, ROADS as OLD_ROADS, RIVER, LAKES, BARRIER, PLACE, vn, fbm } from '../world/wild/land.js'; import * as G from '../world/wild/globe.js';

/** the looks a map can be painted in */
export const STYLES = {
  pergaminho: { paper: [214, 194, 152], sea: [112, 134, 148], deep: [78, 98, 122], coast: '#2a1c22', ink: '#2a1c22', lift: [252, 240, 208], dark: [70, 44, 40], road: '#7a3c22', tree: '#4c6238', treeD: '#2e3e26', peak: '#c8b08a', peakD: '#6e5248',
    land: { vento: [184, 172, 112], metal: [150, 152, 108], agua: [128, 156, 124], terra: [196, 156, 100], natureza: [134, 154, 90], fogo: [152, 98, 74], gelo: [222, 228, 232] } },
  tinta: { paper: [226, 220, 208], sea: [178, 180, 182], deep: [132, 138, 150], coast: '#14121a', ink: '#14121a', lift: [250, 248, 240], dark: [28, 26, 36], road: '#9a2a1c', tree: '#4a484c', treeD: '#1c1a22', peak: '#d8d2c6', peakD: '#4a464e',
    land: { vento: [208, 202, 188], metal: [196, 192, 188], agua: [192, 196, 196], terra: [210, 196, 174], natureza: [188, 192, 172], fogo: [188, 164, 156], gelo: [236, 236, 236] } },
  relevo: { paper: [96, 108, 100], sea: [44, 82, 112], deep: [20, 40, 70], coast: '#0c141c', ink: '#0e1016', lift: [240, 240, 214], dark: [8, 18, 30], road: '#e8d8a8', tree: '#2e5030', treeD: '#16301c', peak: '#a8a296', peakD: '#4a4640',
    land: { vento: [136, 134, 80], metal: [92, 112, 68], agua: [70, 112, 82], terra: [168, 128, 76], natureza: [84, 122, 60], fogo: [112, 66, 52], gelo: [208, 218, 228] } },
};
export let STYLE = 'pergaminho';
export const setStyle = s => { if (STYLES[s]) { STYLE = s; cache.clear(); } };
{ const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('mapa'); if (STYLES[q]) STYLE = q; }

const hex = c => `rgb(${c.map(Math.round).join(',')})`;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** height as the map needs it, without making any of the ground that is walked */
const height = (x, z) => G.outside(x, z) ? beyondEdge(x, z) : ground(x, z);
const shore = (x, z) => G.outside(x, z) ? G.inland(x, z) : 200; // the old land is all inland; its lakes and gulfs are drawn over

/** the ground of bounds b = { x0, z0, x1, z1 } on a canvas W by H */
function raster(x, W, H, b, S) {
  const mx = (b.x1 - b.x0) / W, mz = (b.z1 - b.z0) / H, K = 4, gw = Math.ceil(W / K) + 2, gh = Math.ceil(H / K) + 2, hs = new Float32Array(gw * gh), ss = new Float32Array(gw * gh), cs = new Float32Array(gw * gh), fs = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const q = j * gw + i, wx = b.x0 + i * K * mx, wz = b.z0 + j * K * mz; ss[q] = shore(wx, wz); hs[q] = ss[q] < -120 ? -8 : height(wx, wz); cs[q] = ss[q] < -120 ? 0 : cold(wx, wz); fs[q] = fbm(wx * .0025, wz * .0025); }
  const read = (g, i, j) => { const u = Math.max(0, Math.min(gw - 1.001, i / K)), v = Math.max(0, Math.min(gh - 1.001, j / K)), a = u | 0, c = v | 0, p = u - a, q = v - c, k = c * gw + a; return (g[k] * (1 - p) + g[k + 1] * p) * (1 - q) + (g[k + gw] * (1 - p) + g[k + gw + 1] * p) * q; }, at = (i, j) => read(hs, i, j);
  const G1 = 256, noise = Float32Array.from({ length: G1 * G1 }, (_, n) => vn((n % G1) * .37, (n / G1 | 0) * .37) - .5 + (vn((n % G1) * .09 + 40, (n / G1 | 0) * .09) - .5));
  const I = x.createImageData(W, H), D = I.data, m = Math.max(mx, mz), relief = Math.max(8, m * 2.2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const wx = b.x0 + (i + .5) * mx, wz = b.z0 + (j + .5) * mz, s = read(ss, i, j), grain = noise[(j & 255) * 256 + (i & 255)] * .9; let c;
    const h = at(i, j), sunk = s < 0 || !G.outside(wx, wz) && (h < -2 || wet(wx, wz) > .5 && h < WATER + .4);
    if (sunk) { const d = Math.max(0, -s), k = Math.min(1, d / 700); c = S.sea.map((v, n) => v + (S.deep[n] - v) * k + grain * 9);
      // the rings an engraver draws in the water round a coast
      if (s < 0) for (const [r, a] of [[4, .55], [9, .3], [15, .17]]) if (Math.abs(d / m - r) < .7) c = c.map((v, n) => v + (S.lift[n] - v) * a);
      if (h < -6 && !G.outside(wx, wz)) c = S.paper.map((v, n) => v * .42 + S.deep[n] * .5 + grain * 14); }
    else {
      const out = G.outside(wx, wz), nation = out ? G.nationAt(wx, wz) : 'natureza', snow = Math.max(read(cs, i, j), Math.min(1, Math.max(0, (h - 62) / 40)));
      c = S.land[nation] || S.land.natureza; const mix = (to, k) => { c = c.map((v, n) => v + (to[n] - v) * k); };
      if (out) mix(S.paper, read(fs, i, j) * .35); else mix(S.paper, .12);
      mix(S.land.gelo, snow * .9); mix(S.lift, Math.min(.5, Math.max(0, h - 22) / 120));
      const shade = (at(i - 2, j - 2) - at(i + 2, j + 2)) / relief; mix(shade < 0 ? S.dark : S.lift, Math.min(.6, Math.abs(shade) * .55));
      const step = Math.max(9, m * .9); if (h > 20 && Math.floor(h / step) !== Math.floor(at(i + 1, j + 1) / step)) mix(S.dark, .22);
      if (s < m * 9) mix([214, 194, 140], .45 * (1 - s / (m * 9)));
      if (beyond(wx, wz) > -6 && !out) mix([128, 74, 190], beyond(wx, wz) < 8 ? .9 : .42);
      c = c.map(v => v + grain * 16);
    }
    const n = (j * W + i) * 4; D[n] = c[0]; D[n + 1] = c[1]; D[n + 2] = c[2]; D[n + 3] = 255;
  }
  x.putImageData(I, 0, 0);
}
const path = (x, pts, close) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (close) x.closePath(); };
const line = (x, c, w, dash = []) => { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.stroke(); x.setLineDash([]); };
const fill = (x, c) => { x.fillStyle = c; x.fill(); };

/** what each kind of place looks like from above, s: its size */
export function emblem(x, kind, a, b, s, S = STYLES[STYLE]) {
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
  else { for (const [k, h] of [[-.6, .9], [0, 1.3], [.6, .6]]) box(k - .16, .65 - h, k + .16, .65, wall); box(-.85, .55, .85, .75, wall); }
  x.restore();
}
/** trees and mountains, drawn by hand over the paint, one to each cell of the sheet */
function relief(x, W, H, b, S, gap) {
  const R = rng(11), mx = (b.x1 - b.x0) / W, mz = (b.z1 - b.z0) / H, things = [];
  for (let j = gap; j < H - gap; j += gap) for (let i = gap; i < W - gap; i += gap) {
    const a = i + (R() - .5) * gap * .8, c = j + (R() - .5) * gap * .8, wx = b.x0 + a * mx, wz = b.z0 + c * mz, out = G.outside(wx, wz); if (shore(wx, wz) < gap * mx * .6 || out && (G.spotAt(wx, wz, gap * mx * 1.3))) continue;
    if (!out && Object.values(PLACE).some(p => Math.hypot(wx - p.x, wz - p.z) < Math.max(p.r, gap * mx))) continue;
    const h = height(wx, wz); if (h < -2 || !out && wet(wx, wz) > 0) continue;
    if (h > (mx > 6 ? 40 : 58)) things.push([1, a, c, Math.min(1.5, .6 + (h - 40) / 90), cold(wx, wz) > .5 || h > 84]);
    else if (wood(wx, wz) > .28 + R() * .3) things.push([0, a, c, .75 + R() * .4, cold(wx, wz) > .5]);
  }
  const s = gap * .42;
  for (const [peak, a, c, k, snow] of things) {
    const r = s * k;
    if (peak) { path(x, [[a - r * 1.35, c + r * .6], [a - r * .1, c - r], [a + r * 1.35, c + r * .6]]); fill(x, snow ? '#e6e8ee' : S.peak); path(x, [[a - r * .1, c - r], [a + r * 1.35, c + r * .6], [a + r * .2, c + r * .6], [a + r * .25, c]], 1); fill(x, S.peakD); if (snow) { path(x, [[a - r * .55, c - r * .35], [a - r * .1, c - r], [a + r * .5, c - r * .3], [a, c - r * .5]], 1); fill(x, '#fff'); } path(x, [[a - r * 1.35, c + r * .6], [a - r * .1, c - r], [a + r * 1.35, c + r * .6]]); line(x, S.ink, Math.max(1, r * .14)); }
    else { const t = r * .72; x.beginPath(); x.ellipse(a + t * .4, c + t * .85, t, t * .3, 0, 0, 7); fill(x, 'rgba(20,14,20,.25)'); if (snow || vn(a * .2, c * .2) > .62) { path(x, [[a - t * .8, c + t * .7], [a, c - t * 1.2], [a + t * .8, c + t * .7]], 1); fill(x, snow ? '#8ea0ac' : S.treeD); line(x, S.ink, Math.max(.8, t * .14)); } else { x.beginPath(); x.arc(a, c, t * .82, 0, 7); fill(x, S.tree); line(x, S.ink, Math.max(.8, t * .14)); x.beginPath(); x.arc(a + t * .25, c + t * .25, t * .48, -.4, 2.2); fill(x, S.treeD); } }
  }
}
const cache = new Map();
/** the painted sheet of bounds b on a canvas W by H. key: under which it is kept. o: { emblems, gap, roads, frame } */
export function chart(key, W, H, b, o = {}) {
  const k = key + STYLE; let c = cache.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), S = STYLES[STYLE], at = (wx, wz) => [(wx - b.x0) / (b.x1 - b.x0) * W, (wz - b.z0) / (b.z1 - b.z0) * H], px = (b.x1 - b.x0) / W;
  x.lineJoin = x.lineCap = 'round';
  const under = cache.get('ground:' + k.replace('bare:', '')); if (under) x.drawImage(under, 0, 0); else { raster(x, W, H, b, S); const keep = document.createElement('canvas'); keep.width = W; keep.height = H; keep.getContext('2d').drawImage(c, 0, 0); cache.set('ground:' + k.replace('bare:', ''), keep); }
  // water that lies within the old land
  if (px < 9) { path(x, RIVER.map(([a, c2]) => at(a, c2))); line(x, S.ink, 9 / px + 2); line(x, hex(S.sea), 9 / px); for (const [a, c2, r] of LAKES) { const [u, v] = at(a, c2); x.beginPath(); x.arc(u, v, r / px, 0, 7); fill(x, hex(S.sea)); line(x, S.ink, 1.5); } }
  if (o.bare) { if (cache.size > 16) cache.delete(cache.keys().next().value); cache.set(k, c); return c; }
  relief(x, W, H, b, S, o.gap || 15);
  // roads: a pale bed and a dashed thread
  if (o.roads !== false) for (const R of [...OLD_ROADS, ...G.ROADS]) { const p = R.p.map(([a, c2]) => at(a, c2)); path(x, p); line(x, 'rgba(244,232,204,.55)', Math.max(2.5, 5 / px)); line(x, S.road, Math.max(1.3, 2.4 / px), px > 3 ? [6, 4] : []); }
  if (BARRIER) { path(x, BARRIER.map(([a, c2]) => at(a, c2))); line(x, 'rgba(150,90,220,.85)', Math.max(3, 8 / px)); line(x, '#e8d8ff', Math.max(1, 2 / px)); }
  if (o.emblems !== false) {
    const s = o.size || 11;
    if (px < 5) for (const [n, p] of Object.entries(PLACE)) { const [u, v] = at(p.x, p.z); emblem(x, { farm: 'house', castle: 'castle', city: 'town', snow: 'town', tower: 'tower', oak: 'forest', shrine: 'church', tree: 'forest', start: 'peak' }[n], u, v, s * 1.15, S); }
    for (const p of G.PLACES) if (!p.old) { const [u, v] = at(p.x, p.z); if (u > -20 && v > -20 && u < W + 20 && v < H + 20) emblem(x, p.kind, u, v, s, S); }
    for (const p of Object.values(G.PORTS)) { const [u, v] = at(p.x, p.z); emblem(x, 'port', u, v, s, S); }
  }
  if (o.frame !== false) {
    const g = x.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, W * .68); g.addColorStop(0, 'rgba(50,26,18,0)'); g.addColorStop(1, 'rgba(50,24,16,.48)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = S.ink; x.lineWidth = 7; x.strokeRect(8, 8, W - 16, H - 16); x.lineWidth = 2; x.strokeStyle = '#d8b878'; x.strokeRect(14, 14, W - 28, H - 28); x.strokeStyle = S.ink; x.strokeRect(20, 20, W - 40, H - 40);
  }
  if (cache.size > 16) cache.delete(cache.keys().next().value); cache.set(k, c); return c;
}
/** a rose of the winds */
export function rose(x, a, b, s) {
  const S = STYLES[STYLE]; x.save(); x.translate(a, b); x.beginPath(); x.arc(0, 0, s * .66, 0, 7); line(x, S.ink, 2); x.beginPath(); x.arc(0, 0, s * .74, 0, 7); line(x, '#d8b878', 1.4);
  for (let i = 0; i < 8; i++) { const l = i % 2 ? .52 : 1; x.save(); x.rotate(i * Math.PI / 4); path(x, [[0, -s * l], [s * .12, -s * .12], [0, 0]], 1); fill(x, S.ink); path(x, [[0, -s * l], [-s * .12, -s * .12], [0, 0]], 1); fill(x, '#f3e9da'); path(x, [[0, -s * l], [s * .12, -s * .12], [0, 0], [-s * .12, -s * .12]], 1); line(x, S.ink, 1.2); x.restore(); }
  x.font = `600 ${s * .42}px 'Grenze Gotisch',serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; [['N', 0, -1], ['L', 1, 0], ['S', 0, 1], ['O', -1, 0]].forEach(([t, u, v]) => { x.lineWidth = 4; x.strokeStyle = '#f3e9da'; x.strokeText(t, u * s * 1.3, v * s * 1.3); x.fillStyle = S.ink; x.fillText(t, u * s * 1.3, v * s * 1.3); }); x.restore();
}
/** bounds round a set of places, of the given shape (width over height) */
export function around(list, shape, pad = .12, least = 900) {
  const X = list.map(p => p.x), Z = list.map(p => p.z), cx = (Math.min(...X) + Math.max(...X)) / 2, cz = (Math.min(...Z) + Math.max(...Z)) / 2; let w = Math.max(least, (Math.max(...X) - Math.min(...X)) * (1 + pad * 2)), h = Math.max(least / shape, (Math.max(...Z) - Math.min(...Z)) * (1 + pad * 2));
  if (w / h < shape) w = h * shape; else h = w / shape; return { x0: cx - w / 2, z0: cz - h / 2, x1: cx + w / 2, z1: cz + h / 2 };
}
