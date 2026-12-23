// The bank of the Styx: a round stone landing in a red cavern, the river of blood all round it, claws of black rock, a torn roof with fire falling behind it, and four posts that hold the guardian's chains.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box, rock } from './arena.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js'; import { plate, SEALS } from './seals.js'; import { hung } from './chain.js'; import { gates } from './vista.js'; import { falls, turn } from './kit.js';
const R0 = 13, WATER = -1.5, S = '#5d4549', D = '#3b2a30', L = '#7d6260', INK = '#1d1318', IRON = '#2c2830', EMBER = '#ff7a2a';
const cyl = (r0, r1, h, x, y, z, c, m = 0, n = 12, open = false) => prep(new THREE.CylinderGeometry(r1, r0, h, n, 1, open).toNonIndexed().translate(x, y + h / 2, z), c, m);
/** a peak that bends like a claw. bend: how far the tip goes over, towards yaw */
export function claw(R, x, y, z, h, r, bend, yaw, c = D, down = 1, m = 1) {
  const n = 8, k = 9, P = [], ring = []; for (let i = 0; i <= n; i++) { const t = i / n, w = r * Math.pow(1 - t, .85) * (1 + .12 * Math.sin(t * 9 + x)), o = bend * t * t; ring.push(Array.from({ length: k }, (_, q) => { const a = q / k * TAU, j = 1 + (R() - .5) * .34 * (1 - t); const X = Math.sin(a) * w * j, Z = Math.cos(a) * w * j * .72 + o; return [x + X * Math.cos(yaw) + Z * Math.sin(yaw), y + down * (h * (t - .10 * t * t * t) + (R() - .5) * .04 * h * (i && i < n ? 1 : 0)), z - X * Math.sin(yaw) + Z * Math.cos(yaw)]; })); }
  for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) { const a = ring[i][q], b = ring[i][(q + 1) % k], e = ring[i + 1][q], f = ring[i + 1][(q + 1) % k]; down > 0 ? P.push(...a, ...b, ...e, ...b, ...f, ...e) : P.push(...a, ...e, ...b, ...b, ...e, ...f); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, m);
}
/** angle and height of each post, in the order the words are pulled: right wrist, right arm, left wrist, left arm (his own right and left; he faces +z) */
const POSTS = [[-1.92, 5.2], [-2.60, 7.0], [1.92, 5.2], [2.60, 7.0]], PR = 15.7;
function post(i, R) {
  const [a, h] = POSTS[i], g = [], x = Math.sin(a) * PR, z = Math.cos(a) * PR, H = h + 2.2, M = new THREE.Matrix4().makeRotationY(a + Math.PI).setPosition(x, 0, z), put = (w, hh, d, X, Y, Z, c, m = 0, ry = 0, rz = 0) => g.push(box(w, hh, d, X, Y, Z, c, m, ry, rz).applyMatrix4(M)); // +z of the post looks at the middle
  put(3.0, 2.6, 3.0, 0, -1.1, 0, D, 1); put(2.5, .5, 2.5, 0, .35, 0, S); put(2.1, .4, 2.1, 0, .8, 0, L); let y = 1; while (y < H) { const q = .8 + R() * .5, w = lerp(1.62, 1.12, y / H); put(w * (.97 + R() * .06), q * .98, w * (.97 + R() * .06), (R() - .5) * .06, y + q / 2, (R() - .5) * .06, R() < .3 ? L : S, 0, (R() - .5) * .05); y += q; } put(1.0, .5, .9, .12, y + .1, 0, L, 0, .4, .25); put(1.5, .22, 1.5, 0, h - .55, 0, IRON, 2); put(1.5, .22, 1.5, 0, h + .55, 0, IRON, 2);
  { const t = prep(new THREE.TorusGeometry(.42, .10, 7, 16).toNonIndexed(), IRON, 2); t.applyMatrix4(new THREE.Matrix4().makeTranslation(0, h, .98)).applyMatrix4(M); g.push(t); } put(.34, .34, .5, 0, h, .7, IRON, 2);
  put(1.72, 1.9, .16, 0, 2.55, .78, INK, 2); put(1.95, .16, .26, 0, 3.55, .80, IRON, 2); put(1.95, .16, .26, 0, 1.55, .80, IRON, 2);
  return { g, at: V(0, h, 1.32).applyMatrix4(M), seal: V(0, 2.55, .90).applyMatrix4(M), yaw: a + Math.PI };
}
export class Styx extends Arena {
  build(scene) {
    this.R = R0; this.camR = 14.2; this.bare = 1; const mat = this.mat = celEnv(), R = rng(66), add = (m, sh = true) => { if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(R0 + 1.1, 72).toNonIndexed().rotateX(-Math.PI / 2), '#5a454a', 8), mat)); const g = [cyl(R0 + 1.9, R0 + 1.05, 2.6, 0, -2.6, 0, D, 1, 40, true)];
    for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + R() * .05; if (R() < .25) continue; const w = 1.2 + R() * .7; g.push(box(w, .3 + R() * .35, .7, Math.sin(a) * (R0 + .75), .1, Math.cos(a) * (R0 + .75), R() < .4 ? L : S, 0, a + (R() - .5) * .12, (R() - .5) * .10)); }
    // claws of rock: near ones out of the water, far ones as silhouettes, and the roof's own teeth
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 19 + R() * 9, h = 2 + R() * R() * 10; if (Math.cos(a) > .5 && h > 5) continue; g.push(claw(R, Math.sin(a) * d, WATER - .5, Math.cos(a) * d, h, .7 + h * .16, h * (.2 + R() * .5), R() * TAU)); }
    for (const [x, z, h, r, b, y] of [[-24, -34, 24, 7, 20, 1.2], [26, -38, 19, 6, -13, 1.3], [-40, -8, 26, 8, 16, 1.0], [42, -10, 28, 9, -18, 1.4], [-34, 26, 22, 8, 10, .4], [36, 28, 24, 8, -10, 2.4], [0, 46, 26, 11, 8, 3]]) g.push(claw(R, x, WATER - 1, z, h, r, b, y, '#4a2c32'));
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + R() * .2, d = 17 + R() * 17, h = 7 + R() * 9; g.push(claw(R, Math.sin(a) * d, 25, Math.cos(a) * d, h, 1.4 + R() * 1.6, (R() - .5) * 4, R() * TAU, D, -1)); }
    this.posts = POSTS.map((_, i) => { const p = post(i, R); g.push(...p.g); const m = plate(i, 1.75); m.position.copy(p.seal); m.rotation.y = p.yaw; scene.add(m); return { at: p.at, seal: p.seal, m, k: 0, want: 0 }; });
    for (let i = 0; i < 7; i++) { const a = [.35, -.35, 3.14, 1.8, -1.8, .85, -.85][i], x = Math.sin(a) * 14.35, z = Math.cos(a) * 14.35; g.push(cyl(.40, .14, .14, x, 0, z, IRON, 2, 6), cyl(.07, .07, 1.5, x, 0, z, IRON, 2, 6), cyl(.18, .52, .42, x, 1.5, z, IRON, 2, 9), cyl(.46, .40, .08, x, 1.88, z, EMBER, 7, 9)); for (const [ox, oz, r, h] of [[0, 0, .30, .95], [.16, .08, .17, .62], [-.15, .06, .16, .55]]) g.push(prep(new THREE.ConeGeometry(r, h, 6).toNonIndexed().translate(x + ox, 1.92 + h / 2, z + oz), r > .2 ? '#ff5a1c' : '#ffb04a', 7)); }
    for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 13.7 + R() * .9, s = .13 + R() * .10, x = Math.sin(a) * d, z = Math.cos(a) * d; g.push(prep(new THREE.IcosahedronGeometry(s, 1).toNonIndexed().scale(1, .92, 1.12).rotateY(R() * 6).translate(x, s * .8 + R() * .25, z), '#a89478', 2), prep(new THREE.BoxGeometry(s * .9, s * .5, s * .7).toNonIndexed().rotateY(a + Math.PI).translate(x - Math.sin(a) * s * .5, s * .3, z - Math.cos(a) * s * .5), '#8d7a62', 2)); } // the ones who paid no coin
    add(new THREE.Mesh(mergeGeometries(g), mat));
    add(hung([[V(-34, 19, -22), V(30, 22, -30), 7], [V(-30, 24, -40), V(38, 15, -16), 9], [V(-38, 14, 4), V(-12, 26, -44), 6], [V(36, 13, 8), V(16, 27, -46), 7], [V(-20, 24, 24), V(34, 20, 14), 6]], 2.6, mat), false);
    add(new THREE.Mesh(mergeGeometries(turn(gates(), 0, -88, 0, -3)), mat), false); scene.add(falls([[-27, 38, -80, 5, 44, .2], [27, 38, -80, 5, 44, -.2], [-60, 44, -52, 8, 50, .8], [60, 40, -48, 7, 46, -.8]], [.95, .16, .08], [.34, .02, .03], 1.2));
    const sets = [[], [], []]; for (let i = 0; i < 210; i++) { const a = R() * TAU, d = 13.9 + Math.pow(R(), .8) * 4, s = .16 + R() * R() * 1.0 * smooth(14, 15.4, d); sets[i % 3].push({ x: Math.sin(a) * d, y: lerp(.05, WATER - .1, smooth(14.4, 17.6, d)) + s * .2, z: Math.cos(a) * d, s, e: [R() * 6, R() * 6, R() * 6], sx: .8 + R() * .7 }); }
    this.rub = sets.map((s, i) => { const m = add(new THREE.InstancedMesh(rock(i + 51), mat, s.length)), c = new THREE.Color('#4a363b'), k = m.geometry.attributes.aColor; for (let q = 0; q < k.count; q++) k.setXYZ(q, c.r, c.g, c.b); m.userData.s = s; s.forEach((o, q) => m.setMatrixAt(q, M4(o.x, o.y, o.z, o.e[0], o.e[1], o.e[2], o.s * o.sx, o.s, o.s))); return m; });
    this.sky(); this.river(); this.smoke(); this.embers(); this.phase = 0; this.floatK = 0; this.t = 0; this.debris = []; this.tw = []; this.swell = 0; this.quake = 0;
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase, uRage: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase,uRage;${NOISE}
      float trail(vec2 p,vec2 a,vec2 b,float w){ vec2 e=b-a; float t=clamp(dot(p-a,e)/dot(e,e),0.,1.); vec2 q=p-a-e*t; q.x+=.05*sin(t*3.)*(1.-t); float n=vn(vec2(q.x*60.,t*9.+uTime*.5)); return exp(-dot(q,q)/(w*w*(.15+t*t)))*t*(.65+.5*n); }
      void main(){ vec3 n=normalize(d); float y=n.y,p=clamp(uPhase*.5,0.,1.),a=atan(n.x,-n.z);
        // the cavern: strata of rock, darker towards the roof, red light rising from the river
        float st=fbm(vec2(a*3.2,y*9.+fbm(n.xz*4.)*2.)); float b=floor(st*6.)/6.; vec3 cave=mix(vec3(.115,.022,.030),vec3(.040,.012,.022),smoothstep(.0,.75,y))*(.65+.7*b); cave+=vec3(.50,.07,.045)*exp(-max(y,0.)*7.)*(.75+.35*p);
        // where the roof is torn: a sky of embers, violet above and burning below, with fire coming down
        vec2 u=vec2(a,y); float rim=length((u-vec2(.05,.46))/vec2(1.20,.34))+(fbm(u*4.5+3.)-.5)*.75; float hole=smoothstep(1.,.96,rim); float c=fbm(vec2(a*2.2+uTime*.010,y*4.-uTime*.006)),c2=fbm(vec2(a*5.-uTime*.02,y*9.)+c*2.),m=c*.6+c2*.4;
        vec3 sk=mix(vec3(.60,.085,.045),vec3(.20,.028,.070),smoothstep(.10,.72,y)); sk=mix(sk,vec3(.50,.05,.03),p*.5); vec3 cl=mix(vec3(.30,.040,.042),vec3(.075,.014,.036),smoothstep(.1,.7,y)); sk=mix(sk,cl,smoothstep(.47,.49,m)*.75+smoothstep(.57,.59,m)*.25);
        float f=trail(u,vec2(-.30,.98),vec2(-.42,.28),.10)+trail(u,vec2(1.10,.95),vec2(.62,.24),.13)+trail(u,vec2(.28,.96),vec2(.18,.40),.055)+trail(u,vec2(-1.0,.9),vec2(-1.12,.36),.06); sk+=vec3(.80,.15,.05)*min(f,1.)+vec3(.30,.20,.10)*smoothstep(.62,.95,f);
        vec3 col=mix(cave,sk,hole); col=mix(col,vec3(.03,.008,.014),smoothstep(.10,.0,abs(rim-1.03))*.8); col+=vec3(.5,.05,.03)*uRage*(.3+hole); gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** the river: slow dark blood with pale shapes carried under it */
  river() {
    this.riv = new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uPhase: G.uPhase, uSwell: { value: 0 }, uFogCol: G.uFogCol }, vertexShader: `varying vec3 w;uniform float uTime,uSwell;void main(){vec4 p=modelMatrix*vec4(position,1.);float r=length(p.xz);p.y+=(sin(p.x*.35+uTime*1.1)+cos(p.z*.4-uTime*.9))*.10*(1.+uSwell*4.)+uSwell*.55*smoothstep(14.,22.,r);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `varying vec3 w;uniform float uTime,uPhase,uSwell;uniform vec3 uFogCol;${NOISE}void main(){float r=length(w.xz);vec2 q=w.xz*vec2(.10,.17)+vec2(uTime*.05,0.);float n=fbm(q),m=fbm(q*2.1+vec2(uTime*.07,n*1.6));vec3 c=mix(vec3(.10,.008,.014),vec3(.40,.028,.030),smoothstep(.40,.42,m));c=mix(c,vec3(.80,.10,.06),smoothstep(.56,.575,m)*.75);
        float s=smoothstep(.66,.70,fbm(w.xz*vec2(.22,.5)+vec2(uTime*.16,n*2.)));c=mix(c,vec3(.95,.62,.50),s*.55); // souls
        float edge=smoothstep(1.4,0.,abs(r-15.3-.5*n-.4*sin(uTime*1.4+n*8.)));c=mix(c,vec3(1.,.42,.30),edge*step(.45,m)*.8);float glow=exp(-abs(w.x-w.z*.08)*.07)*step(w.z,0.);c+=vec3(.75,.16,.06)*glow*smoothstep(.47,.49,m)*.7;gl_FragColor=vec4(mix(c,uFogCol*1.25,smoothstep(24.,85.,r)*.85),1.);}` });
    const g = new THREE.RingGeometry(12, 150, 90, 40).rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, this.riv); m.position.y = WATER; m.frustumCulled = false; this.scene.add(m);
  }
  resetTower() { for (const p of this.posts) { p.want = p.k = 0; } this.swell = 0; this.quake = 0; }
  /** one word wakes on its post */
  props() { return this.posts.map(p => p.m); }
  light(i, k = 1) { this.posts[i].want = k; }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = n; G.uCrack.value = [.10, .24, .42][n]; this.rubDirty = true; this.shadowDirty = true; this.floatK = 0; } else lights.flash(V(0, 5, 0), '#ff4020', 36, 1.1, 1.6); }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt), p1 = clamp(k), p2 = clamp(k - 1), Lp = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2)));
    Lp(G.uSunCol, [.98, .62, .54], [1.04, .58, .48], [1.10, .52, .42]); Lp(G.uShade, [.42, .22, .28], [.42, .19, .24], [.42, .15, .20]); Lp(G.uDeep, [.19, .08, .12], [.19, .07, .10], [.18, .05, .08]); Lp(G.uRimCol, [1.9, .60, .40], [2.1, .55, .30], [2.4, .45, .25]); Lp(G.uFogCol, [.26, .055, .055], [.30, .055, .045], [.34, .045, .04]); G.uCrackA.value.setRGB(1.5, .10, .04); G.uCrackB.value.setRGB(4.2, 1.1, .35);
    G.uCrack.value = damp(G.uCrack.value, [.10, .24, .42][P] + this.quake * .4, 1.4, dt); this.quake = damp(this.quake, 0, .5, dt); this.skyM.uniforms.uRage.value = this.quake; const S = this.riv.uniforms.uSwell; S.value = damp(S.value, this.swell, this.swell > S.value ? 2.4 : 1.1, dt);
    for (const p of this.posts) { p.k = damp(p.k, p.want, 5, dt); p.m.k.value = p.k; p.m.f.value = .72 + .16 * Math.sin(this.t * 2.2 + p.at.x) + p.k * .05; } this.float(dt, 0);
  }
}
export { SEALS, WATER };
