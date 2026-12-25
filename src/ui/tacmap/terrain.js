// The relief of the whole world as a quadtree of squares: coarse everywhere, finer where the eye comes near. Each square is made by a worker (worker.js).
import * as THREE from 'three'; import { WORLD } from '../../world/wild/globe.js'; import { WATER } from '../../world/wild/land.js'; import TileWorker from './worker.js?worker&inline';

const COLS = 8, ROWS = 4, DEPTH = 3, SW = (WORLD.x1 - WORLD.x0) / COLS, SH = (WORLD.z1 - WORLD.z0) / ROWS, KEEP = 110;
/** the sea as the worker paints it far from any coast */
export const SEA_COLOR = 0x1f2830;

const VERT = `varying vec2 v; varying vec2 wp; void main(){ v = uv; vec4 q = modelMatrix * vec4(position, 1.); wp = q.xz; gl_Position = projectionMatrix * viewMatrix * q; }`;
const FRAG = `uniform sampler2D map, seen; uniform float fog; uniform vec4 frame; varying vec2 v; varying vec2 wp;
void main(){ vec3 c = texture2D(map, v).rgb;
  if (fog > 0.) { float k = 1. - texture2D(seen, (wp - frame.xy) / frame.zw).r; float g = dot(c, vec3(.3, .59, .11)); c = mix(c, vec3(g) * vec3(.34, .38, .43), k * fog); }
  gl_FragColor = vec4(c, 1.); }`;

export class Terrain {
  constructor(lite) {
    this.M = lite ? 64 : 112; this.T = lite ? 256 : 384; this.group = new THREE.Group(); this.tiles = new Map(); this.queue = []; this.busy = 0; this.clock = 0;
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
    this.uniforms = { seen: { value: blank }, fog: { value: 0 }, frame: { value: new THREE.Vector4(WORLD.x0, WORLD.z0, WORLD.x1 - WORLD.x0, WORLD.z1 - WORLD.z0) } };
    this.workers = Array.from({ length: Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1)) }, () => { const w = new TileWorker(); w.job = null; w.onmessage = e => this.done(w, e.data); w.onerror = e => console.error(e.message || e); return w; });
    this.roots = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) this.roots.push(this.node(0, i, j));
    for (const n of this.roots) this.want(n, 0);
    this.index = this.indices(); this.uv = this.uvs();
  }
  node(level, i, j) { const key = `${level}:${i}:${j}`; let n = this.tiles.get(key); if (!n) { const w = SW / 2 ** level, h = SH / 2 ** level; n = { key, level, i, j, w, h, x0: WORLD.x0 + i * w, z0: WORLD.z0 + j * h, mesh: null, asked: false, used: 0, top: WATER }; this.tiles.set(key, n); } return n; }
  kids(n) { return n.kids ||= [0, 1, 2, 3].map(k => this.node(n.level + 1, n.i * 2 + (k & 1), n.j * 2 + (k >> 1))); }
  want(n, far) { if (n.mesh) return; n.far = far; if (!n.asked) { n.asked = true; this.queue.push(n); } }
  pump() {
    if (!this.queue.length) return; this.queue.sort((a, b) => a.level - b.level || a.far - b.far);
    for (const w of this.workers) { if (w.job || !this.queue.length) continue; const n = this.queue.shift(); w.job = n; this.busy++; w.postMessage({ key: n.key, x0: n.x0, z0: n.z0, w: n.w, h: n.h, M: this.M, T: this.T }); }
  }
  get ready() { return this.roots.every(n => n.mesh); }
  get progress() { return this.roots.filter(n => n.mesh).length / this.roots.length; }
  indices() {
    const M = this.M, side = M + 3, I = []; for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) { const a = j * side + i; I.push(a, a + side, a + 1, a + 1, a + side, a + side + 1); }
    return new THREE.BufferAttribute(new Uint32Array(I), 1);
  }
  uvs() {
    const M = this.M, T = this.T, side = M + 3, uv = new Float32Array(side * side * 2), at = i => (Math.max(0, Math.min(M, i - 1)) / M * (T - 1) + .5) / T;
    for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) { uv[(j * side + i) * 2] = at(i); uv[(j * side + i) * 2 + 1] = at(j); }
    return new THREE.BufferAttribute(uv, 2);
  }
  done(w, d) {
    const n = w.job; w.job = null; this.busy--; if (!n || this.dead) return;
    const M = this.M, side = M + 3, P = new Float32Array(side * side * 3); let top = WATER;
    // one ring more than the mesh, hung straight down: it hides the seams between squares of different fineness
    for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) { const a = Math.max(0, Math.min(M, i - 1)), b = Math.max(0, Math.min(M, j - 1)), q = (j * side + i) * 3, skirt = i === 0 || j === 0 || i === side - 1 || j === side - 1, y = d.heights[b * (M + 1) + a]; if (y > top) top = y; P[q] = n.x0 + a / M * n.w; P[q + 1] = y - WATER - (skirt ? n.w / 90 : 0); P[q + 2] = n.z0 + b / M * n.h; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', this.uv); g.setIndex(this.index);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(n.x0 + n.w / 2, (top - WATER) / 2, n.z0 + n.h / 2), Math.hypot(n.w, n.h) / 2 + (top - WATER) * 6);
    const tex = new THREE.DataTexture(d.rgba, this.T, this.T); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 8; tex.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, ...this.uniforms }, vertexShader: VERT, fragmentShader: FRAG });
    n.mesh = new THREE.Mesh(g, mat); n.mesh.visible = false; n.top = top; this.group.add(n.mesh); this.changed = true;
  }
  /** shows the squares fit for a camera at eye; scale: how much the heights are stretched */
  update(eye, scale) {
    this.clock++; this.group.scale.y = scale; for (const n of this.shown || []) if (n.mesh) n.mesh.visible = false; this.shown = [];
    const walk = n => {
      n.used = this.clock;
      if (n.level < DEPTH) {
        const dx = Math.max(n.x0 - eye.x, 0, eye.x - n.x0 - n.w), dz = Math.max(n.z0 - eye.z, 0, eye.z - n.z0 - n.h), d = Math.hypot(dx, dz, eye.y - (n.top - WATER) * scale);
        if (d < n.w * 1.25) { const K = this.kids(n); for (const k of K) { k.used = this.clock; this.want(k, d); } if (K.every(k => k.mesh)) return K.forEach(walk); }
      }
      if (n.mesh) { n.mesh.visible = true; this.shown.push(n); }
    };
    for (const n of this.roots) walk(n);
    // what is no longer looked at is not made, and the oldest of what was made is let go
    this.queue = this.queue.filter(n => n.level === 0 || n.used === this.clock || (n.asked = false));
    this.pump();
    const made = [...this.tiles.values()].filter(n => n.level && n.mesh);
    if (made.length > KEEP) for (const n of made.sort((a, b) => a.used - b.used).slice(0, made.length - KEEP)) if (n.used !== this.clock) this.free(n);
  }
  free(n) { this.group.remove(n.mesh); n.mesh.geometry.dispose(); n.mesh.material.uniforms.map.value.dispose(); n.mesh.material.dispose(); n.mesh = null; n.asked = false; }
}
