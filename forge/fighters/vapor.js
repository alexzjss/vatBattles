import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { panel, surf, strip } from '../kit/prologobc.js';
// The thief of Prologue B who leaps up and raises a curtain of steam from a puddle: thin, a short hood, forearms bound in pale cloth, everything on him the colour of a wet street.
export default () => {
  const A = avatar({ ...YOUNG, build: .42, headK: .99, wide: .010, neckK: .96, armL: 1.18, jaw: [.012, .90], browS: .24, browH: 1.8, slant: .16, eye: [1.04, .90], lid: .72, arm: prof([0, 1.02], [.3, .96], [.6, .94], [1, .96]), leg: prof([0, .98], [.5, .94], [1, .92]), X: prof([1.0, .94], [1.15, .90], [1.32, 1.06], [1.5, 1.0]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c99a7c', hair = '#1c1a1c', hood = '#3e4a4e', hood2 = '#283236', vest = '#2c343a', under = '#1a1d22', wrap = '#a8a08c', wrap2 = '#6e685a', legs = '#2a2c30', leather = '#3a2c22';
  skull(b, A, hair, skin, .070); b.mesh(skinPart(A, armF(sx + .09)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .006 - y, sx + .10 - abs(x))).push(() => .007), { color: under, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .93, ny - .02 - y, sx + .004 - abs(x), z > 0 ? abs(x + (y - 1.2) * .2) - .006 : 1))._relax(8).push((x, y) => .018 + .004 * smooth(1.1, .95, y)), { color: vest, inner: hood2, th: .006 });
  // forearms and hands bound in strips
  both((s, n) => { const e = abs(J['fo' + n].x), h = abs(J['ha' + n].x); b.mesh(body.clip((x, y) => min(x * s - (e - .01), h + .052 - x * s, y - 1)).loop().push(() => .008), { color: wrap, mat: 6, th: .003, colorFn: (x, y, z, c) => ((abs(x) * 34 + Math.atan2(y - J['ha' + n].y, z - J['ha' + n].z) * .5) % 1 + 1) % 1 < .18 ? c.set(wrap2) : c }); });
  b.mesh(trousers(A, { top: .99, bot: .24, k: prof([.24, .010], [.32, .020], [.52, .030], [.75, .024], [.92, .014], [1.0, .010]) }), { color: legs, inner: '#18191c', th: .005, sim: { grow: (x, y) => .010 + .024 * near(y, .52, .15), pin: (x, y) => max(smooth(.90, .95, y), smooth(.28, .26, y), .15), drop: .2 } });
  b.mesh(body.clip((x, y) => min(.28 - y, y - .085, .3 - abs(x)))._relax(10).push((x, y) => .010 + .0022 * abs(Math.sin(y * 110 + abs(x) * 50))), { color: wrap2, th: .004, mat: 6 });
  boots(b, A, { color: '#1e1c1c', sole: '#0e0c0c', top: .11, off: .010, low: 1 });
  b.mesh(waist(A, .955, .995, .032), { color: leather, th: .008, mat: 5 });
  // the short hood and its ragged shoulder piece
  const head = (x, y, z) => y > 1.50 ? { head: 1 } : { neck: .5, chest: .5 };
  { const n = 26, m = 18, rows = [], line = new THREE.CatmullRomCurve3([[1.462, .100, .100], [1.520, .110, .122], [1.595, .134, .146], [1.675, .142, .156], [1.745, .128, .142], [1.790, .084, .100], [1.808, .012, .016]].map(q => V(q[0], q[1], q[2])), false, 'centripetal');
    for (let j = 0; j <= m; j++) { const v = j / m, p = line.getPoint(v); rows.push(Array.from({ length: n + 1 }, (_, i) => { const a = (lerp(48, 312, i / n)) * DEG, S = Math.sin(a), C = Math.cos(a), back = max(0, -C), fold = .007 * Math.sin(a * 5 + v * 7) * (1 - v); return [S * (p.y + fold), p.x - .020 * back * smooth(.6, 1, v), C * (p.z + fold) - .006 - .040 * back * back * smooth(.45, .72, v) * smooth(1, .8, v)]; })); }
    // the front of the top closes over the brow as a short peak
    strip(b, rows.reverse(), head, hood, { inner: '#1c2428', th: .008 });
    const peak = []; for (let j = 0; j <= 6; j++) { const v = j / 6; peak.push(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 2 - 1, e = lerp(90, 34, v * (1 - .25 * t * t)) * DEG, a = t * 56 * DEG, r = .146 + .030 * v * v; return [Math.sin(a) * Math.cos(e) * r * 1.02, 1.655 + Math.sin(e) * .150, -.006 + Math.cos(a) * Math.cos(e) * r * 1.16]; })); } strip(b, peak.reverse(), () => ({ head: 1 }), hood, { inner: '#1c2428', th: .007 }); }
  { const rows = []; for (let j = 0; j <= 6; j++) { const v = j / 6; rows.push(Array.from({ length: 49 }, (_, i) => { const a = i / 48 * 6.2832, C = Math.cos(a), S = Math.sin(a), rag = v === 1 ? (i % 4 === 0 ? -.034 : i % 4 === 2 ? .008 : -.010) : 0, rx = lerp(.090, sx + .085, v ** .8), rz = lerp(.086, C > 0 ? .150 : .140, v ** .7); return [S * rx, ny + .020 - .100 * v - .030 * v * max(0, C) + rag, C * rz + .002]; })); } strip(b, rows, (x, y) => { const k = smooth(sx - .06, sx + .06, abs(x)); return { chest: 1 - .6 * k, [x > 0 ? 'upL' : 'upR']: .6 * k }; }, hood, { inner: hood2, th: .008 }); }
  { const D = dress(b, A); D.strap(leather, { dir: -1, y: 1.17, w: .015, off: .032 }); D.pouch(leather, '#2a1e16', { x: -.13, w: .075, h: .085, off: .065 }); D.pouch(leather, '#2a1e16', { x: .10, w: .050, h: .065, off: .062 }); }
  hairFit(b, A.fm.k, () => { for (const [x, tx, ty, w] of [[-.05, -.086, 1.650, .022], [-.015, -.040, 1.668, .024], [.02, .030, 1.660, .022], [.05, .078, 1.648, .022]]) strandlock(b, hair, '#3a3436', [V(x, 1.775, .060), V(x * 1.2, 1.758, .108), V((x + tx) / 2, 1.715, .126), V(tx, ty, .112)], w, { th: .3, seg: 16 }); });
  return { id: 'vapor', A, b, scale: .975, lift: .04, sho: sx + .01, weapon: null, legScale: 1.35, face: { skin, lash: '#141012', brow: '#201a1a', eye: { col: '#8a8456', dark: '#33301c', light: '#d0ca90' }, iris: .62, mouth: 'flat' },
    cloth: [panel('t1', 162, { w: .10, len: .34, r: .150, color: hood2, ragged: .35 }), panel('t2', -150, { w: .08, len: .26, r: .155, color: hood2, ragged: .35 })] };
};
