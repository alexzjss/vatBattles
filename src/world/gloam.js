// The Dark Enemy, first part: the Kingdom of Darkness.
//   Summit     a snowfield on a peak, black water in the middle of it, the Black Tower far behind with a plinth and a hexagon
//   Blackwood  the forest below, all trees and roots. setPhase(2) sets it on fire, and the ring of fire closes in (fireR)
//   Hexspire   the roof of the tower: six sides, the plinth and the great hexagon. dawnTo = 1 brings the morning (the end of the game)
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box, rock } from './arena.js'; import { bit, cyl, cone, tube } from './kit.js'; import { peaks } from './vista.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, damp, TAU } from '../core/math.js';

const HEX = '#ff2a48', TOWER = '#121019';
/** a sky of its own: two colours and slow cloud. glow: a band of firelight along the horizon */
function dome(scene, top, low) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uTop: { value: new THREE.Color(top) }, uLow: { value: new THREE.Color(low) }, uFire: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime,uFire;uniform vec3 uTop,uLow;${NOISE}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec2 q=n.xz/(y+.3);float c=fbm(q*1.7+vec2(uTime*.02,uTime*.008));float c2=fbm(q*4.-vec2(uTime*.03,0.)+c*2.);float k=smoothstep(.5,.52,c*.6+c2*.4);
      vec3 col=mix(uLow,uTop,smoothstep(.0,.55,y));col=mix(col,col*.55,k);col+=smoothstep(.014,.0,abs(c*.6+c2*.4-.505))*uLow*.5;col+=uFire*vec3(1.5,.45,.06)*exp(-y*7.)*(.8+.4*c2);gl_FragColor=vec4(col,1.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; scene.add(s); return m;
}
/** snow that never stops, in a box round the middle */
function snowfall(scene, n = 900) {
  const R = rng(12), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s[i] = R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime }, vertexShader: 'attribute float s;uniform float uTime;varying float a;void main(){vec3 p=position;p.y=fract(p.y-uTime*(.05+.05*s));p.x=fract(p.x+uTime*.018+sin(uTime*.7+s*30.)*.008);vec3 w=vec3((p.x-.5)*44.,p.y*16.,(p.z-.5)*44.);vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp((22.+30.*s)/-q.z,1.,7.);a=.45+.45*s;}', fragmentShader: 'varying float a;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(.9,.93,1.,a);}' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
}
/** the Black Tower: a needle of dark stone with red slits, and before it the plinth over which the hexagon turns */
function blackTower(scene, mat, z, y0 = 0) {
  const g = []; let y = y0 - 4, w = 7.5; for (let i = 0; i < 6; i++) { const h = 11 - i; g.push(cyl(w, w * .8, h, 0, y, z, i % 2 ? '#1a1724' : TOWER, 2, 6), cyl(w * 1.04, w * .96, .7, 0, y + h - .7, z, '#2a2436', 2, 6)); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.push(box(.35, h * .3, .3, Math.sin(a) * w * .86, y + h * .55, z + Math.cos(a) * w * .86, '#c8142a', 7, a)); } y += h; w *= .78; }
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .8; g.push(cone(.55, 9, Math.sin(a) * w * 1.6, y - 2, z + Math.cos(a) * w * 1.6, TOWER, 2, 4)); } g.push(cone(w * .8, 12, 0, y, z, TOWER, 2, 6)); scene.add(new THREE.Mesh(mergeGeometries(g), mat));
  const p = [cyl(3.2, 3.0, .5, 0, y0, -21, '#2b2634', 0, 6), cyl(2.3, 2.1, .5, 0, y0 + .5, -21, '#221e2b', 0, 6), cyl(1.0, .75, 2.0, 0, y0 + 1, -21, TOWER, 0, 6), cyl(1.05, 1.15, .3, 0, y0 + 3, -21, '#2b2634', 0, 6)]; const plinth = new THREE.Mesh(mergeGeometries(p), mat); plinth.layers.enable(1); scene.add(plinth);
  const hex = new THREE.Group(); hex.add(new THREE.Mesh(prep(new THREE.TorusGeometry(1.35, .12, 4, 6).toNonIndexed(), HEX, 7), mat), new THREE.Mesh(prep(new THREE.TorusGeometry(.75, .05, 4, 6).toNonIndexed(), '#ff8a9a', 7), mat)); hex.position.set(0, y0 + 5.0, -21); scene.add(hex); return hex;
}
const light = (sun, shade, deep, rim, fog) => { G.uSunCol.value.setRGB(...sun); G.uShade.value.setRGB(...shade); G.uDeep.value.setRGB(...deep); G.uRimCol.value.setRGB(...rim); G.uFogCol.value.setRGB(...fog); G.uCrack.value = 0; };
const bank = (R, mat, scene, n, r0, r1, c, s0, s1, y = 0) => { const im = new THREE.InstancedMesh(prep(rock(5), c, 2), mat, n); for (let i = 0; i < n; i++) { const a = R() * TAU, d = lerp(r0, r1, R()), s = lerp(s0, s1, R() * R()); im.setMatrixAt(i, M4(Math.sin(a) * d, y + s * .1, Math.cos(a) * d, R() * 6, R() * .6, R() * .6, s * (.8 + R() * .7), s, s)); } im.frustumCulled = false; im.layers.enable(1); scene.add(im); };

export class Summit extends Arena {
  build(scene) {
    this.R = 13; this.camR = 15; this.bare = 1; this.dust = '#dfe6fa'; this.t = 0; const mat = this.mat = celEnv(), R = rng(221), add = (g, sh = true) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    // the snowfield, and the drop around it
    add(prep(new THREE.CircleGeometry(17.5, 64).toNonIndexed().rotateX(-Math.PI / 2), '#c3cbe4', 2)); add(mergeGeometries([cyl(22, 17.5, 9, 0, -9, 0, '#8e96b8', 2, 40), cyl(30, 20, 26, 0, -35, 0, '#3a3a52', 2, 24)]));
    // black water in the middle, shallow: it is walked on
    this.water = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, uAt: { value: V() } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 uAt;${NOISE}
      void main(){float r=length(w.xz),e=r+(fbm(w.xz*.45)-.5)*3.2;if(e>8.2)discard;vec2 q=w.xz*.55;float n=fbm(q+vec2(uTime*.05,-uTime*.03)),m=fbm(q*2.3-vec2(uTime*.08,0.)+n);vec3 col=mix(vec3(.03,.05,.11),vec3(.10,.17,.32),smoothstep(.42,.62,m));col+=smoothstep(.016,.0,abs(m-.55))*vec3(.45,.6,.95);
        float d=length(w.xz-uAt.xz);col+=smoothstep(.06,.0,abs(fract(d*1.3-uTime*1.4)-.5)-.44)*smoothstep(2.2,.4,d)*vec3(.5,.65,.95);col+=smoothstep(7.4,8.2,e)*vec3(.55,.62,.8);gl_FragColor=vec4(col,.92);}` });
    const w = new THREE.Mesh(new THREE.CircleGeometry(10, 48).rotateX(-Math.PI / 2), this.water); w.position.y = .025; w.renderOrder = 2; scene.add(w);
    // stones and ice at the rim, and teeth of rock further out
    bank(R, mat, scene, 130, 13.8, 17, '#7a82a6', .25, 1.2); bank(R, mat, scene, 40, 16.5, 19.5, '#aab4d8', .8, 2.6, -.6);
    { const g = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 16 + R() * 4; if (Math.cos(a) < -.9) continue; g.push(bit(new THREE.ConeGeometry(.35 + R() * .5, 1.6 + R() * 2.6, 5), i % 3 ? '#565d80' : '#9fc2e8', 2, Math.sin(a) * d, .6, Math.cos(a) * d, R() * 6, (R() - .5) * .4, (R() - .5) * .4)); } add(mergeGeometries(g)); }
    for (const [seed, o] of [[31, { n: 20, d: 90, h: 34, c: '#2b2b48', snow: '#8b93bc', y: -26 }], [47, { n: 14, d: 125, h: 62, c: '#222038', snow: '#6a6e98', y: -30 }]]) add(mergeGeometries(peaks(seed, o)), false);
    this.hex = blackTower(scene, mat, -62, -1); this.skyM = dome(scene, '#14102c', '#6a2440'); snowfall(scene); this.at = V();
  }
  setPhase() { }
  resetTower() { }
  /** ripples follow whoever walks in the water */
  fit(f, h, mine) { if (mine) this.water.uniforms.uAt.value.copy(f.pos); }
  update(dt) { this.t += dt; this.hex.rotation.z += dt * .35; this.hex.position.y = 4 + Math.sin(this.t * .8) * .25; light([1.0, 1.02, 1.14], [.34, .36, .60], [.19, .20, .40], [1.5, .55, .62], [.20, .15, .30]); }
}

const BARK = ['#241c2a', '#2d2232', '#1c1622'];
function limb(a, b, r0, r1, c, n = 6) { const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); return prep(new THREE.CylinderGeometry(r1, r0, l, n).toNonIndexed().applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, .5), q, V(1, 1, 1))), c, 2); }
/** a tree that twisted as it grew: forks of bent limbs and roots out of the ground */
function tree(seed) {
  const R = rng(seed), g = [], c = BARK[seed % 3], grow = (p, d, l, r, k) => { let q = d.clone(); for (let i = 0; i < 2; i++) { const e = p.clone().addScaledVector(q, l / 2), r1 = r * .8; g.push(limb(p, e, r, r1, c, k > 2 ? 7 : 4)); p = e; r = r1; q.add(V((R() - .5) * .9, (R() - .25) * .4, (R() - .5) * .9)).normalize(); } if (!k) return; const n = 2 + (R() < .4); for (let i = 0; i < n; i++) { const t = i / n * TAU + R() * 2; grow(p, V(Math.cos(t) * .8, .5 + R() * .5, Math.sin(t) * .8).add(q.clone().multiplyScalar(.6)).normalize(), l * (.62 + R() * .2), r * .7, k - 1); } };
  grow(V(0, -.2, 0), V((R() - .5) * .3, 1, (R() - .5) * .3).normalize(), 4.4, .52, 3); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R(), m = V(Math.sin(a) * .8, .12 + R() * .2, Math.cos(a) * .8), e = V(Math.sin(a + .3) * (1.7 + R()), -.1, Math.cos(a + .3) * (1.7 + R())); g.push(limb(V(0, .9, 0), m, .26, .14, c, 5), limb(m, e, .14, .03, c, 5)); } return mergeGeometries(g);
}
/** tongues of flame that stand in a ring of radius uR, drawn to face the camera */
function fires(scene, n, spread, size, seed) {
  const R = rng(seed), q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([(i + R() * .8) / n * TAU, R() * spread, size[0] + R() * R() * (size[1] - size[0]), R() * 20], i * 4); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, uR: { value: 30 }, uK: { value: 0 } }, vertexShader: 'attribute vec4 a;uniform float uR,uK;varying vec2 v;varying float s;void main(){v=uv;s=a.w;float r=uR+a.y;vec3 c=vec3(sin(a.x)*r,0.,cos(a.x)*r);vec4 p=viewMatrix*vec4(c,1.);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;p.xyz+=vec3(1.,0.,0.)*position.x*a.z*.75*uK+up*position.y*a.z*1.5*uK;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 v;varying float s;uniform float uTime;${NOISE}
    void main(){vec2 p=vec2((v.x-.5)*2.,v.y);float n=fbm(vec2(p.x*2.2+s,p.y*2.6-uTime*2.4));float w=(1.-p.y)*.95+(n-.5)*.9;float f=w-abs(p.x+(n-.5)*.5*p.y);if(f<.04||v.y>.97)discard;vec3 col=f>.42?vec3(1.12,.82,.26):f>.2?vec3(1.0,.34,.03):vec3(.52,.06,.03);gl_FragColor=vec4(col,0.);}`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 6; scene.add(s); return m;
}

export class Blackwood extends Arena {
  build(scene) {
    this.R = 14; this.camR = 15.6; this.bare = 1; this.dust = '#6a5a70'; this.t = 0; this.fireR = this.fireTo = 30; this.burn = this.burnTo = 0; const mat = this.mat = celEnv(), R = rng(513), add = (g, sh = true) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(prep(new THREE.CircleGeometry(90, 64).toNonIndexed().rotateX(-Math.PI / 2), '#3a2c40', 2));
    // roots across the floor, thick at the trees and thin where they reach the middle
    { const g = []; for (let i = 0; i < 46; i++) { const a = R() * TAU, r0 = 14.5 + R() * 5, r1 = 3 + R() * 9, pts = []; for (let k = 0; k < 5; k++) { const u = k / 4, b = a + Math.sin(u * 5 + i) * .12 * u, r = lerp(r0, r1, u); pts.push(V(Math.sin(b) * r, lerp(.16, -.02, u) + (k % 2) * .03, Math.cos(b) * r)); } g.push(tube(pts, t => lerp(.24, .03, t), BARK[i % 3], 2, 24, 6)); } add(mergeGeometries(g), false); }
    { const g = []; for (let i = 0; i < 170; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 16; g.push(box(.06 + R() * .12, .03, .06 + R() * .2, Math.sin(a) * d, .012, Math.cos(a) * d, i % 4 ? '#22182a' : '#5a3a48', 2, R() * 6)); } add(mergeGeometries(g), false); }
    // the wood: three kinds of tree, close packed
    const kinds = [tree(3), tree(8), tree(17)], sets = [[], [], []]; for (let i = 0; i < 150; i++) { const near = i < 46, a = near ? i / 46 * TAU + R() * .1 : R() * TAU, d = near ? 16.2 + R() * 2.4 : 19 + R() * 24; if (Math.abs(Math.sin(a) * d) < 4 && Math.cos(a) < 0) continue; sets[i % 3].push(M4(Math.sin(a) * d, 0, Math.cos(a) * d, R() * 6, 0, 0, .8 + R() * .5, .9 + R() * .7, .8 + R() * .5)); } sets.forEach((s, k) => { const im = new THREE.InstancedMesh(kinds[k], mat, s.length); s.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; im.layers.enable(1); scene.add(im); });
    bank(R, mat, scene, 90, 14.6, 19, '#2a2034', .2, 1.1);
    this.hex = blackTower(scene, mat, -66); this.skyM = dome(scene, '#0c0718', '#481432');
    this.flames = [fires(scene, 150, .9, [.7, 2.2], 5), fires(scene, 130, 4.5, [1.4, 4.2], 9)];
  }
  setPhase(n, instant) { this.burnTo = n > 1 ? 1 : 0; this.fireTo = n > 1 ? 10.6 : 30; if (instant) { this.burn = this.burnTo; this.fireR = n > 1 ? 10.6 : 30; } else if (n > 1) { this.fireR = 17; lights.flash(V(0, 4, 0), '#ff6a1a', 40, 1.4, 1.6); } }
  resetTower() { this.fireR = this.fireTo = 30; this.burn = this.burnTo = 0; }
  update(dt) {
    this.t += dt; this.hex.rotation.z += dt * .35; this.hex.position.y = 5 + Math.sin(this.t * .8) * .25; this.burn = damp(this.burn, this.burnTo, .9, dt); this.fireR = damp(this.fireR, this.fireTo, .8, dt); const b = this.burn, on = Math.min(1, b * 2); for (const [i, m] of this.flames.entries()) { m.uniforms.uR.value = this.fireR + (i ? 1.4 : .25); m.uniforms.uK.value = on * (.9 + .1 * Math.sin(this.t * 6 + i)); } this.skyM.uniforms.uFire.value = b * .8;
    light([lerp(.86, 1.25, b), lerp(.82, .70, b), lerp(1.08, .52, b)], [lerp(.33, .48, b), .25, lerp(.52, .30, b)], [lerp(.19, .28, b), .12, lerp(.34, .17, b)], [lerp(.9, 2.0, b), lerp(.45, .80, b), lerp(1.3, .25, b)], [lerp(.14, .40, b), lerp(.08, .12, b), lerp(.22, .08, b)]);
    if (b > .3 && Math.random() < dt * 9) lights.flash(V(Math.sin(this.t * 3.1) * this.fireR * .8, 1.6, Math.cos(this.t * 2.3) * this.fireR * .8), '#ff6a1a', 6 * b, .5, 1);
  }
}

/** the roof of the Black Tower */
export class Hexspire extends Arena {
  build(scene) {
    this.R = 12; this.camR = 14.5; this.bare = 1; this.dust = '#8a84a0'; this.t = 0; this.dawn = this.dawnTo = 0; const mat = this.mat = celEnv(), R = rng(907), add = (g, sh = true) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; }, E = 14.2;
    add(mergeGeometries([cyl(E, E, 1, 0, -1, 0, '#211e2c', 2, 6), cyl(E * .93, E, 3, 0, -4, 0, '#16131f', 2, 6), cyl(E * .72, E * .93, 40, 0, -44, 0, TOWER, 2, 6)]));
    // six-sided rings set into the floor, the innermost ones lit
    { const g = []; for (const [r, w, c, m] of [[13.4, .12, '#c8142a', 7], [11.2, .5, '#2b2738', 2], [8.2, .06, '#8a1022', 7], [5.0, .40, '#2b2738', 2], [2.4, .05, '#8a1022', 7]]) g.push(prep(new THREE.RingGeometry(r - w, r, 6, 1).toNonIndexed().rotateX(-Math.PI / 2).rotateY(Math.PI / 6).translate(0, .012 + g.length * .001, 0), c, m));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.push(box(.10, .02, 11, Math.sin(a) * 6.8, .006, Math.cos(a) * 6.8, '#2f2a3e', 2, a)); } add(mergeGeometries(g), false); }
    // a pillar and a needle at each corner
    { const g = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a) * 13.3, z = Math.cos(a) * 13.3; if (i === 3) continue; g.push(cyl(.75, .6, 2.6, x, 0, z, '#241f31', 2, 6), cyl(.85, .85, .3, x, 2.6, z, '#35304a', 2, 6), cone(.42, 2.6, x, 2.9, z, TOWER, 2, 6), box(.14, 1.5, .14, x - Math.sin(a) * .7, 1.3, z - Math.cos(a) * .7, '#c8142a', 7, a)); } add(mergeGeometries(g)); }
    { const p = [cyl(2.6, 2.4, .35, 0, 0, -13, '#2b2634', 0, 6), cyl(1.8, 1.65, .35, 0, .35, -13, '#221e2b', 0, 6), cyl(.85, .65, 1.5, 0, .7, -13, TOWER, 0, 6), cyl(.9, 1.0, .25, 0, 2.2, -13, '#2b2634', 0, 6)]; add(mergeGeometries(p)); }
    this.hex = new THREE.Group(); this.hex.add(new THREE.Mesh(prep(new THREE.TorusGeometry(2.5, .17, 4, 6).toNonIndexed(), HEX, 7), mat), new THREE.Mesh(prep(new THREE.TorusGeometry(1.5, .07, 4, 6).toNonIndexed(), '#ff8a9a', 7), mat)); this.hex.position.set(0, 5.4, -13.4); scene.add(this.hex);
    for (const [seed, o] of [[71, { n: 22, d: 80, h: 26, c: '#1f1c34', snow: '#6a6a94', y: -48 }], [83, { n: 14, d: 120, h: 50, c: '#191730', snow: '#545478', y: -50 }]]) add(mergeGeometries(peaks(seed, o)), false);
    this.night = [new THREE.Color('#0a0716'), new THREE.Color('#4a1230')]; this.day = [new THREE.Color('#3a5aa8'), new THREE.Color('#ffb070')]; this.skyM = dome(scene, '#0a0716', '#4a1230');
  }
  setPhase() { }
  resetTower() { this.dawn = this.dawnTo = 0; }
  update(dt) {
    this.t += dt; const d = this.dawn = damp(this.dawn, this.dawnTo, .6, dt); this.hex.rotation.z += dt * .3 * (1 - d); this.hex.position.y = 5.4 + Math.sin(this.t * .7) * .25 - d * 1.2; const U = this.skyM.uniforms; U.uTop.value.lerpColors(this.night[0], this.day[0], d); U.uLow.value.lerpColors(this.night[1], this.day[1], d);
    light([lerp(.92, 1.25, d), lerp(.88, 1.05, d), lerp(1.12, .82, d)], [lerp(.33, .56, d), lerp(.30, .44, d), lerp(.55, .60, d)], [lerp(.18, .34, d), lerp(.16, .24, d), lerp(.34, .42, d)], [lerp(1.6, 1.8, d), lerp(.42, 1.1, d), lerp(.60, .60, d)], [lerp(.14, .75, d), lerp(.08, .55, d), lerp(.20, .48, d)]);
  }
}
