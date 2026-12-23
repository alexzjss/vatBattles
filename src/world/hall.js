// Inside the tower: a round stone hall under the roof. The floor above fell through, so moonlight and the glow of the ritual come down the hole.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box, rock } from './arena.js'; import { Spire } from './spire.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js'; import { ouroboros, coil } from './vista.js';
const S = '#7d84a0', D = '#50566f', L = '#a0a8be', DK = '#33384e', AMBER = '#f0a848', IRON = '#2a2d3a', RED = '#6e1622';
const N = 12, WR = 17.4, H = 15, SIDE = 2 * WR * Math.tan(Math.PI / N) + .12, HOLE = 5.6;
const cyl = (r0, r1, h, x, y, z, c, m = 0, n = 12) => prep(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
/** pointed window as a path */
const win = (P, w, y0, y1) => { P.moveTo(-w / 2, y0); P.lineTo(w / 2, y0); P.lineTo(w / 2, y1); P.quadraticCurveTo(w / 2, y1 + w * .62, 0, y1 + w * 1.02); P.quadraticCurveTo(-w / 2, y1 + w * .62, -w / 2, y1); P.closePath(); return P; };
const at = (a, geo, c, m = 0) => prep((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, WR))), c, m);
function walls() {
  const g = [], R = rng(27);
  for (let i = 0; i < N; i++) { const a = i / N * TAU, open = i % 2 === 0, s = new THREE.Shape(); s.moveTo(-SIDE / 2, 0); s.lineTo(SIDE / 2, 0); s.lineTo(SIDE / 2, H); s.lineTo(-SIDE / 2, H); s.closePath(); if (open) s.holes.push(win(new THREE.Path(), 3.5, 2.1, 7.4)); const w = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 8 }); w.computeVertexNormals(); g.push(at(a, w, S)); const bx = (x, y, z, W, h, d, c, m) => g.push(at(a, new THREE.BoxGeometry(W, h, d).translate(x, y, z), c, m));
    if (open) { const f = win(new THREE.Shape(), 4.3, 1.7, 7.5); f.holes.push(win(new THREE.Path(), 3.5, 2.1, 7.4)); const q = new THREE.ExtrudeGeometry(f, { depth: .5, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -.35); q.computeVertexNormals(); g.push(at(a, q, L)); bx(0, 1.85, -.4, 4.9, .4, 1, L); if (i % 4 === 0) { bx(0, 4.9, .3, .22, 5.8, .3, DK, 2); bx(0, 6.2, .3, 3.4, .2, .3, DK, 2); } else for (let k = 0; k < 4; k++) bx(-1.4 + k * .95, 2.1 + R() * 1.2, .3, .16, 1.2 + R() * 3.2, .2, DK, 2); }
    else { bx(0, 5.6, -.14, 3.2, 6.6, .3, D); bx(0, 9.05, -.24, 3.7, .35, .55, L); bx(0, 2.2, -.24, 3.7, .35, .55, L); if (i % 4 === 1) bx((R() - .5) * .3, 5.7, -.34, 1.9, 5.6, .08, RED, 5); }
    bx(0, .5, -.2, SIDE, 1, .5, D); bx(0, 11, -.25, SIDE, .5, .6, L); const b = a + Math.PI / N, r = WR - .55; g.push(cyl(.86, .78, 11.2, Math.sin(b) * r, 0, Math.cos(b) * r, D, 0, 10), cyl(1.15, 1.15, .7, Math.sin(b) * r, 0, Math.cos(b) * r, L, 0, 10), cyl(.8, 1.2, .8, Math.sin(b) * r, 10.8, Math.cos(b) * r, L, 0, 10));
    const len = i % 3 === 1 ? 4.6 : 9.6; g.push(box(.8, 1, len, Math.sin(b) * (r - len / 2), H - 2.1 - (i % 3 === 1 ? .5 : 0), Math.cos(b) * (r - len / 2), D, 0, b, 0, i % 3 === 1 ? -.14 : 0)); }
  // what is left of the floor above, torn round the hole
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r0 = HOLE + R() * 2.2, r1 = WR + .4, l = r1 - r0, m = (r0 + r1) / 2; g.push(box(r1 * TAU / 40 * 1.02, .7, l, Math.sin(a) * m, H - .5 + R() * .12, Math.cos(a) * m, i % 5 ? S : D, 0, a)); }
  // a stair climbs the wall; whole runs of it are gone
  for (let i = 0; i < 78; i++) { if ((i > 17 && i < 25) || (i > 43 && i < 55) || R() < .06) continue; const a = 2.2 + i * .062, r = WR - 1.25, y = .16 + i * .175; g.push(box(1.12, .2, 2, Math.sin(a) * r, y, Math.cos(a) * r, i % 3 ? S : L, 0, a), box(.9, .5, .8, Math.sin(a) * (r + .6), y - .3, Math.cos(a) * (r + .6), D, 0, a)); }
  for (let i = 0; i < 6; i++) { const a = (i * 2 + 1.5) / N * TAU + .16, x = Math.sin(a) * 15.6, z = Math.cos(a) * 15.6; g.push(cyl(.34, .10, .12, x, 0, z, IRON, 4, 6), cyl(.05, .05, 1.7, x, 0, z, IRON, 4, 6), cyl(.16, .38, .32, x, 1.7, z, IRON, 4, 8), cyl(.33, .28, .06, x, 2.0, z, AMBER, 7, 8), prep(new THREE.ConeGeometry(.20, .62, 6).toNonIndexed().translate(x, 2.34, z), '#ff8a2a', 7), prep(new THREE.ConeGeometry(.10, .40, 6).toNonIndexed().translate(x + .12, 2.24, z + .06), '#ffd070', 7)); }
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 14.4 + R() * 1.8, w = .9 + R() * 1.9; g.push(box(w, .5, w * .8, Math.sin(a) * d, .2 + R() * .5, Math.cos(a) * d, i % 3 ? S : D, 0, R() * 6, (R() - .5) * .8, (R() - .5) * .8)); }
  return g;
}
export class Hall extends Spire {
  build(scene) {
    this.R = 13.4; this.open = false; this.camR = 15.9; const mat = this.mat = celEnv(), R = rng(71), add = (m, sh = true) => { if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(WR + 1, 60).toNonIndexed().rotateX(-Math.PI / 2), '#858ca4', 8), mat)); this.shell = add(new THREE.Mesh(mergeGeometries([...walls(), ...[1, 3, 5, 7, 9, 11].flatMap((i, k) => { const a = i / N * TAU, x = Math.sin(a) * 16.75, z = Math.cos(a) * 16.75; return [cyl(.46, .40, 13.4, x, 0, z, D, 0), cyl(.9, .7, .7, x, 0, z, L, 0), ...coil(x, z, .66, .27, .5, 9.6, 3.4, k % 2 ? 1 : -1, '#4f6076')]; })]), mat)); add(new THREE.Mesh(mergeGeometries(ouroboros(52, 4)), mat), false);
    const sets = [[], [], []]; for (let i = 0; i < 190; i++) { const a = R() * TAU, d = 13.9 + Math.pow(R(), .8) * 2.6, s = .10 + R() * R() * .7; sets[i % 3].push({ x: Math.sin(a) * d, y: s * .3 + R() * smooth(14.5, 16.4, d) * .5, z: Math.cos(a) * d, s, e: [R() * 6, R() * 6, R() * 6], sx: .8 + R() * .7 }); }
    this.rub = sets.map((s, i) => { const m = add(new THREE.InstancedMesh(rock(i + 31), mat, s.length)), c = new THREE.Color(S), k = m.geometry.attributes.aColor; for (let q = 0; q < k.count; q++) k.setXYZ(q, c.r, c.g, c.b); m.userData.s = s; s.forEach((o, q) => m.setMatrixAt(q, M4(o.x, o.y, o.z, o.e[0], o.e[1], o.e[2], o.s * o.sx, o.s, o.s))); return m; });
    this.sky(); this.sea(); this.embers(); this.shafts(); this.phase = 0; this.floatK = 0; this.t = 0; this.debris = []; this.tw = []; this.quake = 0;
    /** the same handle as the circle on the roof: from here only its glow is seen */
    this.rite = { k: 0, want: 0, beam: 0, beamTo: 0, heat: 0, eye: null, jolt: 0, heart: V(0, H, 0), show: (k, h, b) => { this.rite.want = k; this.rite.beamTo = Math.max(b, k * .5); }, reset: () => { this.rite.k = this.rite.want = this.rite.beam = this.rite.beamTo = 0; } };
  }
  /** light that falls through the hole and the windows */
  shafts() {
    this.sf = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, moon: { value: 1 }, rite: { value: 0 } }, vertexShader: `attribute float k;varying vec2 v;varying float vk;void main(){v=uv;vk=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 v;varying float vk;uniform float uTime,moon,rite;${NOISE}void main(){float n=vn(vec2(v.x*18.+uTime*.05,v.y*2.-uTime*.12));if(vk>.5){float a=pow(v.y,1.2)*(.35+.65*n);float s=.6+.4*vn(vec2(v.x*40.,v.y*6.-uTime*3.));gl_FragColor=vec4(vec3(.10,.95,.50)*a*s*rite*1.1+vec3(.16,.22,.38)*a*moon*.32,1.);}else{float e=smoothstep(0.,.25,v.x)*smoothstep(1.,.75,v.x);gl_FragColor=vec4(vec3(.15,.21,.37)*e*v.y*(.4+.6*n)*moon*.75,1.);}}` });
    const list = [], mk = (g, k) => { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (!['position', 'uv'].includes(n)) g.deleteAttribute(n); g.setAttribute('k', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); list.push(g); }; mk(new THREE.CylinderGeometry(HOLE + .6, HOLE - .6, H, 40, 1, true).translate(0, H / 2, 0), 1);
    for (const i of [5, 6, 7, 8, 9]) { const a = i / N * TAU * 1 + 0, x = Math.sin(a), z = Math.cos(a); if (i % 2) continue; for (const o of [-.9, .9]) { const g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position; for (let q = 0; q < 4; q++) { const up = p.getY(q) > 0, s = p.getX(q) * 2; const r = up ? WR : WR - 10, w = (up ? 1.2 : 2.3) * s + o; p.setXYZ(q, x * r + z * w, up ? 8.5 : .05, z * r - x * w); } mk(g, 0); } }
    const m = new THREE.Mesh(mergeGeometries(list), this.sf); m.frustumCulled = false; m.renderOrder = 5; this.scene.add(m);
  }
  embers() { super.embers(); }
  wall() { return false; }
  resetTower() { this.rite.reset(); this.quake = 0; }
  collapse() { this.quake = 1; }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = n; G.uCrack.value = [0, .14, .42][n]; this.rubDirty = true; this.shadowDirty = true; this.floatK = n > 1 ? 1 : 0; } else lights.flash(V(0, 5, 0), '#ff3040', 36, 1.1, 1.6); }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt), E = this.rite; E.k = damp(E.k, E.want, 4, dt); E.beam = damp(E.beam, E.beamTo, 3, dt); G.uCrack.value = damp(G.uCrack.value, [0, .14, .42][P] + this.quake * .5, 1.4, dt); const p1 = clamp(k), p2 = clamp(k - 1), Lp = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2)));
    Lp(G.uSunCol, [.66, .74, 1.0], [.70, .70, .92], [.80, .62, .74]); Lp(G.uShade, [.24, .27, .43], [.25, .23, .37], [.27, .17, .28]); Lp(G.uDeep, [.11, .13, .24], [.12, .10, .20], [.13, .07, .14]); Lp(G.uRimCol, [.7, .95, 1.5], [1.1, .7, 1.0], [1.7, .4, .55]); Lp(G.uFogCol, [.10, .13, .26], [.13, .10, .20], [.20, .06, .12]); G.uCrackA.value.setRGB(.8, .03, .07); G.uCrackB.value.setRGB(2.4, .25, .2);
    this.skyM.uniforms.uRite.value = E.k; this.sf.uniforms.rite.value = E.beam; this.sf.uniforms.moon.value = 1 - .4 * p2; this.float(dt, P);
  }
}
