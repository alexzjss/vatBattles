// Akademia: the courtyard of the castle-school on top of its hill, at night. A river goes all the way round the foot of the hill and owls go round the towers.
// North: the school, its great door and its clock window. West: the old pavilion. East: the stadium. South: the stair down to the bridge. Four stone serpents hold the corners of the yard (statues): the hooded ones come out of them.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box, rock } from './arena.js'; import { Bridge } from './bridge.js'; import { bit, cyl, ball, cone, bar, arch, turn, pools, stones } from './kit.js'; import { coil, flock, peaks } from './vista.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, damp, TAU } from '../core/math.js';
export const S = '#7b7689', D = '#565269', L = '#9d97a8', DK = '#2a2638', ROOF = '#3a4a6a', ROOF2 = '#2c3854', GOLD = '#c9a250', WARM = '#ffc66e', WOOD = '#4a3830', GRASS = '#33423a', ROCK = ['#4a465c', '#57526a', '#3e3a50'];
export const R0 = 13.6, RF = 15, RIVER = -17;
/** where the four serpents sit */
export const STATUES = [1, 3, 5, 7].map(i => V(Math.sin(i * Math.PI / 4) * 12.9, 0, Math.cos(i * Math.PI / 4) * 12.9));

/** an owl that sits still and watches: looks along +z, then turned */
export const owl = (x, y, z, ry = 0, s = 1) => turn([ball(.17, 0, .19, 0, '#8a6e52', 2, 10, .95, 1.25, .9), ball(.13, 0, .17, .07, '#c9b394', 2, 8, .85, 1.2, .7), ball(.135, 0, .45, .01, '#94785a', 2, 10, 1.1, .92, .9), ...[-1, 1].flatMap(e => [ball(.052, e * .058, .465, .105, '#e8dcc4', 2, 8, 1, 1, .4), ball(.028, e * .058, .465, .128, '#ffb62e', 7, 6), ball(.012, e * .058, .465, .150, '#140c08', 2, 5), cone(.032, .12, e * .085, .53, .01, '#6a5040', 2, 4), ball(.10, e * .13, .20, -.02, '#6f5844', 2, 8, .4, 1.3, 1)]), cone(.022, .06, 0, .395, .135, '#d8a040', 2, 4)], x, z, ry, y, s);
/** a stone serpent wound round its post, mouth open towards the middle of the yard */
export function statue(x, z, ry = Math.atan2(-x, -z)) { return [box(1.7, .35, 1.7, x, .17, z, D, 0, ry), box(1.35, .5, 1.35, x, .6, z, S, 0, ry), box(1.55, .14, 1.55, x, .92, z, L, 0, ry), cyl(.30, .24, 1.9, x, .95, z, D, 0, 10), ball(.26, x, 2.98, z, L, 0, 9), ...coil(x, z, .46, .17, 1.05, 2.75, 2.2, 1, '#7f9d8e', '#2dff88', ry - 2.2 * TAU)]; }
/** a tall window with a round head; lit ones glow */
const window_ = (x, y, z, w, h, lit, ry = 0) => turn([box(w + .24, h + .1, .14, 0, 0, 0, L, 0), box(w, h, .08, 0, 0, .06, lit ? WARM : '#171426', lit ? 7 : 2), cyl(w / 2, w / 2, .10, 0, 0, 0, lit ? WARM : '#171426', 2, 12), box(.07, h, .1, 0, 0, .11, DK, 2), box(w, .07, .1, 0, h * .12, .11, DK, 2), box(w + .4, .16, .34, 0, -h / 2 - .1, .06, L, 0)], x, z, ry, y);
const spire = (x, y, z, r, h) => [cone(r * 1.22, h, x, y, z, ROOF, 2, 10), cone(r * 1.34, h * .12, x, y - h * .02, z, ROOF2, 2, 10), cyl(.06, .02, h * .22, x, y + h * .96, z, GOLD, 4, 5), ball(.14, x, y + h * 1.18, z, GOLD, 7, 6)];
export function tower(R, x, z, r, h, y = 0) { const g = [cyl(r * 1.08, r, h + 6, x, y - 6, z, S, 0, 12), cyl(r * 1.2, r * 1.2, .4, x, y + h * .6, z, L, 0, 12), cyl(r * 1.04, r * 1.22, .7, x, y + h - .5, z, D, 0, 12), cyl(r * 1.22, r * 1.22, .3, x, y + h + .2, z, L, 0, 12), ...spire(x, y + h + .45, z, r, r * 2.6)]; for (let i = 0; i < Math.round(h / 3.2); i++) { const a = Math.atan2(-x, -z) + (i % 2 ? .45 : -.4), q = r * 1.05; g.push(...window_(x + Math.sin(a) * q, y + 2 + i * 3, z + Math.cos(a) * q, .42, .9, R() < .5, a)); } return g; }
/** the school: the hall with its great door, two wings, the clock window above, towers at every corner */
export function school(R) {
  const g = [], z = -24;
  g.push(box(13, 13, 5, 0, 6.5, z - 1, S), box(13.6, .5, 5.6, 0, 9.4, z - 1, L), box(13.6, .6, 5.6, 0, 13.2, z - 1, L));
  { const s = new THREE.Shape(); s.moveTo(-7, 0); s.lineTo(7, 0); s.lineTo(0, 6.4); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: 5.4, bevelEnabled: false }).toNonIndexed().translate(0, 13.3, z - 3.7); q.computeVertexNormals(); g.push(prep(q, ROOF, 2)); }
  // the great door, lit from inside, and the steps down to the yard
  g.push(arch(3.6, 3.6, 1.1, 0, .9, z + 1.6, 0, L, 0, .8), box(3.6, 3.6, .2, 0, 2.7, z + 1.45, WARM, 7), cyl(1.8, 1.8, .2, 0, 4.5, z + 1.4, WARM, 7, 20)); for (const s of [-1, 1]) g.push(box(1.55, 4.4, .24, s * 2.35, 3.1, z + 2.1, WOOD, 2, s * 1.05), box(.9, 11, 1.2, s * 3.5, 5.5, z + 1.7, D, 0), ...spire(s * 3.5, 11.1, z + 1.7, .45, 1.8));
  for (let i = 0; i < 6; i++) g.push(box(8.6 - i * .5, .16, .9, 0, .08 + i * .15, z + 5.6 - i * .6, i % 2 ? L : S));
  // the round window of the clock: a five-pointed star in the glass
  g.push(bit(new THREE.TorusGeometry(1.75, .22, 6, 32), L, 0, 0, 10.9, z + 1.55), bit(new THREE.CircleGeometry(1.7, 32), '#ffdc9a', 7, 0, 10.9, z + 1.52)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = (i + 2) / 5 * TAU, P = q => V(Math.sin(q) * 1.62, 10.9 + Math.cos(q) * 1.62, z + 1.64); g.push(bar(P(a), P(b), .05, .05, DK, 2, 4)); }
  for (const x of [-4.6, 4.6]) for (const y of [3.2, 7.2, 11.2]) g.push(...window_(x, y, z + 1.55, .9, 2.0, R() < .6));
  for (const s of [-1, 1]) { // the wings
    g.push(box(11, 8, 4, s * 12, 4, z, S), box(11.4, .4, 4.4, s * 12, 4.4, z, L), box(11.4, .5, 4.5, s * 12, 8.1, z, L));
    { const q = new THREE.CylinderGeometry(2.7, 2.7, 11, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, .9, 1).toNonIndexed().translate(s * 12, 9.55, z); q.computeVertexNormals(); g.push(prep(q, ROOF2, 2)); }
    for (let i = 0; i < 4; i++) { const x = s * (8.2 + i * 2.5); g.push(...window_(x, 2.4, z + 2.05, .85, 1.7, R() < .45), ...window_(x, 6.2, z + 2.05, .85, 1.7, R() < .55), box(.45, 8, .6, x + s * 1.25, 4, z + 2.1, D)); }
    g.push(...tower(R, s * 7.6, z + .6, 1.35, 16), ...tower(R, s * 18.4, z + .4, 1.8, 12)); }
  g.push(...tower(R, -3, z - 8, 2.2, 23), ...tower(R, 8, z - 11, 1.7, 19), ...tower(R, -13, z - 9, 1.5, 15), ...tower(R, 16, z - 8, 1.3, 13));
  return g;
}
/** the old pavilion to the west: a row of columns that still hold half a roof */
function pavilion(R) { const g = []; for (let i = 0; i < 7; i++) { const z = -9 + i * 3, x = -19.5, broken = i === 4; g.push(box(1.1, .4, 1.1, x, .2, z, D), cyl(.34, .3, broken ? 1.8 : 4.4, x, .4, z, L, 0, 10), box(1.1, .35, 1.1, x, broken ? 2.3 : 4.95, z, D), cyl(.34, .3, i > 4 ? 2.6 : 4.4, x - 3.4, .4, z, S, 0, 10)); if (i < 3 || i > 5) g.push(box(5, .4, 3.05, x - 1.7, 5.35, z, D), box(5.6, .35, 3.0, x - 1.7, 5.7, z, ROOF2, 2, 0, .05)); if (i < 6 && i !== 3 && i !== 4) g.push(arch(2.3, .2, .5, x, 3.4, z + 1.5, Math.PI / 2, S, 0, .3)); }
  g.push(box(.8, 2.4, 20, -24.6, 1.2, 0, D)); return g; }
/** the stadium down the east side of the hill: an oval of steps and its lamps, mostly dark */
function stadium(R) { const g = [], cx = 52, cz = -4, y = -9; for (let k = 0; k < 5; k++) { const rx = 11 + k * 1.6, rz = 15 + k * 1.8, n = 40; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cx + Math.sin(a) * rx, z = cz + Math.cos(a) * rz; g.push(box(TAU * (rx + rz) / 2 / n * 1.04, 1.2 + k * 1.1, 1.7, x, y + (1.2 + k * 1.1) / 2 - 1, z, k % 2 ? S : D, 2, Math.atan2(Math.sin(a) * rz, Math.cos(a) * rx))); } } g.push(cyl(11, 11, .3, cx, y - 1, cz, '#2c4a38', 2, 32)); for (const [dx, dz] of [[-15, -18], [15, -18], [-15, 18], [15, 18]]) g.push(cyl(.3, .18, 15, cx + dx, y - 2, cz + dz, DK, 2, 6), box(2.4, 1.1, .5, cx + dx, y + 13.4, cz + dz, R() < .5 ? '#cfe0ff' : DK, R() < .5 ? 7 : 2, Math.atan2(-dx, -dz))); return g; }
/** the hill itself: grass and then bare rock, down to the water. gap: the side where it falls straight (south-east) */
function hill(R) {
  const n = 80, rows = [[RF, -.05], [18, -.5], [23, -2.2], [29, -5.5], [34, -10], [38, -13.5], [46, RIVER - .6]], P = [], H = {}, at = (i, k) => H[(i % n) + '_' + k] ||= (() => { const a = (i % n) / n * TAU, [r, y] = rows[k], j = k && k < rows.length - 1 ? (R() - .5) * 1.8 : 0, cliff = Math.max(0, Math.cos(a - .8)) ** 6; return V(Math.sin(a) * (r + j - cliff * (r - RF) * .55), y + (k > 2 ? (R() - .5) * 1.4 : 0) - cliff * (k === 2 ? 4 : k === 3 ? 6 : 0), Math.cos(a) * (r + j - cliff * (r - RF) * .55)); })();
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) { const a = at(i, k), b = at(i + 1, k), c = at(i, k + 1), d = at(i + 1, k + 1); P.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(p => p.toArray()), 3)); g.computeVertexNormals(); prep(g, GRASS, 1); const N = g.attributes.normal, C = g.attributes.aColor, rk = ROCK.map(c => new THREE.Color(c)); for (let i = 0; i < N.count; i += 3) if (N.getY(i) + (R() - .5) * .2 < .86) { const c = rk[R() * 3 | 0]; for (let q = 0; q < 3; q++) C.setXYZ(i + q, c.r, c.g, c.b); } return g;
}
/** the water round the foot of the hill, moving, with the moon broken in it */
export function river(r0 = 43, r1 = 62, y = RIVER) { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96, 3).rotateX(-Math.PI / 2).translate(0, y, 0), new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uFogCol: G.uFogCol }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 uFogCol;${NOISE}void main(){float a=atan(w.x,w.z),r=length(w.xz);vec2 q=vec2(a*34.-uTime*.55,r*.55);float n=fbm(q*vec2(.5,1.)),m=fbm(q*vec2(1.3,2.6)+vec2(uTime*.4,0.));vec3 c=mix(vec3(.020,.045,.095),vec3(.050,.105,.19),step(.52,n));c=mix(c,vec3(.30,.50,.72),step(.68,m)*step(.5,n));float moon=smoothstep(.55,.0,abs(a-2.6));c+=vec3(.55,.66,.85)*moon*step(.56,m);gl_FragColor=vec4(mix(c,uFogCol,smoothstep(50.,130.,length(w-cameraPosition))*.7),1.);}` })); m.frustumCulled = false; return m; }

export class Akademia extends Bridge {
  build(scene) {
    this.R = R0; this.camR = RF + 1.0; this.dust = '#b8b2c4'; const mat = this.mat = celEnv(), R = rng(131), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    this.statues = STATUES;
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(RF, 72).toNonIndexed().rotateX(-Math.PI / 2), '#77728a', 8), mat)); add(new THREE.Mesh(hill(R), mat)); add(river(), false);
    // the floor of the yard: a double ring in old gold and the star of the school
    { const g = []; const line = (a, b, w, c = GOLD) => { const d = b.clone().sub(a); g.push(box(w, .012, d.length(), (a.x + b.x) / 2, .006, (a.z + b.z) / 2, c, 2, Math.atan2(d.x, d.z))); }, P = (r, a) => V(Math.sin(a) * r, 0, Math.cos(a) * r);
      for (const [r, w] of [[5.4, .12], [5.9, .06], [11.6, .08]]) for (let i = 0; i < 72; i++) line(P(r, i / 72 * TAU), P(r, (i + 1) / 72 * TAU), w);
      for (let i = 0; i < 5; i++) line(P(5.3, i / 5 * TAU + Math.PI), P(5.3, (i + 2) / 5 * TAU + Math.PI), .09);
      for (let i = 0; i < 24; i++) line(P(11.75, i / 24 * TAU), P(13.2, i / 24 * TAU), .05, L); add(g, false); }
    // parapet round the yard, open to the north (the school's steps) and the south (the stair down)
    { const g = []; const open = a => Math.abs(Math.sin(a) * RF) < 4.6; for (let i = 0; i < 56; i++) { const a = i / 56 * TAU, x = Math.sin(a) * (RF - .25), z = Math.cos(a) * (RF - .25); if (open(a)) continue; const w = TAU * RF / 56 * .98; if (i % 4 === 0) g.push(box(.62, 1.15, .62, x, .57, z, D, 0, a), box(.78, .16, .78, x, 1.22, z, L, 0, a)); else if (R() < .9) g.push(box(w, .22, .4, x, .11, z, S, 0, a), box(w, .14, .5, x, .86, z, L, 0, a), cyl(.09, .09, .6, x, .22, z, S, 0, 6)); }
      for (const [a, s] of [[.62, 1], [2.45, .9], [4.0, 1.1], [5.7, .95]]) { const i = Math.round(a / TAU * 56 / 4) * 4, q = i / 56 * TAU; g.push(...owl(Math.sin(q) * (RF - .25), 1.3, Math.cos(q) * (RF - .25), q + Math.PI, s)); }
      add(g); }
    this.serpents = STATUES.map(p => add(statue(p.x, p.z)));
    // lanterns
    const lamps = [], lit = []; { const g = []; for (const a of [.34, 1.22, 1.92, 2.8, 3.48, 4.36, 5.06, 5.94]) { const x = Math.sin(a) * (R0 + .5), z = Math.cos(a) * (R0 + .5); g.push(cyl(.16, .10, .3, x, 0, z, DK, 4, 8), cyl(.06, .05, 2.2, x, .3, z, DK, 4, 6), box(.30, .38, .30, x, 2.66, z, WARM, 7), ...[-1, 1].flatMap(p => [-1, 1].map(q => box(.045, .46, .045, x + p * .16, 2.66, z + q * .16, DK, 2))), cone(.32, .28, x, 2.88, z, DK, 2, 4)); lamps.push(x, 2.66, z); lit.push([x * .9, z * .9, 2.6, [.24, .13, .04]]); } add(g); } add(pools(lit), false);
    add(school(R), false); add(pavilion(R), false); add(stadium(R), false);
    // the stair down to the bridge, and the bridge over the river
    { const g = []; for (let i = 0; i < 26; i++) g.push(box(5.6 - Math.min(i, 8) * .2, .6, 1.25, 0, -.35 - i * .62, RF + .5 + i * 1.12, i % 2 ? L : S)); for (const s of [-1, 1]) for (let i = 0; i < 26; i += 3) g.push(box(.45, 1.3, .45, s * 2.5, .2 - i * .62, RF + .5 + i * 1.12, D));
      for (let i = 0; i < 16; i++) g.push(box(4.4, .5, 1.6, 0, RIVER + 1.4 + Math.sin(i / 15 * Math.PI) * 1.6, 43 + i * 1.55, i % 2 ? S : D)); for (const s of [-1, 1]) for (let i = 1; i < 4; i++) g.push(arch(4.6, .6, .7, s * 2.1, RIVER - 2, 43 + i * 6, Math.PI / 2, D, 0, .7)); add(g, false); }
    // the far bank, trees on the slopes, the mountains behind
    { const g = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, d = i < 50 ? 19 + R() * 17 : 64 + R() * 24, y = i < 50 ? -.3 - (d - 18) * .52 : RIVER + 1, s = .8 + R() * 1.3; if (i < 50 && (Math.abs(Math.sin(a) * d) < 6 && Math.cos(a) > 0 || Math.cos(a) < -.5 || Math.sin(a) > .75 || Math.sin(a) < -.8 || Math.cos(a - .8) > .7)) continue; const x = Math.sin(a) * d, z = Math.cos(a) * d; g.push(cyl(.16 * s, .1 * s, 1.2 * s, x, y - .6, z, WOOD, 2, 5), cone(1.0 * s, 2.0 * s, x, y + .4 * s, z, '#20362e', 2, 7), cone(.72 * s, 1.6 * s, x, y + 1.4 * s, z, '#28423a', 2, 7)); }
      g.push(prep(new THREE.RingGeometry(61.5, 210, 64).toNonIndexed().rotateX(-Math.PI / 2).translate(0, RIVER + .3, 0), '#1c2a34', 1)); add(g, false); }
    add(peaks(9, { n: 20, d: 120, h: 42, c: '#242c48', snow: '#6a7aa8', y: RIVER - 2 }), false);
    // windows of the village on the far bank
    { const P = []; for (let i = 0; i < 160; i++) { const a = R() * TAU, d = 66 + R() * 40; P.push(Math.sin(a) * d, RIVER + 1.2 + R() * 2, Math.cos(a) * d, .35 + R() * .5); } this.lights(P); }
    this.lamps = lamps; this.halos();
    // owls on the wing
    scene.add(flock([[-8, 21, -26, 9, .42, 5], [14, 26, -30, 12, -.30, 4], [-22, 9, 2, 7, .35, 2], [0, 34, -34, 18, .22, 4]], '#b7a488'));
    // loose stones and tufts at the foot of the parapet
    this.rub = stones(R, 110, S, mat, i => { const a = R() * TAU, d = RF - .9 + R() * .6; return Math.abs(Math.sin(a) * d) < 4 ? null : [Math.sin(a) * d, .05, Math.cos(a) * d, .08 + R() * R() * .22]; }).map(m => add(m)); this.rub.forEach(m => m.userData.s = []);
    this.sky(); this.fireflies(); this.smoke(); this.phase = 0; this.t = 0; this.floatK = 0; this.debris = []; this.tw = []; this.gust = 0; this.bolt = 0;
  }
  /** the drifting lights of a summer night, where the bridge has snow */
  fireflies() { this.snow(); this.em.vertexShader = this.em.vertexShader.replace('-vec3(0.,uTime*(1.1+s.x*1.3),0.)', '+vec3(sin(uTime*.3+s.y*50.),sin(uTime*(.4+s.x*.5)+s.x*60.)*.8,cos(uTime*.27+s.y*31.))').replace('step(s.y,.42+uPhase*.29)', 'step(s.y,.13+uPhase*.1)*step(p.y,5.)*(.55+.45*sin(uTime*(2.+s.x*3.)+s.x*90.))'); this.em.fragmentShader = this.em.fragmentShader.replace('vec3(.86,.93,1.08),a*.9', 'mix(vec3(1.3,1.5,.5),vec3(.5,1.6,.8),.5),a*.85'); }
  float() { this.rubDirty = false; }
  /** the eyes of one of the serpents light up */
  wake(i) { const p = this.statues[i]; lights.flash(p.clone().setY(2.6), '#2dff88', 16, .9, 1.6); }
  update(dt) {
    super.update(dt); /* a serpent never stands between the eye and the fight */ if (this.eye) this.serpents?.forEach((m, i) => { m.visible = Math.hypot(this.eye.x - STATUES[i].x, this.eye.z - STATUES[i].z) > 4.6; }); const k = G.uPhase.value, p = Math.min(1, k); const Lp = (u, a, b) => u.value.setRGB(...[0, 1, 2].map(i => lerp(a[i], b[i], p)));
    Lp(G.uSunCol, [.66, .70, .92], [.74, .56, .74]); Lp(G.uShade, [.25, .24, .42], [.25, .17, .34]); Lp(G.uDeep, [.12, .11, .25], [.12, .07, .19]); Lp(G.uRimCol, [1.0, 1.1, 1.6], [1.5, .5, .9]); Lp(G.uFogCol, [.060, .080, .175], [.095, .045, .125]); this.redK = damp(this.redK || 0, this.red || 0, 1.5, dt); this.skyM.uniforms.uRed.value = this.redK;
  }
}
