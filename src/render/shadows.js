// Two orthographic shadow maps: one static map for the whole arena (rendered on demand) and a tight dynamic map that follows the duel.
import * as THREE from 'three';
import { G, FIGURES, NOSELF } from './cel.js';
const N = 4, SELVES = ((1 << N) - 1) << 3; // how many fighters can shade themselves at once, on layers 3 and up
export class Shadows {
  constructor(renderer) {
    this.r = renderer; this.mat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    // leaves are cards with holes: they are drawn into the still map on their own (layer 9), so that their shadows have holes too
    this.leaf = new THREE.ShaderMaterial({ colorWrite: false, side: THREE.DoubleSide, uniforms: { uCards: G.uCards }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\n p=instanceMatrix*p;\n#endif\n gl_Position=projectionMatrix*viewMatrix*modelMatrix*p; }', fragmentShader: 'uniform sampler2D uCards; varying vec2 vUv; void main(){ if(vUv.x>=0.&&texture2D(uCards,vUv).a<.3)discard; gl_FragColor=vec4(0.); }' });
    this.self = Array.from({ length: N }, () => this.make(1024, 1.3, 8, { value: null }, { value: new THREE.Matrix4() })); this.at = new THREE.Vector3(); NOSELF.map = this.make(4, 1, 2, { value: null }, { value: new THREE.Matrix4() }).rt.depthTexture; for (const f of FIGURES) this.lend(f); this.S = this.make(2048, 42, 160, G.uShS, G.uShSm); this.D = this.make(1536, 8.5, 60, G.uShD, G.uShDm); this.dirty = true;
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
    const save = [G.uShS.value, G.uShD.value]; this.r.setRenderTarget(o.rt); this.r.clear(); this.r.render(scene, c); if (layer === 1) { c.layers.set(9); scene.overrideMaterial = this.leaf; const ac = this.r.autoClear; this.r.autoClear = false; this.r.render(scene, c); this.r.autoClear = ac; } scene.overrideMaterial = om; scene.background = bg; [G.uShS.value, G.uShD.value] = save;
  }
  /** each fighter's own shadow on himself, from their key light: the maps go to the ones nearest the middle of the fight */
  selves(scene, focus) {
    const on = []; for (const f of FIGURES) { let p = f.group; while (p && p !== scene && p.visible) p = p.parent; if (p === scene) on.push(f); else this.lend(f); }
    on.sort((a, b) => a.rig.pos.distanceToSquared(focus) - b.rig.pos.distanceToSquared(focus)); on.slice(this.self.length).forEach(f => this.lend(f));
    const k = G.uKey.value, bg = scene.background, om = scene.overrideMaterial; scene.background = null; scene.overrideMaterial = this.mat;
    on.slice(0, this.self.length).forEach((f, i) => {
      const o = this.self[i], c = o.cam, layer = 3 + i; f.group.traverse(m => { if (m.isMesh && m.layers.isEnabled(2)) { m.layers.mask = (m.layers.mask & ~SELVES) | (1 << layer); } });
      const at = this.at.set(f.rig.pos.x, f.rig.pos.y + 1.0, f.rig.pos.z); c.position.copy(at).addScaledVector(k, o.far * .5); c.lookAt(at); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); o.uM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); c.layers.set(layer);
      f.self.map.value = o.rt.depthTexture; f.self.m.value.copy(o.uM.value); this.r.setRenderTarget(o.rt); this.r.clear(); this.r.render(scene, c);
    });
    scene.overrideMaterial = om; scene.background = bg; this.r.setRenderTarget(null);
  }
  lend(f) { f.self.map.value = NOSELF.map; f.self.m.value.copy(NOSELF.m); }
  /** hold: keep last frame's moving shadow (its matrix goes with it, so it still sits right) */
  update(scene, focus, at, hold) {
    for (const f of FIGURES) f.detail?.(2); // a shadow is told apart by its outline: a quarter of the body is enough
    if (this.dirty) { this.draw(this.S, scene, 1, at || new THREE.Vector3(0, 0, -6)); this.dirty = false; this.y = G.uShift.value; this.m = this.S.uM.value.clone(); }
    else if (G.uWild.value && this.m) this.S.uM.value.copy(this.m).multiply(new THREE.Matrix4().makeTranslation(0, this.y - G.uShift.value, 0)); // the land moved under the hero since it was drawn
    this.selves(scene, focus); if (hold) return this.whole(); const f = focus.clone(); f.x = Math.round(f.x * 8) / 8; f.z = Math.round(f.z * 8) / 8; f.y = .8; this.draw(this.D, scene, 2, f); this.whole();
  }
  /** back to the whole bodies, after the maps are drawn */
  whole() { for (const f of FIGURES) f.detail?.(0); }
}
