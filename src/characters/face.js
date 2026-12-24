// Expressive face: painted atlas + morph targets (blink, anger, shout, pain, grin) from the fighter's model file.
import * as THREE from 'three';
import { celFace, outlineChar } from '../render/cel.js';
const EXPR = { // named weight sets
  0: { BRW_Angry: 1, EYE_Angry: 1, EYE_Close: .10 }, 1: { BRW_Angry: 1, EYE_Angry: .9, MTH_Angry: .75, MTH_A: .35 }, 2: { BRW_Sorrow: .3, BRW_Angry: .5, EYE_Close: .62, MTH_E: .55, MTH_Down: .5 }, 3: { BRW_Angry: .6, MTH_Joy: .4 },
  4: { BRW_Sorrow: .45, EYE_Close: .38 }, 5: { BRW_Sorrow: .5, EYE_Joy: .55, MTH_Fun: .9 }, 6: { EYE_Close: 1 }, // worn out; a tired smile; eyes shut and at peace
  8: { EYE_Close: .06 }, 9: { BRW_Angry: 1.3, EYE_Surprised: .5, EYE_Angry: .8, MTH_Angry: .6, MTH_A: 1 }, 10: { BRW_Angry: 1.6, EYE_Angry: 1.4, EYE_Close: .12, MTH_Down: .7 }, 11: { BRW_Angry: 1.6, EYE_Angry: 1.2, MTH_Down: 1, MTH_E: .7 }, // calm and open; a scream; a glare; teeth clenched
  7: { BRW_Sorrow: 1, EYE_Surprised: 1, EYE_Sorrow: .35, MTH_A: .55, MTH_Down: .6 }, // frightened
};
export class Face {
  /** part: { geo, map, morphs, x: { hull: indices that belong to the skin and get an outline } } */
  constructor(rig, u, part) {
    const g = this.g = part.geo.clone(); for (const k in g.attributes) g.attributes[k] = part.geo.attributes[k]; this.P0 = part.geo.attributes.position.array.slice(); this.P = this.P0.slice(); this.Mo = part.morphs; this.u = u; const A = new THREE.BufferAttribute(this.P, 3); A.usage = THREE.DynamicDrawUsage; g.setAttribute('position', A);
    const hg = new THREE.BufferGeometry(); for (const k in g.attributes) hg.setAttribute(k, g.attributes[k]); hg.setIndex(part.x.hull ? new THREE.BufferAttribute(g.index.array.slice(0, part.x.hull), 1) : g.index); const h = rig.J.head, fu = { ...u, uFaceTex: { value: part.map }, uHead: { value: new THREE.Vector4(0, h.y + .07, .0, 0) } }; part.map.anisotropy = 4;
    const mk = (geo, m) => { const s = new THREE.SkinnedMesh(geo, m); s.bind(rig.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.matrixAutoUpdate = false; return s; }; this.mesh = mk(g, celFace(fu)); this.mesh.layers.enable(2); this.hull = mk(hg, outlineChar({ ...u, uOut: { value: .0045 } })); this.w = {}; this.blinkT = 2 + Math.random() * 3; this.dirty = 1;
  }
  update(dt) {
    const face = Math.round(this.u.uFace.value); this.blinkT -= dt; if (this.blinkT < -.13) this.blinkT = 1.6 + Math.random() * 3.6; const T = { ...EXPR[face] }; if (this.blinkT < 0) T.EYE_Close = 1; let ch = this.dirty; for (const k in this.Mo) { const a = this.w[k] || 0, b = T[k] || 0; if (Math.abs(a - b) > .004) { this.w[k] = a + (b - a) * (1 - Math.exp(-dt * (k === 'EYE_Close' ? 45 : 22))); ch = 1; } else this.w[k] = b; }
    if (!ch) return; this.dirty = 0; const P = this.P; P.set(this.P0); for (const k in this.Mo) { const w = this.w[k]; if (!w) continue; const { i, d } = this.Mo[k], s = w; for (let q = 0; q < i.length; q++) { const a = i[q] * 3, b = q * 3; P[a] += d[b] * s; P[a + 1] += d[b + 1] * s; P[a + 2] += d[b + 2] * s; } } this.g.attributes.position.needsUpdate = true;
  }
}
