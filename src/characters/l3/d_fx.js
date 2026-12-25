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
