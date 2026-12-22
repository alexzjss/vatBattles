import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, YOUNG, min, max, abs, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { lay, mane, forelock, strandlock, lower } from '../kit/hair.js';
export default () => {
  const A = avatar({ ...YOUNG, jaw: [.006, .93], browS: .42, browY: -.004, browH: 2.3, slant: .13, eye: [1.26, 1.39] }), { J, body, sx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(5), skin = '#f2c3a4', white = '#ece6ee', tee = '#2c2a34', navy = '#2d2e40', SH = '#383a44', SH2 = '#454854';
  skull(b, A, SH, skin); b.mesh(skinPart(A, armF(ex - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .94, sx + .02 - abs(x), ny + .012 + (z < 0 ? .012 : -.012) - y)).push(() => .008), { color: tee, th: .004, sim: { grow: (x, y) => .05 * smooth(1.36, 1.2, y), pin: (x, y) => max(smooth(1.36, 1.44, y), near(y, .95, .03)) } });
  b.mesh(keepSide(A.pants.clip((x, y) => min(1.0 - y, y - .125))._relax(6).push((x, y) => .004 + .004 * smooth(.95, .8, y) + .006 * smooth(.3, .16, y))), { color: '#363542', th: .004, sim: { grow: (x, y) => .015 + .02 * near(y, .5, .2) + .05 * smooth(.35, .16, y), pin: (x, y) => max(smooth(.93, .97, y), .8 * smooth(.17, .135, y), .4), len: .01 } });
  both(s => { b.strip([[[s * .07, .975, .121], [s * .076, .975, .12]], [[s * .1, .935, .112], [s * .106, .937, .109]], [[s * .128, .915, .09], [s * .132, .92, .085]]], 'hips', '#1d1c26', 5, .003); });
  b.mesh(waist(A, .972, 1.014, .022), { color: '#6e4f43', th: .012, mat: 5 }); buckle(b, .993, .137, '#b4acb0', '#4d362f'); for (const x of [-.085, .085, -.13, .13]) loop(b, A, x, .993);
  // open shirt, one piece from the collar down to a loose hem over the belt
  const open = prof([.86, .15], [.95, .13], [1.1, .1], [1.3, .068], [1.42, .054], [1.5, .052]);
  b.mesh(body.clip((x, y, z) => min(y - .885 + .05 * smooth(.06, .16, abs(x)), ex + .01 - abs(x), ny + .02 - y, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1)).push((x, y, z) => abs(x) > sx - .02 ? .012 + .02 * smooth(sx, ex, abs(x)) : .022 + .03 * smooth(1.2, .9, y)), { color: white, th: .006, inner: '#b9b2c4', sim: { grow: (x, y) => abs(x) > sx ? .08 : .02 + .04 * smooth(1.3, 1.0, y), pin: (x, y) => max(.5, smooth(ny - .03, ny, y), smooth(ex - .03, ex - .005, abs(x))) } });
  both((s, n) => { rolled(b, { [`fo${n}`]: .8, [`ut${n}`]: .2 }, ex - .02, ex + .075, J['fo' + n], s, [[-.1, .05], [0, .069], [.5, .073], [.95, .07], [1, .062], [.96, .05]], '#f5f0f6');
    collar(b, 'chest', '#f5f0f6', t => { const u = (t + 1) / 2, a = lerp(178, 38, u) * DEG, S = Math.sin(a) * s, C = Math.cos(a), h = .05 + .012 * smooth(.55, 1, u); return [[S * .072, ny - .005 - .05 * smooth(.5, 1, u), C * .066 + .012 + .02 * smooth(.6, 1, u)], [S * (.079 + .02 * u) + s * .03 * smooth(.6, 1, u), ny - .005 + h - .075 * smooth(.5, 1, u), C * .078 + .008 + .034 * smooth(.6, 1, u)]]; }, 14, .004, 5); });
  boots(b, A, { color: '#ebe4ea', sole: '#1c1a22', top: .175, off: .006, strap: '#26232d' });
  b.mesh(body.clip((x, y, z) => min(y - 1.3, sx + .095 - abs(x), ny + .012 - y + abs(x) * .1, z > -.01 ? abs(x) - .092 : 1)).push(x => .058 + .02 * smooth(sx - .02, sx + .06, abs(x))), { color: navy, th: .006, inner: '#191922', mat: 10 });
  collar(b, 'chest', navy, t => { const a = (180 - 146 * t) * DEG, f = abs(t), S = Math.sin(a), C = Math.cos(a), pt = smooth(.55, .92, f) * (1 - .55 * smooth(.92, 1, f)); return [[S * .092, ny + .012 - .055 * f, C * .084 + .006], [S * (.15 + .11 * pt), ny + .098 - .050 * smooth(.25, .6, f) + .045 * pt - .05 * smooth(.9, 1, f), C * .13 + .012 + .02 * pt]]; }, 40, .007, 5);
  hairFit(b, A.fm.k, () => {
    cap(b, SH, 1.75);
    lay(b, SH, SH2, [[96, 12, 52, .041, .70, .014], [74, 12, 60, .046, .92, .026], [50, 11, 62, .048, .95, .038]], { seed: 11, k: 1.16, swirl: 22, tilt: 18 }); // sides and nape fall, only the crown stands
    mane(b, SH, SH2, [[34, [100, 132, 166], .105, .052, .6, .1, .5], [52, [80, 114, 150, 180], .10, .052, .65, .5, .4], [68, [14, 40, 80, 130], .09, .047, .8, .75, .15]], { seed: 11 });
    forelock(b, SH, SH2, [[-80, -.130, 1.600, .036, .02], [-56, -.108, 1.634, .044, .05], [-32, -.066, 1.622, .046, .065], [-8, -.020, 1.640, .048, .08], [14, .022, 1.604, .046, .08, .01], [38, .072, 1.630, .046, .065], [60, .112, 1.632, .044, .05], [80, .130, 1.596, .036, .02]]);
    lower(b, 0.72);
  });
  return { id: 'shinkai', A, b, scale: 0.978, lift: .06, sho: sx + .01, legScale: 1.1, weapon: 'katana', face: { skin, lash: '#15131b', brow: '#1c1b24', eye: { col: '#6d7690', dark: '#1f2130', light: '#b7c0dc' }, iris: .8, hatch: 1, bags: 1 },
    cloth: [{ name: 'cape', cols: 17, rows: 15, pinRows: 3, colorOut: navy, colorIn: '#191922', drag: .982, grav: 6.4, body: 1.05, wind: 1.1, bone: 'chest', pleat: 9, amp: .022, rest: (u, v) => { const a = lerp(146, -146, u) * DEG, e = abs(u - .5) * 2, S = Math.sin(a), C = -Math.cos(a), s = .2, k = min(1, v / s), d = max(0, v - s) / (1 - s), out = lerp(.088, sx + .1, k), L = 1.02 + .17 * smooth(.5, .9, e) - .22 * smooth(.88, 1, e); return V(S * (out + .34 * d), ny + .02 - .02 * k - L * d, C * (lerp(.082, .150, k) + .24 * d) - .004); } }] };
};
