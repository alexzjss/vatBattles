// Vestes de Caçador, the same for the three heroes: a long weathered coat with a shoulder cape and a tall collar, a leather waistcoat,
// a cloth over mouth and nose, a tricorne with a tuft of raven feathers, a baldric, bracers and tall boots. Built with the tools of xmas.mjs.
import { clear, write, root, THREE } from './lib.mjs';
import { io } from '../kit/glb.js';
import { kit } from './xmas.mjs';

const { PI, sin, cos, min, max, abs, atan2 } = Math, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const COAT = '#404341', CAPE = '#303231', INNER = '#242625', EDGE = '#77705c', LEATHER = '#5a3a28', DARK = '#33231b', BLACK = '#1d1c1f', BRASS = '#a8864a', CLOTH = '#b9ac90', TROUSER = '#3d342c', HAT = '#2b2826';

export async function hunter(H) {
  const K = await kit(H), { A, J, B, fine, find, wAt, neck, pc, p, shell, sheet, tube, ball, leg, legRing, cuffRing, ring, flesh, cap } = K, wx = A.wx, sx = A.sx, ex = A.ex, ny = A.ny;
  flesh(false);
  /* ---- under the coat ---- */
  shell('trousers', (x, y) => min(y - .30, 1.03 - y, .30 - abs(x)), TROUSER, { off: .010, relax: 12 });
  shell('coat', (x, y, z) => min(y - .985, wx - .06 - abs(x), -neck(x, y, z) + .004), COAT, { off: .012, relax: 10, inner: INNER });
  /* ---- the waistcoat, its three buckled straps and the neckcloth ---- */
  const vee = y => .062 + .022 * smooth(1.05, 1.32, y) - .040 * smooth(1.34, 1.43, y);
  shell('vest', (x, y, z) => min(vee(y) - abs(x), y - 1.0, 1.43 - y, z - .02), LEATHER, { off: .0155, relax: 10, mat: 5 });
  for (const y of [1.095, 1.165, 1.235]) {
    shell('straps', (x, y_, z) => min(.014 - abs(y_ - y), vee(y_) - .006 - abs(x), z - .02), DARK, { off: .019, relax: 8, mat: 5, from: fine, th: 0 });
    let z = .05; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3]) < .04 && abs(B.P[i * 3 + 1] - y) < .02) z = max(z, B.P[i * 3 + 2]);
    const w = { [y > 1.2 ? 'chest' : 'mid']: 1 };
    for (const [bw, bh, dx, dy] of [[.040, .007, 0, .016], [.040, .007, 0, -.016], [.007, .036, .018, 0], [.007, .036, -.018, 0]]) pc('straps').geo(new THREE.BoxGeometry(bw, bh, .007).translate(dx, y + dy, z + .022), w, BRASS, 4);
  }
  for (const [y, r, c] of [[ny + .004, .070, CLOTH], [ny - .022, .079, '#a2957a']]) tube('scarf', Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI, F = max(0, cos(a)); return [sin(a) * r, y - .026 * F * F, J.neck.z + .006 + cos(a) * r * .95]; }), .018, c, { chest: .6, neck: .4 }, { closed: true, lumpy: .08 });
  shell('scarf', (x, y, z) => min(y - 1.33, ny - .03 - y, (y - 1.33) * .5 - abs(x), z - .02), CLOTH, { off: .019, relax: 8, from: fine, th: 0 });
  /* ---- the long skirt: two halves open in front and slit behind, each following its own leg ---- */
  const hemY = a => .29 + .022 * sin(a * .23) * sin(a * .61) + .012 * abs(sin(a * 1.7));
  const at = (a, y, lift = 0) => { const q = ring(a * PI / 180, max(y, .90), .022 + .030 * smooth(1.02, .80, y) + .040 * smooth(.80, .30, y) + lift); return [q[0], y, q[2]]; };
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', w = (x, y) => { const t = .82 * smooth(1.0, .74, y), low = .75 * smooth(.62, .40, y); return t ? { hips: 1 - t, ['th' + n]: t * (1 - low) + 1e-4, ['sh' + n]: t * low + 1e-4 } : { hips: 1 }; };
    const panel = (k, color, a0, a1, lift, top = 1.04) => pc(k).mesh(sheet(30, 22, (u, v) => { const a = s * lerp(a0(v), a1, u); return at(a, lerp(top, hemY(a), v), lift); }, w, q => [0, q[1], 0]), { color, mat: 0, th: .004, inner: INNER });
    const open = v => 17 + 24 * v;
    panel('skirt', COAT, open, 178, 0);
    tube('trim', Array.from({ length: 14 }, (_, i) => { const v = i / 13, a = s * open(v); return at(a, lerp(1.035, hemY(a) + .006, v), .006); }), .006, EDGE, w, { n: 40 });
  }
  /* ---- belts ---- */
  for (const [y0, y1, e, c] of [[1.005, 1.050, .030, DARK], [1.052, 1.066, .027, LEATHER]]) pc('belt').mesh(sheet(96, 2, (u, v) => ring(u * 2 * PI - PI, lerp(y0, y1, v), e), () => ({ hips: 1 }), q => [0, q[1], 0], true), { color: c, mat: 5, th: .005, inner: c });
  const bz = ring(0, 1.028, .036)[2];
  pc('belt').geo(new THREE.TorusGeometry(.024, .0055, 6, 4).rotateZ(PI / 4).translate(0, 1.028, bz), 'hips', BRASS, 4);
  // a watch on its chain
  tube('belt', [[-.045, 1.01, bz], [-.085, .955, bz - .004], [-.120, .985, bz - .026]], .0035, BRASS, { hips: 1 }, { mat: 4, n: 24 });
  pc('belt').geo(new THREE.CylinderGeometry(.018, .018, .008, 20).rotateX(PI / 2).translate(-.085, .935, bz), 'hips', BRASS, 4);
  /* ---- the shoulder cape, open at the front ---- */
  const capeHem = (x, z) => (z > 0 ? 1.215 : 1.155) + .010 * sin(x * 90);
  const cape = (x, y, z) => min(sx + .150 - abs(x), y - capeHem(x, z), -neck(x, y, z) + .012, z > 0 ? abs(x) - .016 - .040 * smooth(1.40, 1.24, y) : 1);
  shell('cape', cape, CAPE, { off: .040, relax: 16, inner: INNER, th: .004, from: fine });
  shell('capeEdge', (x, y, z) => min(cape(x, y, z), .018 - min(sx + .150 - abs(x), y - capeHem(x, z))), EDGE, { off: .0425, relax: 16, th: 0, from: fine });
  // two clasps and the chain between them
  const front = (x, y) => { let z = .05; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3] - x) < .03 && abs(B.P[i * 3 + 1] - y) < .03) z = max(z, B.P[i * 3 + 2]); return z; };
  for (const x of [-.05, .05]) ball('clasps', [x, 1.385, front(x, 1.385) + .045], .013, BRASS, { chest: 1 }, 4);
  tube('clasps', [[-.05, 1.385, front(-.05, 1.385) + .047], [0, 1.355, front(0, 1.355) + .043], [.05, 1.385, front(.05, 1.385) + .047]], .004, BRASS, { chest: 1 }, { mat: 4, n: 20 });
  /* ---- the baldric, from the right shoulder to the left hip ---- */
  const across = (x, y) => abs((y - 1.19) - x * 1.35) / 1.68;
  shell('baldric', (x, y, z) => min(.022 - across(x, y), y - 1.045, -neck(x, y, z) + .004, sx - .03 - abs(x)), LEATHER, { off: .047, relax: 8, mat: 5, from: fine, th: .004 });
  { const y = 1.30, x = .082, z = front(x, y) + .053; for (const [bw, bh, dx, dy] of [[.040, .007, 0, .019], [.040, .007, 0, -.019], [.007, .044, .018, 0], [.007, .044, -.018, 0]]) pc('clasps').geo(new THREE.BoxGeometry(bw, bh, .007).translate(dx, dy, 0).rotateZ(-.64).translate(x, y, z), { chest: 1 }, BRASS, 4); }
  /* ---- the tall collar, open in front ---- */
  pc('collar').mesh(sheet(48, 8, (u, v) => { const a = lerp(38, 322, u) * PI / 180, back = (1 - cos(a)) / 2, r = lerp(.092, .112 + .022 * back, v), top = ny + .060 + .075 * back ** .7; return [sin(a) * r * 1.05, lerp(ny - .035, top, v), J.neck.z + cos(a) * r - .006]; }, (x, y) => y > ny + .02 ? { chest: .5, neck: .5 } : { chest: 1 }, q => [0, q[1], J.neck.z]), { color: CAPE, mat: 0, th: .006, inner: INNER });
  /* ---- the cloth over mouth and nose ---- */
  { // the face is a mesh of its own (face.js), so the cloth is moulded over it: per height and angle, just outside whatever is there
    const doc = await (await io()).read(`${root}fighters/${H.id}/model.glb`), node = doc.getRoot().listNodes().find(n => n.getName() === 'face'), skin = node.getSkin(), M4 = new THREE.Matrix4().fromArray(skin.listJoints()[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(skin.getInverseBindMatrices().getElement(0, []))), a_ = node.getMesh().listPrimitives()[0].getAttribute('POSITION'), v = new THREE.Vector3(), e = [];
    const pts = []; for (let i = 0; i < a_.getCount(); i++) { v.fromArray(a_.getElement(i, e)).applyMatrix4(M4); pts.push([v.x, v.y - H.lift, v.z]); } for (let i = 0; i < B.n; i++) if (B.P[i * 3 + 1] > ny && Math.hypot(B.P[i * 3], B.P[i * 3 + 2]) < .10) pts.push(B.v(i));
    const rad = (a, y) => { let r = .055; for (const [x, y_, z] of pts) if (abs(y_ - y) < .014) { const d = atan2(x, z) - a; if (abs(atan2(sin(d), cos(d))) < .2) r = max(r, Math.hypot(x, z)); } return r; };
    const top = a => 1.566 - .006 * cos(a) + .012 * (1 - abs(cos(a))), low = ny - .006;
    pc('mask').mesh(sheet(48, 10, (u, t) => { const a = lerp(-125, 125, u) * PI / 180, y = lerp(low, top(a), t), r = rad(a, y) + .008 + .004 * sin(t * PI * 3) * (t < .7); return [sin(a) * r, y, cos(a) * r]; }, (x, y) => y < 1.49 ? { head: .6, neck: .4 } : { head: 1 }, q => [0, q[1], 0]), { color: BLACK, mat: 0, th: .003, inner: BLACK });
  }
  /* ---- arms: gloves and bracers with three brass bands ---- */
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', w = { ['fo' + n]: .25, ['fw' + n]: .75 };
    pc('gloves').mesh(clear(B.clip((x, y) => min(s * x - (wx - .03), y - 1.2)).push(() => .0035), find, .003), { color: BLACK, mat: 5 });
    shell('bracers', (x, y) => min(s * x - (ex + .055), wx - .012 - s * x, y - 1.2), LEATHER, { off: .019, relax: 6, mat: 5, th: .005, inner: DARK });
    for (const [x, r] of [[ex + .070, .0042], [ex + .135, .0030], [wx - .032, .0042]]) tube('bracers', cuffRing(s, x, .020), r, BRASS, w, { closed: true, mat: 4 });
    { const q = K.arm(s, ex + .135), top = cuffRing(s, ex + .135, .026).reduce((m, v) => v[1] > m[1] ? v : m); pc('bracers').geo(new THREE.OctahedronGeometry(.030).scale(1.5, .25, .8).translate(q[0], top[1], q[2]), w, BRASS, 4); }
    /* ---- boots to below the knee, two straps each ---- */
    const sh = { ['sh' + n]: 1 };
    pc('boots').mesh(clear(B.clip((x, y) => min(.50 - y, y - .09, s * x, .25 - s * x))._relax(10).push(() => .019), find, .017), { color: DARK, mat: 5, th: .004, inner: DARK });
    pc('boots').mesh(K.H.shoes.clip((x, y) => min(s * x, .16 - y)).push(() => .012), { color: DARK, mat: 5 });
    tube('boots', legRing(s, .485, .022), .009, LEATHER, sh, { closed: true, mat: 5 });
    for (const y of [.19, .37]) { const ringAt = legRing(s, y, .022); tube('boots', ringAt, .0055, LEATHER, sh, { closed: true, mat: 5 }); const f = ringAt.reduce((m, v) => v[2] > m[2] ? v : m); pc('boots').geo(new THREE.TorusGeometry(.015, .0040, 6, 4).rotateZ(PI / 4).translate(f[0], y, f[2] + .010), sh, BRASS, 4); }
  }
  /* ---- the tricorne: a low crown, a brim turned up on three sides, raven feathers ---- */
  const y0 = 1.722, tilt = .26, hat = cap('hat', HAT, y0, tilt, [[0, 1.78, -.008], [0, 1.815, -.016], [0, 1.832, -.024]], BLACK);
  // corners: one in front, two behind the ears
  const corner = a => Math.pow((1 + cos(3 * a)) / 2, 1.6);
  const brimAt = (a, v) => { const e = hat.edge(a), r = Math.hypot(e.x, e.z) || 1, out = v * (.040 + .070 * corner(a)), up = v * v * (.070 * (1 - corner(a)) - .004); return [e.x * (1 + out / r), e.y + .002 + up, e.z * (1 + out / r)]; };
  pc('hat').mesh(sheet(90, 6, (u, v) => brimAt(u * 2 * PI, v), () => ({ head: 1 }), q => [q[0], q[1] - .2, q[2]], true), { color: HAT, mat: 5, th: .006, inner: BLACK });
  tube('hat', Array.from({ length: 45 }, (_, i) => brimAt(i / 45 * 2 * PI, 1)), .0055, EDGE, { head: 1 }, { closed: true, n: 130 });
  tube('hat', hat.band(.016, .02), .010, LEATHER, { head: 1 }, { closed: true, mat: 5 });
  // the feathers, on his left
  const e = hat.edge(PI * .46), badge = [e.x + .012, e.y + .030, e.z];
  ball('hat', badge, .016, BRASS, 'head', 4);
  for (const [dx, dy, dz, r] of [[.035, .135, -.080, .017], [.060, .100, -.125, .016], [.020, .165, -.030, .014]]) {
    const tip = [badge[0] + dx, badge[1] + dy, badge[2] + dz], mid = [badge[0] + dx * .75, badge[1] + dy * .6, badge[2] + dz * .35];
    tube('feathers', [badge, mid, tip], r, '#17181f', { head: 1 }, { n: 20, taper: v => .12 + sin(min(1, v * .85 + .12) * PI) });
    tube('feathers', [badge, mid, tip], .0028, '#8b8478', { head: 1 }, { n: 20, taper: v => 1 - .8 * v });
  }
  await write(H, 'hunter', p, [], { hat: [y0 + H.lift, tilt] });
}
