// The Frontier, last part: the throne room of the Castle of the Wind. North: the great stained window, two dragons about a rose, over the throne. Tall windows down both sides;
// one of them can be broken (smash). Outside it the wall of the keep goes down to the clouds, with ledges a man can climb (WINDOW, LEDGES).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box } from './arena.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, TAU } from '../core/math.js'; import { windSky } from './gate.js';
const W = '#dcd8ea', W2 = '#b9b4d2', D = '#6f6a96', BLUE = '#2c4696', GOLD = '#e2b64a', RED = '#8e1c3a', VIOLET = '#9a55ee', JADE = '#2fbf7e', NIGHT = '#241c48';
const R0 = 12.5, RW = 15.4, N = 20; // the wall is N flat bays
/** the bay that breaks: on the hero's right hand as he faces the throne */
const BAY = 5;
const at = a => V(Math.sin(a), 0, -Math.cos(a));
export const WINDOW = { angle: BAY / N * TAU, dir: at(BAY / N * TAU), sill: 1.1 };
/** the outer wall is built this high above the hall: the camera of the game never goes under the floor */
export const OUT = 40;
/** where the hand goes, from the clouds up: [metres below the floor, metres to the side] */
export const LEDGES = [[-9.6, 0], [-7.4, -1.1], [-5.0, .9], [-2.6, -.7], [-.4, 0]];
const cyl = (r0, r1, h, x, y, z, c, m = 2, n = 14) => prep(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
const flat = (shape, c, m, z = 0, seg = 16) => prep(new THREE.ShapeGeometry(shape, seg).toNonIndexed().translate(0, 0, z), c, m);
/** a pointed window outline: w wide, straight up to s, then to a point */
const arch = (w, s, h) => { const p = new THREE.Shape(); p.moveTo(-w / 2, 0); p.lineTo(-w / 2, s); p.quadraticCurveTo(-w / 2, h - (h - s) * .25, 0, h); p.quadraticCurveTo(w / 2, h - (h - s) * .25, w / 2, s); p.lineTo(w / 2, 0); p.closePath(); return p; };
/** coloured glass in lead: it shines by itself */
function glass(list, shape, c, z) { list.push(flat(shape, c, 7, z)); }
/** the rose and the two dragons, drawn in pieces of glass, flat in x/y round the origin */
function stained() {
  const g = [], lead = (pts, r = .07, z = .09) => g.push(prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], z))), pts.length * 6, r, 5).toNonIndexed(), '#141024', 2)), R = rng(4);
  glass(g, arch(9.6, 6.6, 12.4), '#1f2c74', 0);
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 9; j++) { const x = i * 1.05 + (j % 2) * .5, y = .7 + j * 1.15; if (Math.abs(x) > 4.3 || y > 6.4 + (4.8 - Math.abs(x)) * 1.05) continue; const s = new THREE.Shape(); s.moveTo(x, y - .46); s.lineTo(x + .42, y); s.lineTo(x, y + .46); s.lineTo(x - .42, y); s.closePath(); glass(g, s, ['#2b46a8', '#3a5cc4', '#27398c', '#4a78d8'][R() * 4 | 0], .01); }
  // the rose, in the middle
  const rose = V(0, 6.0, 0); { const s = new THREE.Shape(); s.absarc(rose.x, rose.y, 2.05, 0, TAU); glass(g, s, '#e8c060', .02); const s2 = new THREE.Shape(); s2.absarc(rose.x, rose.y, 1.82, 0, TAU); glass(g, s2, '#f6e6c0', .025); }
  for (let ring = 0; ring < 3; ring++) { const r = 1.5 - ring * .46, n = 7 - ring; for (let i = 0; i < n; i++) { const a = i / n * TAU + ring * .5, s = new THREE.Shape(), c = V(rose.x + Math.cos(a) * r * .5, rose.y + Math.sin(a) * r * .5, 0); s.absellipse(c.x, c.y, r * .62, r * .5, 0, TAU, false, a); glass(g, s, ['#b3123a', '#d81f4a', '#ff4a6a'][ring], .03 + ring * .012); const q = []; for (let k = -6; k <= 6; k++) { const t = k / 6 * 1.5; q.push([c.x + Math.cos(a) * Math.cos(t) * r * .62 - Math.sin(a) * Math.sin(t) * r * .5, c.y + Math.sin(a) * Math.cos(t) * r * .62 + Math.cos(a) * Math.sin(t) * r * .5]); } lead(q, .035, .09 + ring * .012); } }
  for (const s of [-1, 1]) { const q = new THREE.Shape(); q.moveTo(s * .6, 4.2); q.quadraticCurveTo(s * 2.0, 3.0, s * 1.4, 1.4); q.quadraticCurveTo(s * .4, 2.6, s * .2, 4.0); q.closePath(); glass(g, q, '#2f9a58', .025); } lead([[0, 4.0], [.1, 2.4], [0, .2]], .09);
  // a dragon on either side, rising about the rose
  for (const s of [-1, 1]) { const col = s < 0 ? VIOLET : JADE, pale = s < 0 ? '#d4b4ff' : '#b4f4d4', pts = [[.9, .7], [2.9, 1.5], [3.9, 3.3], [2.9, 4.6], [3.6, 6.3], [3.4, 8.1], [2.1, 9.2], [1.2, 9.0]].map(p => V(s * p[0], p[1], 0)), c = new THREE.CatmullRomCurve3(pts);
    for (let i = 0; i < 46; i++) { const t = i / 45, p = c.getPointAt(t), r = .12 + .42 * Math.sin(Math.min(1, t * 1.1 + .08) * Math.PI * .85); const d = new THREE.Shape(); d.absarc(p.x, p.y, r, 0, TAU); glass(g, d, i % 3 ? col : pale, .05 + i * .0006); if (i % 4 === 2 && t < .9) { const u = c.getTangentAt(t), n = V(-u.y * s, u.x * s, 0), f = new THREE.Shape(); f.moveTo(p.x + n.x * r * .7 - u.x * .2, p.y + n.y * r * .7 - u.y * .2); f.lineTo(p.x + n.x * (r + .5), p.y + n.y * (r + .5)); f.lineTo(p.x + n.x * r * .7 + u.x * .2, p.y + n.y * r * .7 + u.y * .2); f.closePath(); glass(g, f, '#f2c24a', .045); } }
    lead(pts.map(p => [p.x, p.y]), .05, .12);
    const h = pts[7], head = new THREE.Shape(); head.moveTo(h.x + s * .55, h.y + .45); head.lineTo(h.x - s * .75, h.y + .12); head.lineTo(h.x - s * 1.0, h.y - .22); head.lineTo(h.x - s * .2, h.y - .18); head.lineTo(h.x + s * .4, h.y - .55); head.closePath(); glass(g, head, col, .10);
    for (const k of [0, .45]) { const horn = new THREE.Shape(); horn.moveTo(h.x + s * (.15 + k), h.y + .30); horn.lineTo(h.x + s * (1.0 + k * .6), h.y + 1.05 - k * .4); horn.lineTo(h.x + s * (.5 + k), h.y + .10); horn.closePath(); glass(g, horn, '#f2c24a', .095); } const eye = new THREE.Shape(); eye.absarc(h.x - s * .12, h.y + .1, .1, 0, TAU); glass(g, eye, '#fff6b0', .13); }
  // the lead round everything
  for (const x of [-4.8, 4.8]) lead([[x, 0], [x, 3.3], [x, 6.6]], .13); lead([[-4.8, 6.6], [-4.0, 9.6], [0, 12.4], [4.0, 9.6], [4.8, 6.6]], .13); lead([[-4.8, .05], [0, .05], [4.8, .05]], .13);
  return mergeGeometries(g);
}
export class Throne extends Arena {
  build(scene) {
    this.R = R0; this.camR = 14.2; this.far = 26; this.dust = '#d8d0e8'; const mat = this.mat = celEnv(), add = (list, sh = true) => { const m = new THREE.Mesh(Array.isArray(list) ? mergeGeometries(list) : list, mat); m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    // the floor: pale and dark marble, and the red road to the throne
    { const g = [prep(new THREE.CircleGeometry(RW + .6, 60).toNonIndexed().rotateX(-Math.PI / 2), W2, 8)]; for (let i = 0; i < 4; i++) g.push(prep(new THREE.RingGeometry(2.6 + i * 2.9, 2.75 + i * 2.9, 60).toNonIndexed().rotateX(-Math.PI / 2).translate(0, .005, 0), i % 2 ? GOLD : D, 2));
      const quad = (w, d, x, z, c, y) => g.push(prep(new THREE.PlaneGeometry(w, d).toNonIndexed().rotateX(-Math.PI / 2).translate(x, y, z), c, 2)); quad(3.4, 26, 0, -.6, RED, .012); for (const s of [-1, 1]) quad(.18, 26, s * 1.82, -.6, GOLD, .014); add(g, false); }
    // the walls: bays with a tall window each, pillars between them; the north belongs to the great window
    const bays = [], span = TAU * RW / N + .05; this.panes = null;
    { const g = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, p = at(a), x = p.x * RW, z = p.z * RW, ry = -a; const put = (w, h, d, ox, y, c, m = 0, off = 0) => g.push(box(w, h, d, x + Math.cos(a) * ox - p.x * off, y, z + Math.sin(a) * ox - p.z * off, c, m, ry));
        const bp = at(a + Math.PI / N); g.push(box(1.0, 13, 1.0, bp.x * (RW - .1), 6.5, bp.z * (RW - .1), W, 0, -(a + Math.PI / N)), box(1.35, .5, 1.35, bp.x * (RW - .1), .25, bp.z * (RW - .1), D, 0, -(a + Math.PI / N)), box(1.3, .35, 1.3, bp.x * (RW - .1), 9.6, bp.z * (RW - .1), GOLD, 4, -(a + Math.PI / N)));
        if (i === 0 || i === 1 || i === N - 1) continue; const win = i % 5 === 0 && i; if (win) { put(span, WINDOW.sill, .7, 0, WINDOW.sill / 2, W2); put(span, 6.4, .7, 0, 11.3, W2); for (const s of [-1, 1]) put((span - 2.6) / 2, 7.0, .7, s * (span / 4 + .65), 4.6, W2); put(3.0, .24, 1.0, 0, WINDOW.sill + .05, GOLD, 4); bays.push({ i, a, x, z }); } else { put(span, 14.5, .7, 0, 7.25, W2); put(1.6, 4.6, .12, 0, 5.6, i % 2 ? BLUE : RED, 2, .42); put(.5, .5, .2, 0, 6.4, GOLD, 4, .5); put(1.9, .14, .16, 0, 8.0, GOLD, 4, .46); }
        put(span, .6, 1.1, 0, 13.9, W); }
      add(g); }
    // the panes of the windows that can be seen through: one group each, so that one can go
    this.windows = {}; for (const b of bays) { const g = new THREE.Group(); const l = []; l.push(flat(arch(2.6, 5.2, 7.0), '#2f4aa8', 5)); for (let j = 0; j < 7; j++) for (const s of [-1, 0, 1]) { const q = new THREE.Shape(), y = .6 + j * .86 + (s ? 0 : .4), x = s * .85; if (y > 6.2 - Math.abs(x)) continue; q.moveTo(x, y - .34); q.lineTo(x + .3, y); q.lineTo(x, y + .34); q.lineTo(x - .3, y); q.closePath(); l.push(flat(q, (j + s + 3) % 3 === 0 ? '#e8b84a' : (j + s + 3) % 3 === 1 ? '#79a8f0' : '#c8577a', 7, .02)); }
        for (const x of [-.45, .45]) l.push(box(.08, 6.4, .08, x, 3.2, .04, '#141024', 2)); const m = new THREE.Mesh(mergeGeometries(l), mat.clone()); m.material.uniforms = mat.uniforms; m.material.side = THREE.DoubleSide; m.frustumCulled = false; g.add(m); g.position.set(b.x, WINDOW.sill + .1, b.z); g.rotation.y = -b.a; scene.add(g); this.windows[b.i] = g; }
    // the great window and the throne under it
    { const m = new THREE.Mesh(stained(), mat); m.frustumCulled = false; m.position.set(0, 1.4, -RW - .25); scene.add(m); const g = []; g.push(box(12, 1.6, .8, 0, .8, -RW - .5, W2), box(12, 1.2, 1.2, 0, 14.4, -RW - .3, W)); for (const s of [-1, 1]) g.push(box(1.3, 15, 1.2, s * 5.7, 7.5, -RW - .2, W), cyl(.5, .1, 2.0, s * 5.7, 15, -RW - .2, GOLD, 4, 6));
      for (let i = 0; i < 3; i++) g.push(box(6.6 - i * 1.3, .24, 3.4 - i * .7, 0, .12 + i * .24, -13.9 - i * .2, i % 2 ? W : D)); g.push(box(1.9, .3, 1.3, 0, 1.45, -14.5, RED), box(1.7, .75, 1.2, 0, .95, -14.5, GOLD, 4), box(1.7, 3.0, .3, 0, 2.9, -15.05, RED), box(.22, 3.6, .4, -.95, 2.9, -15.05, GOLD, 4), box(.22, 3.6, .4, .95, 2.9, -15.05, GOLD, 4)); for (const s of [-1, 1]) g.push(box(.3, .9, 1.3, s * .98, 1.75, -14.5, GOLD, 4), prep(new THREE.OctahedronGeometry(.2).toNonIndexed().translate(s * .95, 4.9, -15.05), '#8fd8ff', 7));
      g.push(prep(new THREE.OctahedronGeometry(.34).toNonIndexed().scale(1, 1.4, .6).translate(0, 4.7, -14.9), GOLD, 4)); add(g); }
    // braziers of blue fire at the corners of the carpet
    this.lamps = []; { const g = []; for (const [x, z] of [[-4.4, -11], [4.4, -11], [-9.6, 7], [9.6, 7]]) { g.push(cyl(.5, .2, .35, x, 0, z, D, 4), cyl(.12, .12, 1.3, x, .3, z, GOLD, 4, 8), cyl(.22, .55, .4, x, 1.55, z, GOLD, 4), prep(new THREE.ConeGeometry(.3, .8, 7).toNonIndexed().translate(x, 2.35, z), '#7fd0ff', 7)); this.lamps.push(V(x, 2.3, z)); } add(g); }
    // ---- outside: the wall under the broken window, down into the clouds ----
    { const p = WINDOW.dir, a = WINDOW.angle, g = [], R = rng(8), put = (w, h, d, side, y, out, c, m = 0) => g.push(box(w, h, d, p.x * (RW + out) + Math.cos(a) * side, y + OUT, p.z * (RW + out) + Math.sin(a) * side, c, m, -a));
      put(11, 30, .5, 0, -15, .1, D); put(3.2, 4.6, .2, 0, 2.3, .2, '#141024'); put(3.8, .34, 1.0, 0, .1, .5, GOLD, 4); put(3.8, .5, .7, 0, 4.7, .4, W); for (const s of [-1, 1]) { put(.4, 4.6, .6, s * 1.75, 2.3, .4, W); put(4.0, 7, .5, s * 3.5, 3.5, .1, D); } put(3.2, 2.4, .5, 0, 6.0, .1, D); for (let i = 0; i < 70; i++) put(.7 + R() * .9, .3 + R() * .2, .18, (R() - .5) * 8.4, -1 - R() * 16, .42, R() < .5 ? W2 : D); for (const [y, s] of LEDGES) { put(1.5, .26, .6, s, y + 1.75, .62, W); put(.4, .5, .45, s - .5, y + 1.45, .55, W2); put(.4, .5, .45, s + .5, y + 1.45, .55, W2); }
      for (const s of [-1, 1]) put(1.6, 40, 1.4, s * 5.8, -12, .5, W2); add(g, false); }
    // sky all round, seen through the windows
    this.skyM = windSky({}); const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
    this.motes(); this.phase = 0; this.t = 0; this.debris = []; this.tw = []; this.rub = []; this.floatK = 0; this.broken = 0;
  }
  /** dust turning in the coloured light. Takes the place of the embers of other arenas, whose size the game keeps in this.em */
  motes() { const n = 320, R = rng(3), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s[i] = R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); this.em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uH: { value: 700 } }, vertexShader: `attribute float s;uniform float uTime,uH;varying float a;void main(){vec3 p=position*vec3(26.,9.,26.)-vec3(13.,0.,13.);p.y=mod(p.y+uTime*(.1+s*.25),9.);p.x+=sin(uTime*.3+s*30.)*.6;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=smoothstep(.8,3.,-m.z)*(.25+.4*s);gl_PointSize=clamp((.015+.03*s)*uH/-m.z,1.,7.);}`, fragmentShader: `uniform float uPhase;varying float a;void main(){float r=length(gl_PointCoord-.5);vec3 c=mix(vec3(1.,.9,.65),vec3(1.,.3,.25),clamp(uPhase*.5,0.,1.));gl_FragColor=vec4(c*smoothstep(.5,.15,r)*a,1.);}` }); const m = new THREE.Points(g, this.em); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); }
  /** the window of the side wall goes */
  smash() { if (this.broken) return; this.broken = 1; const w = this.windows[BAY]; if (w) w.visible = false; }
  /** the camera stays in the room, except while the fight is out on the wall */
  wall() { return !this.outside; }
  resetTower() { this.broken = 0; this.outside = 0; if (this.windows) for (const k in this.windows) this.windows[k].visible = true; }
  setPhase(n, instant) { this.phase = this.target = n; G.uCrack.value = 0; if (instant) { G.uPhase.value = n; this.shadowDirty = true; } else lights.flash(V(0, 5, -10), '#ff5a4a', 30, 1, 1.4); }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt), p1 = clamp(k), p2 = clamp(k - 1), Lp = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2))); G.uCrack.value = 0;
    Lp(G.uSunCol, [1.08, .98, .90], [1.04, .72, .70], [.86, .50, .72]); Lp(G.uShade, [.40, .36, .62], [.38, .24, .46], [.28, .14, .38]); Lp(G.uDeep, [.22, .20, .42], [.20, .10, .28], [.16, .06, .22]); Lp(G.uRimCol, [1.5, 1.2, .9], [1.7, .8, .8], [1.8, .5, .9]); Lp(G.uFogCol, [.34, .30, .52], [.30, .16, .30], [.20, .07, .20]);
    if (Math.random() < dt * 14) this.spark = this.lamps[Math.random() * this.lamps.length | 0];
  }
}
