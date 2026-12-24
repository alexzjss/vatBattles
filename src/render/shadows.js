// Two orthographic shadow maps: one static map for the whole arena (rendered on demand) and a tight dynamic map that follows the duel.
import * as THREE from 'three';
import { G, SELF } from './cel.js';
export class Shadows {
  constructor(renderer) {
    this.r = renderer; this.mat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    this.self = SELF.map(s => this.make(1024, 1.3, 8, s.map, s.m)); this.S = this.make(2048, 42, 160, G.uShS, G.uShSm); this.D = this.make(1536, 8.5, 60, G.uShD, G.uShDm); this.dirty = true;
  }
  make(size, half, far, uT, uM) {
    const rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType) });
    rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.LinearFilter; rt.depthTexture.compareFunction = THREE.LessEqualCompare; /* the card compares and blends four texels for each look */ uT.value = rt.depthTexture;
    this.r.setRenderTarget(rt); this.r.clear(); this.r.setRenderTarget(null); // on the card from the start: the soft mode never draws it, and a shadow sampler may not read a texture that is not there
    return { rt, cam: new THREE.OrthographicCamera(-half, half, half, -half, 1, far), half, far, size, uM };
  }
  draw(o, scene, layer, target) {
    const c = o.cam, d = G.uSunDir.value; const tx = o.half * 2 / o.size;
    c.position.copy(target).addScaledVector(d, o.far * .5); c.lookAt(target); c.updateMatrixWorld();
    // snap to texels so shadow edges do not crawl
    const v = new THREE.Vector3().copy(target).applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert()); v.x = 0;
    c.updateMatrixWorld(); o.uM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    c.layers.set(layer); const bg = scene.background, om = scene.overrideMaterial; scene.background = null; scene.overrideMaterial = this.mat;
    const save = [G.uShS.value, G.uShD.value]; this.r.setRenderTarget(o.rt); this.r.clear(); this.r.render(scene, c); scene.overrideMaterial = om; scene.background = bg; [G.uShS.value, G.uShD.value] = save;
  }
  /** each of the fuller fighters' own shadow on himself, from their key light */
  selves(scene) {
    const k = G.uKey.value, bg = scene.background, om = scene.overrideMaterial; scene.background = null; scene.overrideMaterial = this.mat;
    SELF.forEach((s, i) => {
      const f = s.who, o = this.self[i]; if (!f?.group.parent || !f.group.visible) return; const layer = 3 + i; f.group.traverse(m => { if (m.isMesh && m.layers.isEnabled(2)) m.layers.enable(layer); });
      const c = o.cam, at = new THREE.Vector3(f.rig.pos.x, f.rig.pos.y + 1.0, f.rig.pos.z); c.position.copy(at).addScaledVector(k, o.far * .5); c.lookAt(at); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); o.uM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); c.layers.set(layer);
      this.r.setRenderTarget(o.rt); this.r.clear(); this.r.render(scene, c);
    });
    scene.overrideMaterial = om; scene.background = bg; this.r.setRenderTarget(null);
  }
  /** hold: keep last frame's moving shadow (its matrix goes with it, so it still sits right) */
  update(scene, focus, at, hold) {
    if (this.dirty) { this.draw(this.S, scene, 1, at || new THREE.Vector3(0, 0, -6)); this.dirty = false; this.y = G.uShift.value; this.m = this.S.uM.value.clone(); }
    else if (G.uWild.value && this.m) this.S.uM.value.copy(this.m).multiply(new THREE.Matrix4().makeTranslation(0, this.y - G.uShift.value, 0)); // the land moved under the hero since it was drawn
    this.selves(scene); if (hold) return; const f = focus.clone(); f.x = Math.round(f.x * 8) / 8; f.z = Math.round(f.z * 8) / 8; f.y = .8; this.draw(this.D, scene, 2, f);
  }
}
