// The same room, minutes later: walls on fire, the furniture thrown aside, and a ceiling that comes down piece by piece until the night looks in.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box } from './arena.js'; import { Parlor, ROOM, tongues } from './parlor.js'; import { Woods } from './woods.js'; import { celEnv } from '../render/cel.js'; import { V, rng, damp } from '../core/math.js'; import { twister } from './vista.js';
const NX = 5, NZ = 7;
export class Blaze extends Parlor {
  get spots() { return 0; }
  build(scene) {
    super.build(scene); Woods.prototype.sky.call(this); const R = rng(12), mat = celEnv(), w = ROOM.x * 2 / NX, d = ROOM.z * 2 / NZ; this.lantern.visible = this.moon_.visible = false; scene.add(twister(9, -44, 46, 1));
    /** the ceiling, in pieces that can fall one at a time */
    this.tiles = Array.from({ length: NX * NZ }, (_, i) => { const x = (i % NX + .5) * w - ROOM.x, z = (Math.floor(i / NX) + .5) * d - ROOM.z, g = []; for (let k = 0; k < 5; k++) g.push(box(w / 5 - .02, .07, d + (R() - .5) * .1, (k + .5) * w / 5 - w / 2, (R() - .5) * .03, 0, ['#453a40', '#3c3238', '#4d4046'][R() * 3 | 0], 2)); g.push(box(w, .16, .16, 0, .10, (R() - .5) * d * .6, '#2c2024', 2)); if (R() < .6) g.push(box(.03 + R() * .04, .02, .3 + R() * .9, (R() - .5) * w * .9, -.05, (R() - .5) * d * .6, R() < .3 ? '#e0702a' : '#a8381a', 7, R() < .5 ? 0 : 1.4)); const m = new THREE.Mesh(mergeGeometries(g), mat); m.position.set(x, ROOM.h, z); scene.add(m); return { m, x, z, up: true, i }; });
    // the curtains, the books and the top of the walls burn too
    { const L = [], q = rng(31), X = ROOM.x - .42, Z = ROOM.z - .5; for (const s of [-1, 1]) for (const z of [-6, 0, 6]) for (const o of [-1.1, 1.1]) L.push([s * X, 1.5 + q() * .5, z + o, Math.PI / 2, .42, 2.3 + q() * .9, 0]); for (const x of [-3.4, 3.4]) for (const y of [.8, 2.1, 3.4]) L.push([x + (q() - .5), y, -Z, 0, .5 + q() * .3, 1.0 + q() * .5, 0]); for (let i = 0; i < 12; i++) L.push([(q() * 2 - 1) * X, 3.2, i % 2 ? Z : -Z, 0, .5, 1.7, 0]); this.high = tongues(L); this.high.visible = true; this.high.material.uniforms.k.value = 1; scene.add(this.high); }
    // moonlight through a hole
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.7, ROOM.h + 3, 26, 1, true).translate(0, (ROOM.h + 3) / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(vec3(.045,.065,.115)*k*(.35+.65*v.y),1.);}' })); this.shaft.renderOrder = 5; scene.add(this.shaft); this.moon = 0; this.built = 1; this.resetTower();
  }
  setPhase(n, instant) { if (!this.built) return super.setPhase(2, true); this.stage = n; super.setPhase(2, instant); }
  resetTower() { super.resetTower(); this.lamps.forEach(m => { m.visible = false; }); this.setPhase(0, true); this.on = 0; this.k = 0; this.fire = 1; this.moon = 0; this.salts.forEach(s => { s.hp = 0; s.k = 0; }); this.tiles?.forEach(t => { t.up = true; t.m.position.set(t.x, ROOM.h, t.z); t.m.rotation.set(0, 0, 0); }); }
  /** the piece of ceiling over a place, if it is still there; otherwise the nearest one */
  props() { return [...super.props().filter(m => !this.lamps.includes(m) && m !== this.lantern), ...this.tiles.flatMap(t => t.m ? [t.m] : []), this.flames]; }
  over(p) { return this.tiles.filter(t => t.up).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; }
  update(dt) {
    super.update(dt); this.roof.visible = false; const e = this.eye; for (const t of this.tiles) t.m.visible = t.up && (!e || e.y < ROOM.h - .05); this.flames.material.uniforms.k.value = 1; this.shaft.material.uniforms.k.value = damp(this.shaft.material.uniforms.k.value, this.moon, 2, dt); this.shaft.visible = this.shaft.material.uniforms.k.value > .01;
  }
}
