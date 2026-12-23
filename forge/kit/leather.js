// Paints the leather: seams, stitches, creases, pockets and worn edges, unrolled in metres around torso, legs, sleeves and skirt.
// One picture per fighter (folds.webp): red = drawn shadow, green = ink, blue = highlight. Read by hide() in src/render/cel.js.
import { createCanvas } from '@napi-rs/canvas'; import * as THREE from 'three'; import { rng, lerp } from '../../src/core/math.js';
const W = 2048, H = 768, ROWS = 5;
/** size in metres of what each row unrolls: width around, height down */
export const AREA = { torso: [0, 1.0, .66], legs: [1, .50, .92], skirt: [3, .60, .70], sleeve: [4, .44, .56] };
export function painter(seed = 5, plain = 0) { // plain: woollen cloth, no stitches and no rubbed edges
  const cv = [0, 1, 2].map(() => { const c = createCanvas(W, H * ROWS), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H * ROWS); return [c, g]; }), R = rng(seed);
  const area = name => {
    const [row, w, h] = AREA[name], sx = W / w, sy = H / h;
    const on = (ch, a, f) => { const g = cv[ch][1]; g.save(); g.beginPath(); g.rect(0, row * H + 3, W, H - 6); g.clip(); g.globalCompositeOperation = 'lighten'; const c = Math.round(255 * a); g.fillStyle = g.strokeStyle = `rgb(${c},${c},${c})`; for (const k of [-1, 0, 1]) { g.setTransform(sx, 0, 0, sy, k * W, row * H); f(g); } g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); };
    const line = (pts, n = 40) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'); return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); return [p.x, p.y, -t.y, t.x]; }); };
    /** brush stroke; w: half width, off: moved sideways, taper: 0 even, 1 pointed at both ends, 2 wide start and pointed end */
    const stroke = (ch, pts, w, { a = 1, off = 0, taper = 1, rough = 0 } = {}) => { const L = line(pts), A = [], B = []; L.forEach(([x, y, nx, ny], i) => { const t = i / (L.length - 1), k = (taper === 0 ? 1 : taper === 1 ? Math.sin(Math.PI * t) ** .7 : Math.min(1, t * 5) ** .5 * (1 - t) ** .8) * (1 - rough * R()), r = Math.max(w * k, .0002); A.push([x + nx * (off + r), y + ny * (off + r)]); B.unshift([x + nx * (off - r), y + ny * (off - r)]); }); on(ch, a, g => { g.beginPath(); [...A, ...B].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); }); };
    const poly = (ch, pts, a = 1) => on(ch, a, g => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); });
    /** stitches: short dashes beside a seam */
    const stitch = (pts, off = .006) => { if (plain) return; const L = line(pts, 120), len = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), n = Math.max(2, Math.round(len / .0105)); for (let i = 0; i < n; i++) { const p = L[Math.round((i + .2) / n * 120)], q = L[Math.round((i + .78) / n * 120)], f = v => [v[0] + v[2] * off, v[1] + v[3] * off]; on(2, .62, g => { g.lineWidth = .0014; g.beginPath(); g.moveTo(...f(p)); g.lineTo(...f(q)); g.stroke(); }); } };
    /** a sewn joint: dark groove, a lip that catches light, stitches on one or both sides */
    const seam = (pts, { both = 0, side = 1, st = 1, w = .0013 } = {}) => { stroke(1, pts, w, { taper: 0 }); stroke(2, pts, .0009, { off: side * .0030, taper: 0, a: .60 }); stroke(0, pts, .0030, { off: -side * .0036, taper: 0 }); if (st) stitch(pts, side * .0085); if (both) stitch(pts, -side * .0085); };
    /** crease: a wedge of shadow with an ink core on one side and a ridge of light on the other */
    const fold = (pts, w = .008, { side = 1, ink = .8, light = .8, taper = 2 } = {}) => { stroke(0, pts, w, { taper }); if (ink) stroke(1, pts, .0011, { off: -side * w * .55, taper: 1, a: ink }); if (light) stroke(2, pts, w * .24, { off: side * w * 1.35, taper: 1, a: light }); };
    /** rubbed edge: broken dabs of light */
    const wear = (pts, off = .003, n = 14) => { if (plain) return; const L = line(pts, 200); for (let i = 0; i < n; i++) { const s = Math.floor(R() * 180), l = 5 + Math.floor(R() * 16), q = L.slice(s, s + l).map(p => [p[0], p[1]]); if (q.length > 3) stroke(2, [q[0], q[q.length >> 1], q[q.length - 1]], .0010 + R() * .0016, { off: off * (.5 + R()), a: .7 }); } };
    /** pocket with a flap: x, y of the top left corner */
    const pocket = (x, y, w_, h_, tilt = 0) => { const p = (u, v) => [x + u * w_, y + v * h_ + u * tilt], pt = 1.22; poly(0, [p(-.01, .96), p(1.01, .96), p(1.0, 1.26), p(.5, pt + .26), p(0, 1.26)]); const edge = [p(0, 0), p(0, .96), p(.5, pt), p(1, .96), p(1, 0)]; for (let i = 0; i < 4; i++) { stroke(1, [edge[i], edge[i + 1]], .0014, { taper: 0 }); const m = [edge[i], edge[i + 1]].map(q => [lerp(q[0], x + w_ / 2, .09), lerp(q[1], y + h_ * .45, .15)]); stitch(m, 0); } seam([p(-.03, 0), p(.5, 0), p(1.03, 0)], { st: 0 }); stroke(2, [p(.04, .9), p(.5, pt - .06), p(.96, .9)], .0010, { taper: 1, a: .8 }); const b = p(.5, .72); on(1, 1, g => { g.beginPath(); g.arc(...b, .0078, 0, 7); g.fill(); }); on(2, .75, g => { g.beginPath(); g.lineWidth = .0014; g.arc(...b, .0052, 3.4, 5.4); g.stroke(); }); };
    return { stroke, poly, stitch, seam, fold, wear, pocket, w, h };
  };
  const encode = async () => { const px = cv.map(([, g]) => g.getImageData(0, 0, W, H * ROWS).data), c = createCanvas(W, H * ROWS), g = c.getContext('2d'), im = g.createImageData(W, H * ROWS), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i] = px[0][i]; d[i + 1] = px[1][i]; d[i + 2] = px[2][i]; d[i + 3] = 255; } g.putImageData(im, 0, 0); return c.encode('webp', 90); };
  return { area, encode, R };
}
