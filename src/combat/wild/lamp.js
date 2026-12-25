// The blue lantern (Thomas). Within its light the place is as it was: what is gone comes back, and holds. Out of it, nothing.
// It hangs lit at his hip; used, it is set down where he stands, and stays; used again beside it, it is taken up.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, damp } from '../../core/math.js'; import { prep, celChar } from '../../render/cel.js'; import { prop } from '../../characters/props.js'; import { lights } from '../../vfx/vfx.js';
export const REACH = 6.5;
const BLUE = new THREE.Color(.20, .62, 1.5);
/** what was: seen only inside the light, cold, its edge a little brighter */
const past = U => new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
  vertexShader: 'attribute vec3 aColor; varying vec3 vC, vW, vN; void main(){ vC = aColor; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uLamp; uniform float uR; varying vec3 vC, vW, vN; void main(){ float d = distance(vW.xz, uLamp.xz); if (d > uR) discard; float l = .45 + .55 * max(dot(normalize(vN), normalize(vec3(.3, .9, .2))), 0.0); vec3 c = mix(vC, vec3(.22, .46, .80), .55) * l; c += vec3(.16, .42, .95) * smoothstep(uR - .7, uR, d); gl_FragColor = vec4(c, 1.0); }' });

export class Lamp {
  constructor(task) { this.T = task; this.g = task.g; this.U = { uLamp: { value: V(0, -999, 0) }, uR: { value: 0 } }; this.mat = past(this.U); this.down = null; this.on = false; this.at = V(); this.beat = 0; this.mesh = null; }
  /** a thing of the past, to be put in a zone's group */
  make(list) { const m = new THREE.Mesh(mergeGeometries(list.map(([geo, col]) => prep((geo.index ? geo.toNonIndexed() : geo), col, 0))), this.mat); m.frustumCulled = false; return m; }
  /** is (x, z) in the light? */
  lit(x, z) { return this.on && Math.hypot(x - this.at.x, z - this.at.z) < REACH - .3; }
  get carried() { const P = this.g.player; return P.id === 'thomas' && !!P.kit?.acc.includes('lampiao'); }
  /** set down, or taken up again from beside it */
  use() {
    const g = this.g, P = g.player;
    if (this.down) { if (Math.hypot(P.pos.x - this.down.x, P.pos.z - this.down.z) > 3.2) { this.T.tell('O lampião ficou lá atrás', '#9fc4ff'); g.audio.ui(2); return; } this.down = null; g.audio.tone(500, 900, .25, .1, 'sine'); }
    else { this.down = P.pos.clone().setY(0); g.audio.noise(.2, .35, 900, 500, { Q: 2 }); g.audio.tone(900, 500, .35, .1, 'sine'); }
  }
  /** the zone was left: it comes back to the hip */
  home() { this.down = null; if (this.mesh) this.mesh.removeFromParent(); this.on = false; this.U.uR.value = 0; }
  step(dt) {
    const g = this.g, P = g.player, A = g.arena, Z = A.zone, held = this.carried && !this.down, on = held || !!this.down;
    if (!this.mesh) { if (!on) { this.on = false; return; } const u = P.fig.u; this.mesh = new THREE.Mesh(prop('lantern').geo, celChar(u)); this.mesh.frustumCulled = false; }
    this.on = on; this.mesh.visible = on; if (!on) { this.U.uR.value = 0; return; } if (this.mesh.parent !== Z.group) Z.group.add(this.mesh);
    const floor = Z.height(0, 0);
    if (held) { const h = P.rig.world('thL', V()), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); this.at.set(P.pos.x, 0, P.pos.z); /* behind the left hip, clear of the hanging arm */ this.mesh.position.set(h.x + fz * .07 - fx * .21, h.y - .16 - Z.group.position.y, h.z - fx * .07 - fz * .21); this.mesh.rotation.y = P.yaw; this.mesh.scale.setScalar(1); }
    else { this.at.copy(this.down); this.mesh.position.set(this.down.x, Z.id === 'land' ? A.y(this.down.x, this.down.z) - Z.group.position.y : floor, this.down.z); this.mesh.scale.setScalar(1.6); this.mesh.position.y += .26; }
    this.U.uLamp.value.set(this.at.x, 0, this.at.z); this.U.uR.value = damp(this.U.uR.value, REACH, 6, dt);
    if ((this.beat -= dt) < 0) { this.beat = .15; const w = this.mesh.getWorldPosition(V()); w.y += .5; lights.flash(w, BLUE, held ? 5 : 8, .32, .42); }
  }
  dispose() { this.home(); this.mat.dispose(); this.mesh?.material.dispose(); }
}
