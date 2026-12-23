// The Frontier, first part: a stone bridge over a gorge in the mountains, at dusk. At its north end the mountain that holds Rhadamanthus, and behind it, adrift on the wind, the castle.
// The bridge is made of slabs that can fall. fit() keeps the hero on what is left of it; hole(k, seconds) drops a slab for a while; drop(n) lets whole stretches go for good.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box } from './arena.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js'; import { peaks } from './vista.js';
const S = '#4f4c6a', D = '#2e2b44', L = '#6b6784', DK = '#18162a', ROCK = '#151327', SNOW = '#4a527e', LAMP = '#ff8a22';
export const BRIDGE = { x: 6, z0: -12, z1: 14 }, T = 2; // slabs are 2 x 2
const NX = 6, NZ = 13;
/** a rough rock: a cone whose corners were knocked about, painted darker where it is steep */
export function crag(R, x, y, z, r, h, c = ROCK, snow = 0) {
  const g = new THREE.ConeGeometry(r, h, 13, 8), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(1) + p.getY(i).toFixed(1) + p.getZ(i).toFixed(1), q = m[k] ||= [R() - .5, R() - .5, R() - .5], t = .5 - p.getY(i) / h, w = r * .42 * t + .3; p.setXYZ(i, p.getX(i) + q[0] * w, p.getY(i) + q[1] * h * .11 * (t > .02), p.getZ(i) + q[2] * w); }
  const o = g.toNonIndexed(); o.computeVertexNormals(); prep(o.applyMatrix4(M4(x, y + h / 2, z, R() * 6)), c, 2); if (snow) { const N = o.attributes.normal, C = o.attributes.aColor, P = o.attributes.position, s = new THREE.Color(SNOW); for (let i = 0; i < N.count; i += 3) if (N.getY(i) > .36 && P.getY(i) > y + h * .55) for (let q = 0; q < 3; q++) C.setXYZ(i + q, s.r, s.g, s.b); } return o;
}
/** the castle that rides the wind (also seen from the road, roads/pilgrim.js): an island of rock, white towers with blue cones, and banners */
export function castle(R) {
  const g = [], W = '#e8e6f4', W2 = '#c9c5e2', B = '#4a6fd6', B2 = '#2f4a9e', GOLD = '#e8c464', WIN = '#ffe2a0';
  g.push(crag(R, 0, -22, 0, 17, 22, '#4a4670').applyMatrix4(M4(0, -22, 0, 0, Math.PI)));
  g.push(box(30, 2.2, 22, 0, 1, 0, W2), box(27, 7, 19, 0, 5.4, 0, W)); for (let i = -6; i <= 6; i++) { g.push(box(1.1, 1.1, .9, i * 2.1, 9.4, 9.6, W), box(1.1, 1.1, .9, i * 2.1, 9.4, -9.6, W)); }
  const tower = (x, z, r, h, y = 2) => { g.push(prep(new THREE.CylinderGeometry(r * .9, r, h, 12).toNonIndexed().translate(x, y + h / 2, z), W, 2), prep(new THREE.CylinderGeometry(r * 1.16, r * 1.16, .9, 12).toNonIndexed().translate(x, y + h, z), W2, 2), prep(new THREE.ConeGeometry(r * 1.28, r * 3.2, 12).toNonIndexed().translate(x, y + h + r * 1.9, z), r > 2.4 ? B2 : B, 2), prep(new THREE.OctahedronGeometry(r * .24).toNonIndexed().translate(x, y + h + r * 3.8, z), GOLD, 7)); for (let i = 0; i < 4; i++) g.push(box(.55, 1.5, .2, x, y + h * (.3 + i * .17), z + r * .93, WIN, 7)); };
  for (const [x, z, r, h] of [[-13, 8, 2.6, 15], [13, 8, 2.6, 15], [-13, -8, 2.2, 19], [13, -8, 2.2, 19], [0, -3, 4.2, 24], [-6.5, -1, 2.0, 18], [6.5, -1, 2.0, 18]]) tower(x, z, r, h);
  // the gate, with the two dragons of its doors
  g.push(box(7, 9, 2, 0, 6, 10, W2), box(4.2, 6.4, .5, 0, 4.7, 11.1, '#20183a'), box(1.9, 6.2, .3, -1.05, 4.6, 11.4, '#5a2f9e'), box(1.9, 6.2, .3, 1.05, 4.6, 11.4, '#2f8a58'));
  return g;
}
export class Pass extends Arena {
  build(scene) {
    this.R = 15; this.far = 26; this.dust = '#c4c0e0'; const mat = this.mat = celEnv(), R = rng(61), add = (g, sh = true) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    // ---- the deck: one instance per slab, so that any of them can go ----
    const slab = mergeGeometries([box(T - .03, .7, T - .03, 0, -.36, 0, S), box(T * .62, .03, T * .5, 0, .0, 0, '#5c5874'), box(T * .8, 1.5, T * .8, 0, -1.4, 0, DK)]);
    const im = this.deck = new THREE.InstancedMesh(slab, mat, NX * NZ); im.frustumCulled = false; im.layers.enable(1); scene.add(im);
    this.tiles = []; for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const x = (i - (NX - 1) / 2) * T, z = BRIDGE.z0 + T / 2 + k * T; this.tiles.push({ i, k, x, z, y: 0, v: 0, rx: 0, rz: 0, w: [R() * 2 - 1, R() * 2 - 1], gone: 0, back: 0, warn: 0, c: (i + k) % 2 ? 0 : 1 }); }
    { const c = new THREE.Color(); this.tiles.forEach((t, n) => im.setColorAt?.(n, c.setRGB(1, 1, 1))); }
    // the parapets and their lamps go with the outer slabs
    this.walls = []; const wall = mergeGeometries([box(.5, .8, T - .08, 0, .4, 0, D), box(.66, .16, T, 0, .86, 0, L)]), lamp = mergeGeometries([box(.66, 1.5, .66, 0, .75, 0, D), box(.86, .18, .86, 0, 1.56, 0, L), box(.34, .42, .34, 0, 1.86, 0, LAMP, 7), prep(new THREE.ConeGeometry(.4, .34, 4).rotateY(Math.PI / 4).toNonIndexed().translate(0, 2.24, 0), DK, 2)]);
    for (let k = 0; k < NZ; k++) for (const s of [-1, 1]) { const m = new THREE.Mesh(k % 4 === 1 ? lamp : wall, mat); m.frustumCulled = false; m.layers.enable(1); m.position.set(s * (BRIDGE.x + .27), 0, BRIDGE.z0 + T / 2 + k * T); scene.add(m); this.walls.push({ m, k, i: s < 0 ? 0 : NX - 1, broken: R() < .12 && k % 4 !== 1 }); }
    for (const w of this.walls) if (w.broken) w.m.scale.y = .35;
    // piers that go down into the dark
    { const g = []; for (const z of [-11, -1, 9]) { g.push(box(8, 60, 3, 0, -32, z, D), box(9.4, 1.2, 4, 0, -2.8, z, L)); for (let a = 0; a < 11; a++) { const u = Math.PI * a / 10; g.push(box(11, .8, 1.5, 0, -8 + Math.sin(u) * 4.6, z + 5 + Math.cos(u) * -3.6, a % 2 ? S : D, 0, 0, 0, Math.PI / 2 - u)); } } add(mergeGeometries(g)); }
    // the far end of the road, behind the hero: broken off
    { const g = []; for (let i = 0; i < 6; i++) g.push(box(1.9, 1.2, 4 + R() * 3, (i - 2.5) * 2, -1 - R() * .8, 19 + R() * 2, i % 2 ? S : D, 0, R() * .2 - .1)); g.push(crag(R, 0, -46, 34, 17, 46), crag(R, -15, -50, 30, 14, 40), crag(R, 16, -52, 28, 14, 44)); add(mergeGeometries(g), false); }
    // ---- the mountain that holds him: it parts when the court is over ----
    this.cliffs = [-1, 1].map(s => { const g = [crag(R, s * 10.5, -44, -27, 8, 46, ROCK), crag(R, s * 19, -48, -34, 14, 52, ROCK, 1), crag(R, s * 7.2, -42, -22, 5, 40.5, ROCK), crag(R, s * 27, -52, -22, 10, 57, ROCK, 1)]; return add(mergeGeometries(g), false); });
    { const g = [crag(R, 0, -52, -30, 12, 52.5, ROCK), crag(R, -4.5, -44, -20.5, 4.4, 42.5), crag(R, 4.5, -44, -20.5, 4.4, 42.5), crag(R, 0, -46, -18.5, 4, 43), crag(R, -8, -40, -18, 3.6, 41.5, ROCK, 1), crag(R, 8, -40, -18, 3.6, 41, ROCK, 1), crag(R, -2.6, -40, -16.6, 2.4, 38.6), crag(R, 2.4, -40, -16.8, 2.4, 39)]; this.seat = add(mergeGeometries(g), false); }
    add(mergeGeometries(peaks(7, { n: 24, d: 120, h: 58, c: '#0e0c22', snow: '#3a4270', y: -46 })), false); add(mergeGeometries(peaks(19, { n: 16, d: 78, h: 30, c: '#17142e', snow: '#4a5284', y: -44 })), false);
    // ---- the castle on the wind, far behind him ----
    this.castle = new THREE.Group(); const c = new THREE.Mesh(mergeGeometries(castle(rng(5))), mat); c.frustumCulled = false; this.castle.add(c); this.castle.position.set(20, 30, -92); scene.add(this.castle);
    // the road of wind that reaches it, hidden until the judge lets the hero pass
    this.way = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 40), this.wayM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, k: { value: 0 } }, vertexShader: `varying vec2 v;void main(){v=uv;float t=uv.y;vec3 p=vec3(mix(0.,20.,t*t)+(uv.x-.5)*mix(7.,11.,t),mix(.05,31.,smoothstep(0.,1.,t))+sin(t*3.14159)*5.,mix(-12.,-80.,t));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 v;uniform float uTime,k;${NOISE}void main(){float e=smoothstep(.5,.28,abs(v.x-.5));float n=fbm(vec2(v.x*5.,v.y*14.-uTime*1.6));float line=smoothstep(.06,.0,abs(fract(v.x*3.+n*.6)-.5)-.06);float a=e*(.20+.55*line*n+.25*smoothstep(.6,.9,n))*step(v.y,k)*smoothstep(0.,.05,v.y);gl_FragColor=vec4(vec3(.75,.92,1.)*a,1.);}` })); this.way.frustumCulled = false; this.way.renderOrder = 5; this.way.visible = false; scene.add(this.way);
    // clouds below
    { const m = new THREE.Mesh(new THREE.CircleGeometry(200, 48).rotateX(-Math.PI / 2).translate(0, -34, 0), new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime }, vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `varying vec3 w;uniform float uTime;${NOISE}void main(){float n=fbm(w.xz*.035+vec2(uTime*.04,uTime*.01)),m=fbm(w.xz*.09-vec2(uTime*.07,0.));float c=smoothstep(.42,.62,n*.7+m*.3);vec3 col=mix(vec3(.010,.008,.035),vec3(.055,.038,.12),c);col+=vec3(.75,.20,.03)*exp(-length(w.xz-vec2(0.,-26.))*.055)*(.4+c*.8);gl_FragColor=vec4(mix(col,vec3(.05,.035,.09),smoothstep(60.,180.,length(w.xz))),1.);}` })); m.frustumCulled = false; scene.add(m); }
    { const fire = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, k: { value: 1 } }, vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 v;uniform float uTime,k;${NOISE}void main(){vec2 p=vec2((v.x-.5)*2.,v.y);float n=fbm(vec2(p.x*5.,p.y*4.-uTime*1.1)),m=fbm(vec2(p.x*11.+4.,p.y*9.-uTime*2.0));float h=(1.-p.x*p.x)*(.62+.55*n);float f=smoothstep(h,h-.45,p.y)*smoothstep(1.,.6,abs(p.x));float t=smoothstep(h-.05,h-.3,p.y)*step(.52,m);vec3 c=mix(vec3(.55,.05,.02),vec3(1.0,.33,.03),f)+vec3(.9,.45,.06)*t*(1.-p.y);gl_FragColor=vec4(c*f*k*.85,1.);}` }); this.fire = fire; const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 17), fire); m.position.set(0, 4.5, -27.5); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); }
    this.sky(); this.wind(); this.phase = 0; this.t = 0; this.gust = 0; this.bolt = 0; this.floatK = 0; this.debris = []; this.tw = []; this.rub = []; this.cut = 0; this.open_ = 0; this.place();
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uBolt: { value: 0 }, uOpen: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase,uBolt,uOpen;${NOISE}void main(){vec3 n=normalize(d);float y=n.y,p=clamp(uPhase*.5,0.,1.);float b=floor((y+.06*fbm(n.xz*3.))*14.)/14.;
        vec3 lo=mix(vec3(.30,.075,.035),vec3(.36,.035,.025),p),mid=mix(vec3(.045,.035,.14),vec3(.085,.012,.07),p),hi=mix(vec3(.004,.005,.025),vec3(.010,.002,.018),p);vec3 col=mix(mix(lo,mid,smoothstep(-.10,.16,b)),hi,smoothstep(.14,.55,b));
        col=mix(col,mix(vec3(.55,.78,1.05),vec3(.16,.30,.72),smoothstep(.0,.6,b)),uOpen);
        vec2 s=vec2(atan(n.x,n.z)*22.,asin(clamp(y,-1.,1.))*22.),i=floor(s),f=fract(s)-.5;float h=h21(i);col+=smoothstep(.07,.02,length(f-(h22(i+3.)-.5)*.7))*step(.90,h)*smoothstep(.28,.55,y)*(1.-uOpen)*vec3(.7,.75,.9);
        vec3 e=normalize(vec3(.02,.40,-1.));float r=acos(clamp(dot(n,e),-1.,1.));vec3 mc=mix(vec3(1.05,.36,.14),vec3(1.2,.12,.08),p);col+=(1.-uOpen)*mc*exp(-max(r-.22,0.)*5.5)*.5;vec2 u=(n.xy-e.xy)*6.;col=mix(col,mc*(.75+.35*step(.5,fbm(u*1.7+4.))),smoothstep(.232,.226,r)*(1.-uOpen));
        vec2 q=n.xz/(max(y,0.)+.26);float c=fbm(q*vec2(.8,2.0)+vec2(uTime*.07,0.)),m=c*.6+fbm(q*vec2(1.8,4.4)-vec2(uTime*.12,0.)+c*2.2)*.4;float cl=smoothstep(.50,.515,m)*smoothstep(-.02,.1,y),cl2=smoothstep(.565,.58,m);
        vec3 lit=mix(vec3(.070,.055,.17),vec3(.12,.02,.09),p)+mc*exp(-r*3.2)*.45;vec3 drk=mix(vec3(.010,.010,.045),vec3(.025,.004,.03),p);col=mix(col,mix(mix(lit,drk,cl2),vec3(1.1,1.15,1.3),uOpen),cl*.93);
        col+=uBolt*vec3(.50,.35,1.05)*(.25+cl*.9);gl_FragColor=vec4(col,1.);}` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** what the wind carries past: petals of pale light. Takes the place of the embers of other arenas, whose size the game keeps in this.em */
  wind() { const n = 500, R = rng(13), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s[i] = R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); this.em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uH: { value: 700 } }, vertexShader: `attribute float s;uniform float uTime,uPhase,uH;varying float a;void main(){vec3 B=vec3(44.,18.,44.);vec3 p=position*B;p.x=mod(p.x+uTime*(3.+s*5.)*(1.+uPhase*.6),B.x)-B.x*.5;p.z-=B.z*.5;p.y=mod(p.y+uTime*(.5+s*1.4),18.)-4.;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=smoothstep(.8,3.,-m.z)*(.25+.5*s);gl_PointSize=clamp((.03+.05*s*s)*uH/-m.z,1.,12.);}`, fragmentShader: `varying float a;void main(){float r=length((gl_PointCoord-.5)*vec2(1.,2.6));gl_FragColor=vec4(mix(vec3(.45,.5,.9),vec3(1.4,.5,.1),step(.62,fract(a*7.3)))*smoothstep(.5,.2,r)*a,1.);}` }); const m = new THREE.Points(g, this.em); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); }
  // ---- the slabs ----
  /** writes the matrices of the slabs */
  place() { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V(1, 1, 1), p = V(); this.tiles.forEach((t, n) => { const shake = t.warn > 0 ? Math.sin(this.t * 60 + n) * .045 : 0; p.set(t.x + shake, t.y - .0, t.z); q.setFromEuler(e.set(t.rx, 0, t.rz)); this.deck.setMatrixAt(n, m.compose(p, q, t.y < -40 ? V(0, 0, 0) : s)); }); this.deck.instanceMatrix.needsUpdate = true; for (const w of this.walls) { const t = this.tiles[w.k * NX + w.i]; w.m.position.y = t.y; w.m.rotation.set(t.rx, 0, t.rz); w.m.visible = t.y > -40; } }
  tile(x, z) { const i = Math.floor((x + BRIDGE.x) / T), k = Math.floor((z - BRIDGE.z0) / T); return i < 0 || i >= NX || k < 0 || k >= NZ ? null : this.tiles[k * NX + i]; }
  /** what of the bridge still stands: [half width, north end, south end] */
  get bounds() { return [[BRIDGE.x, BRIDGE.z0, BRIDGE.z1], [BRIDGE.x, BRIDGE.z0, BRIDGE.z1 - 6], [BRIDGE.x - T, BRIDGE.z0, BRIDGE.z1 - 8]][this.cut]; }
  /** stretches that go for good: 1 the far end, 2 the sides too */
  drop(n, instant) {
    if (n <= this.cut) return; this.cut = n; const [hx, z0, z1] = this.bounds;
    for (const t of this.tiles) if (!t.gone && (Math.abs(t.x) > hx || t.z < z0 || t.z > z1)) { t.gone = 1; t.back = 0; t.warn = instant ? 0 : .5 + Math.abs(t.x) * .05 + Math.random() * .6; t.v = 0; if (instant) t.y = -60; }
    if (instant) this.place(); this.busy = 3;
  }
  /** one slab gives way under a warning, and comes back after a while */
  hole(t, warn, stay) { if (!t || t.gone) return false; t.gone = 2; t.warn = warn; t.back = stay; t.v = 0; this.busy = 1; return true; }
  /** is there nothing under this point */
  holeAt(p) { const t = this.tile(p.x, p.z); return !!t && t.gone && t.warn <= 0 && t.y < -.3; }
  mend() { this.cut = 0; for (const t of this.tiles) { t.gone = 0; t.back = 0; t.warn = 0; t.y = t.v = t.rx = t.rz = 0; } this.open_ = 0; this.way.visible = false; this.wayM.uniforms.k.value = 0; this.cliffs.forEach(c => c.position.set(0, 0, 0)); this.seat.position.set(0, 0, 0); this.skyM.uniforms.uOpen.value = 0; this.place(); }
  /** the court is over: the mountain parts and the wind builds a road to the castle */
  pass() { this.open_ = 1e-3; this.way.visible = true; }
  fit(A) { if (A.C?.big) return; const [hx, z0, z1] = this.bounds, p = A.pos; p.x = clamp(p.x, -hx + .35, hx - .35); p.z = clamp(p.z, z0 + .35, z1 - .35); }
  wall() { return false; }
  resetTower() { this.mend(); }
  thunder(v = .5) { this.bolt = Math.max(this.bolt, v); }
  setPhase(n, instant) { this.phase = this.target = n; G.uCrack.value = 0; if (instant) { G.uPhase.value = n; this.shadowDirty = true; } else { this.gust = 1; this.thunder(.9); lights.flash(V(0, 6, -10), '#a46bff', 30, 1, 1.4); } }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt), p1 = clamp(k), p2 = clamp(k - 1), o = this.skyM.uniforms.uOpen.value, Lp = (u, a, b, c, d) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(lerp(a[i], b[i], p1), c[i], p2), d[i], o))); G.uCrack.value = 0;
    Lp(G.uSunCol, [.70, .68, .92], [.76, .52, .72], [.80, .42, .62], [1.14, 1.10, 1.0]); Lp(G.uShade, [.15, .15, .36], [.18, .10, .28], [.20, .06, .20], [.40, .46, .66]); Lp(G.uDeep, [.055, .05, .17], [.08, .03, .12], [.10, .015, .07], [.22, .28, .48]); Lp(G.uRimCol, [2.0, .78, .30], [2.1, .46, .24], [2.2, .28, .30], [1.2, 1.5, 1.8]); Lp(G.uFogCol, [.050, .040, .11], [.072, .022, .075], [.095, .014, .035], [.55, .68, .92]);
    this.bolt = damp(this.bolt, 0, 6, dt); if (!this.open_ && Math.random() < dt * (.07 + P * .09)) { this.bolt = .7; this.onBolt?.(); } this.skyM.uniforms.uBolt.value = this.bolt; this.castle.position.y = 30 + Math.sin(this.t * .25) * 1.2; this.castle.rotation.y = -.22 + Math.sin(this.t * .11) * .05;
    if (this.fire) this.fire.uniforms.k.value = (1 + .12 * Math.sin(this.t * 3.1) + P * .25) * (1 - smooth(.5, 4, this.open_));
    if (this.open_) { this.open_ += dt; const u = smooth(.2, 4.5, this.open_); this.cliffs.forEach((c, i) => c.position.set((i ? 1 : -1) * u * 7, -u * 4, 0)); this.seat.position.y = -u * 26; this.wayM.uniforms.k.value = smooth(2.2, 5.5, this.open_) * 1.01; this.skyM.uniforms.uOpen.value = smooth(1.5, 5, this.open_); }
    let move = false; for (const t of this.tiles) {
      if (!t.gone) continue; if (t.warn > 0) { t.warn -= dt; move = true; if (t.warn <= 0) this.onFall?.(t); continue; }
      if (t.gone === 2 && (t.back -= dt) <= 0) { t.y = damp(t.y < -12 ? -12 : t.y, 0, 7, dt); t.rx = damp(t.rx, 0, 7, dt); t.rz = damp(t.rz, 0, 7, dt); move = true; if (t.y > -.02) { t.y = t.rx = t.rz = 0; t.gone = 0; } continue; }
      if (t.y > -60) { t.v -= 16 * dt; t.y += t.v * dt; t.rx += t.w[0] * dt; t.rz += t.w[1] * dt; move = true; } }
    if (move) this.place();
  }
}
