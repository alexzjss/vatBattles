// The Frontier, second part: the forecourt of the Castle of the Wind, on its island among the clouds. North: the great gate, a dragon of violet and a dragon of jade on its two leaves. open() swings them in.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box } from './arena.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js';
const W = '#e6e4f2', W2 = '#c3c0dc', D = '#8d8ab4', BLUE = '#3f62c4', BLUE2 = '#263f8c', GOLD = '#e2b64a', VIOLET = '#8a4be0', JADE = '#2fae74';
const R0 = 12.5, GZ = -15.5;
const cyl = (r0, r1, h, x, y, z, c, m = 2, n = 16) => prep(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
const cone = (r, h, x, y, z, c, n = 16) => prep(new THREE.ConeGeometry(r, h, n).toNonIndexed().translate(x, y + h / 2, z), c, 2);
/** the sky the castle rides on: day blue, clouds that stream past, and the same clouds below the island */
export function windSky(uniforms) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase, ...uniforms }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
    fragmentShader: `varying vec3 d;uniform float uTime,uPhase;${NOISE}void main(){vec3 n=normalize(d);float y=n.y,p=clamp(uPhase*.5,0.,1.);float b=floor((y+.05*fbm(n.xz*3.))*14.)/14.;
      vec3 col=mix(mix(vec3(.78,.90,1.05),vec3(.95,.55,.50),p),mix(vec3(.16,.34,.80),vec3(.20,.08,.30),p),smoothstep(-.05,.65,b));
      vec2 q=vec2(atan(n.x,n.z)*2.2,y*5.);float c=fbm(q*vec2(1.,2.2)+vec2(uTime*.07,0.)),m=c*.6+fbm(q*vec2(2.6,5.)+vec2(uTime*.13,0.)+c*2.)*.4;float cl=smoothstep(.52,.535,m),cl2=smoothstep(.60,.615,m);
      col=mix(col,mix(mix(vec3(1.08,1.06,1.12),vec3(1.05,.66,.60),p),mix(vec3(.62,.72,.98),vec3(.38,.16,.38),p),cl2),cl*mix(.95,.8,smoothstep(.2,.7,y)));gl_FragColor=vec4(col,1.);}` });
}
/** a dragon coiled on a leaf of the gate, built flat in x/y; s: which leaf */
function dragon(s, col, belly) {
  const g = [], pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 3.4; pts.push(V(s * (1.35 + Math.sin(a) * .95 * (1 - t * .25)), .9 + t * 5.1, .06 + Math.cos(a) * .07)); }
  const c = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < 60; i++) { const t = i / 60, p = c.getPointAt(t), r = .10 + .22 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .8); g.push(prep(new THREE.SphereGeometry(r, 8, 6).toNonIndexed().scale(1, 1, .6).translate(p.x, p.y, p.z), i % 4 < 3 ? col : belly, 2)); if (i % 3 === 0) g.push(prep(new THREE.ConeGeometry(r * .5, r * 1.6, 4).toNonIndexed().rotateZ(s * (.6 + Math.sin(i))).translate(p.x + s * r * .7, p.y + r * .6, p.z + .05), GOLD, 4)); }
  const h = pts[40]; g.push(prep(new THREE.SphereGeometry(.34, 10, 8).toNonIndexed().scale(1.2, .9, .7).translate(h.x - s * .1, h.y + .18, .14), col, 2), prep(new THREE.ConeGeometry(.2, .7, 5).toNonIndexed().rotateZ(s * Math.PI * .62).translate(h.x - s * .55, h.y + .12, .16), col, 2));
  for (const k of [-1, 1]) g.push(prep(new THREE.ConeGeometry(.07, .65, 4).toNonIndexed().rotateZ(-s * .5 + k * .25).translate(h.x + s * .18 + k * .08, h.y + .66, .12), GOLD, 4), prep(new THREE.SphereGeometry(.055, 6, 5).toNonIndexed().translate(h.x - s * .15 + k * .14, h.y + .28, .40), '#fff2a0', 7));
  return g;
}
export class Gate extends Arena {
  build(scene) {
    this.R = R0; this.far = 24; this.dust = '#dcdcf0'; const mat = this.mat = celEnv(), R = rng(91), add = (list, sh = true) => { const m = new THREE.Mesh(mergeGeometries(list), mat); m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    // the floor: a round court of pale stone with a rose of the winds
    { const g = [prep(new THREE.CircleGeometry(19, 64).toNonIndexed().rotateX(-Math.PI / 2), W2, 8)]; const ring = (r0, r1, y, c) => g.push(prep(new THREE.RingGeometry(r0, r1, 64).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0), c, 2));
      ring(R0 - .2, R0 + .3, .006, BLUE2); ring(8.0, 8.25, .006, BLUE); ring(3.0, 3.15, .008, GOLD); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, long = i % 4 === 0 ? 7.6 : i % 2 ? 3.0 : 5.0, s = new THREE.Shape(); s.moveTo(0, long); s.lineTo(.55, 1.0); s.lineTo(-.55, 1.0); s.closePath(); g.push(prep(new THREE.ShapeGeometry(s).toNonIndexed().rotateX(-Math.PI / 2).rotateY(a).translate(0, .008 + (i % 4 === 0 ? .002 : 0), 0), i % 4 === 0 ? BLUE : i % 2 ? GOLD : D, 2)); } add(g, false); }
    // the island: what carries it all
    add([prep(new THREE.CylinderGeometry(19, 15, 4, 40, 1, true).toNonIndexed().translate(0, -2, 0), D, 2), prep(new THREE.ConeGeometry(15, 24, 18, 6, true).toNonIndexed().rotateX(Math.PI).translate(0, -16, 0), '#5c5684', 2)], false);
    // the parapet of the court, with banners
    { const g = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; if (Math.cos(a) < -.82) continue; const x = Math.sin(a) * 17.4, z = Math.cos(a) * 17.4; g.push(box(2.0, .9, .6, x, .45, z, W, 0, a), box(.8, .6, .8, x, 1.15, z, W2, 0, a)); if (i % 6 === 3) { g.push(cyl(.09, .09, 6.4, x, .5, z, D), box(1.5, 3.2, .08, x + Math.cos(a) * .8, 5.1, z - Math.sin(a) * .8, i % 12 === 3 ? VIOLET : JADE, 2, a)); g.push(cone(.2, .5, x, 6.9, z, GOLD, 8)); } } add(g); }
    // the front of the castle
    { const g = []; g.push(box(7.6, 11, 3, -8.2, 5.5, GZ - 1.6, W), box(7.6, 11, 3, 8.2, 5.5, GZ - 1.6, W), box(24, 3.4, 3, 0, 12.2, GZ - 1.6, W), box(25, .6, 3.6, 0, 14.1, GZ - 1.6, W2)); for (let i = -7; i <= 7; i++) g.push(box(.9, .9, 1, i * 1.62, 14.85, GZ - .3, W));
      for (let k = 0; k < 15; k++) { const a = Math.PI * k / 14; g.push(box(1.2, .9, .7, Math.cos(a) * 4.9, 6.6 + Math.sin(a) * 4.0, GZ, k % 2 ? GOLD : W2, 0, 0, a + Math.PI / 2)); } for (const s of [-1, 1]) { g.push(box(1.1, 6.6, .8, s * 4.9, 3.3, GZ, W2)); const x = s * 14; g.push(cyl(3.4, 3.0, 20, x, 0, GZ - 1.5, W), cyl(3.6, 3.6, 1, x, 20, GZ - 1.5, W2), cone(4.2, 10, x, 21, GZ - 1.5, BLUE), prep(new THREE.OctahedronGeometry(.7).toNonIndexed().translate(x, 31.4, GZ - 1.5), GOLD, 7)); for (let i = 0; i < 4; i++) g.push(box(.7, 1.9, .2, x, 4 + i * 4.2, GZ + 1.75, '#ffe2a0', 7)); }
      for (const [x, z, r, h, c] of [[-7, -27, 2.6, 30, BLUE2], [6, -30, 3.2, 38, BLUE], [-18, -26, 2.0, 24, BLUE], [19, -28, 2.2, 27, BLUE2], [0, -36, 4.0, 48, BLUE]]) g.push(cyl(r, r * .9, h, x, 0, z, W2), cyl(r * 1.15, r * 1.15, .8, x, h, z, W), cone(r * 1.35, r * 3.6, x, h + .8, z, c)); add(g); }
    // the two leaves of the gate, each on its own hinge
    this.leaves = [-1, 1].map(s => { const hinge = new THREE.Group(); hinge.position.set(s * 4.2, 0, GZ); const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(-s * 4.2, 0); shape.lineTo(-s * 4.2, 10.4); shape.quadraticCurveTo(-s * 1.6, 9.6, 0, 6.8); shape.closePath(); const panel = prep(new THREE.ExtrudeGeometry(shape, { depth: .45, bevelEnabled: false }).toNonIndexed().translate(0, 0, -.3), '#262046', 5);
      const trim = [panel, box(.22, 6.8, .2, -s * .1, 3.4, .22, GOLD, 4), box(.22, 10.3, .2, -s * 4.1, 5.15, .22, GOLD, 4), box(4.2, .26, .2, -s * 2.1, .14, .22, GOLD, 4)]; for (const y of [.8, 6.2]) trim.push(box(3.8, .12, .14, -s * 2.1, y, .2, GOLD, 4));
      const d = dragon(-s, s < 0 ? VIOLET : JADE, s < 0 ? '#c9a0ff' : '#a6f0cc'); for (const q of d) q.translate(-s * .65, 0, .18); const m = new THREE.Mesh(mergeGeometries([...trim, ...d]), mat); m.frustumCulled = false; m.layers.enable(1); hinge.add(m); scene.add(hinge); return hinge; });
    // the hall behind the gate, seen when it opens
    add([box(8.4, .1, 8, 0, .02, GZ - 4, '#2a2050', 2), box(2.2, .12, 8, 0, .04, GZ - 4, '#8a1f34', 2), box(8.4, 11, .4, 0, 5.5, GZ - 7.6, '#1a1434', 5), box(1.6, 3.4, .2, 0, 4.4, GZ - 7.3, '#ffd890', 7)], false);
    // other islands adrift
    { const g = []; for (const [x, y, z, r] of [[-46, 6, -30, 8], [52, -4, -10, 10], [-38, -10, 34, 7], [34, 12, 44, 5], [-64, 18, -66, 9], [66, 22, -70, 7]]) { g.push(prep(new THREE.ConeGeometry(r, r * 1.6, 11, 4).toNonIndexed().rotateX(Math.PI).translate(x, y - r * .8, z), '#5c5684', 2), cyl(r, r, 1.2, x, y - .6, z, W2)); for (let i = 0; i < 4; i++) g.push(cyl(r * .12, r * .1, r * (.5 + R() * .7), x + (R() - .5) * r, y + .5, z + (R() - .5) * r, W)); } add(g, false); }
    this.skyM = windSky({}); const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
    this.wind(); this.phase = 0; this.t = 0; this.debris = []; this.tw = []; this.rub = []; this.floatK = 0; this.k = 0; this.want = 0;
  }
  /** ribbons of wind, carried past. Takes the place of the embers of other arenas, whose size the game keeps in this.em */
  wind() { const n = 420, R = rng(13), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s[i] = R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); this.em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, uH: { value: 700 } }, vertexShader: `attribute float s;uniform float uTime,uH;varying float a;void main(){vec3 B=vec3(48.,16.,48.);vec3 p=position*B;p.x=mod(p.x+uTime*(5.+s*7.),B.x)-B.x*.5;p.z-=B.z*.5;p.y+=sin(uTime*(.8+s)+s*30.)*.5;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=smoothstep(.8,3.,-m.z)*(.2+.4*s);gl_PointSize=clamp((.04+.07*s*s)*uH/-m.z,1.,16.);}`, fragmentShader: `varying float a;void main(){float r=length((gl_PointCoord-.5)*vec2(1.,5.));gl_FragColor=vec4(vec3(.9,.97,1.)*smoothstep(.5,.2,r)*a,1.);}` }); const m = new THREE.Points(g, this.em); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); }
  swing() { this.want = 1; }
  wall() { return false; }
  resetTower() { this.want = this.k = 0; this.leaves?.forEach(l => l.rotation.y = 0); }
  setPhase(n, instant) { this.phase = this.target = n; G.uCrack.value = 0; if (instant) { G.uPhase.value = n; this.shadowDirty = true; } }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt), p1 = clamp(k), Lp = (u, a, b) => u.value.setRGB(...[0, 1, 2].map(i => lerp(a[i], b[i], p1))); G.uCrack.value = 0;
    Lp(G.uSunCol, [1.16, 1.08, .96], [1.14, .72, .66]); Lp(G.uShade, [.46, .50, .74], [.40, .24, .44]); Lp(G.uDeep, [.28, .32, .56], [.20, .10, .26]); Lp(G.uRimCol, [1.3, 1.45, 1.7], [1.7, .8, .8]); Lp(G.uFogCol, [.60, .72, .96], [.46, .22, .34]);
    if (this.k !== this.want) { this.k = Math.min(this.want, this.k + dt * .35); const e = smooth(0, 1, this.k); this.leaves.forEach((l, i) => l.rotation.y = (i ? -1 : 1) * -e * 1.5); this.shadowDirty = true; }
  }
}
