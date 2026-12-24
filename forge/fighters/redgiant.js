import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, trousers, near, rolled, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
// The Red Giant: a colossus in old gold that somebody else's blood has dried on. A mane of red down to the thighs, a closed war helm with nothing but two coals in its slit, a sun beaten into the breastplate
// and layered pauldrons with tusks. His sword is as long as he is tall.
const GOLD = '#8e6420', GOLD2 = '#5e4014', GOLD3 = '#bd8e34', DARK = '#3a241c', IRONSPIKE = '#33282e', CLOTH = '#4a1214', MANE = '#c01c10', MANE2 = '#f0481c', BLOOD = '#6e0a0e';
// the sword is built here, so no other recipe has to change: a broad back-curved blade, gold spine, dark edge stained half way up
WEAPONS.redsword = () => ({ y0: .30, y1: 1.72, geo: pieceGeo([
  [bladeGeo(.22, 1.86, .140, .22, .22, .75), '#6a646e', 4], ...Array.from({ length: 7 }, (_, i) => { const u = i / 8, y = .42 + u * 1.25; return [new THREE.ConeGeometry(.034, .17, 4), '#4a444e', 4, T(0, y, .22 * u * u - .135, -2.1, 0, 0, [.35, 1, 1])]; }), [bladeGeo(.24, 1.45, .085, .21, .12, .8), BLOOD, 5, T(0, 0, .030, 0, 0, 0, [1.25, 1, 1])], [bladeGeo(.22, 1.60, .030, .20, .12, .2), GOLD, 4, T(0, 0, -.066, 0, 0, 0, [2.2, 1, 1])],
  [new THREE.CylinderGeometry(.028, .026, .52, 10), DARK, 0, T(0, -.09, 0)], ...[-.30, -.22, -.14, -.06, .02, .10].map(y => [new THREE.TorusGeometry(.029, .006, 5, 12), GOLD2, 4, T(0, y, 0, Math.PI / 2)]),
  [new THREE.BoxGeometry(.075, .07, .30), GOLD, 4, T(0, .20, .01)], ...[-1, 1].map(s => [new THREE.ConeGeometry(.035, .20, 6), GOLD3, 4, T(0, .25, .01 + s * .17, s * 1.05)]), [new THREE.SphereGeometry(.05, 12, 9), GOLD2, 4, T(0, -.38, 0)], [new THREE.ConeGeometry(.022, .11, 5), GOLD3, 4, T(0, -.45, 0, Math.PI)], [new THREE.OctahedronGeometry(.034), '#ff3a14', 7, T(0, .205, .055)],
]) });
export default () => {
  const A = avatar({ ...ADULT, build: 1.8, headK: .90, neckK: 1.8, wide: .120, armL: 1.16, hand: 1.45, footK: 1.3, arm: prof([0, 1.95], [.24, 2.0], [.45, 1.6], [.57, 1.9], [.72, 1.7], [.88, 1.45], [1, 1.45]), leg: prof([0, 1.7], [.3, 1.65], [.5, 1.35], [.68, 1.6], [1, 1.35]), X: prof([1.0, 1.24], [1.15, 1.36], [1.32, 1.62], [1.5, 1.36]), Z: prof([1.0, 1.3], [1.15, 1.32], [1.32, 1.5], [1.5, 1.3]) });
  const { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(31);
  b.mesh(body.clip(() => 1), { color: '#2a1a16', mat: 5 }); // the leather and mail under the plate
  b.mesh(trousers(A, { top: 1.0, bot: .25, k: prof([.25, .022], [.45, .032], [.75, .040], [.92, .026], [1.0, .016]) }), { color: CLOTH, th: .006, mat: 3 }); boots(b, A, { color: GOLD2, sole: '#140c0a', top: .46, off: .036 });
  const G = (g, bone, c, m4, mat = 4) => b.geo(g, bone, c, mat, m4), stud = (bone, p, r = .014, c = GOLD3) => G(new THREE.SphereGeometry(r, 7, 5), bone, c, T(p.x, p.y, p.z));
  const horn = (bone, pts, w, c = GOLD3, tip = '#f4e2b0') => b.lock({ path: pts.map(p => V(...p)), w, th: .95, color: c, tip, c: [0, 1.4, 0], mat: 4, seg: 12, belly: .08, root: 1, puff: 0, sharp: .8, ridge: .3, bone });
  // the cuirass, banded, with a raised rim at the waist
  const shell = body.clip((x, y) => min(y - 1.02, ny - .02 - y, sx + .015 - abs(x)))._relax(16).push((x, y, z) => .044 + .028 * smooth(0, .1, z) * near(y, 1.33, .2)); b.mesh(shell, { color: GOLD, th: .016, mat: 4 });
  for (const [y0, y1, c] of [[1.03, 1.075, GOLD3], [1.12, 1.165, GOLD2], [1.20, 1.235, GOLD2]]) b.mesh(shell.clip((x, y) => min(y - y0, y1 - y))._relax(3).push(() => .016), { color: c, th: .012, mat: 4 });
  // the sun on his breast: a boss and long and short rays
  { const y = 1.335, z = .262; G(new THREE.SphereGeometry(.052, 16, 10, 0, 6.2832, 0, 1.55), 'chest', GOLD3, T(0, y, z - .008, Math.PI / 2 - .12, 0, 0, [1, .55, 1])); G(new THREE.TorusGeometry(.062, .010, 6, 24), 'chest', GOLD2, T(0, y, z - .004, -.12)); G(new THREE.OctahedronGeometry(.018), 'chest', '#ff3a14', T(0, y, z + .026), 7);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, l = i % 2 ? .050 : .095, r = .066 + l / 2; G(new THREE.ConeGeometry(.012, l, 4), 'chest', i % 2 ? GOLD2 : GOLD3, T(Math.sin(a) * r, y + Math.cos(a) * r, z - .012 - .02 * abs(Math.sin(a)), 0, 0, -a, [1, 1, .45])); } }
  // gorget, high at the back
  G(new THREE.CylinderGeometry(.118, .170, .085, 20, 1, true), 'chest', GOLD2, T(0, ny - .018, -.012, -.12)); G(new THREE.TorusGeometry(.120, .012, 6, 24), 'chest', GOLD3, T(0, ny + .024, -.018, Math.PI / 2 - .12)); G(new THREE.CylinderGeometry(.155, .125, .14, 20, 1, true, Math.PI * .55, Math.PI * .9), 'chest', GOLD, T(0, ny + .05, -.04, -.2));
  // belt, a face of rings, and long hanging plates over red cloth
  b.mesh(waist(A, .945, 1.035, .060), { color: DARK, th: .016, mat: 5 }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; stud('hips', V(Math.sin(a) * .238, .992, Math.cos(a) * .208), .017); }
  G(new THREE.TorusGeometry(.055, .016, 7, 20), 'hips', GOLD3, T(0, .99, .235)); G(new THREE.OctahedronGeometry(.028), 'hips', '#ff3a14', T(0, .99, .240), 7);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 6.283 / 18, S = Math.sin(a), C = Math.cos(a), w = { hips: .55, [S > 0 ? 'thL' : 'thR']: .45 }, M = new THREE.Matrix4().makeRotationY(a); const P = (g, c, m4, mat = 4) => b.geo(g, w, c, mat, M.clone().multiply(m4)); P(new THREE.BoxGeometry(.125, .30, .020), i % 2 ? GOLD : GOLD2, T(0, .79, .255, -.15)); P(new THREE.BoxGeometry(.135, .028, .030), GOLD3, T(0, .648, .277, -.15)); P(new THREE.BoxGeometry(.022, .26, .030), GOLD3, T(0, .80, .258, -.15)); P(new THREE.ConeGeometry(.052, .085, 4), GOLD2, T(0, .598, .284, Math.PI - .15, 0, 0, [1, 1, .35])); }
  both((s, n) => { const u = J['up' + n], e = J['fo' + n], h = J['ha' + n], k = J['sh' + n], t = J['th' + n];
    // pauldrons: three lames, the top one with a crown of tusks and a coiled boss
    const M = new THREE.Matrix4().compose(V(u.x + s * .045, u.y + .045, u.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -s * .55)), V(1, 1, 1)), w = (g, c, m4) => b.geo(g, 'up' + n, c, 4, M.clone().multiply(m4));
    for (const [r, y, x, c] of [[.175, -.075, .060, GOLD2], [.195, -.020, .030, GOLD], [.185, .040, 0, GOLD]]) { w(new THREE.SphereGeometry(r, 18, 10, 0, 6.2832, 0, 1.25), c, T(s * x, y, 0, 0, 0, -s * x * 3, [1, .72, 1.08])); w(new THREE.TorusGeometry(r * .945, .014, 6, 28), GOLD3, T(s * x, y + r * .72 * .32, 0, Math.PI / 2, -s * x * 3, 0, [1, 1.08, 1])); }
    for (const rr of [.070, .044, .020]) w(new THREE.TorusGeometry(rr, .011, 6, 20), GOLD3, T(s * .035, .055, .186 - rr * .25, -.25));
    for (let i = 0; i < 5; i++) { const zz = (i - 2) * .072, up_ = .19 - abs(i - 2) * .03, x0 = u.x + s * .10; horn('up' + n, [[x0, u.y + .15, u.z + zz], [x0 + s * .07, u.y + .15 + up_ * .7, u.z + zz * 1.15], [x0 + s * .17, u.y + .15 + up_, u.z + zz * 1.3]], .030 - abs(i - 2) * .004); }
    for (const [dx, dz, l, lean] of [[.03, -.10, .30, .5], [.12, -.06, .26, .9], [.17, .03, .20, 1.25]]) { const q = V(u.x + s * dx, u.y + .13 - dx * .3, u.z + dz), d = V(s * Math.sin(lean), Math.cos(lean), -.35).normalize(); b.geo(new THREE.ConeGeometry(.030, l, 5), 'up' + n, IRONSPIKE, 4, new THREE.Matrix4().compose(q.addScaledVector(d, l * .45), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1))); }
    horn('up' + n, [[u.x - s * .01, u.y + .15, u.z + .06], [u.x - s * .045, u.y + .29, u.z + .10], [u.x + s * .005, u.y + .37, u.z + .14]], .036);
    // vambraces, elbow wheel, gauntlets
    G(new THREE.SphereGeometry(.086, 14, 9), 'fo' + n, GOLD2, T(e.x, e.y, e.z - .008)); G(new THREE.ConeGeometry(.030, .10, 6), 'fo' + n, GOLD3, T(e.x, e.y, e.z - .115, -Math.PI / 2));
    rolled(b, 'fw' + n, wx - .225, wx - .015, h, s, [[0, .072], [0, .104], [.14, .112], [.82, .086], [1, .096], [1, .055]], GOLD, 18, 4); for (const x of [.205, .120, .035]) rolled(b, 'fw' + n, wx - x - .020, wx - x, h, s, [[0, .085], [0, .116 - (.21 - x) * .11], [1, .116 - (.21 - x) * .11], [1, .085]], GOLD3, 18, 4);
    rolled(b, 'ut' + n, lerp(J.upL.x, J.foL.x, .40), lerp(J.upL.x, J.foL.x, .92), h, s, [[0, .085], [0, .108], [1, .098], [1, .075]], GOLD2, 18, 4);
    for (let i = 0; i < 4; i++) stud('ha' + n, V(s * (wx + .075), h.y + .030, h.z - .034 + i * .025), .016);
    // knees with a sunburst, greaves and thigh plates
    G(new THREE.SphereGeometry(.102, 16, 10, 0, 6.2832, 0, 1.5), 'sh' + n, GOLD, T(k.x, k.y, k.z + .040, Math.PI / 2, 0, 0, [1, .8, 1.2])); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; G(new THREE.ConeGeometry(.016, .10, 4), 'sh' + n, GOLD3, T(k.x + Math.sin(a) * .10, k.y + Math.cos(a) * .12, k.z + .085, .25, 0, -a, [1, 1, .4])); }
    G(new THREE.CylinderGeometry(.104, .088, .32, 14, 1, true, -1.7, 3.4), 'sh' + n, GOLD2, T(k.x, k.y - .21, k.z + .008)); G(new THREE.BoxGeometry(.018, .28, .02), 'sh' + n, GOLD3, T(k.x, k.y - .20, k.z + .108)); G(new THREE.CapsuleGeometry(.098, .17, 5, 14), 'th' + n, GOLD, T(t.x + s * .040, .735, t.z + .044, -.04, s * .3, 0, [1.12, 1, .74])); });
  // the head: a closed war helm. Only a slit is left, with two coals in it; horns as long as his forearm, a blade of a crest and a jaw of iron teeth
  hairFit(b, A.fm.k, () => {
    const cy = 1.695, IRON = '#2a2026', H = (g, c, ...t) => b.geo(g, 'head', c, 4, T(...t)), open_ = .62, F = Math.PI / 2;
    H(new THREE.SphereGeometry(.158, 26, 14, 0, 6.2832, 0, 1.28), GOLD, 0, cy, -.004, 0, 0, 0, [1, 1.08, 1.08]); // the dome
    H(new THREE.SphereGeometry(.158, 26, 12, F + open_, 6.2832 - open_ * 2, 1.28, 1.15), GOLD2, 0, cy, -.004, 0, 0, 0, [1, 1.08, 1.08]); // round the sides and the back, open in front
    H(new THREE.SphereGeometry(.125, 20, 14), '#0c0608', 0, cy - .010, .012); // darkness inside
    for (const s of [-1, 1]) { // the brow comes down in a V, the cheeks close in under the eyes
      H(new THREE.BoxGeometry(.118, .040, .052), GOLD2, s * .056, cy + .040, .156, .12, s * .28, s * .34); H(new THREE.BoxGeometry(.070, .125, .040), GOLD, s * .086, cy - .070, .140, .05, s * .50, -s * .14); H(new THREE.ConeGeometry(.034, .12, 4), GOLD2, s * .082, cy - .170, .120, Math.PI, 0, -s * .10, [.55, 1, 1]);
      b.geo(new THREE.BoxGeometry(.050, .015, .014), 'head', '#ff8a14', 7, T(s * .047, cy + .002, .150, 0, s * .20, s * .32)); // the eyes
      // the horns: out from the temples, forward and up
      b.lock({ path: [V(s * .130, cy + .075, .010), V(s * .310, cy + .075, -.050), V(s * .420, cy + .210, .060), V(s * .335, cy + .385, .215)], w: .070, th: .96, color: '#3a2a22', tip: '#e8d8a8', c: [0, cy, 0], mat: 5, seg: 20, belly: .05, root: 1, puff: 0, sharp: .7, ridge: .3 });
      for (const u of [.30, .55]) H(new THREE.TorusGeometry(.066 - u * .03, .010, 6, 16), GOLD3, s * (.245 + u * .24), cy + .065 + u * u * .34, -.028 + u * .05, 0, Math.PI / 2 - s * (u - .3) * 1.2, -s * u * .9);
      b.lock({ path: [V(s * .085, cy + .140, .060), V(s * .135, cy + .230, .075), V(s * .140, cy + .290, .130)], w: .030, th: .9, color: GOLD3, tip: '#f4e2b0', c: [0, cy, 0], mat: 4, seg: 9, belly: .1, root: 1, puff: 0, sharp: .8, ridge: .3 }); }
    H(new THREE.BoxGeometry(.022, .085, .030), IRON, 0, cy - .020, .166); // the nasal
    H(new THREE.BoxGeometry(.150, .026, .040), IRON, 0, cy - .070, .158, .08);
    for (let i = 0; i < 6; i++) { const x = -.055 + i * .022; H(new THREE.BoxGeometry(.011, .080 - abs(i - 2.5) * .008, .020), IRON, x, cy - .115, .150 - abs(x) * .25); H(new THREE.ConeGeometry(.0085, .038, 4), '#d8ccb0', x, cy - .175 + abs(x) * .1, .146 - abs(x) * .25, Math.PI); }
    { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[-.17, 0], [.13, 0], [.11, .07], [.04, .11], [.06, .19], [-.04, .13], [-.05, .23], [-.11, .12], [-.17, .15], [-.15, .06]].map(p => new THREE.Vector2(...p))), { depth: .014, bevelEnabled: false }).translate(0, 0, -.007); g.deleteAttribute('uv'); H(g.rotateY(-Math.PI / 2), GOLD2, 0, cy + .150, -.010); }
    // the mane: out from under the helm, over the shoulders and down the back to the thighs
    for (let r = 0; r < 7; r++) for (let i = 0; i < 17; i++) { const a = lerp(-1, 1, (i + (r % 2) * .5) / 17) * (1.85 + r * .045), y = cy + .06 - r * .040, s = Math.sin(a), c = -Math.cos(a), k = .150 + r * .006, l = .38 + r * .09 + R() * .18, out = .25 + r * .062, p = V(s * k, y, c * k - .016), j = (R() - .5) * .09;
      b.lock({ path: [p, p.clone().add(V(s * .13, .085 - r * .022, c * .13)), p.clone().add(V(s * out + j, -l * .40, c * (.22 + r * .03) - .04)), p.clone().add(V(s * (out * .85) + j * 2, -l, c * (.24 + r * .03) - .04 + (R() - .5) * .08))], w: .070 + R() * .026, th: .5, color: r % 3 === 1 ? '#981208' : MANE, tip: MANE2, c: [0, 1.5, .02], mat: 3, seg: 13, belly: .36 }); }
    for (let i = 0; i < 19; i++) { const a = lerp(-1, 1, i / 18) * 1.9, s = Math.sin(a), c = Math.cos(a), p = V(s * .140, cy + .06 + c * .02, -.07 - .07 * abs(c)), L = .22 + R() * .14; b.lock({ path: [p, p.clone().add(V(s * L * .55, .10 + .08 * abs(c), -.06)), p.clone().add(V(s * L * 1.25, .06 - .12 * abs(s), -.16)), p.clone().add(V(s * L * 1.6, -.16 - R() * .14, -.22))], w: .060 + R() * .02, th: .5, color: i % 2 ? MANE : '#981208', tip: MANE2, c: [0, cy, 0], mat: 3, seg: 11, belly: .34 }); }
    // the beard, short and red
    for (let i = 0; i < 13; i++) { const u = lerp(-1, 1, i / 12), p = V(u * .085, 1.530 + u * u * .040, .110 - u * u * .030), l = .15 - abs(u) * .05 + R() * .04; b.lock({ path: [p, p.clone().add(V(u * .02, -l * .4, .036)), p.clone().add(V(u * .04, -l, .022))], w: .020, th: .5, color: '#8a1408', tip: MANE, c: [0, 1.62, 0], mat: 3, seg: 7, belly: .3 }); }
  });
  // dried blood: thrown across the front, run down from the joints, heavy on the right hand side
  { const { pos, col, mat } = b.a, c = new THREE.Color(), blood = new THREE.Color(BLOOD), dry = new THREE.Color('#3e0608');
    const spots = Array.from({ length: 80 }, () => [(R() - .6) * .95, .45 + R() * 1.20, (R() - .3) * .45, .045 + R() * R() * .11]);
    const n3 = (x, y, z) => Math.sin(x * 61 + z * 23) * Math.sin(y * 47 + x * 13) * Math.sin(z * 71 - y * 19);
    for (let i = 0; i < mat.length; i++) { if (mat[i] !== 4) continue; const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let k = 0;
      for (const [sx_, sy_, sz_, r] of spots) { const run = y < sy_ ? max(0, 1 - (sy_ - y) / (r * 4)) * (Math.sin(x * 140) > .55 ? 1 : 0) : 0, d = Math.hypot(x - sx_, (y - sy_) * 1.2, z - sz_) + n3(x, y, z) * .030; if (d < r) k = max(k, 1); else if (run && abs(x - sx_) < r * .7 && abs(z - sz_) < r * 2) k = max(k, .75 * run); }
      if (y < .42) k = max(k, smooth(.42, .12, y + n3(x, y, z) * .08) * .8);
      if (k > 0) { c.fromArray(col, i * 3).lerp(n3(y, z, x) > 0 ? blood : dry, min(1, k) * .9); c.toArray(col, i * 3); if (k > .5) mat[i] = 5; } } }
  const cape = (n, x, w, l, z, y = ny - .02) => ({ name: 'cape' + n, cols: 7, rows: 12, colorOut: '#4a0e12', colorIn: '#1e0608', trim: '#8a6420', grav: 7, wind: .8, body: 1.2, th: .007, bone: 'chest', flat: 1, rest: (u, v) => V(x + (u - .5) * w * (1 + .45 * v), y - l * v * (1 - .14 * Math.sin(u * 19 + x * 7) ** 2), z - .11 * v - .06 * (u - .5) ** 2 + .02 * Math.sin(u * 17) * v) });
  const rag = (n, x, w, l, z, k) => ({ name: 'rag' + n, cols: 5, rows: 9, colorOut: '#681418', colorIn: '#2c080a', grav: 8, wind: .5, body: 1.12, th: .006, bone: 'hips', flat: 1, rest: (u, v) => V(x + (u - .5) * w * (1 - .25 * v), .945 - l * v * (1 - .2 * abs(u - .4)), z + .04 * v * Math.sign(z) + k * (u - .5) ** 2) });
  { const P = A.fm.P; for (let i = 0; i < A.fm.n; i++) { P[i * 3] *= .7; P[i * 3 + 1] = 1.66 + (P[i * 3 + 1] - 1.66) * .7; P[i * 3 + 2] *= .7; } } // the face sits deep in the helm
  return { id: 'redgiant', A, b, scale: 4.5, lift: .02, sho: A.sx + .02, legScale: 1.45, capScale: 1.25, weapon: 'redsword', lod: 80000, face: { skin: '#140a0a', blush: '#140a0a', lash: '#1a0806', brow: '#8a1408', sclera: '#2a1410', scleraShade: '#160806', eye: { col: '#ffb030', dark: '#7a3a06', light: '#ffe090', line: '#2a0804' }, iris: .85, inkCol: '#140806' }, cloth: [cape('L', -.12, .22, 1.20, -.235), cape('R', .12, .22, 1.20, -.245), rag('F', 0, .12, .52, .262, -.6), rag('B', 0, .20, .58, -.230, .6)] };
};
