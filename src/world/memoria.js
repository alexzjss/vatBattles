// The place the two remember (the tutorial's end): a mountain top at golden hour, above the clouds, with one great golden tree.
// It takes the arena's place (the camera never leaves the fighting ground), with a sky and a light of its own, only while the memory lasts.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { celEnv, prep, NOISE, LIT_ADD } from '../render/cel.js'; import { M4, box, rock } from './arena.js'; import { V, rng, TAU } from '../core/math.js'; import { enrich } from '../render/skyfx.js';

export const AT = V(0, 0, 0);
const GOLD = { sun: [1.22, 1.0, .74], shade: [.66, .50, .50], deep: [.40, .28, .36], rim: [1.7, 1.3, .8], fog: [.92, .68, .52], far: [20, 80, .55], top: [.36, .40, .62], low: [1, .72, .42], cloud: [1, .82, .62], cover: .4 };
const flat = g => g.index ? g.toNonIndexed() : g;
export class Memoria {
  constructor(scene) {
    const R = rng(31), parts = [], put = (g, c, m, x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) => parts.push(prep(flat(g).applyMatrix4(M4(x, y, z, ry, rx, rz, sx, sy, sz)), c, m));
    const bar = (a, b, r0, r1, c, m) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); parts.push(prep(new THREE.CylinderGeometry(r1, r0, l, 8).toNonIndexed().applyMatrix4(new THREE.Matrix4().compose(A.lerp(B, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))), c, m)); };
    const stone = (c, x, y, z, sx, sy, sz) => { const g = rock(1 + (parts.length % 5)).clone(), k = g.attributes.aColor, col = new THREE.Color(c); for (let q = 0; q < k.count; q++) k.setXYZ(q, col.r, col.g, col.b); parts.push(g.applyMatrix4(M4(x, y, z, R() * 6, R() * .3, R() * .3, sx, sy, sz))); };
    // the summit and its cliffs
    put(new THREE.CylinderGeometry(10, 7.5, 3, 18), '#6a5a48', 24, 0, -1.52, -.5);
    put(new THREE.ConeGeometry(9, 26, 11), '#4a3e36', 24, 0, -16, -.5, 0, Math.PI);
    put(new THREE.CircleGeometry(9.7, 26).rotateX(-Math.PI / 2), '#7a6c3a', 9, 0, .002, -.5);
    for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 8.6 + R() * 1.3; stone('#77684f', Math.sin(a) * d, -.15, -.5 + Math.cos(a) * d, .7 + R() * 1.3, .4 + R() * .8, .7 + R() * 1.3); }
    for (let i = 0; i < 520; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 8.8, h = .10 + R() * .2; put(new THREE.ConeGeometry(.02, 1, 3).translate(0, .5, 0), i % 3 ? '#b08c34' : '#d8b455', 9, Math.sin(a) * d, 0, -.5 + Math.cos(a) * d, R() * 6, (R() - .5) * .8, (R() - .5) * .5, 1, h, 1); }
    // far peaks above the clouds
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + R() * .3, d = 34 + R() * 14, h = 9 + R() * 12, x = Math.sin(a) * d, z = Math.cos(a) * d, c = i % 2 ? '#8a6a72' : '#a47c70';
      for (let k = 0; k < 9; k++) { const u = k ? R() : 0, w = 1 - u * .75; stone(c, x + (R() - .5) * h * .9 * u, -17 + h * (1 - u) * .72 + (R() - .5) * 2, z + (R() - .5) * h * .9 * u, h * .34 * w + 1, h * .55 * w + 1.5, h * .34 * w + 1); } }
    // the golden tree: a twisted trunk, boughs, and clouds of leaves
    const T = [0, 0, -7.2], bark = '#6a4a26';
    bar([0, -.2, -7.2], [-.35, 2.0, -7.3], .75, .5, bark, 22); bar([-.35, 2.0, -7.3], [.1, 3.9, -7.1], .5, .34, bark, 22);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a), z = Math.cos(a); bar([x * .25, .5, -7.2 + z * .25], [x * 1.7, -.1, -7.2 + z * 1.7], .26, .04, bark, 22); }
    const tips = [[-3.0, 4.7, -7.4], [2.9, 4.5, -6.9], [-1.5, 6.0, -8.2], [1.6, 6.2, -7.8], [.1, 6.8, -6.8], [-2.2, 5.2, -6.0], [2.0, 5.4, -8.6]];
    for (const t of tips) bar([.0, 3.4 + R() * .6, -7.15], t, .24, .07, bark, 22);
    this.flush(scene, parts);
    const leaf = new THREE.PlaneGeometry(.22, .11), leaves = [], glow = ['#c98e14', '#a86a08', '#e0ac2c', '#8a5206'];
    for (const t of [...tips, [.1, 5.3, -7.3], [-1, 4.4, -6.8], [1.1, 4.6, -7.9]]) for (let i = 0; i < 420; i++) {
      const u = R() * TAU, v = Math.acos(2 * R() - 1), r = Math.pow(R(), .4) * 1.55;
      leaves.push(prep(flat(leaf.clone()).applyMatrix4(M4(t[0] + Math.sin(v) * Math.cos(u) * r * 1.25, t[1] + Math.cos(v) * r * .7, t[2] + Math.sin(v) * Math.sin(u) * r, R() * 6, R() * 3, R() * 3, 1)), glow[i % 4], 7));
    }
    const mat = celEnv(); mat.side = THREE.DoubleSide; const crown = new THREE.Mesh(mergeGeometries(leaves), mat); crown.frustumCulled = false; this.g.add(crown);
    // leaves coming down
    const n = 160, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) P.set([(R() - .5) * 16, R() * 6, -7 + (R() - .5) * 11], i * 3);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); this.fallT = { value: 0 };
    const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: this.fallT }, ...LIT_ADD, vertexShader: 'uniform float uT;void main(){vec3 p=position;p.y=mod(p.y-uT*.45,6.);p.x+=sin(uT*.9+position.z*3.)*.35;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=44./-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: 'void main(){vec2 q=gl_PointCoord-.5;q.y*=2.2;float a=smoothstep(.5,.2,length(q));gl_FragColor=vec4(vec3(1.,.74,.22)*a,a*.9);}' });
    pm.userData.effect = 1; this.drift = new THREE.Points(pg, pm); this.drift.frustumCulled = false; this.g.add(this.drift);
    // the sky of that evening, and the sea of clouds under it
    const sky = new THREE.Mesh(new THREE.SphereGeometry(56, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;${NOISE}
      void main(){ vec3 n=normalize(d);vec3 col=mix(vec3(1.,.72,.42),vec3(.36,.40,.62),smoothstep(0.,.55,n.y));vec3 s=normalize(vec3(.25,.16,-1.));col+=vec3(1.,.66,.28)*pow(max(dot(n,s),0.),18.)*.8;
        vec2 q=vec2(atan(n.x,-n.z)*1.8,n.y*7.);float c=smoothstep(.52,.75,fbm(q)*.65+fbm(q*2.6)*.35)*smoothstep(.02,.2,n.y);col=mix(col,vec3(1.,.82,.62),c*.55);
        float sea=smoothstep(.0,-.06,n.y);col=mix(col,mix(vec3(.98,.76,.58),vec3(.62,.48,.60),clamp(-n.y*3.,0.,1.))*(.86+.24*fbm(n.xz/(abs(n.y)+.08)*.9)),sea);
        gl_FragColor=vec4(col,1.);}` }));
    sky.frustumCulled = false; sky.renderOrder = -9; this.g.add(sky);
    enrich(this.g); this.g.visible = false;
    sky.material.fragmentShader = sky.material.fragmentShader.replace('vec4(skyDetail(', 'vec4(vec3(1.18,.92,.66)*skyDetail('); // an evening, not an overcast
  }
  flush(scene, parts) { this.g = new THREE.Group(); this.g.position.copy(AT); const m = new THREE.Mesh(mergeGeometries(parts), celEnv()); m.frustumCulled = false; m.layers.enable(1); this.g.add(m); scene.add(this.g); this.scene = scene; }
  /** on: this place and its light instead of the arena's */
  show(on, arena) {
    this.g.visible = on; if (!arena) return; arena.scene.visible = !on;
    if (on && !this.kept) { this.kept = [arena, arena.light]; arena.light = [GOLD]; } else if (!on && this.kept) { arena.light = this.kept[1]; this.kept = null; }
  }
  update(t) { this.fallT.value = t; }
  end() { if (this.kept) this.show(false, this.kept[0]); this.scene.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
}
