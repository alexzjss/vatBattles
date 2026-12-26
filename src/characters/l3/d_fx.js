// What the cast of l3-d carries or suffers at run time, beyond its models: the see-through of a ghost, the librarian's books in the air,
// the shield of the police line. Each effect is { step(dt, camera), dispose() }.
import * as THREE from 'three';
import { BI } from '../rig.js'; import { celChar, outlineChar, charUniforms, prep } from '../../render/cel.js'; import { V } from '../../core/math.js';
import { weld, piece, onBone, T } from '../l2b/parts.js';

/** the body seen through: the same paint, washed with a cold colour and mixed with what is behind it; no ink. The frame's alpha keeps saying "fighter" */
export function ghost(fig, { tint = '#8fc4e6', k = .55, alpha = .55, flicker = .05 } = {}) {
  const meshes = [fig.mesh, fig.face?.mesh, fig.wm].filter(Boolean), inks = [fig.hull, fig.face?.hull, fig.wh, ...fig.cloths.map(c => c.hull)].filter(Boolean), c = new THREE.Color(tint);
  fig.u.uTint.value.set(c.r, c.g, c.b, k);
  for (const m of meshes) Object.assign(m.material, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, blendAlpha: alpha });
  for (const m of inks) m.visible = false;
  let t = 0; return { step(dt) { t += dt; for (const m of meshes) m.material.blendAlpha = alpha + flicker * Math.sin(t * 2.3) * Math.sin(t * 7.1); for (const m of inks) m.visible = false; }, dispose() { } };
}

/** the books the librarian never put back: they turn slowly round him, and a pile of them stands at his side */
export function books(fig, scene) {
  const u = charUniforms(), mat = celChar(u), ink = outlineChar({ ...u, uOut: { value: .004 } }), group = new THREE.Group(), made = []; scene.add(group);
  const make = (w, h, d, cover) => {
    const geo = weld([[new THREE.BoxGeometry(w, d * .2, h), cover, 5, T(0, d * .5, 0)], [new THREE.BoxGeometry(w, d * .2, h), cover, 5, T(0, -d * .5, 0)], [new THREE.BoxGeometry(d * .22, d * 1.18, h), cover, 5, T(-w / 2, 0, 0)], [new THREE.BoxGeometry(w * .92, d * .82, h * .93), '#d9cdb0', 0, T(.004, 0, 0)], [new THREE.BoxGeometry(d * .24, d * 1.24, h * .05), '#b9954a', 4, T(-w / 2, 0, h * .28)]]);
    const o = new THREE.Group(), a = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, ink); a.layers.enable(2); o.add(a, b); group.add(o); made.push(geo); return o;
  };
  const COL = ['#5a2a22', '#24403a', '#2c3252', '#6a5030', '#46303e'];
  const pile = []; let y = 0; for (let i = 0; i < 7; i++) { const d = .050 + .018 * ((i * 3) % 4) / 3, o = make(.24 - .012 * (i % 3), .30 - .015 * (i % 4), d, COL[i % 5]); o.userData = { y: y + d * .6, a: Math.sin(i * 4.7) * .5 }; y += d * 1.2; pile.push(o); }
  const air = Array.from({ length: 5 }, (_, i) => make(.15, .20, .040, COL[(i + 2) % 5]));
  let t = 0; const p = V(), at = V();
  return { step(dt) {
    t += dt; group.visible = fig.group.visible; const c = fig.rig.pos, s = fig.rig.scale, yaw = fig.rig.yaw;
    at.set(.52, 0, .02).applyAxisAngle(V(0, 1, 0), yaw).add(c); for (const o of pile) { o.position.set(at.x, o.userData.y, at.z); o.rotation.y = yaw + o.userData.a; }
    air.forEach((o, i) => { const a = t * .35 + i * 1.257, r = .62 + .08 * (i % 2); p.set(Math.sin(a) * r, .55 + .18 * i + .05 * Math.sin(t * 1.3 + i * 2), Math.cos(a) * r - .10).multiplyScalar(s).add(c); o.position.copy(p); o.rotation.set(.5 * Math.sin(t * .7 + i), a + 1.4, .4 * Math.cos(t * .9 + i * 3)); });
  }, dispose() { group.removeFromParent(); made.forEach(g => g.dispose()); mat.dispose(); ink.dispose(); } };
}

/** the police shield: a tall curved plate of blue-painted steel with rivets, a slit to look through, and the mark of the regime */
export function shield(fig) {
  const BLUE = '#24427a', EDGE = '#8a8f9e', RED = '#a01c22', R = .42, plate = (h, half, r, color, mat = 5) => [new THREE.CylinderGeometry(r, r, h, 20, 1, true, -half, half * 2), color, mat, T(0, 0, -R)];
  const back = (h, half, r, color) => [new THREE.CylinderGeometry(r, r, h, 20, 1, true, -half, half * 2).scale(-1, 1, 1), color, 5, T(0, 0, -R)];
  const at = (a, y, o = .004) => [Math.sin(a) * (R + o), y, Math.cos(a) * (R + o) - R];
  const geo = weld([plate(.74, .58, R, BLUE), back(.74, .58, R - .012, '#141a2c'), ...[.37, -.37].map(y => [new THREE.TorusGeometry(R - .006, .012, 6, 24, 1.16).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 + .58), EDGE, 4, T(0, y, -R)]),
    ...[-.58, .58].map(a => [new THREE.CylinderGeometry(.012, .012, .75, 8), EDGE, 4, T(...at(a, 0, -.006))]), ...[-.44, .44].flatMap(a => [-.28, -.10, .10, .28].map(y => [new THREE.SphereGeometry(.011, 8, 6), EDGE, 4, T(...at(a, y))])),
    [new THREE.BoxGeometry(.17, .030, .014), '#0a0a10', 5, T(0, .24, .002)], [new THREE.TorusGeometry(.085, .019, 8, 28), RED, 0, T(0, -.02, .012)], [new THREE.BoxGeometry(.036, .23, .012), RED, 0, T(0, -.02, .020)]]);
  const pc = piece(fig, geo), J = fig.D.J;
  return { step() { const r = fig.rig, at = r.carry('haL', V().copy(J.haL), V()), q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r.yaw + .25); at.add(V(.05, .06, .13).applyQuaternion(q)); pc.show(fig.group.visible); pc.set(new THREE.Matrix4().compose(at, q, V(r.scale, r.scale, r.scale))); }, dispose() { for (const m of pc.list) m.removeFromParent(); geo.dispose(); } };
}

/** the swords that hang in the air round the man of the wrong grave: straight old blades, points down, bobbing; `aim` turns them on a point */
export function swords(fig, scene, n = 5) {
  const u = charUniforms(), mat = celChar(u), ink = outlineChar({ ...u, uOut: { value: .004 } }), group = new THREE.Group(); scene.add(group);
  const blade = new THREE.ExtrudeGeometry(new THREE.Shape([[-.028, 0], [.028, 0], [.022, .62], [0, .72], [-.022, .62]].map(p => new THREE.Vector2(...p))), { depth: .008, bevelEnabled: false }).translate(0, 0, -.004);
  const geo = weld([[blade, '#9aa4b4', 4], [new THREE.BoxGeometry(.010, .56, .012), '#565c6c', 4, T(0, .30, 0)], [new THREE.BoxGeometry(.16, .024, .030), '#4a4038', 4], [new THREE.CylinderGeometry(.016, .016, .16, 8), '#241c18', 0, T(0, -.09, 0)], [new THREE.OctahedronGeometry(.028), '#4a4038', 4, T(0, -.19, 0)]]);
  const list = Array.from({ length: n }, () => { const o = new THREE.Group(), a = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, ink); a.layers.enable(2); o.add(a, b); group.add(o); return o; });
  let t = 0; const up = V(0, 1, 0), d = V(), api = { aim: null, step(dt) {
    t += dt; group.visible = fig.group.visible; const c = fig.rig.pos, s = fig.rig.scale, yaw = fig.rig.yaw;
    list.forEach((o, i) => { const a = lerpA(i / (n - 1)), r = .72; o.position.set(Math.sin(a) * r, 1.62 + .30 * Math.cos((i / (n - 1) - .5) * 3) + .045 * Math.sin(t * 1.7 + i * 1.9), Math.cos(a) * r * .7).multiplyScalar(s).applyAxisAngle(up, yaw).add(c);
      if (api.aim) o.quaternion.setFromUnitVectors(up, d.copy(api.aim).sub(o.position).normalize()); else o.rotation.set(Math.PI + .08 * Math.sin(t + i), yaw, (i / (n - 1) - .5) * -.5, 'YXZ'); o.scale.setScalar(s); });
  }, dispose() { group.removeFromParent(); geo.dispose(); mat.dispose(); ink.dispose(); } };
  // behind him, from one side to the other
  const lerpA = k => Math.PI * (.55 + .90 * k);
  return api;
}

const UP = V(0, 1, 0);
/** what Lucifer's blood does to him: red eyes, fangs, long black claws on every finger and a violet burn round the body */
export function possession(fig, scene) {
  const u = charUniforms(), mat = celChar(u), ink = outlineChar({ ...u, uOut: { value: .0025 } }), group = new THREE.Group(); scene.add(group);
  const cone = (r, len, color) => { const g = prep(new THREE.ConeGeometry(r, len, 6).translate(0, len / 2, 0).toNonIndexed(), color, 5); return g; };
  const claw = cone(.0085, .058, '#100a12'), fang = cone(.0042, .018, '#f4efe2'), pair = (g, m = mat) => { const o = new THREE.Group(), a = new THREE.Mesh(g, m), b = new THREE.Mesh(g, ink); a.layers.enable(2); o.add(a, b); group.add(o); return o; };
  const claws = ['L', 'R'].flatMap(s => [0, 1, 2, 3, 4].map(f => ({ a: `f${f}1${s}`, b: `f${f}2${s}`, o: pair(claw) }))), fangs = [1, -1].map(s => ({ s, o: pair(fang) }));
  fig.u.uEyeDark.value = .92; fig.u.uFace.value = 1; fig.steel(false);
  // the eyes go black and two embers of red sit where the irises were
  const ember = prep(new THREE.SphereGeometry(.0052, 10, 8).scale(1, .8, .4).toNonIndexed(), '#ff1020', 7), eyes = [1, -1].map(s => ({ s, o: pair(ember) }));
  const a = V(), b = V(), d = V(), q = new THREE.Quaternion(), at = faceSpots(fig);
  return { step() {
    group.visible = fig.group.visible; const r = fig.rig, s = r.scale;
    fig.power('#5a14a8', .80);
    for (const c of claws) { r.world(c.a, a); r.world(c.b, b); d.copy(b).sub(a).normalize(); c.o.position.copy(b).addScaledVector(d, .008 * s); c.o.quaternion.setFromUnitVectors(UP, d); c.o.scale.setScalar(s); }
    const qh = q.setFromRotationMatrix(r.bones[BI.head].matrixWorld);
    for (const e of eyes) { r.carry('head', a.copy(at.eyes[e.s > 0 ? 0 : 1]).add(b.set(0, 0, .002)), e.o.position); e.o.quaternion.copy(qh); e.o.scale.setScalar(s); }
    for (const f of fangs) { r.carry('head', a.copy(at.mouth).add(b.set(f.s * .012, .006, .003)), f.o.position); f.o.quaternion.copy(qh).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI - .12)); f.o.scale.setScalar(s); }
  }, dispose() { fig.u.uEyeDark.value = 0; fig.u.uFace.value = 0; ember.dispose(); fig.power('#000000', 0); group.removeFromParent(); claw.dispose(); fang.dispose(); mat.dispose(); ink.dispose(); } };
}
/** where the fangs sit, from the head joint of his model at rest */
export function faceSpots(fig) {
  const g = fig.face.g, P = g.attributes.position.array, M = g.attributes.aMat, eye = [[0, 0, -9, 0], [0, 0, -9, 0]];
  for (let i = 0; i < M.count; i++) if (M.getX(i) === 9) { const e = eye[P[i * 3] > 0 ? 0 : 1]; e[0] += P[i * 3]; e[1] += P[i * 3 + 1]; e[2] = Math.max(e[2], P[i * 3 + 2]); e[3]++; }
  const m = fig.face.Mo.MTH_A, mouth = [0, -9]; let n = 0; for (const i of m.i) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (Math.abs(x) < .012 && z > mouth[1] - .012) { mouth[1] = Math.max(mouth[1], z); mouth[0] += y; n++; } }
  return { eyes: eye.map(([x, y, z, c]) => V(x / c, y / c, z)), mouth: V(0, mouth[0] / n, mouth[1]) };
}

/** black lightning that jumps off his body to the ground and the air: a black core inside a violet skin, redrawn many times a second */
export function blackLightning(fig, scene, n = 5) {
  const u = charUniforms(), core = celChar(u), rim = celChar(u, THREE.BackSide), group = new THREE.Group(); scene.add(group);
  const FROM = ['haL', 'haR', 'upL', 'upR', 'chest', 'foL', 'foR', 'head'], bolts = Array.from({ length: n }, () => { const a = new THREE.Mesh(undefined, core), b = new THREE.Mesh(undefined, rim); for (const m of [a, b]) { m.frustumCulled = false; group.add(m); } return [a, b]; });
  let wait = 0, seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), from = V();
  const tube = (pts, r, color) => prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 28, r, 4), color, 7);
  return { step(dt) {
    group.visible = fig.group.visible; if ((wait -= dt) > 0) return; wait = .09;
    for (const [a, b] of bolts) {
      fig.rig.world(FROM[Math.floor(R() * FROM.length)], from); const ang = R() * 6.283, len = .35 + R() * .55, end = V(Math.sin(ang) * len, (R() - .65) * .9, Math.cos(ang) * len).add(from); end.y = Math.max(.03, end.y);
      const pts = Array.from({ length: 7 }, (_, i) => { const t = i / 6, p = from.clone().lerp(end, t); if (i && i < 6) p.add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(.16)); return p; });
      a.geometry?.dispose(); b.geometry?.dispose(); a.geometry = tube(pts, .011, '#05000a'); b.geometry = tube(pts, .0145, '#3c0c78');
    }
  }, dispose() { group.removeFromParent(); for (const [a, b] of bolts) { a.geometry?.dispose(); b.geometry?.dispose(); } core.dispose(); rim.dispose(); } };
}

/** the blue chains that hold him to the wall behind: two from the wrists, two from the chest. `anchor(list)` moves the rings; k 0 lets them go */
export function blueChains(fig, scene, color = '#4aa8ff') {
  const u = charUniforms(), mat = celChar(u), ink = outlineChar({ ...u, uOut: { value: .004 } }), group = new THREE.Group(); scene.add(group);
  const link = new THREE.TorusGeometry(.038, .0095, 6, 12).toNonIndexed(); link.scale(.72, 1.25, 1); prep(link, color, 7);
  const N = 34, ENDS = [['haL', [1.15, 2.05, -.75]], ['haR', [-1.15, 2.05, -.75]], ['chest', [1.0, .25, -.80]], ['chest', [-1.0, .25, -.80]]];
  const lines = ENDS.map(([bone, at]) => ({ bone, at: V(...at), links: Array.from({ length: N }, () => { const o = new THREE.Group(), a = new THREE.Mesh(link, mat), b = new THREE.Mesh(link, ink); o.add(a, b); group.add(o); return o; }) }));
  const a = V(), b = V(), d = V(), tw = new THREE.Quaternion(); let fixed = null;
  return { k: 1, anchor(list) { fixed = list; }, step() {
    group.visible = fig.group.visible && this.k > 0;
    lines.forEach((l, j) => { fig.rig.world(l.bone, a); if (fixed) b.copy(fixed[j]); else b.copy(l.at).applyAxisAngle(UP, fig.rig.yaw).add(fig.rig.pos);
      d.copy(b).sub(a); const len = d.length(), n = Math.min(N, Math.round(len / .058)); d.normalize();
      l.links.forEach((o, i) => { o.visible = i < n; if (i >= n) return; o.position.copy(a).addScaledVector(d, (i + .5) * len / n); o.quaternion.setFromUnitVectors(UP, d); if (i % 2) o.quaternion.multiply(tw.setFromAxisAngle(UP, Math.PI / 2)); }); });
  }, dispose() { group.removeFromParent(); link.dispose(); mat.dispose(); ink.dispose(); } };
}
