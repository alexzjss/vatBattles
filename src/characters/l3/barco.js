// The ferryman's boat (303): a long narrow skiff of black boards, high and curled at both ends, ribs inside, two thwarts, an iron ring at the prow.
// A prop built in code; textured like the rest of the scenery (celEnv). The deck he stands on is at `deck` above the group.
//   const b = new Barco(); scene.add(b.group); b.rig.pos, b.rig.yaw; b.update(dt) rocks it on the water (b.sway = 0 on dry ground); b.dispose()
import * as THREE from 'three';
import { celEnv, prep } from '../../render/cel.js'; import { V, lerp } from '../../core/math.js';

const L = 2.35, deck = .15;
/** half width, floor and gunwale height at t = -1 (stern) .. 1 (prow) */
const form = t => { const a = Math.abs(t); return { w: .62 * Math.pow(Math.max(0, 1 - a ** 2.6), .75) + .025, lo: .02 + .50 * a ** 5, hi: .46 + (t > 0 ? .80 : .52) * a ** 3.2, z: t * L }; };
const geo = (rows, color, mt, flip) => { const P = [], I = [], n = rows[0].length; rows.forEach(r => r.forEach(p => P.push(p.x, p.y, p.z))); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, q = a + n; flip ? I.push(a, a + 1, q, a + 1, q + 1, q) : I.push(a, q, a + 1, a + 1, q, q + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const h = g.toNonIndexed(); h.computeVertexNormals(); g.dispose(); return prep(h, color, mt); };
const tube = (pts, r, color, mt = 0, n = 48) => prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 7).toNonIndexed(), color, mt);

export class Barco {
  constructor() {
    this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); this.rig = { pos: this.group.position, yaw: 0 }; this.deck = deck; this.sway = 1; this.t = 0; this.mat = celEnv(); this.mat.side = THREE.DoubleSide;
    const add = g => { const m = new THREE.Mesh(g, this.mat); m.layers.enable(1); m.castShadow = m.receiveShadow = true; this.body.add(m); return m; };
    const N = 30, at = i => -1 + i / N * 2, side = (s, k0, k1, inset, lift = 0) => Array.from({ length: N + 1 }, (_, i) => { const f = form(at(i)); return [k0, k1].map(k => V(s * (f.w * Math.sin(k * Math.PI / 2 * .92 + .10) - inset), lerp(f.lo, f.hi, k ** 1.5) + lift, f.z)); });
    // the planking: five strakes a side, each a board that overlaps the next; dark outside, a shade lighter within
    for (const s of [1, -1]) for (let p = 0; p < 5; p++) { add(geo(side(s, p / 5, (p + 1.06) / 5, -.006 * (p % 2)), p % 2 ? '#4e3c32' : '#40312a', 0, s > 0)); add(geo(side(s, p / 5, (p + 1) / 5, .034), '#5c4a3c', 0, s < 0));
      }
    // the flat bottom that closes the two sides
    add(geo(Array.from({ length: N + 1 }, (_, i) => [side(-1, 0, 0, -.006)[i][0], side(1, 0, 0, -.006)[i][0]]), '#2c221c', 0, false));
    for (const s of [1, -1]) add(tube(Array.from({ length: N + 1 }, (_, i) => { const f = form(at(i)); return V(s * (f.w * .998 - .016), f.hi, f.z); }), .030, '#62503e'));
    // the floor boards
    for (let k = -2; k <= 2; k++) add(geo(Array.from({ length: 17 }, (_, i) => { const t = -.78 + i / 16 * 1.56, f = form(t), w = f.w * .50; return [-.45, .45].map(u => V((k + u) * w * .40, deck - Math.abs(k) * .004, f.z)); }), k % 2 ? '#685644' : '#72604c', 0));
    for (let i = -4; i <= 4; i++) { const f = form(i / 5.2); add(tube([-1, -.7, -.35, 0, .35, .7, 1].map(u => V(u * f.w * .90, lerp(deck - .045, f.hi - .05, Math.abs(u) ** 2.6), f.z)), .022, '#44342a', 0, 24)); }
    for (const t of [-.56, .34]) { const f = form(t); add(prep(new THREE.BoxGeometry(f.w * 1.86, .042, .17).toNonIndexed(), '#62503e', 0)).position.set(0, .40, f.z); }
    // stem and stern posts, curling inwards
    for (const [t, h, c] of [[1, .50, 1], [-1, .30, -1]]) { const f = form(t); add(tube([V(0, f.lo - .40, f.z - c * .42), V(0, f.lo, f.z - c * .06), V(0, f.hi, f.z + c * .02), V(0, f.hi + h * .62, f.z + c * .08), V(0, f.hi + h, f.z - c * .06), V(0, f.hi + h * .82, f.z - c * .20)], .040, '#44342a')); }
    add(tube([V(0, .06, -L * .80), V(0, .0, -L * .4), V(0, -.005, 0), V(0, .0, L * .4), V(0, .06, L * .80)], .045, '#3a2c24'));
    const ring = add(prep(new THREE.TorusGeometry(.075, .014, 8, 22).toNonIndexed(), '#4a4650', 4)); ring.position.set(0, form(1).hi - .10, L + .07); ring.rotation.y = Math.PI / 2;
    add(prep(new THREE.TorusGeometry(.16, .022, 8, 24).toNonIndexed(), '#6a583e', 0)).geometry.rotateX(Math.PI / 2).translate(.12, deck + .03, -1.15); add(prep(new THREE.TorusGeometry(.12, .022, 8, 24).toNonIndexed(), '#5a4a34', 0)).geometry.rotateX(Math.PI / 2).translate(.12, deck + .07, -1.15);
  }
  update(dt) { this.t += dt; this.group.rotation.y = this.rig.yaw; const k = this.sway; this.body.position.y = Math.sin(this.t * 1.1) * .025 * k; this.body.rotation.set(Math.sin(this.t * .8 + 1) * .010 * k, 0, Math.sin(this.t * 1.3) * .022 * k); }
  dispose() { this.group.removeFromParent(); this.body.children.forEach(m => m.geometry.dispose()); this.mat.dispose(); }
}
