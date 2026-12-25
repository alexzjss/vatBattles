import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { shell, strandlock, flames, drape } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { age } from '../kit/l2a.js';
import { surf, apron, longHair } from '../kit/l3d.js';
// P03, Toba's group: cooks who fight. Kitchen clothes and aprons mixed with fighting gear.
//   toba  : the older, heavy master of the house: bald, grey moustache, white cook's jacket with sleeves rolled, long apron, towel on the shoulder
//   tobab : a woman of the kitchen: kerchief over tied hair, short wrap jacket, waist apron, forearm guards, a knife roll on the back
//   tobac : the young one: headband, sleeveless tunic, waist apron, wrapped forearms and shins
export default () => toba();
export function toba() {
  const A = avatar({ ...ADULT, build: .35, muscle: null, headK: .92, neckK: 1.42, wide: .070, armL: 1.08, arm: prof([0, 1.3], [.45, 1.12], [.57, 1.3], [.85, 1.12], [1, 1.1]), leg: prof([0, 1.3], [.5, 1.1], [1, 1.04]), X: prof([1.0, 1.42], [1.15, 1.50], [1.32, 1.36], [1.5, 1.18]), Z: prof([1.0, 1.55], [1.15, 1.62], [1.32, 1.28], [1.5, 1.1]), jaw: [.004, 1.20], browY: -.004, browH: 2.6, lid: .68, eye: [1.0, .82], nose: [.008, .006] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c49478', grey = '#8a8682', coat = '#cfc9bc', coat2 = '#948e80', apr = '#3c4258', pants = '#35302e', leather = '#4a2e1c';
  skull(b, A, skin, skin, .096); b.mesh(skinPart(A, armF(ex - .02)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .94, ny - .004 - y, ex + .02 - abs(x)))._relax(5).push((x, y, z) => .018 + (z > 0 ? .070 * Math.exp(-(((y - 1.09) / .13) ** 2) - ((x / .15) ** 2)) : 0)), { color: coat, inner: coat2, th: .007, mat: 0 });
  both((s, n) => { rolled(b, 'ut' + n, ex - .040, ex + .006, J['fo' + n], s, [[0, .050], [0, .070], [.5, .074], [1, .066], [1, .048]], coat2, 26, 0);
    rolled(b, 'fw' + n, wx - .110, wx - .055, J['ha' + n], s, [[0, .030], [0, .044], [1, .040], [1, .026]], leather, 22, 5); });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const y = 1.10 + i * .070; b.geo(new THREE.SphereGeometry(.011, 9, 7), y > 1.22 ? 'chest' : 'mid', '#3a3440', 5, T(s * .050, y, surf(A, .05, y) + .026)); }
  collar(b, 'neck', coat, t => { const a = (180 - 168 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .082, ny - .030, C * .080 + .010], [S * .080, ny + .022, C * .076 + .010]]; }, 30, .010, 0);
  apron(b, A, { color: apr, inner: '#22263a', top: 1.13, bot: .44, w: .20, bib: .17, tie: apr, off: .100 });
  b.mesh(waist(A, .985, 1.045, .070), { color: '#23273a', th: .012, mat: 0 });
  b.mesh(trousers(A, { top: .98, bot: .16, k: prof([.16, .016], [.4, .030], [.8, .022], [1.0, .010]) }), { color: pants, th: .005 });
  boots(b, A, { color: '#241a16', sole: '#0e0a08', top: .19, off: .016 });
  // a towel over one shoulder and a ladle at the belt
  sheet(b, (u, v) => { const a = lerp(-1.0, 1.0, v), x = sx - .045 + (u - .5) * .075, y = J.upL.y + .030 + .058 * Math.cos(a * 1.25) - (abs(v - .5) > .35 ? .07 * (abs(v - .5) - .35) / .15 : 0), z = Math.sin(a) * (v > .5 ? .175 : .150); return [x, y, z]; }, 3, 14, { color: '#b8473a', inner: '#7c2c24', th: .008, bone: () => ({ chest: 1 }) });
  { const x = .235; b.geo(new THREE.CylinderGeometry(.007, .007, .24, 8), 'hips', '#8a8a92', 4, T(x, .86, .10, 0, 0, .08)); b.geo(new THREE.SphereGeometry(.036, 14, 8, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), 'hips', '#8a8a92', 4, T(x + .010, .745, .10)); }
  hairFit(b, A.fm.k, () => {
    for (let i = 0; i < 18; i++) { const a = lerp(1.6, 4.68, i / 17), S = Math.sin(a), C = Math.cos(a); strandlock(b, grey, '#b4b0a8', [V(S * .102, 1.665, C * .106), V(S * .122, 1.645, C * .126), V(S * .118, 1.60, C * .120), V(S * .104, 1.57 + .012 * (i % 2), C * .104)], .014, { th: .3, seg: 8 }); }
    for (const s of [1, -1]) { strandlock(b, grey, '#c2beb6', [V(s * .002, 1.578, .136), V(s * .030, 1.580, .140), V(s * .058, 1.556, .130), V(s * .070, 1.520, .112)], .0125, { th: .5, seg: 11 }); strandlock(b, grey, grey, [V(s * .016, 1.662, .122), V(s * .040, 1.668, .124), V(s * .060, 1.662, .114), V(s * .074, 1.652, .100)], .0070, { th: .4, seg: 8 }); }
  });
  return { id: 'toba', A, b, scale: 1.01, lift: .02, sho: sx + .012, weapon: null, legScale: 1.45, capScale: 1.12, face: { skin, blush: '#b8705c', lash: '#4a4440', brow: '#8a8682', eye: { col: '#5a3a22', dark: '#20120a', light: '#a07a50' }, iris: .70, mouth: 'flat', marks: age('#6e3a2a', .7) }, cloth: [] };
}
export function tobab() {
  const A = avatar({ ...YOUNG, build: .40, muscle: null, headK: 1.02, neckK: .94, wide: .010, armL: 1.12, slant: .08, browS: .08, lid: .84, eye: [1.14, 1.12], jaw: [-.004, .92], X: prof([1.0, 1.06], [1.14, .92], [1.32, 1.14], [1.5, 1.02]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#e0ae8c', hair = '#241412', sheen = '#4a2e28', jac = '#7a2c2a', jac2 = '#4a1818', band = '#d8d0bc', apr = '#d0c8b4', pants = '#2c2a36', leather = '#3c2618';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(ex + .02)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .95, ny - .004 - y, ex + .06 - abs(x), z > 0 && abs(x) < .12 ? abs(x - .006) - max(0, y - 1.22) * .34 + .002 : 1))._relax(6).push((x) => .014 + .018 * smooth(ex - .06, ex + .06, abs(x))), { color: jac, inner: jac2, th: .007, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - 1.10, ny - .030 - y, .10 - abs(x))).push(() => .007), { color: band, mat: 0 });
  for (const s of [1, -1]) b.strip(Array.from({ length: 12 }, (_, i) => { const t = i / 11, y = lerp(ny - .006, s > 0 ? 1.08 : 1.20, t), x = s > 0 ? lerp(.056, -.060, t) : lerp(-.056, -.004, t), z = surf(A, x, y) + (s > 0 ? .028 : .022); return [[x - .014, y, z], [x + .014, y, z]]; }), 'chest', band, 0, .004);
  const D = dress(b, A);
  D.bracer(leather, '#8a6a42', { from: .30, to: .95, off: .010 });
  b.mesh(waist(A, .955, 1.050, .032), { color: '#2a2430', th: .010, mat: 0 });
  apron(b, A, { color: apr, inner: '#a49c8a', top: .985, bot: .56, w: .15, off: .075 });
  b.mesh(trousers(A, { top: .975, bot: .17, k: prof([.17, .012], [.3, .044], [.55, .030], [.85, .020], [1.0, .010]) }), { color: pants, th: .005 });
  b.mesh(body.clip((x, y) => min(.20 - y, y - .09)).push((x, y) => .012 + .002 * abs(Math.sin(y * 110))), { color: band, th: .003, mat: 0 });
  boots(b, A, { color: '#1c1416', sole: '#0c080a', top: .12, off: .011, low: 1 });
  D.strap(leather, { dir: -1, off: .034 }); D.roll(leather, '#8a6a42', { y: 1.04, off: .085, len: .26, r: .034, tilt: .35 });
  for (let i = 0; i < 3; i++) b.geo(new THREE.CylinderGeometry(.009, .009, .060, 8), 'hips', '#2a1c14', 5, T(-.15 + i * .018, 1.095 - i * .006, -.170, 0, 0, Math.PI / 2 + .35));
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.06, brow: .72 });
    drape(b, hair, sheen, [[-64, 46, -.108, 1.585, .030, .028, -.006, -.010], [-30, 58, -.062, 1.650, .040, .040, .016, -.012], [6, 62, .020, 1.650, .044, .044, .030, .010], [42, 56, .086, 1.626, .036, .030, .016, .012], [66, 46, .112, 1.578, .026, .024, .004, .010]]);
    for (const s of [1, -1]) strandlock(b, hair, sheen, [V(s * .102, 1.66, .050), V(s * .120, 1.60, .070), V(s * .110, 1.53, .074), V(s * .100, 1.47, .078)], .012, { th: .4, seg: 12 });
    // the bun behind and the kerchief over the crown
    b.geo(new THREE.SphereGeometry(.056, 18, 12), 'head', hair, 3, T(0, 1.630, -.135, 0, 0, 0, [1.05, .95, .9]));
    b.geo(new THREE.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, 1.25), 'head', '#c9a24a', 0, T(0, 1.690, -.006, -.42, 0, 0, [.124, .120, .134]));
    for (const s of [1, -1]) strandlock(b, '#c9a24a', '#a8822e', [V(s * .012, 1.690, -.134), V(s * .046, 1.665, -.162), V(s * .060, 1.620, -.172), V(s * .066, 1.565, -.168)], .020, { th: .2, seg: 10, mat: 0 });
  });
  return { id: 'tobab', A, b, scale: .955, lift: .03, sho: sx + .008, weapon: null, legScale: 1.15, face: { skin, blush: '#d88272', lash: '#140a0a', brow: '#2a1614', eye: { col: '#6a4024', dark: '#22120a', light: '#b88a58' }, iris: .9 }, cloth: [] };
}
export function tobac() {
  const A = avatar({ ...YOUNG, build: .80, headK: .99, neckK: 1.06, wide: .026, armL: 1.16, slant: .06, browS: .16, lid: .80, eye: [1.06, 1.0] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c8906c', hair = '#1c1a1c', sheen = '#3c3840', tun = '#46584a', tun2 = '#283428', apr = '#3a3c50', band = '#d6cfbe', red = '#a83a2a', pants = '#2a2626';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx - .01)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .95, ny - .004 - y, sx + .015 - abs(x), z > 0 ? abs(x) - max(0, y - 1.30) * .30 + .004 : 1))._relax(6).push(() => .014), { color: tun, inner: tun2, th: .006, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - 1.15, ny - .020 - y, .08 - abs(x))).push(() => .006), { color: '#2a2a30', mat: 0 });
  b.mesh(body.clip((x, y) => min(abs(x) - (ex + .03), wx - .015 - abs(x), y - 1)).push((x) => .006 + .002 * abs(Math.sin(abs(x) * 190))), { color: band, th: .003, mat: 0 });
  b.mesh(waist(A, .955, 1.035, .030), { color: red, th: .010, mat: 0 });
  apron(b, A, { color: apr, inner: '#22242e', top: .965, bot: .60, w: .14, off: .062 });
  b.mesh(trousers(A, { top: .975, bot: .36, k: prof([.36, .016], [.46, .040], [.65, .030], [.9, .020], [1.0, .010]) }), { color: pants, th: .005 });
  b.mesh(body.clip((x, y) => min(.40 - y, y - .10))._relax(8).push((x, y) => .012 + .0025 * abs(Math.sin(y * 90 + abs(x) * 50))), { color: band, th: .004, mat: 0 });
  boots(b, A, { color: '#221a18', sole: '#0c0808', top: .12, off: .012, low: 1 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.06 });
    flames(b, hair, sheen, [
      { el: 6, az: [95, 265], n: 9, L: .08, w: .034, rise: .45, dir: [0, -.5, -.5], curl: [0, .3, 0] },
      { el: 36, az: [60, 300], n: 10, L: .11, w: .040, rise: .80, dir: [0, .4, -.4], curl: [0, .3, -.2] },
      { el: 66, az: [-160, 160], n: 11, L: .13, w: .040, rise: .90, dir: [0, .7, -.3], curl: [0, .2, -.3], fan: 1.1 },
    ], { seed: 33 });
    b.geo(new THREE.TorusGeometry(.116, .013, 6, 44).rotateX(Math.PI / 2), 'head', red, 0, T(0, 1.688, -.002, -.14, 0, 0, [1, 1, 1.10]));
    for (const s of [1, -1]) strandlock(b, red, '#7a2418', [V(s * .006, 1.672, -.128), V(s * .040, 1.640, -.160), V(s * .050, 1.585, -.165), V(s * .070, 1.530, -.150)], .014, { th: .2, seg: 10, mat: 0 });
  });
  return { id: 'tobac', A, b, scale: .985, lift: .035, sho: sx + .01, weapon: null, legScale: 1.2, face: { skin, blush: '#b86a50', lash: '#141012', brow: '#1c1a1c', eye: { col: '#3a2a1a', dark: '#140c06', light: '#8a6a40' }, iris: .85 }, cloth: [] };
}
