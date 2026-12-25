// I04, the Hand of Destiny: a sphere of blue energy grows, draws in stones, swords and amulets like a black hole, and shrinks into the tiny thing itself: a cut blue stone.
// gema() is that thing; MaoDoDestino is the whole event.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus } from './kit.js'; import { Esfera, Fios } from './efeitos.js'; import { G, lights } from '../../render/cel.js'; import { V, rand, clamp, smooth, TAU } from '../../core/math.js';

/** a cut stone: a flat table, a crown of facets, a long point below. Its own shading: every facet one tone, a few catching the light */
function cut() {
  const P = [], n = 8, ring = (r, y, o = 0) => Array.from({ length: n }, (_, i) => { const a = (i + o) / n * TAU; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const table = ring(.0125, .0115), mid = ring(.0200, .0070, .5), girdle = ring(.0245, 0), tri = (a, b, c) => P.push(...a, ...b, ...c);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri([0, .0115, 0], table[i], table[j]); tri(table[i], mid[i], table[j]); tri(table[i], girdle[i], mid[i]); tri(mid[i], girdle[i], girdle[j]); tri(mid[i], girdle[j], table[j]); tri(girdle[i], [0, -.0235, 0], girdle[j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
const stoneMat = () => new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uKey: G.uKey }, vertexShader: `varying vec3 w,o;void main(){o=position;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader: `varying vec3 w,o;uniform vec3 uKey;uniform float uTime;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),e=normalize(cameraPosition-w);if(dot(n,e)<0.)n=-n;vec3 r=reflect(-e,n);
float f=pow(1.-max(0.,dot(n,e)),2.),d=max(0.,dot(n,uKey)),band=.5+.5*sin(r.x*9.+r.y*13.+r.z*7.+o.y*260.+uTime*.6);
vec3 c=mix(vec3(.005,.05,.16),vec3(.03,.30,.62),band);c+=vec3(.25,.70,1.)*smoothstep(.72,.98,band)*.7+vec3(.5,.8,1.)*f*.55+vec3(.9,.97,1.)*(pow(max(0.,dot(r,uKey)),18.)*1.6+d*.08);gl_FragColor=vec4(c,1.);}` });
/** the tiny item. About 5 cm across; pointed end down */
export function gema() { const p = new Peca(null, { w: { y0: -.024, y1: .012 } }), m = new THREE.Mesh(cut(), stoneMat()); m.frustumCulled = false; p.body.add(m); p.mesh = m; return p; }

// what it swallows
const rock = seed => { const g = new THREE.DodecahedronGeometry(1, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .34 * Math.sin(p.getX(i) * 7 + seed) * Math.cos(p.getZ(i) * 5 + seed * 2); p.setXYZ(i, p.getX(i) * k * 1.2, p.getY(i) * k * .8, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
const sword = () => build([[box(.012, .52, .055), '#a7adba', 4, T(0, .20, 0)], [new THREE.ConeGeometry(.028, .09, 4), '#a7adba', 4, T(0, .505, 0, 0, Math.PI / 2, 0, [.3, 1, 1])], [box(.030, .030, .17), '#6e5a30', 4, T(0, -.072, 0)], [cyl(.016, .016, .15, 8), '#2a1a12', 0, T(0, -.16, 0)], [ball(.026), '#6e5a30', 4, T(0, -.25, 0)]]);
const charm = () => build([[torus(.07, .017, 6, 18), '#8a7440', 4], [new THREE.OctahedronGeometry(.052), '#8d2a3a', 4, T(0, 0, 0, 0, 0, 0, [1, 1.2, .6])], [torus(.022, .007, 5, 10), '#8a7440', 4, T(0, .095, 0)]]);

export class MaoDoDestino {
  /** at: where the sphere is born. size: its radius at the peak. after it, `gema` stays there, turning (take it with gema.naPalma) */
  constructor(scene, { at = V(0, 1.4, 0), size = .75 } = {}) {
    this.scene = scene; this.at = at.clone(); this.size = size; this.t = 0; this.done = false; this.orb = new Esfera(scene); this.fios = new Fios(scene, { n: 30, halo: '#1668ff', core: '#bfe6ff', reach: size * 3.6, turns: 1.5 }); this.gema = gema(); this.gema.group.visible = false; scene.add(this.gema.group);
    const geos = [sword(), charm(), ...[1, 4, 9].map(s => build([[rock(s), '#6f6660', 2, T(0, 0, 0, 0, 0, 0, [.09, .09, .09])]]))];
    this.junk = Array.from({ length: 26 }, (_, i) => { const p = new Peca(geos[i % 5 === 0 ? 0 : i % 7 === 3 ? 1 : 2 + i % 3]), a = rand(TAU), r = rand(1.8, 3.8); scene.add(p.group); return { p, a, r, y: i % 3 ? rand(-1.3, -.6) : rand(-.3, .9), wait: i * .075 + rand(0, .25), spin: V(rand(-4, 4), rand(-4, 4), rand(-4, 4)), rot: V(rand(TAU), rand(TAU), rand(TAU)), k: rand(.7, 1.25) }; });
    this.update(0);
  }
  /** seconds: grows to 1.2, swallows to 4.2, collapses to 5.0 */
  update(dt) {
    const t = this.t += dt, grow = smooth(0, 1, t / 1.2), close = smooth(0, 1, (t - 4.2) / .8), R = this.size * grow * (1 - close) * (1 + .03 * Math.sin(t * 17));
    this.orb.set(this.at, Math.max(.001, R), t < 5 ? 1 : 0); this.fios.update(dt, this.at, t > .3 && t < 4.4 ? clamp((t - .3) * 2) : 0, 1 - close * .9);
    for (const j of this.junk) {
      const u = clamp((t - .5 - j.wait) / 1.5), g = j.p.group; if (u >= 1 || t > 5) { g.visible = false; continue; } g.visible = true;
      const e = u * u * u, r = j.r * (1 - e), a = j.a + e * 5.5 + Math.min(u * 2, 1) * .15, lift = smooth(0, 1, u * 3);
      g.position.set(this.at.x + Math.sin(a) * r, Math.max(.05, this.at.y + (j.y + lift * .35) * (1 - e)), this.at.z + Math.cos(a) * r);
      g.rotation.set(j.rot.x + j.spin.x * e, j.rot.y + j.spin.y * e, j.rot.z + j.spin.z * e); const near = clamp(r / (R + .15)); g.scale.setScalar(Math.max(.001, j.k * near)); // swallowed: it shrinks to nothing at the skin
    }
    const g = this.gema; if (t > 4.7) { const k = smooth(0, 1, (t - 4.7) / .5); g.group.visible = true; if (!g.hand) { g.group.position.copy(this.at); g.group.position.y += .025 * Math.sin(t * 2.2); g.group.rotation.set(.22, t * 1.4, 0); g.group.scale.setScalar(k * (1 + (1 - k) * 2)); } g.update(dt); }
    if (t < 5 && (this.glow = (this.glow || 0) - dt) < 0 && grow > .2) { this.glow = .1; lights.flash(this.at, '#2a7cff', 7 * grow * (1 - close) + 1, .25, 3.5); }
    if (!this.flashed && t > 4.95) { this.flashed = 1; lights.flash(this.at, '#9fd8ff', 9, .5, 3); }
    if (t > 5.3) this.done = true;
  }
  dispose() { this.orb.dispose(); this.fios.dispose(); if (!this.gema.hand) this.gema.dispose(); /* taken, it is his */ for (const j of this.junk) j.p.dispose(); }
}
