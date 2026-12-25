// Ruined cathedral courtyard: gate, cloister, round tower, rubble. Reacts to phase changes.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TUNE } from '../combat/tuning.js'; import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { LIT_ADD, celEnv, prep, G, NOISE, lights } from '../render/cel.js';
import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js'; import { clockwork, flock } from './vista.js'; import { turn } from './kit.js';
export const ARENA_R = 15;
const STONE = '#a08f80', DARK = '#756a70', PALE = '#c4b197';
export const M4 = (x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
/** a dressed stone, not a box: every corner knocked off a little and no two alike. It never grows past w, h, d */
export function hewn(w, h, d, seed = 1) {
  const R = rng(seed), cut = Math.min(.065, Math.min(w, h, d) * .12), P = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const c = cut * (.5 + R() * R() * 2.2), X = x * w / 2, Y = y * h / 2, Z = z * d / 2; P.push(V(X - x * c, Y, Z), V(X, Y - y * c, Z), V(X, Y, Z - z * c)); }
  return new ConvexGeometry(P);
}
// Only masonry is hewn (mt 0, 1, 26): furniture, cars and planks stay true, and so does anything too thin or as big as a whole floor.
// Six cuts of each size are kept and copied, so that a wall of thousands costs no more to build than one.
const HEWN = new Map();
const stone = (w, h, d, x, y, z, m) => {
  if (!TUNE.look.scene || !(m < 2 || m === 26) || Math.min(w, h, d) < .18 || Math.max(w, h, d) > 9) return new THREE.BoxGeometry(w, h, d).toNonIndexed();
  const v = (Math.abs(x * 131 + y * 57 + z * 17) * 10 | 0) % 6, k = `${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)},${v}`;
  if (!HEWN.has(k)) HEWN.set(k, hewn(w, h, d, v * 977 + 13));
  return HEWN.get(k).clone();
};
export const box = (w, h, d, x, y, z, c = STONE, m = 0, ry = 0, rz = 0, rx = 0) => prep(stone(w, h, d, x, y, z, m).applyMatrix4(M4(x, y, z, ry, rx, rz)), c, m);
/** pointed (equilateral) arch outline as path */
function archPath(P, w, spring, base = 0, cx = 0) { const h = w / 2; P.moveTo(cx - h, base); P.lineTo(cx - h, spring); P.absarc(cx + h * .55, spring, w * .775, Math.PI, Math.PI - Math.acos(.55 / 1.55), true); P.absarc(cx - h * .55, spring, w * .775, Math.acos(.55 / 1.55), 0, true); P.lineTo(cx + h, base); P.closePath(); return P; }
const ex = (shape, d, c, m, mat = 0, o = {}) => { let g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 10, ...o }); g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m); g.computeVertexNormals(); return prep(g, c, mat); };
function archRing(wIn, wOut, sIn, sOut, d, c, m) { const s = archPath(new THREE.Shape(), wOut, sOut), h = archPath(new THREE.Path(), wIn, sIn, .001); s.holes.push(h); return ex(s, d, c, m); }

export function gate() {
  const g = [], z = -27, R = rng(4); // nested archivolts
  for (let i = 0; i < 4; i++) g.push(archRing(5.4 + i * 1.0, 6.5 + i * 1.0, 6.2, 6.2 + .1, 1, i % 2 ? DARK : STONE, M4(0, 0, z + i * .55 - .6)));
  const wall = new THREE.Shape(); wall.moveTo(-7, 0); wall.lineTo(-7, 15); wall.lineTo(-4.6, 15.4); wall.lineTo(0, 20.5); wall.lineTo(4.6, 15.4); wall.lineTo(7, 15); wall.lineTo(7, 0); wall.closePath(); wall.holes.push(archPath(new THREE.Path(), 8.2, 6.2, .001)); g.push(ex(wall, 1.6, STONE, M4(0, 0, z - 1.4)));
  for (const s of [-1, 1]) { const gl = 7.1; g.push(box(gl, .5, 1.2, s * 2.35, 18, z + .5, PALE, 0, 0, -s * .84)); for (let i = 0; i < 5; i++) g.push(box(.35, .55, .5, s * (.7 + i * .9), 19.9 - i * 1.0, z + .6, PALE, 0, 0, -s * .84)); }
  g.push(box(.5, 2.4, .5, 0, 21.4, z + .4, PALE), box(1.3, .4, .4, 0, 21.9, z + .4, PALE)); g.push(prep(new THREE.ConeGeometry(.45, 1.4, 4).toNonIndexed().translate(0, 23.2, z + .4), PALE, 0));
  // rose window above
  { const s = new THREE.Shape(); s.absarc(0, 0, 1.7, 0, TAU); for (let i = 0; i < 6; i++) { const h = new THREE.Path(); h.absarc(Math.cos(i * TAU / 6) * .95, Math.sin(i * TAU / 6) * .95, .42, 0, TAU); s.holes.push(h); } const c = new THREE.Path(); c.absarc(0, 0, .4, 0, TAU); s.holes.push(c); g.push(ex(s, .5, DARK, M4(0, 15.6, z + .1))); }
  // flanking towers with set-offs, slit windows and broken crowns
  for (const s of [-1, 1]) { const H = s < 0 ? 24 : 33, x = s * 9.6; g.push(box(5.4, H, 5.4, x, H / 2, z - 1, STONE)); for (const ox of [-1, 1]) for (const oz of [1]) { g.push(box(1.1, H * .82, 1.1, x + ox * 2.8, H * .41, z + 1.7 * oz, DARK), box(1.4, H * .4, 1.5, x + ox * 2.8, H * .2, z + 1.9, STONE)); g.push(prep(new THREE.ConeGeometry(.8, 2.4, 4).toNonIndexed().applyMatrix4(M4(x + ox * 2.8, H * .82 + 1.2, z + 1.7, Math.PI / 4)), PALE, 0)); } for (let y = 6; y < H - 3; y += 6.5) { g.push(box(5.9, .45, 5.9, x, y, z - 1, PALE)); g.push(archRing(1.0, 1.7, 2.2, 2.3, .4, PALE, M4(x, y + 1.0, z + 1.65))); g.push(box(.95, 3, .2, x, y + 2.3, z + 1.66, '#171318', 2)); } for (let i = 0; i < 26; i++) { const h = R() * R() * 4 + .3; g.push(box(.9 + R() * .8, h, .9 + R() * .8, x + (R() - .5) * 4.8, H + h / 2 - .1, z - 1 + (R() - .5) * 4.8, STONE, 0, 0)); } }
  // ruined nave receding behind the arch
  for (let i = 0; i < 4; i++) g.push(archRing(7.4, 9.2, 7.5, 8.2, 1, DARK, M4(0, 0, z - 9 - i * 8))); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.push(box(1.3, 15 - i * 2 + R() * 6, 1.6, s * 5.6, 7, z - 12.5 - i * 8, DARK));
  return g;
}
export function bay(W = 5.2, H = 6.4) { const g = [], s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(-W / 2, H); s.lineTo(W / 2, H); s.lineTo(W / 2, 0); s.closePath(); s.holes.push(archPath(new THREE.Path(), 3.1, 2.7, .9)); g.push(ex(s, .9, STONE, M4(0, 0, -.45)));
  g.push(archRing(3.1, 3.7, 1.8, 1.85, .35, PALE, M4(0, .9, .4))); // tracery
  { const t = archPath(new THREE.Shape(), 3.1, 2.7, .9); for (const x of [-.78, .78]) t.holes.push(archPath(new THREE.Path(), 1.32, 2.35, 1.05, x)); const r = new THREE.Path(); r.absarc(0, 3.92, .5, 0, TAU); t.holes.push(r); g.push(ex(t, .22, DARK, M4(0, 0, -.1))); }
  g.push(box(W, .35, 1.4, 0, H + .1, 0, PALE), box(W, .7, .9, 0, H + .6, 0, STONE), box(W, .22, 1.25, 0, H + 1.05, 0, PALE), box(W, .5, 1.5, 0, .25, 0, DARK), box(.9, H + .9, 1.0, -W / 2, H / 2 + .45, .55, DARK), box(1.1, 1.8, 1.6, -W / 2, .9, .75, STONE));
  g.push(prep(new THREE.ConeGeometry(.62, 1.6, 4).toNonIndexed().applyMatrix4(M4(-W / 2, H + 1.7, .55, Math.PI / 4)), PALE, 0)); return mergeGeometries(g); }
/** a boulder broken along flat faces */
function boulder(seed) { const R = rng(seed + 11), P = []; for (let i = 0; i < 15; i++) { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u), k = .78 + R() * .34; P.push(V(Math.cos(a) * q * .62 * k, u * .46 * k, Math.sin(a) * q * .52 * k)); } return prep(new ConvexGeometry(P), '#8f8076', 2); }
export const rock = seed => { if (TUNE.look.scene) return boulder(seed); const R = rng(seed), g = new THREE.BoxGeometry(1, .72, .8, 1, 1, 1).toNonIndexed(), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); m[k] ||= [R() * .32 - .16, R() * .26 - .13, R() * .3 - .15]; p.setXYZ(i, p.getX(i) + m[k][0], p.getY(i) + m[k][1], p.getZ(i) + m[k][2]); } g.computeVertexNormals(); return prep(g, '#a29183', 1); };

export class Arena {
  constructor(scene) { this.scene = scene; this.build(scene); }
  build(scene) {
    const mat = this.mat = celEnv(), R = rng(77); const add = (m, sh = true) => { m.frustumCulled = m.isInstancedMesh ? false : true; if (sh) m.layers.enable(1); scene.add(m); return m; };
    const floor = new THREE.Mesh(prep(new THREE.CircleGeometry(90, 48).toNonIndexed().rotateX(-Math.PI / 2), '#a8978a', 8), mat); add(floor);
    this.gate = add(new THREE.Mesh(mergeGeometries(gate()), mat));
    // cloister: bays on west, east and flanking the gate; some lie in ruins
    const B = bay(), list = []; const bays = []; const line = (x0, z0, x1, z1, n, ry, skip = []) => { for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const t = (i + .5) / n; bays.push([lerp(x0, x1, t), lerp(z0, z1, t), ry]); } };
    line(-13, -26.4, -28.6, -24, 3, .15); line(13, -26.4, 23.4, -25, 2, -.12, [1]); line(-28, -21.5, -28, 26, 9, Math.PI / 2, [4, 7]); line(28, -8, 28, 26, 6.6 | 0, -Math.PI / 2, [2]); line(-24, 29, 24, 29, 9, Math.PI, [2, 6]);
    const ib = new THREE.InstancedMesh(B, mat, bays.length); bays.forEach(([x, z, r], i) => ib.setMatrixAt(i, M4(x, 0, z, r, 0, 0, 1, .94 + R() * .12, 1))); add(ib);
    // round tower: real masonry blocks so it can really blow apart
    this.tw = []; const TX = 25.5, TZ = -21, TR = 8.6, cols = 30, rows = 26, bh = 1.12; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = (i + (j % 2) * .5) / cols * TAU; const face = Math.atan2(-TX, -TZ - 0), da = Math.abs(((a - face + Math.PI * 3) % TAU) - Math.PI); const y = j * bh; const hole = Math.hypot(da * TR * .9 - 1.2, y - 15.5) < 2.6 + R() * 1.3 || Math.hypot((((a - face + Math.PI * 3) % TAU) - Math.PI) * TR + 5, y - 9) < 1.4 + R(); if (hole || y > 22 + Math.sin(a * 3) * 3 + R() * 3) continue; this.tw.push({ p: V(TX + Math.sin(a) * TR, y + bh / 2, TZ + Math.cos(a) * TR), ry: a, s: 1 + R() * .06, v: null, da, y }); }
    const bw = TAU * TR / cols; this.tower = add(new THREE.InstancedMesh(prep(TUNE.look.scene ? hewn(bw * 1.02, bh * 1.01, 1.3, 5) : new THREE.BoxGeometry(bw * 1.02, bh * 1.01, 1.3).toNonIndexed(), '#978678', 1), mat, this.tw.length)); this.tw.forEach((b, i) => this.tower.setMatrixAt(i, M4(b.p.x, b.p.y, b.p.z, b.ry, 0, 0, b.s, 1, b.s))); add(new THREE.Mesh(prep(new THREE.CylinderGeometry(TR - 1.2, TR - 1.2, 19, 20, 1).toNonIndexed().translate(TX, 9.5, TZ), '#1d171c', 2), mat));
    // rubble banks
    const rocks = [rock(1), rock(2), rock(3)], sets = [[], [], []]; const put = (x, y, z, s) => sets[R() * 3 | 0].push({ x, y, z, s, e: [R() * 6, R() * 6, R() * 6], sx: .8 + R() * .7, r: Math.hypot(x, z) });
    for (let i = 0; i < 560; i++) { const a = R() * TAU, d = 16.4 + Math.pow(R(), .8) * 9; const gap = Math.abs(Math.sin(a) * d) < 3.4 && Math.cos(a) < 0; if (gap && R() < .75) continue; const mound = (.4 + .6 * Math.sin(a * 5 + 1) ** 2) * smooth(16, 22, d) * (1 - smooth(23, 26, d) * .5); put(Math.sin(a) * d, R() * mound * 2.0 + .1, Math.cos(a) * d, .35 + R() * R() * 1.5 * smooth(15.5, 20, d) + .1); }
    for (const [cx, cz, h, r, n] of [[-13, -20, 3.2, 6, 120], [12.5, -20.5, 3.0, 5.5, 110], [22, -3, 2.6, 4.5, 60], [-23, 3, 2.8, 5, 70], [-23, 18, 2.4, 5, 50], [15, 23, 2.2, 5, 50], [-10, 23.5, 2, 5, 50]]) for (let i = 0; i < n; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; if (Math.hypot(x, z) < 16.2) continue; put(x, h * (1 - q / r) * (.55 + R() * .5), z, .4 + R() * R() * 1.6); }
    for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 15.4 + R() * 1.6; put(Math.sin(a) * d, .05, Math.cos(a) * d, .14 + R() * .3); }
    this.rub = sets.map((s, i) => { const m = add(new THREE.InstancedMesh(rocks[i], mat, s.length)); m.userData.s = s; s.forEach((o, k) => m.setMatrixAt(k, M4(o.x, o.y, o.z, o.e[0], o.e[1], o.e[2], o.s * o.sx, o.s, o.s))); return m; });
    // toppled column drums + broken beams for silhouettes
    { const g = []; for (const [x, z, r, l, ry, rz] of [[8.6, -18.2, .75, 6.5, .5, 1.25], [-17.5, -9, .7, 5, 1.2, 1.5], [18.2, 9, .7, 4.4, 2.1, 1.45], [-14, 14.5, .6, 4, .7, 1.5]]) { g.push(prep(new THREE.CylinderGeometry(r, r, l, 10).toNonIndexed().applyMatrix4(M4(x, r + .4, z, ry, 0, rz)), PALE, 0)); } for (let i = 0; i < 22; i++) { const a = R() * TAU, d = 19 + R() * 5; g.push(box(.22, 3 + R() * 3, .25, Math.sin(a) * d, 1.6 + R(), Math.cos(a) * d, '#3a2b27', 2, R() * 3, .5 + R() * .7)); } add(new THREE.Mesh(mergeGeometries(g), mat)); }
    add(new THREE.Mesh(mergeGeometries(turn(clockwork(26), -27, -84, .22, 33)), mat), false); scene.add(flock([[-14, 27, -40, 11, .32, 9], [20, 34, -52, 14, -.25, 8]], '#2c2436'));
    // distant broken skyline
    { const g = []; for (let i = 0; i < 16; i++) { const a = -2.6 + i * .34 + R() * .1, d = 62 + R() * 16; const h = 10 + R() * 22, w = 6 + R() * 8, x = Math.sin(a + Math.PI) * d, z = -Math.abs(Math.cos(a)) * d * .9 - 12; g.push(box(w, h, 6, x, h / 2, z, '#8a8296', 2, a)); g.push(box(w * .4, h * .5, 5, x + w * .2, h * 1.15, z, '#8a8296', 2, a, .1)); g.push(prep(new THREE.ConeGeometry(w * .3, h * .5, 4).toNonIndexed().translate(x - w * .2, h * 1.2, z), '#8a8296', 2)); } const m = add(new THREE.Mesh(mergeGeometries(g), mat), false); }
    this.sky(); this.glow(); this.smoke(); this.embers(); this.meteors(); this.phase = 0; this.debris = []; this.floatK = 0; this.t = 0; this.busy = 0;
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uFlashS: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase,uFlashS;${NOISE}
      void main(){ vec3 n=normalize(d); float y=n.y; vec2 q=n.xz/(max(y,0.)+.32); float c=fbm(q*1.6+vec2(uTime*.012,uTime*.005)); float c2=fbm(q*3.4-vec2(uTime*.02,0.)+c*2.); float m=c*.65+c2*.35;
        float band=smoothstep(.40,.425,m)*.5+smoothstep(.52,.54,m)*.5; float hz=exp(-max(y,0.)*3.2); float sun=pow(max(dot(n,normalize(vec3(-.45,.28,-.85))),0.),6.);
        vec3 a0=mix(vec3(.10,.27,.66),vec3(.86,.66,.52),hz*.85+sun*.5), b0=mix(vec3(.66,.50,.56),vec3(1.0,.72,.50),hz*.7+sun*.5); // painted late afternoon: open blue, lit clouds
        vec3 a1=mix(vec3(.28,.07,.12),vec3(1.25,.34,.18),hz*.8+sun*.4), b1=mix(vec3(.09,.03,.07),vec3(.5,.10,.12),hz*.8);
        vec3 a2=mix(vec3(.10,.07,.26),vec3(.85,.20,.55),hz*.8), b2=mix(vec3(.03,.02,.09),vec3(.24,.05,.26),hz*.8);
        float p1=clamp(uPhase,0.,1.),p2=clamp(uPhase-1.,0.,1.); vec3 A=mix(mix(a0,a1,p1),a2,p2),B=mix(mix(b0,b1,p1),b2,p2); vec3 col=mix(A,B,band); col+=smoothstep(.02,.0,abs(m-.41))*A*.35;
        if(p2>0.){ // eclipse
          vec3 e=normalize(vec3(-.12,.42,-1.)); float r=acos(clamp(dot(n,e),-1.,1.)); vec3 u=normalize(cross(vec3(0,1,0),e)),v=cross(e,u); float an=atan(dot(n,v),dot(n,u)); float ray=vn(vec2(an*5.,uTime*.4))*vn(vec2(an*13.,uTime*.7)); float s=p2; float cor=exp(-max(r-.13,0.)*(13.-ray*9.)); col+=cor*vec3(2.6,.6,1.5)*s; col=mix(col,vec3(.01,.0,.03),smoothstep(.135,.13,r)*s); col+=smoothstep(.006,.0,abs(r-.134))*vec3(6.,3.,4.)*s; }
        col+=uFlashS*vec3(.7,.6,1.)*(.3+band); gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  glow() { // blazing light through the gate + shafts
    this.gl = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uCol: { value: new THREE.Color(1.6, 1.05, .6) } }, vertexShader: `varying vec2 v;varying vec3 w;attribute float k;varying float vk;void main(){v=uv;vk=k;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `varying vec2 v;varying vec3 w;varying float vk;uniform vec3 uCol;uniform float uTime;${NOISE}void main(){float a; if(vk<.5){float r=length((v-vec2(.5,.42))*vec2(1.,1.1));a=smoothstep(.5,.0,r);a=a*a*2.4;}else{float e=smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x);a=e*pow(v.y,1.3)*.17*(.55+.75*vn(vec2(v.x*7.+uTime*.12,v.y*1.4-uTime*.1)));} gl_FragColor=vec4(uCol*a,a);}` });
    const list = []; const mk = (g, k) => { g = g.toNonIndexed(); g.setAttribute('k', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); list.push(g); }; mk(new THREE.PlaneGeometry(22, 20).translate(0, 5, -44), 0); mk(new THREE.PlaneGeometry(11, 10).translate(0, 3.2, -33), 0);
    const shaft = (x0, y0, z0, x1, z1, w0, w1) => { const g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position; const d = V(x1 - x0, 0, z1 - z0).normalize(), s = V(-d.z, 0, d.x); for (let i = 0; i < 4; i++) { const top = p.getY(i) > 0, sd = p.getX(i) * 2, w = top ? w0 : w1; p.setXYZ(i, (top ? x0 : x1) + s.x * sd * w, top ? y0 : -.3, (top ? z0 : z1) + s.z * sd * w); } mk(g, 1); };
    for (let i = 0; i < 4; i++) shaft((i - 1.5) * 1.3, 8 - i % 2 * 2, -28, (i - 1.5) * 4.6, -9 + i % 3 * 3, .7, 2.4); for (let i = 0; i < 5; i++) shaft(-30 + i * 5, 26, -18 + i * 3, -11 + i * 6, -10 + i * 4.4, 1.4, 2.6);
    const m = new THREE.Mesh(mergeGeometries(list), this.gl); m.frustumCulled = false; m.renderOrder = 5; this.scene.add(m);
  }
  smoke() { const n = 70, R = rng(9), q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 4), b = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const an = R() * TAU, d = i < 45 ? 17 + R() * 12 : 6 + R() * 12; a.set([Math.sin(an) * d, i < 45 ? .6 + R() * 5 : .4, Math.cos(an) * d, 4 + R() * 7], i * 4); b.set([R() * 100, i < 45 ? .38 : .16], i * 2); } g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 2));
    this.sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, uFogCol: G.uFogCol }, vertexShader: `attribute vec4 a;attribute vec2 b;varying vec2 v;varying vec2 vb;varying float vd;uniform float uTime;void main(){v=uv;vb=b;vec3 c=a.xyz;c.x+=sin(uTime*.07+b.x)*3.;c.z+=cos(uTime*.05+b.x)*2.;vec4 m=viewMatrix*vec4(c,1.);vd=-m.z;m.xy+=position.xy*a.w*vec2(1.5,.8);gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 v,vb;varying float vd;uniform float uTime;uniform vec3 uFogCol;${NOISE}void main(){vec2 p=v-.5;float n=fbm(p*3.+vb.x+vec2(uTime*.05,-uTime*.03));float d=smoothstep(.5,.1,length(p)+(.5-n)*.45);float s=smoothstep(.25,.32,d)*.55+smoothstep(.55,.62,d)*.45;gl_FragColor=vec4(uFogCol*(.75+n*.6),s*vb.y*smoothstep(3.5,9.,vd));}` }); const m = new THREE.Mesh(g, this.sm); m.frustumCulled = false; m.renderOrder = 4; this.scene.add(m); }
  embers() { const n = 420, R = rng(31), p = new Float32Array(n * 3), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s.set([R(), R()], i * 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 2)); this.em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uH: { value: 700 } }, vertexShader: `attribute vec2 s;uniform float uTime,uPhase,uH;varying float vA;varying vec3 vC;void main(){float t=uTime*(.03+s.x*.05)*(1.+uPhase*.7);vec3 p=vec3(fract(position.x+t*.6+sin(uTime*.4+s.y*9.)*.01)*48.-24.,fract(position.y+t)*13.,fract(position.z-t*.3)*48.-24.);p.x+=sin(uTime*1.3+s.x*40.)*.3;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float on=step(s.y,.45+uPhase*.28);vA=on*(.4+.6*sin(uTime*(3.+s.x*6.)+s.y*30.))*smoothstep(13.,9.,p.y);gl_PointSize=(.05+.05*s.x)*uH/-m.z;vC=mix(vec3(4.,1.6,.4),vec3(3.6,.6,1.6),clamp(uPhase-.6,0.,1.)*step(.4,s.x));}`, fragmentShader: `varying float vA;varying vec3 vC;void main(){vec2 p=abs(gl_PointCoord-.5);if(p.x+p.y>.5||vA<.02)discard;gl_FragColor=vec4(vC*vA,vA);}` }); const m = new THREE.Points(g, this.em); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); }
  meteors() { const n = 7, R = rng(5), P = [], U = [], A = []; for (let i = 0; i < n; i++) { const a = [R(), R(), R(), i / n]; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { P.push(x, y, 0); A.push(...a); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uPhase: G.uPhase }, vertexShader: `attribute vec4 a;uniform float uTime;varying vec2 v;void main(){v=position.xy;float t=fract(uTime*(.05+a.x*.03)+a.w);vec3 d=normalize(vec3(.35,-1.,.1));vec3 c=vec3((a.y-.5)*110.,46.,-55.-a.z*25.)+d*t*60.;vec3 s=normalize(cross(d,vec3(0.,0.,1.)));vec3 p=c+s*position.x*(.75)*(1.-position.y*.8)-d*position.y*11.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 v;uniform float uTime,uPhase;${NOISE}void main(){float a=(1.-abs(v.x))*pow(1.-v.y,1.6);a*=.7+.6*vn(vec2(v.x*3.,v.y*9.-uTime*6.));a=smoothstep(.25,.5,a)*.5+a*.5;gl_FragColor=vec4(mix(vec3(3.,.9,.2),vec3(3.2,.3,1.2),clamp(uPhase-1.,0.,1.))*a,a);}` })); m.frustumCulled = false; this.scene.add(m); }

  /** Cinematic arena transition. */
  setPhase(n, instant) {
    this.phase = n; this.target = n; if (instant) { G.uPhase.value = n; G.uCrack.value = [0, .55, 1][n]; this.floatK = n > 1 ? 1 : 0; if (!n) this.resetTower(); this.shadowDirty = true; return; }
    const hit = n === 1 ? b => b.y > 9 && b.da < 1.9 : b => !b.v && b.y > 4 && b.da < 2.6 && Math.random() < .55; const c = V(21, 13, -15); this.tw.forEach((b, i) => { if (b.v || !hit(b)) return; if (Math.random() < .25) return; const d = b.p.clone().sub(V(25.5, 11, -21)); d.x -= 5; d.z += 4; d.normalize(); b.v = d.multiplyScalar(6 + Math.random() * 12).add(V(-2, 5 + Math.random() * 6, 2)); b.w = V(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3); b.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, b.ry, 0)); b.pp = b.p.clone(); b.delay = Math.random() * .5; this.debris.push([b, i]); }); lights.flash(c, '#ff7a3a', 40, 1.1, 2);
  }
  resetTower() { this.debris.length = 0; this.tw.forEach((b, i) => { b.v = null; this.tower.setMatrixAt(i, M4(b.p.x, b.p.y, b.p.z, b.ry, 0, 0, b.s, 1, b.s)); }); this.tower.instanceMatrix.needsUpdate = true; this.rubDirty = true; }
  /** last phase: part of the rubble drifts up */
  float(dt, P) {
    const fk = this.floatK = damp(this.floatK, P > 1 ? 1 : 0, .7, dt); if (fk > .01 || this.rubDirty) { const m = new THREE.Matrix4(); for (const im of this.rub) { im.userData.s.forEach((o, i) => { if (i % 5 && !this.rubDirty) return; const h = i % 5 ? 0 : fk * (2.5 + (i * 7 % 11) * .55 + Math.sin(this.t * .7 + i) * .5), w = i % 5 ? 0 : fk * this.t * .2; im.setMatrixAt(i, m.copy(M4(o.x, o.y + h, o.z, o.e[0] + w, o.e[1] + w, o.e[2], o.s * o.sx, o.s, o.s))); }); im.instanceMatrix.needsUpdate = true; } this.rubDirty = false; }
  }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt); G.uCrack.value = damp(G.uCrack.value, [0, .55, 1][P], 1.2, dt); const p1 = clamp(k), p2 = clamp(k - 1);
    const L = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2)));
    L(G.uSunCol, [1.10, .98, .80], [1.12, .76, .60], [.92, .78, 1.08]); L(G.uShade, [.36, .37, .56], [.44, .25, .33], [.34, .25, .50]); L(G.uDeep, [.20, .20, .36], [.22, .10, .18], [.15, .10, .28]); L(G.uRimCol, [1.5, 1.05, .62], [1.8, .62, .38], [1.6, .6, 1.5]); G.uCrackA.value.setRGB(3.2, .35, .9); G.uCrackB.value.setRGB(5, 2.2, .9); L(G.uFogCol, [.50, .50, .62], [.50, .15, .13], [.24, .10, .30]);
    this.gl.uniforms.uCol.value.setRGB(lerp(lerp(.72, 1.2, p1), 1.0, p2), lerp(lerp(.50, .36, p1), .28, p2), lerp(lerp(.30, .2, p1), .85, p2)); this.skyM.uniforms.uFlashS.value = damp(this.skyM.uniforms.uFlashS.value, 0, 9, dt); if (P === 2 && Math.random() < dt * .16) this.skyM.uniforms.uFlashS.value = .55;
    if (this.debris.length) { const e = new THREE.Quaternion(), s = V(1, 1, 1); let live = 0; for (const [b, i] of this.debris) { if (!b.v || b.rest) continue; live++; if ((b.delay -= dt) > 0) continue; b.v.y -= 20 * dt; b.pp.addScaledVector(b.v, dt); const r = Math.hypot(b.pp.x, b.pp.z); if (r < 17.5) { const q = 17.5 / r; b.pp.x *= q; b.pp.z *= q; } b.q.premultiply(e.set(b.w.x * dt * .5, b.w.y * dt * .5, b.w.z * dt * .5, 1).normalize()); if (b.pp.y < .5) { b.pp.y = .5; b.v.multiplyScalar(.45); b.v.y = Math.abs(b.v.y) * .4; b.w.multiplyScalar(.5); this.onLand?.(b.pp); if (b.v.length() < 1) b.rest = true; } this.tower.setMatrixAt(i, new THREE.Matrix4().compose(b.pp, b.q, s)); } this.tower.instanceMatrix.needsUpdate = live > 0; if (!live) { this.debris.length = 0; this.shadowDirty = true; } }
    this.float(dt, P);
  }
}
