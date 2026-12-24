// The Duke's carriage (chapter 7.4): an original closed state carriage, deep blue with gilt mouldings, open windows so that the boy inside is seen.
// Drawn by a pair of the game's own horses (world/wild/horse.js) in harness. It is scenery: celEnv() material, inked by the post pass like the arenas.
// Metres, origin on the ground under the middle of the body, front +z.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { celEnv, prep } from '../render/cel.js'; import { Horse3D } from '../world/wild/horse.js';
const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s));
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n), bar = (pts, r, n = 16) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 6), ball = (r, n = 10) => new THREE.SphereGeometry(r, n, n - 2);
const merge = list => mergeGeometries(list.map(([g0, color, mat = 0, m]) => { const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute('uv'); if (m) g.applyMatrix4(m); return prep(g, color, mat); }));
/** a side panel cut along [z, y] points, th thick */
const side = (pts, th) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), { depth: th, bevelEnabled: false }).translate(0, 0, -th / 2).rotateY(-Math.PI / 2);
const HORSE = 2.62, HX = .56; // where the pair stands
const BLUE = '#1c2a52', BLUE2 = '#141d3a', GOLD = '#d0a646', BLACK = '#18161d', IRON = '#3a3a46', SEAT = '#8a1f30', CREAM = '#d9ceb4', WOOD = '#6e4a2c';
/** a wheel about its own axle (the x axis) */
function wheel(r) {
  const L = [[new THREE.TorusGeometry(r, .036, 8, 40), BLACK, 5, T(0, 0, 0, 0, Math.PI / 2)], [new THREE.TorusGeometry(r - .050, .022, 6, 40), GOLD, 4, T(0, 0, 0, 0, Math.PI / 2)], [cyl(.075, .075, .13, 14), BLUE, 5, T(0, 0, 0, 0, 0, Math.PI / 2)], [ball(.045), GOLD, 4, T(.07, 0, 0)], [ball(.045), GOLD, 4, T(-.07, 0, 0)]];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; L.push([cyl(.017, .025, r - .06, 7), BLUE, 5, T(0, Math.cos(a) * (r - .05) / 2, Math.sin(a) * (r - .05) / 2, a)]); }
  return merge(L);
}
export function carruagem() {
  const L = [], add = (g, c, m, t) => L.push([g, c, m, t]), W = .66; // half width of the body
  // the tub: a boat-shaped belly under a straight waist
  const belly = [[-.92, 1.34], [.92, 1.34], [.86, 1.02], [.62, .78], [.30, .68], [-.30, .68], [-.62, .78], [-.86, 1.02]];
  // the near side (+x) is cut for the doorway
  const cut = [[[-.92, 1.34], [-.34, 1.34], [-.34, .694], [-.62, .78], [-.86, 1.02]], [[.34, 1.34], [.92, 1.34], [.86, 1.02], [.62, .78], [.34, .694]], [[-.34, .74], [-.34, .694], [-.30, .68], [.30, .68], [.34, .694], [.34, .74]]];
  for (const s of [-1, 1]) { for (const part of s < 0 ? [belly] : cut) add(side(part, .05), BLUE, 5, T(s * W, 0, 0)); add(bar(belly.concat([belly[0]]).map(([z, y]) => [s * (W + .028), y, z]), .016, 80), GOLD, 4); }
  add(box(W * 2, .06, .66), BLUE2, 5, T(0, .71, 0));
  for (const s of [-1, 1]) { for (const [z, y, l, a] of [[.45, .755, .36, -.32], [.73, .89, .36, -.82], [.89, 1.18, .33, -1.38]]) add(box(W * 2, .05, l), BLUE, 5, T(0, y, s * z, a * s)); add(box(W * 2 + .04, .035, .035), GOLD, 4, T(0, 1.34, s * .925)); }
  add(box(W * 2 - .10, .04, 1.50), WOOD, 0, T(0, .90, 0));
  // two benches facing each other, buttoned backs
  for (const s of [-1, 1]) { add(box(W * 2 - .12, .24, .40), BLUE2, 0, T(0, 1.03, s * .62)); add(box(W * 2 - .12, .09, .42), SEAT, 0, T(0, 1.19, s * .61)); add(box(W * 2 - .12, .50, .09), SEAT, 0, T(0, 1.46, s * .80, s * .10)); for (let i = -2; i <= 2; i++) for (const y of [1.38, 1.55]) add(ball(.016, 8), GOLD, 4, T(i * .22, y, s * (.755 + (y - 1.46) * .10))); }
  // pillars, window frames and lintel: three openings on each side
  for (const x of [-W, W]) for (const z of [-.90, -.38, .38, .90]) { add(box(.075, .84, .085), BLUE, 5, T(x, 1.76, z)); add(box(.085, .022, .10), GOLD, 4, T(x, 1.36, z)); add(box(.085, .022, .10), GOLD, 4, T(x, 2.10, z)); }
  for (const x of [-W, W]) { add(box(.08, .11, 1.88), BLUE, 5, T(x, 2.15, 0)); add(box(.09, .05, 1.86), GOLD, 4, T(x, 1.345, 0)); }
  for (const z of [-.90, .90]) { add(box(W * 2, .11, .08), BLUE, 5, T(0, 2.15, z)); add(box(W * 2, .05, .09), GOLD, 4, T(0, 1.345, z)); for (const x of [-.24, .24]) add(box(.07, .76, .06), BLUE, 5, T(x, 1.74, z)); add(box(W * 2, .40, .045), BLUE, 5, T(0, z < 0 ? 1.55 : 1.45, z, 0, 0, 0, [1, z < 0 ? 1 : .5, 1])); }
  // drawn-back curtains
  for (const x of [-1, 1]) for (const z of [-1, 1]) { add(bar([[x * .60, 2.09, z * .80], [x * .60, 1.80, z * .82], [x * .60, 1.62, z * .86], [x * .60, 1.40, z * .84]], .036, 14), SEAT, 0); add(new THREE.TorusGeometry(.042, .011, 6, 16), GOLD, 4, T(x * .60, 1.63, z * .858, Math.PI / 2)); }
  // the roof: a low black dome with a gilt rail and four finials
  { const g = new THREE.SphereGeometry(1, 40, 12, 0, 6.2832, 0, Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sq = v => Math.sign(v) * Math.pow(Math.abs(v), .45); const r = Math.hypot(x, z), a = Math.atan2(z, x); p.setXYZ(i, sq(Math.cos(a)) * r * .80, y * .24, sq(Math.sin(a)) * r * 1.04); } g.computeVertexNormals(); add(g, BLACK, 5, T(0, 2.21, 0)); }
  add(box(1.56, .05, 2.04), BLACK, 5, T(0, 2.215, 0)); for (const s of [-1, 1]) { add(box(.03, .03, 2.06), GOLD, 4, T(s * .785, 2.24, 0)); add(box(1.60, .03, .03), GOLD, 4, T(0, 2.24, s * 1.025)); }
  for (const x of [-.70, .70]) for (const z of [-.92, .92]) { add(cyl(.018, .030, .08, 8), GOLD, 4, T(x, 2.30, z)); add(ball(.040), GOLD, 4, T(x, 2.37, z)); }
  add(cyl(.12, .16, .05, 20), GOLD, 4, T(0, 2.45, 0)); add(ball(.065, 14), GOLD, 4, T(0, 2.51, 0));
  // the far door and the gilt rosette on each door (the near door is a part of its own)
  for (const y of [1.20, .90]) add(box(.02, .018, .66), GOLD, 4, T(-W - .032, y, 0)); add(cyl(.085, .085, .016, 8), GOLD, 4, T(-W - .034, 1.06, 0, 0, 0, Math.PI / 2)); add(ball(.035), SEAT, 4, T(-W - .045, 1.06, 0));
  // lanterns
  for (const x of [-1, 1]) { add(bar([[x * .66, 1.50, .93], [x * .76, 1.52, 1.00], [x * .78, 1.62, 1.02]], .012, 8), IRON, 4); add(cyl(.060, .045, .16, 6), '#ffd98a', 7, T(x * .78, 1.71, 1.02)); add(new THREE.ConeGeometry(.085, .08, 6), BLACK, 5, T(x * .78, 1.83, 1.02)); add(cyl(.05, .03, .04, 6), GOLD, 4, T(x * .78, 1.61, 1.02)); }
  // the running gear: axles, curved perches, leaf springs, the coachman's box, the pole and the rear step
  for (const [z, r] of [[-.80, .62], [1.14, .44]]) { add(cyl(.035, .035, 1.66, 10), IRON, 4, T(0, r, z, 0, 0, Math.PI / 2)); for (const x of [-.52, .52]) for (const s of [-1, 1]) add(bar([[x, r + .02, z - .30], [x, r + .07 + s * .06, z], [x, r + .02, z + .30]], .016, 10), IRON, 4); }
  for (const x of [-.44, .44]) add(bar([[x, .66, -.80], [x, .56, -.30], [x, .54, .40], [x, .80, .92], [x, .50, 1.14]], .030, 30), BLACK, 5);
  add(box(.96, .09, .36), BLUE, 5, T(0, 1.55, 1.20)); add(box(.90, .07, .32), SEAT, 0, T(0, 1.63, 1.20)); add(box(.96, .26, .05), BLUE, 5, T(0, 1.73, 1.04)); add(box(.98, .025, .065), GOLD, 4, T(0, 1.87, 1.04));
  for (const x of [-.40, .40]) add(bar([[x, .80, .92], [x, 1.25, 1.14], [x, 1.51, 1.20]], .026, 12), BLACK, 5);
  add(box(.90, .04, .26), WOOD, 0, T(0, 1.12, 1.45, .35)); for (const x of [-.40, .40]) add(bar([[x, 1.12, 1.45], [x, 1.30, 1.22]], .018, 6), BLACK, 5);
  add(bar([[0, .46, 1.14], [0, .44, 1.80], [0, .80, 2.60], [0, 1.02, 3.40]], .038, 30), WOOD, 0); add(box(1.50, .06, .07), WOOD, 0, T(0, .48, 1.70)); add(ball(.055), GOLD, 4, T(0, 1.02, 3.40));
  // the yoke across the pole, traces from the splinter bar to each collar, and the reins back to the box
  add(cyl(.028, .028, HX * 2, 8), WOOD, 0, T(0, 1.02, 3.36, 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) { for (const q of [-1, 1]) { const x = s * HX + q * .36; add(bar([[s * HX + q * .10, .50, 1.72], [x + q * .05, .84, 2.30], [x, 1.12, HORSE + .30], [s * HX + q * .26, 1.18, HORSE + .66]], .013, 24), BLACK, 5); } add(bar([[s * .14, 1.66, 1.26], [s * .34, 1.60, 1.90], [s * (HX - .20), 1.66, HORSE], [s * (HX - .14), 1.70, HORSE + 1.20]], .008, 30), BLACK, 5); }
  add(box(.80, .04, .24), BLACK, 5, T(0, .80, -1.08)); for (const x of [-.34, .34]) add(bar([[x, .66, -.82], [x, .76, -1.02], [x, .80, -1.10]], .018, 8), IRON, 4);
  add(box(.30, .04, .34), IRON, 4, T(.90, .55, 0)); add(box(.22, .03, .05), IRON, 4, T(.74, .62, 0, 0, 0, -.4));
  const mat = celEnv(), group = new THREE.Group(), mesh = (g, p = group) => { const m = new THREE.Mesh(g, mat); m.layers.enable(1); p.add(m); return m; };
  mesh(merge(L));
  // the near door (+x), hinged at its rear edge: rotate door.rotation.y to about +1.6 to open it
  const door = new THREE.Group(); door.position.set(W + .03, 0, -.34); group.add(door);
  mesh(merge([[box(.04, .62, .68), BLUE, 5, T(0, 1.03, .34)], [box(.05, .05, .70), GOLD, 4, T(0, 1.345, .34)], [box(.045, .018, .58), GOLD, 4, T(.004, .84, .34)], [box(.045, .018, .58), GOLD, 4, T(.004, 1.24, .34)], [cyl(.085, .085, .016, 8), GOLD, 4, T(.028, 1.04, .34, 0, 0, Math.PI / 2)], [ball(.035), SEAT, 4, T(.040, 1.04, .34)], [box(.03, .03, .09), GOLD, 4, T(.038, 1.27, .60)]]), door);
  const wheels = [[-.80, .62], [1.14, .44]].flatMap(([z, r]) => { const g = wheel(r); return [-1, 1].map(s => { const m = mesh(g); m.position.set(s * .84, r, z); m.userData.r = r; return m; }); });
  // the pair: each with a padded collar on the neck and a gilt-studded strap round the barrel, carried by its own body so they move with it
  const horses = [-1, 1].map((s, i) => { const h = new Horse3D(i ? 0 : 3, { tack: false }); h.root.position.set(s * HX, 0, HORSE); h.root.traverse(o => o.isMesh && o.layers.enable(1)); group.add(h.root);
    mesh(merge([[new THREE.TorusGeometry(.27, .050, 8, 28), BLACK, 5, T(0, 1.22, .66, .55, 0, 0, [.95, 1.12, 1])], [new THREE.TorusGeometry(.245, .014, 6, 28), GOLD, 4, T(0, 1.235, .70, .55, 0, 0, [.95, 1.12, 1])], [new THREE.TorusGeometry(.40, .022, 6, 36), BLACK, 5, T(0, 1.12, -.02, 0, 0, 0, [.95, .97, 1])], [ball(.035), GOLD, 4, T(0, 1.52, -.02)]]), h.body); return h; });
  /** horses: call pose(dt, speed) on each while the carriage moves (wheels turn speed * dt / userData.r). seat: top of the rear bench. A seated boy (the Duke's model, hips at .53 in the pose) has rig.pos = seat - (0, .42, 0), turned with the carriage, facing +z */
  group.userData = { wheels, door, horses, seat: new THREE.Vector3(0, 1.235, -.56), mat };
  return group;
}
