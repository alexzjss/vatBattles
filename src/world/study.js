// The headmaster's room, at the top of the school: a round study with a line of salt on the floor, a five-pointed star inside it and a candle on each point.
// The walls are drawn only while the camera is on the inner side of them (eye). torn(): the roof goes and the red rain comes in. perils(k): the walls fall away and the three dangers rise outside.
// The task (combat/headmaster.js) lights the candles and breaks the salt: candle(i, on), salt(on).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box } from './arena.js'; import { bit, cyl, ball, cone, bar, arch, turn, person, pools } from './kit.js'; import { owl } from './akademia.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js';
const WOOD = '#4e342e', DARK = '#34221f', TOP = '#6a4638', IRON = '#2a2832', GOLD = '#c9a250', PAPER = '#d8cfbc', STONE = '#6d687c', PALE = '#8b86a0', RED = '#6a1c2a', SALTC = '#f0f2fa';
export const R0 = 12.4, WALL = 13.4, SALT_R = 4.3, STAR_R = 3.85;
/** the five points of the star, the first one towards the desk */
export const CANDLES = [0, 1, 2, 3, 4].map(i => { const a = Math.PI + i / 5 * TAU; return V(Math.sin(a) * STAR_R, 0, Math.cos(a) * STAR_R); });
const SIDES = 16, W = 2 * WALL * Math.tan(Math.PI / SIDES) + .04, H = 6.6;
/** one face of the round room, standing on the circle at z = 0 and looking in (+z). kind: 0 books, 1 tall window, 2 door, 3 portrait */
function side(kind, R) {
  const g = [], bx = (...a) => g.push(box(...a)); bx(W, .9, .3, 0, .45, 0, DARK, 2); bx(W, .14, .42, 0, .97, .03, TOP, 2); bx(W, .5, .4, 0, H - .25, 0, DARK, 2); for (const s of [-1, 1]) bx(.34, H, .5, s * (W / 2 - .12), H / 2, .05, STONE, 0);
  if (kind === 1) { bx(.9, H - 1.4, .25, -W / 2 + .7, H / 2 + .2, 0, STONE, 0); bx(.9, H - 1.4, .25, W / 2 - .7, H / 2 + .2, 0, STONE, 0); bx(W, .7, .25, 0, H - .8, 0, STONE, 0); g.push(arch(2.3, 3.2, .34, 0, 1.0, .02, 0, PALE, 0, .24)); bx(.07, 4.1, .08, 0, 3.0, .02, IRON, 2); for (const y of [2.1, 3.2, 4.2]) bx(2.3, .06, .08, 0, y, .02, IRON, 2); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) bx(.16, 3.6 + R() * .8, .1, s * (1.35 + k * .15), 3.2 - k * .05, .2 + (k % 2) * .06, k % 2 ? RED : '#54141f', 2); }
  else { bx(W - .5, H - 1.5, .1, 0, H / 2 + .2, -.06, kind === 0 ? DARK : '#4a3038', 2); }
  if (kind === 0) for (let y = 0; y < 7; y++) { bx(W - .6, .08, .42, 0, 1.05 + y * .7, .14, WOOD, 2); if (y === 6) continue; let q = -W / 2 + .4; while (q < W / 2 - .45) { const b = .06 + R() * .08, h = .36 + R() * .2; if (R() < .12) { q += .2; continue; } bx(b, h, .26, q + b / 2, 1.1 + y * .7 + h / 2, .15, ['#6b3a34', '#3f5a52', '#7a6238', '#40406a', '#8a7a66'][R() * 5 | 0], 2, 0, R() < .1 ? .22 : 0); q += b + .012; } }
  if (kind === 2) { for (const s of [-1, 1]) { bx(1.15, 3.9, .2, s * .6, 1.95, .1, TOP, 2); for (const y of [1.0, 2.7]) bx(.8, 1.3, .06, s * .6, y, .22, WOOD, 2); g.push(ball(.07, s * .14, 1.9, .26, GOLD, 4, 8)); } g.push(arch(2.4, 3.9, .5, 0, 0, .1, 0, PALE, 0, .4)); }
  if (kind === 3) { bx(2.1, 2.8, .1, 0, 3.4, .06, GOLD, 4); bx(1.8, 2.5, .08, 0, 3.4, .12, '#2b2230', 2); g.push(ball(.34, 0, 3.95, .16, '#b9a090', 2, 10, .85, 1.1, .2), bit(new THREE.ConeGeometry(.66, 1.5, 4), '#15121c', 2, 0, 2.95, .16, 0, 0, 0, 1, 1, .12), bx_(.5, .1, .03, 0, 4.0, .2, '#c01c2a', 7)); for (const s of [-1, 1]) g.push(cyl(.08, .07, .34, s * 1.5, 2.9, .24, IRON, 4, 6), cyl(.05, .05, .2, s * 1.5, 3.24, .24, PAPER, 2, 6), cone(.04, .14, s * 1.5, 3.44, .24, '#ffc66e', 7, 6)); }
  return g;
}
const bx_ = (w, h, d, x, y, z, c, m) => box(w, h, d, x, y, z, c, m);
/** an iron candle stand on a point of the star; the flames are a mesh of their own */
function stand() { return [cyl(.30, .24, .07, 0, 0, 0, IRON, 4, 10), cyl(.045, .04, 1.05, 0, .07, 0, IRON, 4, 6), cyl(.17, .20, .05, 0, 1.1, 0, IRON, 4, 10), ...[[0, 0, .30], [.12, .02, .2], [-.1, -.07, .16]].map(([x, z, h]) => cyl(.042, .042, h, x, 1.15, z, PAPER, 2, 7))]; }
const flames = () => [[0, 0, .30], [.12, .02, .2], [-.1, -.07, .16]].flatMap(([x, z, h]) => [cone(.045, .17, x, 1.16 + h, z, '#ffb04a', 7, 6), cone(.022, .09, x, 1.17 + h, z, '#fff0c0', 7, 5)]);
/** a ring of salt, rough on both sides; gap: a part of it is scuffed away */
function pour(R, gap) { const n = 120, P = [], r = Array.from({ length: n }, () => [SALT_R + .10 + R() * .07, SALT_R - .08 - R() * .07]), at = (i, k) => { const a = i / n * TAU, q = r[i % n][k]; return [Math.sin(a) * q, .03, Math.cos(a) * q]; }; for (let i = 0; i < n; i++) { if (gap && (i < 14 || (i > 52 && i < 64) || (i > 88 && i < 96))) continue; P.push(...at(i, 1), ...at(i, 0), ...at(i + 1, 1), ...at(i + 1, 1), ...at(i, 0), ...at(i + 1, 0)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => +(i % 3 === 1)), 3)); return prep(g, SALTC, 5); }

/** a tower with pupils caged on its head, standing on y = -20 at x, z. bars: false leaves the cage open */
export function cageTower(x, z, R, bars = true) {
  const g = [cyl(3.4, 2.9, 30, x, -20, z, STONE, 0, 12), cyl(3.8, 3.8, .6, x, 9.6, z, PALE, 0, 12)]; if (bars) g.push(...cage(x, z)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .6 + R(); g.push(...person(x + Math.sin(a) * 1.8, 10.2, z + Math.cos(a) * 1.8, a, { c: '#2a3050', skin: '#c9a890', coat: '#2a3560', up: i % 2, s: 1.35 })); } for (let i = 0; i < 3; i++) g.push(box(.8, 1.6, .3, x + (x < 0 ? 2.9 : -2.9), -4 + i * 4.5, z + 1.2, '#ff2a3c', 7, x < 0 ? 1.1 : -1.1)); return g;
}
export function cage(x, z) { const g = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.push(bar(V(x + Math.sin(a) * 3.2, 10.2, z + Math.cos(a) * 3.2), V(x + Math.sin(a) * 2.4, 14.6, z + Math.cos(a) * 2.4), .14, .14, IRON, 2, 5)); } g.push(cone(3.4, 4.5, x, 14.6, z, '#3a4a6a', 2, 12)); return g; }
/** the Hands of the Last Judgement: two arms of iron holding a gate of lightning. [geometry, the sheet of light (a mesh)] */
export function judgementGate() {
  const g = [bit(new THREE.TorusGeometry(7, .7, 8, 40), '#3a2a5a', 2, 0, 17, -44), bit(new THREE.TorusGeometry(5.9, .18, 6, 40), '#c9a2ff', 7, 0, 17, -44)]; for (const s of [-1, 1]) { g.push(bar(V(s * 17, -14, -40), V(s * 11, 8, -43), 2.4, 1.8, '#2a2038', 2, 8), bar(V(s * 11, 8, -43), V(s * 7.4, 15, -44), 1.8, 1.3, '#2a2038', 2, 8)); for (let i = 0; i < 4; i++) g.push(bar(V(s * 7.4, 15 + i * .9, -44), V(s * (5.2 - i * .1), 13.6 + i * 2.4, -43.4), .55, .2, '#2a2038', 2, 6)); }
  const portal = new THREE.Mesh(new THREE.CircleGeometry(5.9, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: .5 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uTime,k;${NOISE}void main(){float r=length(v),a=atan(v.y,v.x);float n=fbm(vec2(a*3.+uTime*1.5+r*7.,r*5.-uTime*2.));float b=smoothstep(.015+.03*k,.0,abs(fbm(vec2(a*5.,r*3.-uTime*5.))-.5))*step(.15,r);vec3 c=mix(vec3(.06,.0,.14),vec3(.45,.12,.85),step(.62-.2*k,n));c=mix(c,vec3(1.3,1.1,1.8),max(b,step(.80-.2*k,n)));gl_FragColor=vec4(c,.95*smoothstep(1.,.95,r));}` })); portal.position.set(0, 17, -43.9); return [g, portal];
}
export class Study {
  constructor(scene) { this.scene = scene; this.build(scene); }
  build(scene) {
    this.R = R0; this.camR = 16; this.dust = '#b8a0a8'; this.bare = 1; this.phase = 0; this.t = 0; this.bolt = 0; this.k = 0; this.pk = 0;
    const mat = this.mat = celEnv(), R = rng(211), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (sh) m.layers.enable(1); scene.add(m); return m; };
    // the floor: rings of old planks, a red carpet round the middle, the stone of the tower outside the walls
    { const g = [prep(new THREE.CircleGeometry(WALL + .5, 64).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.03, 0), DARK, 2)]; for (let k = 0; k < 14; k++) { const r = .5 + k * .95, n = Math.max(6, Math.round(TAU * r / 1.7)); for (let i = 0; i < n; i++) { const a = (i + k * .37) / n * TAU; g.push(box(TAU * r / n - .04, .03, .92, Math.sin(a) * r, -.016, Math.cos(a) * r, ['#6e5148', '#7a5b50', '#664a43', '#745449'][R() * 4 | 0], 2, a)); } }
      for (const [r, w, c] of [[7.4, .7, RED], [7.02, .06, GOLD], [7.78, .06, GOLD]]) for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; g.push(box(TAU * r / 72 + .02, .01, w, Math.sin(a) * r, .004 + (w < .1 ? .003 : 0), Math.cos(a) * r, c, 2, a)); } add(g, false); }
    // the salt, and the star that lies inside it
    this.saltM = add([pour(rng(4))], false); this.gapM = add([pour(rng(4), 1)], false); this.gapM.visible = false;
    this.lines = CANDLES.map((p, i) => { const q = CANDLES[(i + 2) % 5], d = q.clone().sub(p), m = new THREE.Mesh(new THREE.PlaneGeometry(.11, d.length()).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4a2430' })); m.position.copy(p).addScaledVector(d, .5).setY(.022 + i * .001); m.rotation.y = Math.atan2(d.x, d.z); scene.add(m); return m; });
    this.candles = CANDLES.map(p => { const m = add(stand()); m.position.copy(p); const f = new THREE.Mesh(mergeGeometries(flames()), mat); f.position.copy(p); scene.add(f); const l = pools([[p.x, p.z, 1.3, [.30, .17, .05]]], .03); scene.add(l); return { m, f, l, on: true }; });
    // the walls, one mesh each so that the camera can see past
    this.walls = Array.from({ length: SIDES }, (_, i) => { const a = i / SIDES * TAU, kind = i === 0 ? 2 : i === 8 ? 3 : i % 4 === 2 ? 1 : i % 2 ? 0 : i % 4 ? 0 : 1, m = add(side(kind, R), false); m.position.set(Math.sin(a) * WALL, 0, Math.cos(a) * WALL); m.rotation.y = a + Math.PI; return { m, a, x: Math.sin(a), z: Math.cos(a) }; });
    // the desk under the portrait, and what a headmaster keeps
    { const g = []; const z = -10.6; g.push(box(3.6, .14, 1.5, 0, 1.02, z, TOP, 2), box(3.3, .9, 1.2, 0, .5, z, WOOD, 2), box(3.7, .06, 1.6, 0, .93, z, DARK, 2)); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.push(box(.8, .2, .04, s * 1.1, .24 + k * .27, z + .62, DARK, 2), ball(.035, s * 1.1, .24 + k * .27, z + .66, GOLD, 4, 6));
      g.push(box(.9, 1.9, .14, 0, 1.2, z - 1.25, DARK, 2), box(.8, .12, .8, 0, .6, z - .95, '#5a1c28', 2), bit(new THREE.TorusGeometry(.45, .07, 5, 16, Math.PI), GOLD, 4, 0, 2.15, z - 1.25));
      for (let i = 0; i < 9; i++) g.push(box(.3, .012, .4, -1.4 + R() * 2.8, 1.095 + i * .002, z + (R() - .5) * .9, PAPER, 2, R() * 6)); g.push(box(.5, .18, .36, -1.2, 1.18, z - .2, '#3f5a4c', 2, .3), box(.44, .14, .34, -1.18, 1.34, z - .2, '#6b3a34', 2, -.2), ball(.28, 1.25, 1.52, z - .15, '#4a6a8a', 2, 12), bit(new THREE.TorusGeometry(.34, .018, 5, 24), GOLD, 4, 1.25, 1.52, z - .15, 0, 0, .4), cyl(.16, .10, .14, 1.25, 1.09, z - .15, GOLD, 4, 8), ...owl(-2.4, 1.2, z + .1, .5, 1.2), cyl(.14, .06, 1.2, -2.4, 0, z + .1, WOOD, 2, 8));
      for (const [x, zz] of [[-6.4, -9.4], [6.4, -9.4]]) g.push(cyl(.35, .25, .12, x, 0, zz, IRON, 4, 10), cyl(.05, .05, 1.7, x, .1, zz, IRON, 4, 6), ball(.34, x, 2.0, zz, '#8a7a50', 2, 10), bit(new THREE.TorusGeometry(.44, .02, 5, 24), GOLD, 4, x, 2.0, zz, 0, 1.2, 0)); add(g); }
    // the roof: beams and boards that will not last
    { const g = [prep(new THREE.CircleGeometry(WALL + .2, SIDES).toNonIndexed().rotateX(Math.PI / 2).translate(0, H + .9, 0), '#2a1c24', 2)]; for (let i = 0; i < SIDES / 2; i++) { const a = i / SIDES * TAU; g.push(box(.3, .3, WALL * 2, 0, H + .7, 0, DARK, 2, a)); } g.push(cyl(.8, .8, .5, 0, H + .4, 0, DARK, 2, 8), bit(new THREE.TorusGeometry(1.6, .05, 4, 24), IRON, 4, 0, H - .2, 0, 0, Math.PI / 2)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(cyl(.04, .04, .22, Math.sin(a) * 1.6, H - .18, Math.cos(a) * 1.6, PAPER, 2, 5), cone(.035, .12, Math.sin(a) * 1.6, H + .05, Math.cos(a) * 1.6, '#ffb04a', 7, 5)); } g.push(bar(V(0, H + .4, 0), V(0, H - .2, 0), .03, .03, IRON, 4, 4)); this.roof = add(g, false); }
    add(pools([[0, -10, 3.4, [.20, .10, .04]], [-8, 5, 2.6, [.10, .05, .10]], [8, 5, 2.6, [.10, .05, .10]]]), false);
    this.sky(); this.rain(); this.perilScene(mat);
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uBolt: { value: 0 }, uRed: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}', fragmentShader: `varying vec3 d;uniform float uTime,uBolt,uRed;${NOISE}void main(){vec3 n=normalize(d);vec2 q=n.xz/(max(n.y,0.)+.3);float c=fbm(q*1.3+vec2(uTime*.05,uTime*.02)),m=c*.6+fbm(q*3.-vec2(uTime*.08,0.)+c*2.)*.4;vec3 a=mix(vec3(.030,.045,.11),vec3(.09,.012,.035),uRed),b=mix(vec3(.085,.11,.22),vec3(.26,.03,.06),uRed),col=mix(a,b,step(.48,m));col=mix(col,b*1.5,step(.60,m));vec3 e=normalize(vec3(-.3,.45,-1.));float r=acos(clamp(dot(n,e),-1.,1.));col=mix(col,mix(vec3(.9,.95,1.05),vec3(1.2,.25,.2),uRed),smoothstep(.10,.095,r));col+=exp(-max(r-.1,0.)*7.)*mix(vec3(.08,.1,.18),vec3(.25,.02,.04),uRed);col+=uBolt*vec3(1.,.3,.35)*(.25+step(.5,m)*.8);gl_FragColor=vec4(col,1.);}` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 28, 18), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** lines of blood that fall all round the camera once the roof is gone */
  rain() {
    const n = 1100, R = rng(5), P = new Float32Array(n * 6), S = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = R(), y = R(), z = R(); P.set([x, y, z, x, y, z], i * 6); S.set([0, 1], i * 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('e', new THREE.BufferAttribute(S, 1));
    this.rainM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: 0 } }, vertexShader: 'attribute float e;uniform float uTime;void main(){vec3 p=(position-.5)*vec3(34.,14.,34.);p.y=mod(position.y*14.-uTime*(11.+position.x*5.),14.)+e*.55;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(.85,.10,.16,.62*k);}' }); const m = this.rainL = new THREE.LineSegments(g, this.rainM); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; this.scene.add(m);
  }
  /** what rises outside when the walls fall: two towers with pupils caged in them, the gate of lightning, and the shape of the machine */
  perilScene(mat) {
    const P = this.peril = new THREE.Group(), R = rng(9); this.scene.add(P); P.visible = false; const add = g => { const m = new THREE.Mesh(mergeGeometries(g), mat); P.add(m); return m; };
    for (const [x, z] of [[-24, -14], [24, -16]]) add(cageTower(x, z, R));
    { const [g, portal] = judgementGate(); add(g); this.portal = portal; P.add(portal); }
    // the machine, still only a shape: cogs, shoulders, two eyes
    { const g = [], C = '#2b1640', E = '#d26cff', x = 0, z = -70; const cog = (r, cx, cy, n) => { g.push(bit(new THREE.CylinderGeometry(r * .8, r * .8, 2, 24).rotateX(Math.PI / 2), C, 2, cx, cy, z)); for (let i = 0; i < n; i++) { const a = i / n * TAU; g.push(bit(new THREE.BoxGeometry(r * .24, r * .34, 2), C, 2, cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9, z, 0, 0, a - Math.PI / 2)); } }; cog(13, x, 20, 16); cog(8, -17, 30, 12); cog(8, 17, 30, 12); g.push(box(14, 12, 6, x, 38, z, C, 2), box(9, 5, 2, x, 36.5, z + 3.6, '#190c28', 2)); for (const s of [-1, 1]) g.push(box(2.2, .9, .4, s * 2.4, 39.5, z + 4.8, E, 7), box(6, 24, 6, s * 24, 14, z, C, 2), bit(new THREE.DodecahedronGeometry(5.5), C, 2, s * 25, -2, z + 3)); this.machine = add(g); }
  }
  candle(i, on) { const c = this.candles[i]; c.on = on; c.f.visible = c.l.visible = on; this.lines[i].material.color.set(on ? '#c99a5a' : '#4a2430'); this.lines[(i + 3) % 5].material.color.set(on && this.candles[(i + 3) % 5].on ? '#c99a5a' : '#4a2430'); }
  salt(on) { this.saltM.visible = on; this.gapM.visible = !on; }
  torn(on) { this.open_ = on; this.roof.visible = !on; this.rainL.visible = on; }
  /** k: 0 the room, 1 the walls are gone and the three dangers stand outside */
  perils(k) { this.pk = k; this.peril.visible = k > 0; if (!k) return; const e = smooth(0, 1, k); this.peril.position.y = -26 * (1 - e); this.machine.position.y = -34 * (1 - smooth(.4, 1, k)); }
  inside(p, m = 0) { return Math.hypot(p.x, p.z) < R0 - m; }
  setPhase(n) { this.phase = this.target = n; this.shadowDirty = true; }
  resetTower() { this.torn(false); this.salt(true); this.perils(0); this.candles.forEach((_, i) => this.candle(i, true)); this.bolt = 0; }
  thunder(v = .5) { this.bolt = Math.max(this.bolt, v); }
  update(dt) {
    this.t += dt; const P = this.open_ ? 1 : 0, k = this.k = damp(this.k, P, 1.6, dt), p2 = clamp((this.phase || 0) - 1), Lp = (u, a, b) => u.value.setRGB(...[0, 1, 2].map(i => lerp(a[i], b[i], k)));
    G.uPhase.value = 0; G.uCrack.value = 0; Lp(G.uSunCol, [.94, .74, .60], [.82, .48, .58]); Lp(G.uShade, [.36, .23, .36], [.27, .13, .30]); Lp(G.uDeep, [.18, .10, .22], [.13, .05, .17]); Lp(G.uRimCol, [1.3, .8, .5], [1.7, .35, .55]); Lp(G.uFogCol, [.10, .060, .12], [.13, .030, .075]);
    this.bolt = damp(this.bolt, 0, 6, dt); if (this.open_ && Math.random() < dt * (.25 + p2 * .3)) this.bolt = .7; this.skyM.uniforms.uBolt.value = this.bolt; this.skyM.uniforms.uRed.value = damp(this.skyM.uniforms.uRed.value, this.open_ ? 1 : .15, 1.5, dt); this.rainM.uniforms.k.value = this.open_ ? 1 : 0;
    this.candles.forEach((c, i) => { if (c.on) { c.f.scale.y = 1 + .05 * Math.sin(this.t * 11 + i * 2.1) + .04 * Math.sin(this.t * 23 + i); c.f.position.y = 1.16 * (1 - c.f.scale.y); c.l.material.uniforms.k.value = .85 + .15 * Math.sin(this.t * 9 + i); } });
    const e = this.eye; for (const w of this.walls) w.m.visible = this.pk <= 0 && !(e && e.x * w.x + e.z * w.z > WALL - 1.6);
  }
}
