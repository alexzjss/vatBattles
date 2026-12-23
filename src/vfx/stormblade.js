// A katana made of lightning, worn over the hero's weapon: white core, a shell that flickers, no steel. Blue by default.
import * as THREE from 'three';
import { G } from '../render/cel.js';
/** curved four-sided blade along +y. w: half width across the edge (z), d: half thickness (x) */
function body(y0, y1, w, d, n = 22) {
  const P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (y1 - y0) * t, s = t < .8 ? 1 - t * .15 : .88 * Math.sqrt(Math.max(0, 1 - ((t - .8) / .2) ** 2)), c = -.035 * t * t; for (const [x, z] of [[d, 0], [0, w], [-d, 0], [0, -w]]) { P.push(x * s, y, z * s + c); U.push(t, z ? 1 : 0); } if (i < n) for (let q = 0; q < 4; q++) { const a = i * 4 + q, b = i * 4 + (q + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const VS = `varying vec2 v;uniform float k,uTime,wob;void main(){v=uv;vec3 p=position;p.y=mix(.1,p.y,k);p.x+=sin(p.y*41.+uTime*37.)*wob;p.z+=sin(p.y*29.-uTime*43.)*wob;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const mat = (fs, wob, o) => new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, uTime: G.uTime, wob: { value: wob } }, vertexShader: VS, fragmentShader: `varying vec2 v;uniform float k,uTime;void main(){${fs}}`, side: THREE.DoubleSide, ...o });
export class StormBlade {
  constructor(fig, { core: c = 'vec3(.08,.34,1.5),vec3(.55,1.15,2.1)', glow = 'vec3(.04,.24,1.15)', long = .3, wide = 1, solid = 0 } = {}) {
    const { y0, y1 } = this.of = fig.w, tip = y1 + long, add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }; this.k = 0; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; this.g.matrix = fig.rig.weapon.m;
    const core = mat(`gl_FragColor=vec4(mix(${c},1.-v.y),1.);`, .002), shell = mat(`float f=.6+.4*sin(v.x*46.-uTime*34.)*sin(v.x*17.+uTime*21.);gl_FragColor=vec4(${glow}*f*(1.-v.y*.6)*k,${solid ? '.62*k' : '1.'});`, .008, solid ? { transparent: true, depthWrite: false } : add);
    this.m = [new THREE.Mesh(body(y0 - .04, tip, .026 * wide, .011 * wide), core), new THREE.Mesh(body(y0 - .08, tip + .05, .075 * wide, .045 * wide), shell), new THREE.Mesh(body(-.2, y0 - .02, .016, .014, 8), core), new THREE.Mesh(body(-.23, y0, .04, .034, 8), shell)];
    for (const m of this.m) { m.frustumCulled = false; m.renderOrder = m.material === shell ? 13 : 0; this.g.add(m); } this.mats = [core, shell]; fig.group.add(this.g); this.show(0);
  }
  end() { this.g.removeFromParent(); for (const m of this.m) m.geometry.dispose(); for (const m of this.mats) m.dispose(); }
  show(k) { this.k = k; this.g.visible = k > .01; this.g.matrixWorldNeedsUpdate = true; for (const m of this.mats) m.uniforms.k.value = k; }
}
