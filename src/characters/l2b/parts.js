// Pieces a fighter of Leva 2 carries that are not part of his model, so that a scene can put them away, hand them over or break them:
// Jack's two blades (on the back or drawn), Hermione's helmet, the blue knight's shield and the three stones of Brok's helm.
// Built in code with the cel material of the fighter they belong to; each follows one bone.
import * as THREE from 'three';
import { BI } from '../rig.js'; import { celChar, outlineChar } from '../../render/cel.js'; import { V } from '../../core/math.js';

const M4 = () => new THREE.Matrix4();
export const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => M4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : V(...s));
/** one geometry from [geometry, colour, material, matrix] */
export function weld(list) {
  const P = [], N = [], C = [], Mt = [];
  for (const [g0, color, mat = 0, m] of list) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m); g.computeVertexNormals(); const p = g.attributes.position, c = new THREE.Color(color); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); C.push(c.r, c.g, c.b); Mt.push(mat); } }
  const n = Mt.length, out = new THREE.BufferGeometry(), F = (k, a, w) => out.setAttribute(k, new THREE.Float32BufferAttribute(a, w));
  F('position', P, 3); F('normal', N, 3); F('aSN', N, 3); F('aColor', C, 3); F('aMat', Mt, 1); F('aFold', new Array(n * 4).fill(0), 4); F('aArm', new Array(n * 2).fill(0), 2);
  return out;
}
/** meshes (paint and ink) that are placed by a matrix each frame */
export function piece(fig, geo, thin = .0045) {
  const list = [new THREE.Mesh(geo, celChar(fig.u)), new THREE.Mesh(geo, outlineChar({ ...fig.u, uOut: { value: thin } }))];
  for (const m of list) { m.matrixAutoUpdate = false; m.frustumCulled = false; fig.group.add(m); } list[0].layers.enable(2);
  return { list, set(m) { for (const x of list) { x.matrix.copy(m); x.matrixWorldNeedsUpdate = true; } }, show(on) { for (const x of list) x.visible = on; } };
}
const _m = M4(), _a = M4();
/** the matrix that carries geometry authored around a joint (rest pose, arms along x) on that bone */
export const onBone = (fig, bone, local = _a.identity(), out = _m) => out.copy(fig.rig.bones[BI[bone]].matrixWorld).multiply(local);

const blade = (w, len) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w * .7, len * .8); s.lineTo(-w * .5, len); s.lineTo(-w, len * .78); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false }); g.translate(0, 0, -.003); g.deleteAttribute('uv'); return g.rotateY(Math.PI / 2); };
const HILT = () => [[new THREE.CylinderGeometry(.0165, .015, .19, 8), '#15131a', 0, T(0, -.035, 0)], ...[-.10, -.05, 0, .045].map(y => [new THREE.TorusGeometry(.017, .0036, 5, 10), '#4a1418', 0, T(0, y, 0, Math.PI / 2 + .3)]), [new THREE.BoxGeometry(.026, .020, .082), '#3a3a44', 4, T(0, .070, 0)], [new THREE.TorusGeometry(.019, .005, 6, 14), '#6a6a74', 4, T(0, -.148, 0)]];

/** Jack: two straight-backed blades crossed on the back. draw(true) puts them in the hands */
export function jackBlades(fig) {
  const full = weld([...HILT(), [blade(.024, .56), '#aab4c4', 4, T(0, .078, 0)]]), J = fig.D.J;
  // on the back: the blades lie inside flat sheaths, only the hilts stand above the shoulders
  const sheathed = weld([1, -1].flatMap(s => { const lean = T(0, 0, 0, 0, 0, s * .52), at = g => M4().makeTranslation(0, 0, s * .012).multiply(lean).multiply(g); return [...HILT().map(([g, c, m, t]) => [g, c, m, at(T(0, .40, 0, 0, 0, 0).multiply(t))]), [new THREE.BoxGeometry(.050, .58, .020), '#1c1a22', 5, at(T(0, .045, 0))], [new THREE.BoxGeometry(.056, .028, .026), '#55555f', 4, at(T(0, .31, 0))], [new THREE.ConeGeometry(.030, .070, 4), '#55555f', 4, at(T(0, -.28, 0, Math.PI, 0, 0, [1, 1, .45]))]]; }));
  const back = piece(fig, sheathed), hands = [piece(fig, full), piece(fig, full)], c = J.chest;
  let out = false; const api = {
    draw(on) { out = !!on; },
    get drawn() { return out; },
    update() {
      back.show(!out); for (const h of hands) h.show(out);
      // behind the shoulders, the hilts over both of them
      if (!out) back.set(onBone(fig, 'chest', T(0, 1.24 + (fig.D.x.lift || 0) - c.y, -.185 - c.z)));
      else {
        hands[0].set(fig.rig.weapon.m);
        // the left one mirrors the right: in the closed hand, pointing down and ahead
        const r = fig.rig, s = r.scale, at = r.carry('haL', J.haL.clone().add(r.palmL), V()), dir = V(.16, -.8, .56).applyAxisAngle(V(0, 1, 0), r.yaw).normalize();
        hands[1].set(M4().compose(at, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), V(s, s, s)));
      }
    },
  }; return api;
}

/** Hermione's helm: hangs from her left hand (arm long); hold(true) carries it in front with both hands */
export function helm(fig) {
  const S = '#62646f', D = '#3a3c47', G = '#8f7c48';
  const wing = s => [0, 1, 2, 3, 4].map(i => [new THREE.ConeGeometry(.016, .15 - i * .018, 4), i % 2 ? D : S, 5, T(s * (.100 + i * .004), .045 - i * .022, -.040 - i * .022, -1.15 - i * .16, 0, -s * .18, [.45, 1, 1.5])]);
  const geo = weld([
    [new THREE.SphereGeometry(.105, 24, 12, 0, 6.2832, 0, 1.45), S, 5, T(0, 0, 0, 0, 0, 0, [1, 1.05, 1.12])],
    [new THREE.SphereGeometry(.102, 24, 10, 0, 6.2832, 0, 1.45), '#1c1a22', 5, T(0, -.003, 0, 0, 0, 0, [1, 1.0, 1.1])],
    [new THREE.TorusGeometry(.105, .008, 6, 32), G, 4, T(0, .012, 0, Math.PI / 2, 0, 0, [1, 1.12, 1])],
    [new THREE.TorusGeometry(.108, .006, 5, 24, Math.PI), D, 4, T(0, .006, 0, 0, Math.PI / 2, 0, [1.12, 1.05, 1])],
    // the face guard: bars
    ...[-3, -2, -1, 1, 2, 3].map(i => [new THREE.BoxGeometry(.010, .085 - Math.abs(i) * .008, .008), D, 4, T(i * .022, -.040 + Math.abs(i) * .005, .112 - i * i * .0045, 0, i * .20, 0)]),
    [new THREE.BoxGeometry(.016, .080, .012), G, 4, T(0, -.030, .118)],
    ...[-1, 1].flatMap(s => [...wing(s), [new THREE.CylinderGeometry(.022, .022, .012, 12), G, 4, T(s * .105, .030, -.012, 0, 0, Math.PI / 2)], [new THREE.BoxGeometry(.012, .085, .055), S, 5, T(s * .094, -.040, .045, 0, s * .25, s * .10)]]),
  ]);
  const p = piece(fig, geo); let held = false;
  return {
    hold(on) { held = !!on; }, show: on => p.show(on),
    update() {
      const r = fig.rig, a = r.world('haL', V()), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(held ? 0 : .10, r.yaw + (held ? 0 : 1.2), held ? 0 : .06)), s = r.scale;
      if (held) a.lerp(r.world('haR', V()), .5).add(V(0, .05 * s, 0).add(V(Math.sin(r.yaw), 0, Math.cos(r.yaw)).multiplyScalar(.05 * s)));
      else a.add(V(0, -.19 * s, 0)).add(V(Math.cos(r.yaw), 0, -Math.sin(r.yaw)).multiplyScalar(.04 * s));
      p.set(M4().compose(a, q, V(s, s, s).multiplyScalar(1.22)));
    },
  };
}

/** the blue knight's shield, strapped outside the left forearm: a tall kite with a gold ridge and a blue stone */
export function kite(fig) {
  const outline = (k) => { const s = new THREE.Shape(); s.moveTo(-.19 * k, .20 * k); s.quadraticCurveTo(0, .30 * k, .19 * k, .20 * k); s.quadraticCurveTo(.19 * k, -.10 * k, 0, -.40 * k); s.quadraticCurveTo(-.19 * k, -.10 * k, -.19 * k, .20 * k); return s; };
  const plate = (k, d, z) => { const g = new THREE.ExtrudeGeometry(outline(k), { depth: d, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 1, curveSegments: 14 }); g.deleteAttribute('uv'); g.translate(0, 0, z); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - 1.3 * P.getX(i) ** 2); return g; };
  const geo = weld([[plate(1, .012, -.012), '#b59a52', 4], [plate(.90, .016, .004), '#1f3f74', 4], [plate(.62, .010, .022), '#2e5fa6', 4],
    [new THREE.BoxGeometry(.020, .56, .014), '#b59a52', 4, T(0, -.07, .040)], [new THREE.OctahedronGeometry(.040), '#6fd4ff', 7, T(0, .07, .050, 0, 0, 0, [.8, 1.2, .55])], [new THREE.TorusGeometry(.046, .008, 6, 6), '#d9c27a', 4, T(0, .07, .045)],
    ...[-1, 1].map(s => [new THREE.BoxGeometry(.012, .20, .010), '#b59a52', 4, T(s * .075, .10, .030, 0, s * .2, -s * .75)])]);
  const p = piece(fig, geo);
  return {
    show: on => p.show(on),
    update() {
      const r = fig.rig, a = r.world('foL', V()), b = r.world('haL', V()), axis = a.clone().sub(b).normalize(), mid = a.lerp(b, .65), n = V(Math.cos(r.yaw), 0, -Math.sin(r.yaw)).multiplyScalar(.9).add(V(Math.sin(r.yaw), 0, Math.cos(r.yaw)).multiplyScalar(.7));
      n.addScaledVector(axis, -n.dot(axis)).normalize(); const x = axis.clone().cross(n).normalize(), s = r.scale;
      p.set(M4().makeBasis(x, axis, n).setPosition(mid.addScaledVector(n, .085 * s)).scale(V(s, s, s)));
    },
  };
}

/** the three stones of Brok's helm: the weak points. crack(i) puts one out and leaves its broken socket; reset() brings them back */
export const BROK_STONES = [[0, 1.778, .134, -.50, 0], [.098, 1.762, .100, -.40, .80], [-.098, 1.762, .100, -.40, -.80]]; // on the unfitted skull (as the recipe builds the helm): brow, left temple, right temple
export function brokStones(fig) {
  const lift = fig.D.x.lift || 0, h = fig.D.J.head, k = .90 / 1.13; // Brok's headK over the head the helm was built on (tailor.js: hairFit)
  const stone = weld([[new THREE.OctahedronGeometry(.034), '#9fdcf2', 4, T(0, 0, .016, 0, 0, 0, [.85, 1.15, .6])], [new THREE.OctahedronGeometry(.018), '#d8f6ff', 7, T(0, 0, .030, 0, 0, 0, [.8, 1.1, .5])]]);
  const broken = weld([0, 1, 2, 3, 4].map(i => [new THREE.ConeGeometry(.010, .030, 4), '#20242e', 4, T(Math.cos(i * 1.26) * .024, Math.sin(i * 1.26) * .024, .006, 1.3, 0, i * 1.26)]));
  const set = BROK_STONES.map(([x, y, z, rx, ry]) => ({ on: piece(fig, stone, .003), off: piece(fig, broken, .003), at: T(x * k, 1.461 + (y - 1.461) * k + lift - h.y, z * k - h.z, rx, ry, 0, k), ok: true }));
  return {
    set, crack(i) { if (set[i]) set[i].ok = false; }, reset() { for (const s of set) s.ok = true; }, get left() { return set.filter(s => s.ok).length; },
    /** world position of stone i, for the battle's hit test */
    at(i, out = V()) { return out.setFromMatrixPosition(onBone(fig, 'head', set[i].at, M4())); },
    update() { for (const s of set) { const m = onBone(fig, 'head', s.at, M4()); s.on.show(s.ok); s.off.show(!s.ok); s.on.set(m); s.off.set(m); } },
  };
}
