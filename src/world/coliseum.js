// The Coliseum of battle 20: five round arenas of stone set in one sand floor, a wall of arches all round, stands full of people and a clear afternoon sky.
// The fight is always at the origin: ring(i) slides the whole building so that arena i sits under the fighters, with the box of the hosts behind the opponent (-z).
// cheer(k): the stands get up (0..1, it settles by itself). seats: where the nearest civilians stand (combat/coliseum.js puts real figures there).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, box } from './arena.js'; import { bit, cyl, ball, cone, arch } from './kit.js'; import { celEnv, prep, G } from '../render/cel.js'; import { V, rng, damp, TAU } from '../core/math.js';
const SAND = '#c9a474', SAND2 = '#b8915f', STONE = '#d6c3a2', PALE = '#ecdfc2', DARK = '#8f7658', SHADE = '#5f4c3c', INK = '#2a2028', GOLD = '#d8a640';
/** one colour for each arena, in the order they are fought in */
export const RINGS = ['#2fbf9a', '#c8423a', '#d8a22c', '#7a58c8', '#3a74c8'];
/** the radius of an arena, how far the arenas sit from the middle of the floor, and how far down the sand is */
export const RING_R = 10.5, SPREAD = 25, DROP = .7;
const WALL = 46, TIERS = 6, at = (a, r, y = 0) => V(Math.sin(a) * r, y, Math.cos(a) * r);
export const ringAt = i => at(Math.PI + i * TAU / 5, SPREAD);
/** a spectator seen from across the floor: body, head, hair and two arms that can go up */
function spectator(coat, skin, hair, up) {
  const L = [cyl(.26, .17, .62, 0, 0, 0, coat, 2, 6), ball(.15, 0, .80, 0, skin, 2, 6), ball(.16, 0, .85, -.03, hair, 2, 6, 1, .85, 1)];
  for (const s of [-1, 1]) L.push(bit(new THREE.CylinderGeometry(.05, .06, .44, 5), coat, 2, s * (up ? .30 : .25), up ? .76 : .36, .02, 0, 0, up ? -s * .42 : s * .12), ball(.06, s * (up ? .39 : .28), up ? .98 : .13, .03, skin, 2, 5));
  return mergeGeometries(L);
}
export class Coliseum extends Arena {
  build(scene) {
    this.R = RING_R; this.camR = 12.4; this.far = 12.4; this.bare = 1; this.storm = this.stormTo = 0; this.excite = 0; this.t = 0; this.phase = 0;
    const mat = this.mat = celEnv(), R = rng(41), W = this.world = new THREE.Group(); scene.add(W);
    const add = (g, sh = true) => { const m = new THREE.Mesh(mergeGeometries(g), mat); m.frustumCulled = false; if (sh) m.layers.enable(1); W.add(m); return m; };
    // the sand, raked in rings
    { const g = [prep(new THREE.CircleGeometry(WALL, 96).rotateX(-Math.PI / 2).translate(0, -DROP, 0).toNonIndexed(), SAND, 0)]; for (let r = 6; r < WALL; r += 5.5) g.push(prep(new THREE.RingGeometry(r, r + .22, 96).rotateX(-Math.PI / 2).translate(0, -DROP + .006, 0).toNonIndexed(), SAND2, 0)); for (let i = 0; i < 260; i++) { const a = R() * TAU, r = Math.sqrt(R()) * (WALL - 2), s = .05 + R() * .12; g.push(box(s * 1.6, s * .6, s, Math.sin(a) * r, -DROP + s * .2, Math.cos(a) * r, DARK, 0, R() * 6)); } add(g, false); }
    // the five arenas
    for (let i = 0; i < 5; i++) {
      const c = ringAt(i), col = RINGS[i], g = [], rim = RING_R + .9;
      g.push(prep(new THREE.CylinderGeometry(rim, rim + .25, DROP - .04, 56, 1, true).translate(c.x, -DROP / 2 - .02, c.z).toNonIndexed(), DARK, 0));
      const rs = [0, 1.5, 3.4, 5.6, 7.9, RING_R - .2, rim];
      for (let k = 1; k < rs.length; k++) { const n = k < 2 ? 8 : k < 4 ? 20 : 36; for (let q = 0; q < n; q++) g.push(prep(new THREE.RingGeometry(rs[k - 1], rs[k] - .045, k < 2 ? 1 : 2, 1, q / n * TAU + k * .13, TAU / n - .012 / k).rotateX(-Math.PI / 2).translate(c.x, 0, c.z).toNonIndexed(), k === 6 ? col : k === 1 ? PALE : (q + k) % 3 ? STONE : PALE, 0)); }
      g.push(prep(new THREE.CircleGeometry(rim, 56).rotateX(-Math.PI / 2).translate(c.x, -.012, c.z).toNonIndexed(), SHADE, 0));
      g.push(prep(new THREE.RingGeometry(2.35, 2.62, 48).rotateX(-Math.PI / 2).translate(c.x, .006, c.z).toNonIndexed(), col, 0), prep(new THREE.RingGeometry(RING_R - .55, RING_R - .35, 64).rotateX(-Math.PI / 2).translate(c.x, .006, c.z).toNonIndexed(), col, 0));
      add(g, false);
      // posts round the edge, each with a pennant of the arena
      const p = []; for (let q = 0; q < 8; q++) { const a = (q + .5) / 8 * TAU, x = c.x + Math.sin(a) * (rim + .35), z = c.z + Math.cos(a) * (rim + .35); p.push(cyl(.20, .17, .9, x, -DROP, z, STONE, 0, 8), cyl(.05, .04, 2.3, x, .2, z, SHADE, 2, 6), ball(.09, x, 2.56, z, GOLD, 4, 8), box(.04, .46, .70, x + Math.cos(a) * .36, 2.18, z - Math.sin(a) * .36, col, 0, a + Math.PI / 2)); } add(p);
      // steps up from the sand on two sides
      const s = []; for (const e of [0, Math.PI]) for (let k = 0; k < 3; k++) { const q = at(e, rim + .35 + k * .42); s.push(box(3.0 - k * .1, DROP - k * .22 - .06, .44, c.x + q.x, -DROP + (DROP - k * .22 - .06) / 2, c.z + q.z, k % 2 ? DARK : STONE)); } add(s, false);
    }
    // the wall of the floor, and the stands climbing away from it
    { const g = []; g.push(prep(new THREE.CylinderGeometry(WALL, WALL, 3.0, 96, 1, true).scale(-1, 1, 1).translate(0, -DROP + 1.5, 0).toNonIndexed(), DARK, 0), prep(new THREE.CylinderGeometry(WALL - .12, WALL - .12, .34, 96, 1, true).scale(-1, 1, 1).translate(0, -DROP + 2.85, 0).toNonIndexed(), PALE, 0));
      for (let i = 0; i < TIERS; i++) { const r0 = WALL + i * 2.3, y = -DROP + 3.0 + i * 1.35; g.push(prep(new THREE.RingGeometry(r0, r0 + 2.3, 96, 1).rotateX(-Math.PI / 2).translate(0, y, 0).toNonIndexed(), i % 2 ? STONE : PALE, 0), prep(new THREE.CylinderGeometry(r0 + 2.3, r0 + 2.3, 1.35, 96, 1, true).scale(-1, 1, 1).translate(0, y + .675, 0).toNonIndexed(), SHADE, 0)); }
      for (let q = 0; q < 24; q++) { const a = q / 24 * TAU, p = at(a, WALL - .05); g.push(box(1.1, 3.1, .5, p.x, -DROP + 1.55, p.z, STONE, 0, a), box(1.45, .28, .7, p.x, -DROP + 3.2, p.z, PALE, 0, a)); if (q % 2) { const b = at(a + TAU / 48, WALL - .3); g.push(box(1.5, 2.0, .08, b.x, -DROP + 1.7, b.z, RINGS[(q >> 1) % 5], 0, a + TAU / 48), box(1.7, .12, .16, b.x, -DROP + 2.75, b.z, GOLD, 4, a + TAU / 48)); } }
      add(g, false); }
    // the crown: two floors of arches, with velaria stretched between masts
    { const g = [], top = -DROP + 3.0 + TIERS * 1.35, r = WALL + TIERS * 2.3 + .6, n = 44; for (let f = 0; f < 2; f++) for (let q = 0; q < n; q++) { const a = (q + f * .5) / n * TAU, p = at(a, r + f * .5); g.push(arch(TAU * r / n - 2.1, 2.4, 1.1, p.x, top + f * 4.6, p.z, a, f ? PALE : STONE, 0, 1.02)); }
      for (let f = 0; f < 2; f++) g.push(prep(new THREE.CylinderGeometry(r + f * .5 + .9, r + f * .5 + .9, .5, 96, 1, true).scale(-1, 1, 1).translate(0, top + 4.5 + f * 4.6, 0).toNonIndexed(), DARK, 0));
      for (let q = 0; q < 22; q++) { const a = q / 22 * TAU, p = at(a, r + .9); g.push(cyl(.16, .10, 5.5, p.x, top + 9, p.z, SHADE, 2, 6), box(.06, 1.0, 1.9, p.x - Math.sin(a) * .1, top + 13.7, p.z - Math.cos(a) * .1, RINGS[q % 5], 0, a)); }
      add(g, false); }
    // the box of the hosts, over the far side from the first arena
    { const g = [], a = Math.PI, p = at(a, WALL - .2), y = -DROP + 3.0; g.push(box(9, .5, 3.0, p.x, y + .1, p.z, PALE), box(9.4, .2, 3.4, p.x, y + 4.0, p.z - .1, '#b8323c', 0), box(9.4, .5, .12, p.x, y + 3.75, p.z + 1.6, GOLD, 4)); for (const s of [-1, 1]) for (const e of [1.4, -1.0]) g.push(cyl(.17, .15, 3.6, p.x + s * 4.3, y + .3, p.z + e, PALE, 0, 10)); g.push(box(8.6, .9, .14, p.x, y + .75, p.z + 1.45, '#8f2a38', 0), box(8.8, .12, .2, p.x, y + 1.24, p.z + 1.45, GOLD, 4));
      for (const x of [-1.6, 0, 1.6]) g.push(box(.9, 1.9, .2, p.x + x, y + 1.3, p.z - .9, x ? DARK : GOLD, x ? 0 : 4), box(.9, .2, .8, p.x + x, y + .8, p.z - .5, DARK)); add(g); }
    // the crowd: a few thousand is what it looks like, a few hundred is what it costs
    { const coats = ['#8a4a44', '#4e6272', '#8d7d62', '#5a4664', '#3f7a68', '#b06a3a', '#d8d0c0', '#3a4a7a'], skins = ['#e2b594', '#b98260', '#8a5a40', '#f0cbae'], hairs = ['#2a1c18', '#5a3a24', '#8a8078', '#c9a05e']; this.crowd = [];
      const spots = []; for (let i = 0; i < TIERS; i++) { const r = WALL + i * 2.3 + 1.2, n = Math.floor(TAU * r / 1.5); for (let q = 0; q < n; q++) { if (R() < .16) continue; const a = (q + R() * .4) / n * TAU; if (Math.abs(a - Math.PI) < .12 && i < 3) continue; spots.push({ a, r: r + (R() - .5) * .5, y: -DROP + 3.0 + i * 1.35, k: R(), s: .95 + R() * .2 }); } }
      for (let v = 0; v < 8; v++) { const mine = spots.filter((_, i) => i % 8 === v), pose = [0, 1].map(up => { const m = new THREE.InstancedMesh(spectator(coats[v], skins[v % 4], hairs[(v >> 1) % 4], up), mat, mine.length); m.frustumCulled = false; W.add(m); return m; }); this.crowd.push({ mine, pose }); } this.o = new THREE.Object3D(); this.place(); }
    this.sky(scene);
  }
  /** up in their seats or down, each at their own moment */
  place() {
    const o = this.o, t = this.t, e = this.excite;
    for (const { mine, pose } of this.crowd) { mine.forEach((p, i) => { const up = e > .12 + p.k * .7, hop = up ? Math.abs(Math.sin(t * (6 + p.k * 3) + p.k * 20)) * .34 * e : Math.sin(t * 1.3 + p.k * 30) * .015; o.position.set(Math.sin(p.a) * p.r, p.y + hop, Math.cos(p.a) * p.r); o.rotation.set(0, p.a + Math.PI, up ? Math.sin(t * 5 + p.k * 9) * .06 : 0); for (let q = 0; q < 2; q++) { o.scale.setScalar(!!q === up ? p.s : 0); o.updateMatrix(); pose[q].setMatrixAt(i, o.matrix); } }); for (const m of pose) m.instanceMatrix.needsUpdate = true; }
  }
  sky(scene) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uStorm: this.cloud = { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}', fragmentShader: `varying vec3 d;uniform float uTime,uStorm;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.93,.72,.52),vec3(.20,.42,.74),smoothstep(0.,.55,y));vec2 q=v.xz/(y+.22);float f=fb(q*1.7+vec2(uTime*.006,0.));c=mix(c,vec3(.86,.70,.64),smoothstep(.56,.575,f)*.9);c=mix(c,vec3(1.12,1.0,.86),smoothstep(.66,.675,f));float s=dot(v,normalize(vec3(-.62,.50,.42)));c+=vec3(1.2,.95,.6)*(smoothstep(.9985,.9990,s)+pow(max(s,0.),60.)*.25);c=mix(c,c*vec3(.20,.13,.20)+vec3(.09,.01,.03)*smoothstep(.55,.75,f),uStorm);gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
  }
  /** arena i under the fighters, turned so that the middle of the floor is at their left and the hosts are behind the opponent */
  ring(i) { const a = i * TAU / 5, c = ringAt(i).applyAxisAngle(V(0, 1, 0), -a); this.world.rotation.y = -a; this.world.position.set(-c.x, 0, -c.z); this.ringI = i; this.shadowDirty = true; }
  /** a point of the whole floor, in the coordinates of the fight */
  local(p) { return p.clone().applyAxisAngle(V(0, 1, 0), this.world.rotation.y).add(this.world.position); }
  cheer(k = 1) { this.excite = Math.max(this.excite, k); }
  inside(p, m = .7) { return Math.hypot(p.x, p.z) < this.R - m; }
  wall() { return false; } collapse() { } props() { return []; } stomp() { }
  clampIn(p, m = .7) { const r = Math.hypot(p.x, p.z), l = this.R - m; if (r > l) { p.x *= l / r; p.z *= l / r; } return p; }
  fit(A) { if (!A.passing) this.clampIn(A.pos); }
  setPhase(n) { this.phase = n; }
  resetTower() { this.excite = 0; this.storm = this.stormTo = 0; if (this.world && this.ringI === undefined) this.ring(0); }
  update(dt) {
    this.t += dt; this.excite = damp(this.excite, 0, .55, dt); this.place(); G.uPhase.value = 0; G.uCrack.value = 0;
    this.storm = damp(this.storm, this.stormTo, 1.4, dt); if (this.cloud) this.cloud.value = this.storm; const k = this.storm, set = (u, a, b) => u.value.setRGB(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); set(G.uSunCol, [1.06, .93, .74], [.66, .46, .52]); set(G.uShade, [.48, .40, .50], [.24, .17, .30]); set(G.uDeep, [.24, .19, .30], [.10, .06, .15]); set(G.uRimCol, [1.5, 1.1, .7], [1.9, .45, .45]); set(G.uFogCol, [.78, .62, .50], [.16, .07, .11]); G.uFog.value.set(34, 140, .6);
  }
}
/** the parasol of the referee: a shaft along +y from the hand, eight panels of red and cream */
export function parasol() {
  const mat = celEnv(), L = [cyl(.014, .014, 1.12, 0, -.14, 0, SHADE, 2, 6), ball(.03, 0, -.15, 0, GOLD, 4, 8), cone(.028, .12, 0, 1.0, 0, GOLD, 4, 6)];
  for (let i = 0; i < 8; i++) { const panel = (r, y, c, m) => prep(new THREE.ConeGeometry(r, .24, 2, 1, true, i / 8 * TAU, TAU / 8).translate(0, y, 0).toNonIndexed(), c, m); L.push(panel(.66, .90, i % 2 ? PALE : '#b8323c', 0), panel(.645, .885, i % 2 ? DARK : '#6a1a28', 0).scale(-1, 1, 1)); const a = (i + .5) / 8 * TAU; L.push(ball(.018, Math.sin(a) * .62, .775, Math.cos(a) * .62, GOLD, 4, 5)); }
  const m = new THREE.Mesh(mergeGeometries(L), mat); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.layers.enable(1); return m;
}

/** where the water lies once the jars have burst, in the coordinates of the fight: [x, z, radius] */
export const PUDDLES = [[-4.6, 3.4, 2.1], [4.9, 2.2, 1.8], [.4, -.4, 2.3], [-5.0, -3.6, 1.9], [4.0, -5.0, 2.0], [1.6, 6.4, 1.8]];
/** the four water jars at the edge of the arena */
export const JARS = [-2.4, -.75, .8, 2.45].map(a => at(a, RING_R - .15));
export function jar() {
  const L = [cyl(.20, .34, .30, 0, 0, 0, '#a8623a', 0, 12), cyl(.34, .36, .24, 0, .30, 0, '#b86e42', 0, 12), cyl(.36, .16, .30, 0, .54, 0, '#a8623a', 0, 12), cyl(.14, .18, .10, 0, .84, 0, '#8a4a2c', 0, 10), cyl(.345, .345, .05, 0, .42, 0, '#e8d0a0', 0, 12), ball(.13, 0, .93, 0, '#6ac0e8', 4, 8, 1, .35, 1)];
  const m = new THREE.Mesh(mergeGeometries(L), celEnv()); m.frustumCulled = false; m.layers.enable(1); return m;
}
const FLAT = 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/** a sheet of water on the stone, one unit across its radius. grow: how far it has spread; warn: red creeping in; zap: the current is in it */
export function puddle() {
  const u = { uTime: G.uTime, grow: { value: 0 }, warn: { value: 0 }, zap: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(1.12, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: FLAT, fragmentShader: `varying vec2 v;uniform float uTime,grow,warn,zap;
    void main(){float a=atan(v.y,v.x),r=length(v)/(1.+.07*sin(a*3.+1.)+.05*sin(a*7.));float R=grow;if(r>R)discard;
    float w=sin(r*16.-uTime*3.)*sin(a*5.+uTime);vec3 c=mix(vec3(.16,.42,.66),vec3(.38,.70,.92),step(.55,w));c=mix(c,vec3(.86,.96,1.),step(R-.07,r));
    float ring=step(.5,fract(r*3.-uTime*2.4));c=mix(c,vec3(.75,.06,.12)+vec3(.5,.1,.1)*ring,warn*(.55+.45*ring));
    float arc=step(.93,sin(a*9.+uTime*31.+sin(r*14.-uTime*23.)*3.));c=mix(c,vec3(2.6,.5,.5),zap*max(arc,.45));
    gl_FragColor=vec4(c,.62+.3*max(warn,zap));}` }));
  m.renderOrder = 3; m.frustumCulled = false; m.userData.u = u; return m;
}
/** the Domain Spell: a ring of signs on the floor and a dome of blue light that closes. k: how far it has risen; bright: a flare */
export function domain() {
  const g = new THREE.Group(), u = { uTime: G.uTime, k: { value: 0 }, bright: { value: 0 } }, mat = (vs, fs, side) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side, uniforms: u, vertexShader: vs, fragmentShader: fs });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.35, 72).rotateX(-Math.PI / 2).translate(0, .06, 0), mat(FLAT, `varying vec2 v;uniform float uTime,k,bright;
    void main(){float r=length(v),a=atan(v.y,v.x);float l=smoothstep(.02,0.,abs(r-1.))+smoothstep(.014,0.,abs(r-1.28))+smoothstep(.012,0.,abs(r-.62));
    float sig=step(.62,sin(a*24.+uTime*.8)*sin((r-1.14)*38.+a*6.))*step(1.04,r)*step(r,1.24);float star=smoothstep(.016,0.,abs(r-.82*cos(.5236)/cos(mod(a-uTime*.5,1.0472)-.5236)));
    float f=(l+sig*.8+star+.10*step(r,1.))*step(r,k*1.36);gl_FragColor=vec4(vec3(.16,.50,1.5)*f*(1.+bright*2.),1.);}`, THREE.FrontSide));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, TAU, 0, Math.PI / 2), mat('varying vec3 p;varying float f;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));gl_Position=projectionMatrix*q;}', `varying vec3 p;varying float f;uniform float uTime,k,bright;
    void main(){if(p.y>k*1.02)discard;float a=atan(p.x,p.z);vec2 q=vec2(a*5.73,p.y*9.-uTime*.6);q.x+=step(1.,mod(q.y,2.))*.5;float cell=step(.90,max(abs(fract(q.x)-.5),abs(fract(q.y)-.5))*2.);
    float rim=pow(1.-f,2.2);float c=rim*.9+cell*.35+smoothstep(.05,0.,abs(p.y-k))*1.4;gl_FragColor=vec4(vec3(.12,.42,1.25)*(c+.05)*(1.+bright*2.5),1.);}`, THREE.DoubleSide));
  g.add(floor, dome); g.userData = { u, floor, dome }; floor.frustumCulled = dome.frustumCulled = false; floor.renderOrder = 4; dome.renderOrder = 6; return g;
}
