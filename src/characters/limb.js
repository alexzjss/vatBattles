// One arm of a fighter on its own: the rest of his body is folded into the shoulder, so it can come out of the air somewhere else.
import * as THREE from 'three'; import { BONES } from './rig.js'; import { V } from '../core/math.js';
const Z = new THREE.Matrix4(), M = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion();
export const armBone = (n, s) => n.endsWith(s) && /^(up|ut|fo|fw|ha|f\d\d)/.test(n);
export class Limb {
  constructor(scene, fig, s) { this.fig = fig; this.s = s; this.o = new THREE.Group(); this.o.matrixAutoUpdate = false; const sk = this.sk = fig.rig.skeleton.clone(); sk.update = () => { }; sk.boneMatrices = new Float32Array(fig.rig.skeleton.boneMatrices); sk.boneTexture = null; sk.computeBoneTexture(); this.at = V(); this.hand = V(); for (const src of [fig.mesh, fig.hull]) { const m = new THREE.SkinnedMesh(fig.geo, src.material); m.bindMode = 'detached'; m.bind(sk, new THREE.Matrix4()); m.frustumCulled = false; m.layers.mask = src.layers.mask; this.o.add(m); } this.o.visible = false; scene.add(this.o); }
  /** take the pose the arm is in right now */
  snap() { const R = this.fig.rig; R.world('up' + this.s, this.at); R.world('ha' + this.s, this.hand); this.sk.boneMatrices.set(R.skeleton.boneMatrices); Z.makeScale(0, 0, 0).setPosition(this.at); BONES.forEach((n, i) => { if (!armBone(n, this.s)) Z.toArray(this.sk.boneMatrices, i * 16); }); this.sk.boneTexture.needsUpdate = true; this.dir = this.hand.clone().sub(this.at); this.len = this.dir.length(); this.dir.divideScalar(this.len); return this; }
  /** the shoulder at p, reaching along d, k times its size */
  put(p, d, k) { this.o.visible = k > .01; M.makeTranslation(-this.at.x, -this.at.y, -this.at.z).premultiply(T.makeRotationFromQuaternion(Q.setFromUnitVectors(this.dir, d))).premultiply(T.makeScale(k, k, k)).premultiply(T.makeTranslation(p.x, p.y, p.z)); this.o.matrix.copy(M); this.o.matrixWorldNeedsUpdate = true; }
  hide() { this.o.visible = false; }
  drop() { this.o.removeFromParent(); }
}
