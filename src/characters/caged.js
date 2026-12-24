// The Beast in the Cell: the Beast of Kansas, contained. The same mesh and skeleton (characters/beast.js, left as it is), recoloured amber and drawn at a bear's size.
// The parent works in its own metres, at the size of a building; after each update every bone is brought down into the world. So everything written to `want`, `head.q`, `hands[i].q` or `out()` is in its
// metres (world / K), and everything read back through at() is in the world.
import * as THREE from 'three';
import { BeastFig, beastFigure } from './beast.js'; import { BI, TAILS, LINKS } from './beastbones.js'; import { celEnv, prep } from '../render/cel.js'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { V } from '../core/math.js';
/** size against the original; how much of each tail is left */
export const K = .155, TAIL = .42;
const S = new THREE.Matrix4(), P = new THREE.Matrix4(), Q = new THREE.Matrix4(), r = V(), _a = V(), _b = V(), UP = V(0, 1, 0);
/** the red coat turned amber. Bone, black and the inside of the mouth keep their colour */
function amber(src) {
  const g = new THREE.BufferGeometry(); for (const n in src.attributes) g.setAttribute(n, src.attributes[n]); g.setIndex(src.index);
  const c = src.attributes.aColor, m = src.attributes.aMat, out = new Float32Array(c.count * 3);
  for (let i = 0; i < c.count; i++) { let x = c.getX(i), y = c.getY(i), z = c.getZ(i); const mt = Math.round(m.getX(i)); if ((mt === 0 || mt === 4) && x > y * 1.8) { y = x * .47 + y * .3; z = x * .02; x *= .92; } out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z; }
  g.setAttribute('aColor', new THREE.BufferAttribute(out, 3)); return g;
}
export class CagedBeast extends BeastFig {
  constructor(geo) {
    super(amber(geo)); this.id = 'cell'; const u = this.u; u.uHot.value.setRGB(1.25, .62, .03); u.uNear.value = 2.2; u.uEdge.value = .022;
    this.mesh.material.fragmentShader = this.mesh.material.fragmentShader.replace('vec3(2.6,1.9,1.25)', 'vec3(3.0,2.1,.20)').replace('vec3(.35,.02,.02)', 'vec3(.30,.18,.01)');
    this.lift = 0; this.gait = 1; this.small = false; this.posing = null;
    // the collar, where its chain holds
    const g = [new THREE.TorusGeometry(.40, .065, 8, 26).toNonIndexed(), new THREE.TorusGeometry(.11, .03, 6, 12).toNonIndexed().rotateY(Math.PI / 2).translate(0, -.48, 0)].map(q => prep(q, '#4a4650', 2));
    this.collar = new THREE.Mesh(mergeGeometries(g), celEnv()); this.collar.frustumCulled = false; this.collar.matrixAutoUpdate = false; this.group.add(this.collar);
  }
  /** where the chain is hooked on */
  hook(o = V()) { return o.set(0, -.55, 0).applyMatrix4(this.collar.matrix); }
  /** world point to its own metres */
  inner(p, o = V()) { return o.set(p.x / K, p.y / K, p.z / K); }
  update(dt) {
    const at = this.rig.pos; this.pos.set(at.x / K, 0, at.z / K); this.yaw = this.rig.yaw; this.small = false; this.posing?.(dt); super.update(dt);
    S.makeScale(K, K, K).setPosition(0, this.lift, 0);
    for (let i = 0; i < TAILS; i++) { const root = this.tails[i].P[0]; P.makeTranslation(root.x, root.y, root.z).multiply(Q.makeScale(TAIL, TAIL, TAIL)).multiply(Q.makeTranslation(r.copy(root).negate().x, r.y, r.z)); for (let j = 0; j < LINKS; j++) { const b = this.bones[BI[`t${i}_${j}`]]; b.matrixWorld.premultiply(P); } }
    for (const b of this.bones) b.matrixWorld.premultiply(S);
    this.skel.update(); this.small = true; this.measure();
    const a = this.at('neck1', _a), b = this.at('neck2', _b); this.collar.matrix.lookAt(b, a, UP).setPosition(a.lerp(b, .7));
  }
  /** feet must keep up with a body that crosses the cell in a blink */
  legs(dt, ...a) { super.legs(dt * this.gait, ...a); }
  measure() { if (!this.small) return; super.measure(); for (const n in this.vol) this.vol[n].r *= K; }
}
/** the original figure is only borrowed for its mesh */
export const cagedFigure = async () => new CagedBeast((await beastFigure()).geo);
