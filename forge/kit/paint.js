// Paints a fighter's face atlas (iris, brows, lashes, inked features) from the CC0 base texture. Runs in Node.
import { createCanvas, loadImage } from '@napi-rs/canvas'; import { base } from './base.js'; import { THREE, lerp, clamp } from './tailor.js';
const hex = c => { const k = new THREE.Color(c).convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255]; };
function recolor(g, r, fn) { const d = g.getImageData(...r), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const o = fn(a[i], a[i + 1], a[i + 2], (i / 4 % r[2]) / r[2], Math.floor(i / 4 / r[2]) / r[3]); a[i] = o[0]; a[i + 1] = o[1]; a[i + 2] = o[2]; if (o[3] !== undefined) a[i + 3] = o[3]; } g.putImageData(d, r[0], r[1]); }
function iris(g, x, y, rx, ry, o) {
  g.save(); g.translate(x, y); g.scale(rx, ry); const cl = () => { g.beginPath(); g.arc(0, 0, 1, 0, 7); }; cl(); g.fillStyle = o.line || '#14101c'; g.fill(); g.clip(); g.beginPath(); g.arc(0, .02, .87, 0, 7); const gr = g.createLinearGradient(0, -1, 0, 1); gr.addColorStop(0, o.dark); gr.addColorStop(.42, o.dark); gr.addColorStop(.62, o.col); gr.addColorStop(1, o.light); g.fillStyle = gr; g.fill();
  if (o.slit) { g.fillStyle = o.light; g.beginPath(); g.arc(0, 0, .92, 0, 7); g.fill(); g.strokeStyle = o.dark; g.lineWidth = .10; g.beginPath(); g.arc(0, 0, .80, 0, 7); g.stroke(); g.fillStyle = '#1a1006'; g.beginPath(); g.ellipse(0, 0, .15, .66, 0, 0, 7); g.fill(); }
  else if (o.clock) { g.fillStyle = o.light; g.beginPath(); g.arc(0, 0, .84, 0, 7); g.fill(); g.strokeStyle = '#7a1408'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? .06 : .13; g.beginPath(); g.moveTo(Math.sin(a) * .8, Math.cos(a) * .8); g.lineTo(Math.sin(a) * (i % 3 ? .66 : .55), Math.cos(a) * (i % 3 ? .66 : .55)); g.stroke(); } g.lineWidth = .13; g.beginPath(); g.moveTo(0, -.58); g.lineTo(0, 0); g.lineTo(.36, .24); g.stroke(); g.beginPath(); g.arc(0, 0, .13, 0, 7); g.fillStyle = '#7a1408'; g.fill(); }
  else { g.globalAlpha = .5; g.strokeStyle = o.light; g.lineWidth = .05; for (let i = -5; i <= 5; i++) { const a = i * .24; g.beginPath(); g.moveTo(Math.sin(a) * .4, Math.cos(a) * .4); g.lineTo(Math.sin(a) * .8, Math.cos(a) * .8); g.stroke(); } g.globalAlpha = 1; g.fillStyle = o.line || '#0c0a14'; g.beginPath(); g.ellipse(0, -.02, .32, .4, 0, 0, 7); g.fill(); g.globalAlpha = .45; g.fillStyle = '#000'; g.fillRect(-1, -1, 2, .55); g.globalAlpha = 1; }
  g.restore();
}
/** returns webp bytes */
export async function paintFace(src, o) {
  const D = base(), cv = createCanvas(2048, 1024), g = cv.getContext('2d'); g.drawImage(await loadImage(src), 0, 0); const T = D.H.tiles, sk = hex(o.skin), sd = hex(o.blush || o.skin);
  const ref = [249, 229, 208]; recolor(g, T.Face, (r, gg, b) => { if (r - b > 46 && r > 150) { gg = lerp(gg, r * .92, .5); b = lerp(b, r * .835, .5); } const k = Math.min(1.04, gg / ref[1]), t = clamp((r - b - 40) / 90); return [sk[0] * Math.min(1, r / ref[0]) * (1 - t * .1), (sk[1] * (1 - t * .22)) * k, (sk[2] * (1 - t * .25)) * Math.min(1, b / ref[2] + t * .2)]; });
  const ln = hex(o.lash || '#17131c'), br = hex(o.brow || '#1d1a22'); recolor(g, T.FaceEyeline, (r, gg, b, u, v) => { return [...ln]; }); recolor(g, T.FaceEyelash, () => ln); recolor(g, T.FaceBrow, () => br); const wh = hex(o.sclera || '#f7f3f5'), ws = hex(o.scleraShade || '#a9a3bd'); recolor(g, T.EyeWhite, (r, q, b, u, v) => v < .42 ? ws : wh); recolor(g, T.EyeHighlight, () => [255, 255, 255]);
  g.clearRect(...T.EyeIris); for (const x of [1662, 1922]) iris(g, x, 126, 59 * (o.iris || 1), 68 * (o.iris || 1), o.eye);
  if (o.bold) bold(g, o, T); else if (o.sheet) sheetFace(g, o); else features(g, o); if (o.veil) veil(g, o);
  if (o.hairline) hairline(g, o.hairline, T.Face);
  if (o.grin) grin(g); if (o.marks) o.marks(g, ln); return cv.encode('webp', 88);
}
const ln = (g, c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); if (p.length === 3) g.quadraticCurveTo(...p[1], ...p[2]); else for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };
/** a lower hairline for a short forehead: the top of the face skin takes the hair colour. y: height in the face tile at the middle; it rises towards the temples */
function hairline(g, { y, color }, T) {
  g.save(); g.beginPath(); g.rect(...T); g.clip(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.beginPath(); g.moveTo(0, 0); g.lineTo(1024, 0); g.lineTo(1024, y - 70); g.quadraticCurveTo(512, y + 70, 0, y - 70); g.closePath(); g.fill(); g.restore();
}
/** a healed scar as the sheets draw it: a ragged tan band with a darker ragged core. pts: face-tile pixels, w: half-width */
export function scarBand(g, pts, w, { fill = '#b98a72', core = '#8f5f4e', seed = 3 } = {}) {
  let sd = seed; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, n = 18;
  const at = t => { const f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)); return [lerp(pts[k][0], pts[k + 1][0], f - k), lerp(pts[k][1], pts[k + 1][1], f - k)]; };
  const band = (k, a, c) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = at(t), h = w * k * Math.sin(Math.min(1, Math.max(.04, t * .92 + .04)) * Math.PI) ** .6; A.push([x, y - h * (.5 + r() * 1.1)]); B.push([x, y + h * (.5 + r() * 1.1)]); } g.globalAlpha = a; g.fillStyle = c; g.beginPath(); [...A, ...B.reverse()].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
  band(1, .85, fill); band(.34, .75, core);
}
/** The face of the character sheets: a thin lid crease, a small nose shadow on one side and a short, closed, level mouth. */
function sheetFace(g, o) {
  g.save(); g.lineCap = g.lineJoin = 'round'; const ink = o.inkCol || '#5e2e24';
  g.drawImage(g.canvas, 410, 736, 204, 24, 410, 762, 204, 48); // the base atlas has a wide mouth of its own: clean skin over it
  for (const s of [1, -1]) { const X = x => 512 + s * x; g.globalAlpha = .65; ln(g, ink, 4, [[X(92), 500], [X(158), 474], [X(228), 492]]); g.globalAlpha = .4; ln(g, ink, 3, [[X(122), 608], [X(168), 616], [X(212), 602]]); }
  g.globalAlpha = .5; g.fillStyle = o.noseShade || '#b4725e'; g.beginPath(); g.moveTo(506, 634); g.lineTo(516, 694); g.lineTo(490, 688); g.closePath(); g.fill(); g.globalAlpha = .8; ln(g, ink, 4, [[510, 694], [520, 697], [530, 692]]);
  const w = o.mouthW || 62; g.globalAlpha = .95; ln(g, ink, 6, [[512 - w, 779], [512, 772], [512 + w, 779]]); g.globalAlpha = .7; ln(g, ink, 4, [[512 - w - 4, 776], [512 - w + 12, 779]]); ln(g, ink, 4, [[512 + w - 12, 779], [512 + w + 4, 776]]); g.globalAlpha = .45; ln(g, ink, 4, [[494, 805], [512, 809], [530, 805]]);
  if (o.lines) o.lines(g, ln);
  g.restore();
}
/** hand-inked detail: lid crease, nose shadow, mouth, bridge hatching, scars */
function features(g, o) {
  g.save(); g.lineCap = g.lineJoin = 'round'; const ink = o.inkCol || '#4a2420'; for (const s of [1, -1]) { const X = x => 512 + s * x; g.globalAlpha = .75; ln(g, ink, 5, [[X(82), 520], [X(150), 462], [X(236), 500]]); g.globalAlpha = .55; ln(g, ink, 4, [[X(118), 604], [X(168), 618], [X(222), 596]]); if (o.bags) { ln(g, ink, 4, [[X(104), 616], [X(160), 646], [X(214), 628]]); ln(g, ink, 3, [[X(206), 640], [X(226), 634], [X(240), 622]]); } }
  g.globalAlpha = .4; g.fillStyle = ink; g.beginPath(); g.moveTo(516, 628); g.lineTo(540, 690); g.lineTo(508, 694); g.closePath(); g.fill(); g.globalAlpha = .9; ln(g, ink, 5, [[504, 692], [516, 700], [530, 692]]);
  if (o.hatch) { g.globalAlpha = .6; for (let i = 0; i < 6; i++) ln(g, ink, 3, [[490 + i * 9, 520 + (i % 2) * 8], [492 + i * 8.4, 580 - (i % 3) * 9]]); }
  if (o.nose) { g.globalAlpha = .55; ln(g, ink, 4, [[538, 540], [532, 590], [546, 650]]); g.globalAlpha = .8; ln(g, ink, 5, [[478, 690], [470, 676], [480, 662]]); ln(g, ink, 5, [[552, 690], [562, 676], [550, 662]]); }
  if (o.mouth === 'smirk') { // half a smile: closed on one side, teeth on the other
    const lip = g => { g.beginPath(); g.moveTo(446, 780); g.quadraticCurveTo(520, 806, 606, 742); g.quadraticCurveTo(588, 806, 520, 812); g.quadraticCurveTo(476, 808, 446, 780); g.closePath(); }; g.globalAlpha = 1; lip(g); g.fillStyle = '#fbf5ef'; g.fill(); g.save(); g.clip(); ln(g, ink, 3, [[500, 780], [502, 830]]); ln(g, ink, 3, [[532, 780], [535, 830]]); ln(g, ink, 3, [[562, 760], [568, 820]]); g.restore(); lip(g); g.strokeStyle = ink; g.lineWidth = 6; g.stroke(); ln(g, ink, 7, [[436, 772], [446, 781], [470, 792]]); ln(g, ink, 6, [[600, 726], [614, 738], [612, 758]]); g.globalAlpha = .45; ln(g, ink, 4, [[492, 840], [520, 847], [548, 838]]); }
  else if (!o.grin) { g.globalAlpha = .95; ln(g, ink, 7, o.calm ? [[440, 764], [472, 782], [512, 788], [552, 782], [584, 764]] : [[452, 786], [512, 768], [572, 786]]); g.globalAlpha = .45; ln(g, ink, 4, [[492, 812], [512, 817], [534, 811]]); }
  if (o.scars) { g.globalAlpha = 1; let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const scar = (p, w) => { const n = 16, A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, f = t * (p.length - 1), k = Math.min(p.length - 2, Math.floor(f)), x = lerp(p[k][0], p[k + 1][0], f - k), y = lerp(p[k][1], p[k + 1][1], f - k), h = w * Math.sin(Math.min(1, Math.max(.0, t)) * 3.14) ** .5; A.push([x, y - h * (.6 + r() * .7)]); B.unshift([x, y + h * (.6 + r() * .7)]); } g.beginPath(); [...A, ...B].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = '#c8745a'; g.fill(); g.strokeStyle = '#6e2f24'; g.lineWidth = 5; g.stroke(); };
    scar([[268, 396], [360, 366], [470, 388]], 15); scar([[330, 330], [430, 318], [560, 350]], 12); scar([[570, 372], [680, 366], [772, 408]], 14); scar([[250, 690], [360, 652], [512, 646], [640, 632], [742, 598]], 17); scar([[690, 640], [742, 700], [764, 772]], 13); scar([[286, 742], [352, 716], [410, 716]], 10);  }
  g.restore();
}
/** the shadow of a hat brim: everything down to the lips is dark and hatched by hand, one cheek stays lit */
function veil(g, o) {
  let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, edge = () => { g.beginPath(); g.moveTo(60, 90); g.lineTo(964, 90); g.lineTo(930, 560); g.quadraticCurveTo(820, 700, 690, 742); g.quadraticCurveTo(560, 800, 430, 744); g.quadraticCurveTo(300, 690, 214, 560); g.quadraticCurveTo(120, 500, 60, 480); g.closePath(); };
  g.save(); edge(); g.globalAlpha = .80; g.fillStyle = o.veil; g.fill(); g.clip(); g.strokeStyle = o.veilInk || '#1c1826'; g.lineCap = 'round';
  for (let y = 90; y < 800; y += 11) { let x = 60 + r() * 40; while (x < 960) { const l = 90 + r() * 260, b = v => y + 34 * ((v - 512) / 452) ** 2 + (r() - .5) * 3; g.globalAlpha = lerp(.95, .45, (y - 90) / 710); g.lineWidth = lerp(8, 3, (y - 90) / 710) * (.6 + r() * .6); g.beginPath(); g.moveTo(x, b(x)); g.quadraticCurveTo(x + l / 2, b(x + l / 2) + 4, x + l, b(x + l)); g.stroke(); x += l + r() * 26; } }
  g.restore(); g.save(); g.lineCap = 'round'; g.globalAlpha = 1; ln(g, '#120e18', 8, [[446, 788], [512, 772], [586, 782]]); g.restore();
}
function grin(g) { // permanent fanged smile drawn over the lip line
  const y = 776, x = 512; g.save(); g.beginPath(); g.moveTo(x - 118, y - 46); g.quadraticCurveTo(x, y + 8, x + 118, y - 46); g.quadraticCurveTo(x + 62, y + 62, x, y + 62); g.quadraticCurveTo(x - 62, y + 62, x - 118, y - 46); g.closePath(); g.fillStyle = '#fbf8f0'; g.fill(); g.clip(); g.strokeStyle = '#54303c'; g.lineWidth = 4; for (const dx of [-84, -58, -31, 0, 31, 58, 84]) { g.beginPath(); g.moveTo(x + dx, y - 50); g.lineTo(x + dx * .9, y + 70); g.stroke(); } g.beginPath(); g.moveTo(x - 118, y - 30); g.quadraticCurveTo(x, y + 58, x + 118, y - 30); g.stroke(); g.restore(); g.strokeStyle = '#3a1624'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 126, y - 52); g.quadraticCurveTo(x, y + 8, x + 126, y - 52); g.quadraticCurveTo(x + 62, y + 64, x, y + 64); g.quadraticCurveTo(x - 62, y + 64, x - 126, y - 52); g.stroke();
}

/** Game-anime face: heavy lids, tall white eyes, a small ring iris, drawn shadow planes instead of soft shading. */
function bold(g, o, T) {
  const thick = (r, d) => { const c = createCanvas(r[2], r[3]), q = c.getContext('2d'); q.drawImage(g.canvas, ...r, 0, 0, r[2], r[3]); g.save(); g.beginPath(); g.rect(...r); g.clip(); for (const [x, y] of d) g.drawImage(c, r[0] + x, r[1] + y); g.restore(); };
  thick(T.FaceBrow, [[0, -5], [0, 5], [0, -9], [0, 9], [4, 2], [-4, 2]]); thick(T.FaceEyeline, [[0, -7], [0, 5]]);
  g.clearRect(...T.EyeHighlight); g.save(); g.lineCap = g.lineJoin = 'round'; const ink = '#3a1a18', sh = o.shade || '#a8683f', fill = (c, a, p) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? q.length > 2 ? g.quadraticCurveTo(...q) : g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
  g.clearRect(...T.EyeIris); for (const x of [1662, 1922]) { const e = (r, c) => { g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.ellipse(x, 126, r * .94, r, 0, 0, 7); g.fill(); }; const k = o.iris || .7; e(62 * k, '#120e18'); e(53 * k, o.eye.dark); e(47 * k, o.eye.col); fill(o.eye.light, .8, [[x - 34 * k, 138], [x, 188 * .9, x + 34 * k, 138], [x, 150, x - 34 * k, 138]]); e(21 * k, '#0b0910'); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 17 * k, 126 - 22 * k, 8 * k, 0, 7); g.fill(); }
  for (const s of [1, -1]) { const X = x => 512 + s * x; // socket shadow under the brow, lid crease, lower lid, cheek plane
    fill(sh, .62, [[X(58), 500], [X(150), 418, X(262), 478], [X(236), 470], [X(150), 462, X(84), 522]]); g.globalAlpha = .95; ln(g, ink, 6, [[X(74), 520], [X(150), 446], [X(244), 492]]); ln(g, ink, 6, [[X(104), 606], [X(166), 632], [X(226), 600]]); g.globalAlpha = .7; ln(g, ink, 4, [[X(92), 624], [X(150), 662], [X(206), 648]]); for (let i = 0; i < 3; i++) ln(g, ink, 3.4, [[X(198 + i * 15), 634 - i * 9], [X(208 + i * 15), 654 - i * 10]]); g.globalAlpha = .85; ln(g, ink, 4.5, [[X(40), 470], [X(52), 498], [X(44), 528]]); }
  fill(sh, .85, [[500, 560], [512, 610], [496, 676], [548, 700], [556, 688], [522, 610]]); g.globalAlpha = 1; ln(g, ink, 6, [[492, 690], [512, 706], [534, 694]]); g.globalAlpha = .9; ln(g, ink, 5, [[516, 560], [524, 610], [548, 676]]);
  g.globalAlpha = 1; if (o.smirk) { fill('#fbf7f2', 1, [[410, 770], [512, 806, 628, 742], [600, 806, 520, 814], [450, 812, 410, 770]]); ln(g, ink, 8, [[398, 762], [512, 808], [638, 734]]); ln(g, ink, 6, [[410, 772], [520, 856], [628, 746]]); ln(g, ink, 4, [[640, 722], [652, 734], [646, 752]]); } else { ln(g, ink, 9, [[440, 790], [512, 772], [588, 784]]); }
  g.globalAlpha = .6; ln(g, ink, 5, [[486, 836], [512, 844], [540, 834]]);
  { let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const scar = (p, w) => { const n = 20, A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, f = t * (p.length - 1), k = Math.min(p.length - 2, Math.floor(f)), x = lerp(p[k][0], p[k + 1][0], f - k), y = lerp(p[k][1], p[k + 1][1], f - k), h = w * Math.sin(t * 3.1415) ** .6; A.push([x, y - h * (.5 + r() * 1.1)]); B.unshift([x, y + h * (.5 + r() * 1.1)]); } g.globalAlpha = 1; g.beginPath(); [...A, ...B].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = '#b86a4c'; g.fill(); g.strokeStyle = '#5a241c'; g.lineWidth = 5; g.stroke(); };
    if (o.scars) { scar([[250, 410], [360, 372], [480, 398]], 15); scar([[330, 330], [440, 312], [570, 346]], 13); scar([[590, 380], [690, 366], [790, 414]], 14); scar([[240, 672], [370, 648], [512, 656], [650, 640], [760, 660]], 17); scar([[280, 716], [370, 704]], 8); } }
  g.restore();
}
