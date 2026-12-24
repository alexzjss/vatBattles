// The red world (chapter `giant`): a sky with neither sun nor moon, red sand and a ruined coliseum. RedColiseum is the fighting ground; the road that leads to it is roads/redway.js.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, box, M4 } from './arena.js'; import { bit, stones } from './kit.js'; import { lance, LANCE } from './lance.js'; import { celEnv, prep, G, NOISE } from '../render/cel.js'; import { V, rng, lerp, damp, TAU } from '../core/math.js';
export const SAND = '#8a3a30', SAND2 = '#742c28', STONE = '#8a605a', DARK = '#5e3c3c', PALE = '#a8766a', BONE = '#c8b098', IRON = '#2e2226', GILT = '#b8883c';
/** dunes: height of the sand at x, z away from anything built */
export const dune = (x, z) => 2.4 * Math.sin(x * .085 + Math.sin(z * .04) * 2) ** 2 + 1.5 * Math.sin(z * .11 + x * .05) ** 2 + .5 * Math.sin(x * .31 + z * .23);
/** a sheet of sand, x0..x1 by z0..z1, at height h(x, z); two tones by slope */
export function ground(mat, x0, x1, z0, z1, h, nx = 110, nz = 150) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2).toNonIndexed(), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, h(P.getX(i), P.getZ(i)));
  g.computeVertexNormals(); prep(g, SAND, 2); const C = g.attributes.aColor, N = g.attributes.normal, a = new THREE.Color(SAND), b = new THREE.Color(SAND2);
  for (let i = 0; i < C.count; i += 3) { const c = N.getY(i) < .95 ? b : a; for (let k = 0; k < 3; k++) C.setXYZ(i + k, c.r, c.g, c.b); }
  return new THREE.Mesh(g, mat);
}
/** one bay of the coliseum: two piers, a lintel and the storeys above, some of them gone. h: storeys left (0..3) */
function bay(w, h, R) {
  const g = [], c = i => [STONE, DARK, PALE][i % 3];
  for (let s = 0; s < 3; s++) { const y = s * 5; if (s >= h) break; for (const q of [-1, 1]) g.push(box(1.3, 4.2, 1.9, q * (w / 2 - .5), y + 2.1, 0, c(s))); g.push(box(w + .3, .8, 2.2, 0, y + 4.6, 0, PALE));
    for (const q of [-1, 1]) g.push(box(w * .28, .7, 1.7, q * (w / 2 - .7 - w * .16), y + 4.0, 0, c(s + 1), 0, 0, q * -.55)); }
  if (h < 3) for (let i = 0; i < 4; i++) g.push(box(.7 + R(), .5 + R() * 1.4, 1.4, (R() - .5) * (w - 1), h * 5 + R() * .4, (R() - .5) * .4, c(i), 0, R(), R() * .4));
  return g;
}
/** the ring of the coliseum round (cx, cz), radius r. gap(a): no bays at that angle */
export function coliseum(cx, cz, r, seed = 5, gap = () => false, y = 0) {
  const g = [], R = rng(seed), n = Math.round(TAU * r / 4.6);
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU; if (gap(a)) continue; const h = Math.max(0, Math.min(3, Math.round(2.1 + Math.sin(a * 2 + seed) * 1.3 + (R() - .5) * 1.6))), m = M4(cx + Math.sin(a) * r, y, cz + Math.cos(a) * r, a); g.push(...bay(TAU * r / n, h, R).map(q => q.applyMatrix4(m))); }
  // the tiers inside, going down to the sand
  for (let k = 0; k < 3; k++) { const q = r - 2 - k * 1.7, m = Math.round(TAU * q / 3.4); for (let i = 0; i < m; i++) { const a = i / m * TAU; if (gap(a) || R() < .12) continue; g.push(box(TAU * q / m * 1.03, 2.6 - k * .8, 1.7, cx + Math.sin(a) * q, y + (2.6 - k * .8) / 2, cz + Math.cos(a) * q, k % 2 ? DARK : STONE, 0, a)); } }
  return g;
}
/** a sword or spear left standing in the sand */
export const relic = (x, y, z, s, tilt, ry) => [box(.09 * s, 2.0 * s, .09 * s, 0, .9 * s, 0, IRON, 4), box(.5 * s, .09 * s, .1 * s, 0, 1.6 * s, 0, GILT, 4), box(.13 * s, .3 * s, .13 * s, 0, 2.0 * s, 0, DARK, 2)].map(g => g.applyMatrix4(M4(x, y - .2, z, ry, tilt, tilt * .6)));
export class RedColiseum extends Arena {
  build(scene) {
    this.R = 21; this.camR = this.far = 27; /* far: past the usual camera limit, the sand is wider than most */ this.dust = '#c8705a'; const mat = this.mat = celEnv(), R = rng(83), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(ground(mat, -90, 90, -90, 90, (x, z) => { const d = Math.hypot(x, z); return Math.max(0, Math.min(1, (d - 40) / 18)) * dune(x, z) - .001; }, 120, 120));
    add(coliseum(0, 0, 32, 5));
    add(Array.from({ length: 70 }, () => { const a = R() * TAU, d = 22 + R() * 5; return relic(Math.sin(a) * d, 0, Math.cos(a) * d, .7 + R() * .7, (R() - .5) * .9, R() * TAU); }).flat());
    this.rub = stones(R, 160, DARK, mat, () => { const a = R() * TAU, d = 21.4 + R() * 6; return [Math.sin(a) * d, .08, Math.cos(a) * d, .1 + R() * R() * .7]; }).map(m => add(m)); this.rub.forEach(m => m.userData.s = []);
    this.standLance(mat, add); this.sky(); this.embers(); this.smoke(); Object.assign(this, { phase: 0, t: 0, floatK: 0, debris: [], tw: [] });
  }
  /** the pieces of this place that the fight uses, carried to another stage in a duel */
  props() { return [this.lance, this.mark].filter(Boolean); }
  /** what flies when something that large hits the tiers at p, coming along k: blocks of the coliseum, that fall and lie where they land */
  wreckage(p, k) {
    const n = 70, m = new THREE.InstancedMesh(box(1, .7, .8, 0, 0, 0, STONE, 0), this.mat, n), R = rng(9), side = V(-k.z, 0, k.x); m.frustumCulled = false; this.scene.add(m);
    const B = Array.from({ length: n }, () => ({ p: p.clone().addScaledVector(side, (R() - .5) * 7).addScaledVector(k, R() * 1.5).add(V(0, .3 + R() * 4.5, 0)), v: V(0, 3 + R() * 7, 0).addScaledVector(k, -(R() * 9 - 2)).addScaledVector(side, (R() - .5) * 8), r: V(R() * 6, R() * 6, R() * 6), w: V(R() - .5, R() - .5, R() - .5).multiplyScalar(12), s: .35 + R() * R() * 1.1 }));
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(), step = dt => { B.forEach((b, i) => { const low = b.s * .3; if (!b.rest) { b.v.y -= 18 * dt; b.p.addScaledVector(b.v, dt); b.r.addScaledVector(b.w, dt); if (b.p.y < low) { b.p.y = low; b.v.multiplyScalar(.4); b.v.y = Math.abs(b.v.y); b.w.multiplyScalar(.5); if (b.v.lengthSq() < 2) b.rest = 1; } } m.setMatrixAt(i, M.compose(b.p, q.setFromEuler(e.set(b.r.x, b.r.y, b.r.z)), sc.setScalar(b.s))); }); m.instanceMatrix.needsUpdate = true; };
    step(0); return { step, end: () => { this.scene.remove(m); m.geometry.dispose(); m.dispose(); } };
  }
  /** the lance, planted at the edge of the sand where it can be run to. carry(): a smaller copy for the hand that takes it */
  standLance(mat, add) {
    const foot = this.foot = V(-13.5, 0, -13.5), lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.16, 0, .14)), up = V(0, 1, 0).applyQuaternion(lean), geo = mergeGeometries(lance()), L = this.lance = add(new THREE.Mesh(geo, mat)); L.position.copy(foot).addScaledVector(up, -.5); L.quaternion.copy(lean);
    this.lanceAt = k => L.position.clone().addScaledVector(up, LANCE * k); this.carry = () => { const h = new THREE.Mesh(geo, mat); h.scale.setScalar(.55); h.frustumCulled = false; return h; };
    add(Array.from({ length: 9 }, (_, i) => bit(new THREE.IcosahedronGeometry(.45, 0), i % 2 ? '#4a2024' : '#5a2a2a', 2, foot.x + Math.sin(i * 2.4) * .8, .1, foot.z + Math.cos(i * 2.4) * .8, i, i * 2, 0)));
    const m = this.mark = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.1, 40).rotateX(-Math.PI / 2).translate(foot.x, .08, foot.z), new THREE.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: .8, depthWrite: false })); m.visible = false; this.scene.add(m);
  }
  /** low red cloud over black: no sun, no moon, no stars */
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase;${NOISE}
      void main(){ vec3 n=normalize(d); float y=n.y; vec2 q=n.xz/(max(y,0.)+.26); float c=fbm(q*1.1+vec2(uTime*.006,uTime*.002)),m=c*.6+fbm(q*2.7-vec2(uTime*.011,0.)+c*2.2)*.4;
        float hz=exp(-max(y,0.)*4.2); vec3 sky=mix(vec3(.020,.006,.010),vec3(.36,.055,.040),hz); vec3 cl=mix(vec3(.085,.012,.018),vec3(.50,.10,.055),hz*.9), cl2=mix(vec3(.040,.007,.012),vec3(.20,.030,.030),hz);
        float a=smoothstep(.47,.485,m),b=smoothstep(.56,.575,m); vec3 col=mix(sky,cl,a); col=mix(col,cl2,b); col+=smoothstep(.016,.0,abs(m-.478))*vec3(.30,.05,.02)*(.3+hz); col+=vec3(.55,.20,.08)*pow(hz,6.)*(.6+.4*fbm(n.xz*5.));
        col*=1.+uPhase*.12; gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = n; this.shadowDirty = true; } }
  resetTower() { }
  update(dt) {
    this.t += dt; G.uPhase.value = damp(G.uPhase.value, this.target ?? 0, 1.3, dt); G.uCrack.value = 0; const p = Math.min(1, G.uPhase.value), L = (u, a, b) => u.value.setRGB(...[0, 1, 2].map(i => lerp(a[i], b[i], p)));
    L(G.uSunCol, [.98, .70, .58], [1.08, .66, .48]); L(G.uShade, [.38, .20, .27], [.40, .17, .22]); L(G.uDeep, [.20, .09, .16], [.20, .07, .12]); L(G.uRimCol, [1.7, .55, .34], [2.0, .62, .28]); L(G.uFogCol, [.17, .040, .036], [.22, .045, .030]);
  }
}
