import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, rolled, trousers, near, pieceGeo, bladeGeo } from '../kit/tailor.js';
import { shell, drape, flames, strandlock } from '../kit/hair.js';
// Touha (chapter 6.5): the camp's last swordsman. White hair with one red lock, red eyes, a red scarf, light armour over dark cloth and a short ivory jacket.
// An original design: the reference picture only gives the colours and the mood.
WEAPONS.touha = () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.05, 1.02, .0185, .07, .07, .8), '#e6eef6', 4], [bladeGeo(.07, .98, .0036, .07, .05, 1), '#c8313c', 4, T(0, 0, .0155, 0, 0, 0, [1.1, 1, 1])], [new THREE.CylinderGeometry(.0165, .0155, .27, 8), '#1c1a22', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0165, .0035, 5, 8), '#b8303a', 0, T(0, -.19 + i * .05, 0, Math.PI / 2 + .35)]), [new THREE.CylinderGeometry(.045, .045, .012, 20), '#8d8a96', 4, T(0, .05, 0, 0, 0, 0, [.8, 1, 1.25])], [new THREE.CylinderGeometry(.02, .02, .02, 8), '#8d8a96', 4, T(0, -.225, 0)]]) });
export default () => {
  const A = avatar({ ...YOUNG, build: .85, jaw: [.008, .94], browS: .22, browY: -.003, browH: 1.9, slant: .09, eye: [1.20, 1.24] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f3d0b8', hair = '#eceaf1', hairT = '#c4c1d6', hairD = '#b9b6ca', red = '#b3262f', red2 = '#7c1720', ivory = '#ded3bc', dark = '#262632', dark2 = '#1a1a22', steel = '#6c7488', steel2 = '#4e5466', leather = '#4a332c';
  skull(b, A, hairD, skin, .084); b.mesh(skinPart(A, armF(wx - .045)), { color: skin, mat: 1 });
  // under layer: dark, close; loose trousers bound into the greaves
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx - .075 - abs(x)))._relax(4).push(() => .008), { color: dark, th: .005 });
  b.mesh(trousers(A, { top: .995, bot: .33, k: y => .014 + .030 * smooth(.93, .60, y) * smooth(.34, .52, y) }), { color: dark2, th: .006, sim: { grow: (x, y) => .006 + .022 * near(y, .46, .12), pin: (x, y) => max(smooth(.90, .96, y), smooth(.38, .35, y), .18), drop: .2 } });
  // the jacket: ivory, sleeveless, crossed to one side, with a red edge
  const edge = y => .075 - .60 * (y - 1.18);
  const jacket = body.clip((x, y) => min(y - .965, ny - .006 - y, sx + .045 - abs(x)))._relax(8).push(() => .020);
  b.mesh(jacket, { color: ivory, inner: '#8d8678', th: .007, colorFn: (x, y, z, c) => z > 0 && y > 1.0 && abs(x - edge(y)) < .011 ? c.set(red) : y < .995 ? c.set(red2) : c });
  // half sleeves on the arms, ivory cloth ending above the elbow
  both((s, n) => { rolled(b, 'up' + n, sx + .01, sx + .14, J['up' + n], s, [[0, .060], [.3, .070], [.9, .066], [1, .050]], ivory, 24); rolled(b, 'up' + n, sx + .125, sx + .148, J['up' + n], s, [[0, .065], [.5, .072], [1, .062]], red2, 24); });
  // light armour: a breastplate and backplate, one layered guard on the left shoulder, bracers, greaves
  b.mesh(body.clip((x, y, z) => min(y - 1.17, 1.385 - y - .045 * smooth(.02, .10, abs(x)) * (z > 0 ? -1 : 1), .125 - abs(x)))._relax(14).push(() => .034), { color: steel, inner: dark2, th: .010, mat: 4 });
  b.mesh(body.clip((x, y) => min(y - 1.115, 1.165 - y, .2 - abs(x)))._relax(8).push(() => .032), { color: steel2, th: .008, mat: 4 });
  for (const s of [1, -1]) b.mesh(body.clip((x, y) => min(.016 - abs(x * s - .085), y - 1.36, ny + .03 - y)).push(() => .030), { color: leather, th: .006, mat: 5 });
  { const u = J.upL; for (let i = 0; i < 3; i++) { const g = new THREE.SphereGeometry(1, 28, 10, 0, 6.2832, 0, 1.15); g.scale(.082 - i * .006, .050, .092 - i * .008); b.geo(g, 'upL', i % 2 ? steel2 : steel, 4, T(u.x + .035 + i * .038, u.y + .046 - i * .016, u.z, 0, 0, -.45 - i * .22)); } b.geo(new THREE.SphereGeometry(.012, 10, 8), 'upL', red, 4, T(u.x + .03, u.y + .097, u.z + .01)); }
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .175, wx - .030, h, s, [[0, .040], [.08, .052], [.55, .047], [.92, .038], [1, .032]], steel2, 22, 4); for (const x of [wx - .15, wx - .06]) rolled(b, 'fw' + n, x, x + .016, h, s, [[0, .050], [.5, .056 - (x > wx - .1 ? .010 : 0)], [1, .048]], leather, 22, 5); b.mesh(body.clip((x, y) => min(s * x - (wx - .045), y - 1.2)).push(() => .004), { color: dark2, th: .003, mat: 5 }); });
  boots(b, A, { color: '#2a2026', sole: '#161014', top: .42, off: .014, strap: red2 });
  b.mesh(body.clip((x, y, z) => min(.40 - y + (z > 0 ? .06 : 0), y - .16, z + .006)).push(() => .030), { color: steel2, th: .008, mat: 4 });
  b.mesh(waist(A, .975, 1.035, .030), { color: red2, th: .010 }); b.mesh(waist(A, .935, .972, .032), { color: leather, th: .010, mat: 5 });
  b.geo(new THREE.CylinderGeometry(.026, .026, .012, 8), 'hips', steel, 4, T(0, .953, .168, Math.PI / 2));
  // the scarf: two thick turns round the neck; its tail is a cloth panel
  for (let i = 0; i < 2; i++) { const g = new THREE.TorusGeometry(.073 + i * .008, .027 - i * .003, 9, 34).rotateX(Math.PI / 2); g.scale(1.08, 1, 1); b.geo(g, i ? 'chest' : 'neck', i ? red : '#c42c36', 0, T(0, ny + .012 - i * .032, -.004 + i * .012, .10 + i * .10, 0, i ? .07 : -.05)); }
  b.lock({ path: [V(.03, ny - .02, .098), V(.055, ny - .09, .150), V(.07, ny - .17, .160), V(.075, ny - .24, .152)], w: .036, color: red, tip: red2, mat: 0, bone: 'chest', c: [0, ny - .15, 0], th: .22, seg: 10, belly: .5, root: .8, puff: 0 });
  hairFit(b, A.fm.k, () => {
    shell(b, hairD, { k: 1.075, brow: .66, side: .02, nape: -.56 }); shell(b, hair, { k: 1.095, brow: .74, side: .18, nape: -.34 });
    flames(b, hair, hairT, [{ el: 62, az: [-180, 180], n: 8, L: .19, w: .062, rise: .45, dir: [-.7, -.3, -.7], curl: [-.2, .1, -.2] }, { el: 30, az: [70, 290], n: 9, L: .17, w: .056, rise: .40, dir: [-.4, -.5, -.6], curl: [0, .4, -.1] }, { el: 2, az: [104, 256], n: 6, L: .14, w: .048, rise: .45, dir: [0, -.9, -.4], curl: [0, .5, 0] }, { el: 80, az: [-130, 130], n: 5, L: .18, w: .060, rise: .70, dir: [-.9, .1, -.4] }], { seed: 57 });
    // fringe swept to his right, the brow half bare; one lock of it is red
    drape(b, hair, hairT, [[-70, 46, -.134, 1.628, .034, .022, -.01], [-44, 60, -.104, 1.668, .040, .03, -.02], [-20, 68, -.064, 1.660, .042, .034, -.03], [6, 68, -.026, 1.676, .040, .036, -.04], [52, 58, .098, 1.690, .030, .024, .01], [70, 46, .134, 1.630, .030, .02, .008]]);
    drape(b, red, red2, [[30, 66, .028, 1.648, .030, .040, -.03]]);
    // a thin tail tied low at the nape, and the long locks before the ears
    b.geo(new THREE.TorusGeometry(.024, .008, 6, 16), 'head', red, 0, T(0, 1.610, -.128, 1.0));
    for (const [x, w, l] of [[-.018, .020, .20], [.008, .026, .25], [.026, .018, .17]]) strandlock(b, hair, hairT, [V(x * .3, 1.612, -.124), V(x, 1.565, -.158), V(x * 1.6, 1.515, -.150), V(x * 2.2, 1.612 - l, -.155)], w);
    for (const s of [1, -1]) strandlock(b, hair, hairT, [V(s * .096, 1.722, .050), V(s * .124, 1.668, .052), V(s * .120, 1.598, .044), V(s * .104, 1.540, .050)], .022, { th: .3 });
  });
  const panel = (name, a, w, y, l, r, col) => { const S = Math.sin(a * DEG), C = Math.cos(a * DEG); return { name, bone: 'hips', cols: 4, rows: 8, flat: 1, colorOut: col, colorIn: '#8d8678', grav: 7, wind: 1.1, body: 1.1, th: .006, legScale: 1.4, rest: (u, v) => { const k = (u - .5) * w * (1 + .2 * v); return V(S * (r + .05 * v) + C * k, y - l * v, C * (r + .05 * v) - S * k); } }; };
  const scarf = { name: 'scarf', bone: 'chest', cols: 4, rows: 11, colorOut: red, colorIn: red2, th: .008, grav: 5.5, drag: .984, wind: 1.6, stiff: .9, body: 1.2, rest: (u, v) => V(-.035 + (u - .5) * (.085 + .03 * v) - .06 * v, ny - .015 - .62 * v, -.112 - .085 * Math.sin(Math.min(1, v * 1.6) * 1.57)) };
  // the last swordsman: shin guards, a sword-arm spaulder, the camp's cord
  { const D = dress(b, A); D.shin('#8d8a96', '#b0222e', { y0: .14, y1: .40, off: .020, at: [.1, .9] }); D.pauldron('#c8c4bc', '#8a1a24', { side: 'R', r: .074, plates: 2, lift: .016 }); D.pouch('#3a2028', '#8a1a24', { x: .15, off: .07 }); }
  return { id: 'touha', A, b, scale: .985, lift: .055, sho: sx + .01, legScale: 1.5, weapon: 'touha', face: { skin, lash: '#5a4a58', brow: '#a9a3b8', eye: { col: '#c8202c', dark: '#5c0812', light: '#ff8a68', line: '#2a0408' }, iris: .92 }, cloth: [scarf, panel('b', 180, .22, .99, .38, .158, ivory), panel('bl', 135, .13, .99, .34, .170, ivory), panel('br', -135, .13, .99, .34, .170, ivory)] };
};
