// Effects of the creatures and the lance of Act I, in the semirealistic style (CLAUDE.md): translucent fire and energy with a bright core, lit smoke, no ink line,
// nothing that bends the picture. Light is additive with LIT_ADD, so the alpha post.js reads is left alone. Each has update(dt, ...) and dispose().
// warm(vfx, renderer, cam) builds one of each off screen; call it from the loading of the battle (or from VFX.warm when the battle is registered).
import * as THREE from 'three'; import { LIT_ADD, lights } from '../render/cel.js'; import { V, clamp, rand, smooth, TAU } from '../core/math.js';

const ADD = { ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true };
const NZ = 'float h2(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15;}';
const drop = m => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); };

/** specks or flames as camera-facing cards, all in one call: put(i, position, life 0..1, size, seed) */
class Cards {
  constructor(scene, n, frag, uniforms = {}, stretch = 1.5) {
    const g = new THREE.InstancedBufferGeometry(); g.copy(new THREE.PlaneGeometry(1, 1)); this.A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('A', this.A); g.setAttribute('B', this.B); g.instanceCount = n;
    this.u = { uT: { value: 0 }, ...uniforms };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...ADD, uniforms: this.u, vertexShader: `attribute vec4 A; attribute vec2 B; varying vec2 v; varying float l,sd; void main(){ v=uv; l=A.w; sd=B.y; vec4 m=viewMatrix*vec4(A.xyz,1.); m.xy+=position.xy*B.x*vec2(1.,${stretch.toFixed(2)}); m.y+=B.x*${((stretch - 1) * .3).toFixed(2)}; gl_Position=projectionMatrix*m; }`, fragmentShader: frag }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 12; scene.add(this.mesh); this.n = n;
  }
  put(i, p, life, size, seed) { this.A.array.set([p.x, p.y, p.z, life], i * 4); this.B.array.set([size, seed], i * 2); }
  flush(t) { this.A.needsUpdate = this.B.needsUpdate = true; this.u.uT.value = t; }
  dispose() { drop(this.mesh); }
}

const FIRE = NZ + 'uniform float uT;varying vec2 v;varying float l,sd;void main(){vec2 q=(v-.5)*2.;float w=fb(vec2(q.x*2.2+sd*9.,q.y*1.6-uT*5.5));q.x+=(w-.5)*.9*(q.y+1.)*.6;float taper=mix(1.,.25,clamp(q.y*.5+.5,0.,1.));float d=length(vec2(q.x/taper,q.y*.95));float a=smoothstep(1.,.15,d+(.55-w)*.8)*smoothstep(0.,.12,l)*(1.-smoothstep(.45,1.,l));if(a<.01)discard;float heat=clamp(1.-d*1.1-l*.75+(w-.5),0.,1.);vec3 c=mix(vec3(.42,.035,.01),vec3(1.25,.38,.03),smoothstep(0.,.4,heat));c=mix(c,vec3(1.7,1.25,.55),smoothstep(.45,.85,heat));gl_FragColor=vec4(c*a*.85,1.);}';
/** the fire on John's horse: reads fig.fires (point, size) and fig.burn. update(dt, camera) */
export class HorseFire {
  constructor(scene, fig, { each = 7 } = {}) {
    this.fig = fig; const n = fig.fires.length * each; this.cards = new Cards(scene, n, FIRE, {}, 1.7); this.t = 0; this.glow = 0;
    this.p = Array.from({ length: n }, (_, i) => ({ f: fig.fires[i % fig.fires.length], life: rand(0, 1), at: V(0, -99, 0), v: V(), rate: rand(1.8, 3), size: 0, seed: Math.random() }));
  }
  update(dt) {
    this.t += dt; const burn = this.fig.burn ?? 1, on = this.fig.group.visible;
    this.p.forEach((s, i) => {
      s.life += dt * s.rate; if (s.life >= 1) { s.life %= 1; if (!on || burn <= 0) { s.size = 0; } else { s.f.point.getWorldPosition(s.at); const r = s.f.size * .18; s.at.x += rand(-r, r); s.at.y += rand(-r, r); s.at.z += rand(-r, r); s.v.set(rand(-.15, .15), rand(.4, 1) * s.f.size * 2.4, rand(-.15, .15)); s.size = s.f.size * rand(.7, 1.25) * clamp(burn, 0, 2.4); } }
      s.at.addScaledVector(s.v, dt); this.cards.put(i, s.at, s.life, s.size * (1 - s.life * .35), s.seed);
    });
    this.cards.flush(this.t);
    if ((this.glow -= dt) < 0 && on && burn > 0) { this.glow = .09; lights.flash(this.fig.at('chest'), '#ff7a1a', 5 * this.fig.size, .2, .42 * burn * rand(.8, 1.2)); }
  }
  dispose() { this.cards.dispose(); }
}

/** the wolf's ward: translucent hexagonal plates in a curved wall before it. update(dt, wolfPosition, yaw). hit(point) ripples; shatter() breaks it. */
export class HexShield {
  constructor(scene, { size = 1.28, color = '#7fd4ff', core = '#e8fbff', ahead = 1.15, height = .85, radius = .95 } = {}) {
    const r = .15 * size, R = radius * size; this.radius = R; this.ahead = ahead * size; this.group = new THREE.Group(); scene.add(this.group); this.plates = []; this.t = 0; this.up = 0; this.want = 1; this.broke = -1;
    const geo = new THREE.CircleGeometry(r * .955, 6), col = new THREE.Color(color), hot = new THREE.Color(core);
    for (let q = -3; q <= 3; q++) for (let s = -3; s <= 3; s++) {
      const x = r * 1.5 * q, y = r * Math.sqrt(3) * (s + q / 2), d = Math.hypot(x, y * 1.1); if (d > r * 4.6 || height * size + y < .05) continue;
      const u = { k: { value: 0 }, flare: { value: 0 }, col: { value: col }, hot: { value: hot }, seed: { value: Math.random() }, uT: { value: 0 } };
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...ADD, uniforms: u, vertexShader: 'varying vec2 v;varying vec3 nr,ey;void main(){v=uv*2.-1.;vec4 mv=modelViewMatrix*vec4(position,1.);nr=normalMatrix*vec3(0.,0.,1.);ey=-mv.xyz;gl_Position=projectionMatrix*mv;}',
        fragmentShader: NZ + 'uniform float k,flare,seed,uT;uniform vec3 col,hot;varying vec2 v;varying vec3 nr,ey;void main(){vec2 a=abs(v);float e=max(a.x*.866+a.y*.5,a.y)/.866;float rim=smoothstep(.86,.985,e),halo=smoothstep(.55,1.,e);float f=1.-abs(dot(normalize(nr),normalize(ey)));float sweep=smoothstep(.93,1.,sin((v.x+v.y)*1.4-uT*2.2+seed*6.28));float n=fb(v*3.+seed*20.+uT*.3);vec3 c=col*(.055+n*.06+halo*.14+f*.18+sweep*.16+flare*.55)+hot*(rim*(.55+flare)+flare*flare*.5);gl_FragColor=vec4(c*k,1.);}' }));
      const a = x / R, pos = V(Math.sin(a) * R, height * size + y, Math.cos(a) * R - R); m.position.copy(pos); m.rotation.set(-y / R * .7, a, 0, 'YXZ'); m.frustumCulled = false; m.renderOrder = 13; this.group.add(m);
      this.plates.push({ m, u, home: pos, rot: m.rotation.clone(), delay: d / (r * 4.6) * .3 + Math.random() * .05, v: V(), spin: V(rand(-7, 7), rand(-7, 7), rand(-7, 7)) });
    }
    this.geo = geo;
  }
  raise() { this.want = 1; if (this.broke >= 0) { this.broke = -1; this.up = 0; for (const p of this.plates) { p.m.position.copy(p.home); p.m.rotation.copy(p.rot); p.m.visible = true; } } }
  lower() { this.want = 0; }
  get standing() { return this.broke < 0 && this.up > .3; }
  /** light runs over the plates from the world point struck */
  hit(at) { const l = this.group.worldToLocal(at.clone()); for (const p of this.plates) p.wave = { t: -p.home.distanceTo(l) * .12, k: 1 }; lights.flash(at, '#7fd4ff', 5, .2, .8); }
  shatter() { if (this.broke >= 0) return; this.broke = 0; for (const p of this.plates) p.v.set(p.home.x * rand(1, 3), (p.home.y - .9) * rand(1, 2.5) + rand(0, 1.5), rand(.6, 2.6)); }
  update(dt, at, yaw) {
    this.t += dt; if (at) { this.group.position.set(at.x + Math.sin(yaw) * this.ahead, at.y, at.z + Math.cos(yaw) * this.ahead); this.group.rotation.y = yaw; }
    this.up = clamp(this.up + (this.want ? dt : -dt) * 1.6, 0, 1); if (this.broke >= 0) this.broke += dt; this.group.updateMatrixWorld(true);
    for (const p of this.plates) {
      const u = p.u; u.uT.value = this.t; let k = smooth(p.delay, p.delay + .3, this.up);
      if (p.wave) { p.wave.t += dt; if (p.wave.t > 0) p.wave.k *= Math.exp(-7 * dt); u.flare.value = p.wave.t > 0 ? p.wave.k : 0; }
      if (this.broke >= 0) { p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.spin.x * dt; p.m.rotation.y += p.spin.y * dt; p.m.rotation.z += p.spin.z * dt; k *= 1 - smooth(.15, .8, this.broke); u.flare.value = Math.max(0, .8 - this.broke * 2); if (this.broke > .9) p.m.visible = false; }
      u.k.value = k; p.m.scale.setScalar(.6 + .4 * k);
    }
  }
  dispose() { this.group.removeFromParent(); this.geo.dispose(); for (const p of this.plates) p.m.material.dispose(); }
}

/** the snow the Elemental throws: built on the game's own effects (vfx: g.fx). update(dt) every frame */
export class SnowBurst {
  constructor(vfx) { this.fx = vfx; this.runs = []; }
  puff(p, s, life, vel, o) { this.fx.fumaca(p, s, life, vel, { col: '#c3cede', dens: .8, ...o }); }
  /** a paw coming down at `at`; r: metres */
  stomp(at, r = 5) {
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rand(.2), d = V(Math.sin(a), 0, Math.cos(a)), R = rand(.3, 1); this.puff(at.clone().addScaledVector(d, r * R * .5).setY(r * rand(.04, .2)), r * rand(.35, .7), rand(.9, 1.7), d.multiplyScalar(r * 2.2 * R).add(V(0, rand(0, r * .5), 0))); }
    this.fx.chunks(at.clone(), 26, 6 + r, '#bcd8f4'); this.fx.crack(at, r * .7, 3, '#8fd8ff');
  }
  /** snow flung off the hide while he shakes: call each frame with the Elemental and its fig.shaking */
  shed(fig, k, dt) { if (k < .15 || (this.drop = (this.drop || 0) - dt) > 0) return; this.drop = .05; const p = V(); for (let i = 0; i < 3; i++) { fig.hold(1 + Math.floor(rand(fig.rungs - 1)), Math.random() < .5 ? 'l' : 'r', p); const out = p.clone().sub(fig.rig.pos).setY(0).normalize(); this.puff(p, fig.size * rand(.12, .28), rand(.5, 1), out.multiplyScalar(fig.size * 1.2).add(V(0, rand(0, 3), 0)), { dens: .6 * k }); if (Math.random() < .4) this.fx.chunks(p, 2, 6, '#cfe4f8'); } }
  /** a wall of snow that runs from `from` along `dir`; run.front is how far it has gone (metres) and run.width its width, for the damage test */
  avalanche(from, dir, { length = 40, width = 10, speed = 22 } = {}) { const run = { from: from.clone().setY(0), dir: dir.clone().setY(0).normalize(), length, width, speed, front: 0, next: 0, done: false }; this.runs.push(run); this.stomp(from, width * .5); return run; }
  update(dt) {
    for (const r of this.runs) {
      r.front = Math.min(r.length, r.front + r.speed * dt); const side = V(r.dir.z, 0, -r.dir.x);
      while (r.next < r.front) { const w = r.width * (.55 + .45 * Math.min(1, r.next / (r.length * .5))); for (let i = 0; i < 4; i++) { const x = (i / 3 - .5) * w + rand(-1, 1), p = r.from.clone().addScaledVector(r.dir, r.next).addScaledVector(side, x); this.puff(p.setY(rand(.4, r.width * .14)), r.width * rand(.24, .46), rand(.8, 1.5), r.dir.clone().multiplyScalar(r.speed * .45).add(V(0, rand(.5, 3), 0))); if (Math.random() < .3) this.fx.chunks(p, 2, 8, '#cfe4f8'); } r.next += r.width * .16; }
      r.done = r.front >= r.length;
    }
    this.runs = this.runs.filter(r => !r.done);
  }
  dispose() { this.runs.length = 0; }
}

const MOTE = 'uniform vec3 col;varying vec2 v;varying float l,sd;void main(){float r=length(v-.5)*2.;float a=(exp(-r*r*14.)+exp(-r*4.)*.25)*smoothstep(1.,.7,r)*smoothstep(0.,.2,l)*(1.-smoothstep(.6,1.,l));gl_FragColor=vec4(col*a,1.);}';
/** the green serpent of the lance: body with scales of light, thin where it faces the eye so the steel stays in sight */
const SPIRIT = NZ + 'uniform float uT,k;varying vec2 v;varying vec3 nr,ey;void main(){float f=1.-abs(dot(normalize(nr),normalize(ey)));float sc=fb(vec2(v.x*70.-uT*1.2,v.y*14.)),flow=fb(vec2(v.x*9.-uT*2.6,v.y*3.));float a=(.10+f*f*.85)*(.45+flow*.9)+smoothstep(.62,.85,sc)*.22;a*=smoothstep(0.,.16,v.x);vec3 c=mix(vec3(.02,.42,.16),vec3(.25,1.15,.5),smoothstep(.25,.85,f*.7+flow*.5));c+=vec3(.55,.9,.6)*smoothstep(.75,1.,f)*.5;gl_FragColor=vec4(c*a*k,1.);}';
const SVS = 'varying vec2 v;varying vec3 nr,ey;void main(){v=uv;vec4 mv=modelViewMatrix*vec4(position,1.);nr=normalMatrix*normal;ey=-mv.xyz;gl_Position=projectionMatrix*mv;}';
function serpent() {
  const G = [], mat = new THREE.ShaderMaterial({ ...ADD, uniforms: { uT: { value: 0 }, k: { value: 1 } }, vertexShader: SVS, fragmentShader: SPIRIT }), group = new THREE.Group();
  // the coil: two and a half turns up the head of the lance, thin at the tail
  const N = 120, S = 10, curve = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const u = i / 39, a = u * TAU * 2.6, r = .115 - .035 * Math.abs(u - .55) + .02 * Math.sin(u * 11); return V(Math.sin(a) * r, .38 + u * 1.28, Math.cos(a) * r); }));
  const tube = new THREE.TubeGeometry(curve, N, 1, S), P = tube.attributes.position, c = V();
  for (let i = 0; i <= N; i++) { curve.getPointAt(i / N, c); const u = i / N, r = .004 + .036 * Math.min(1, u * 2.2); for (let j = 0; j <= S; j++) { const k = i * (S + 1) + j; P.setXYZ(k, c.x + (P.getX(k) - c.x) * r, c.y + (P.getY(k) - c.y) * r, c.z + (P.getZ(k) - c.z) * r); } }
  G.push(tube);
  const tip = curve.getPointAt(1), head = new THREE.Group(); head.position.copy(tip); head.lookAt(tip.clone().add(curve.getTangentAt(1).setY(.1))); head.scale.setScalar(1.7); group.add(head);
  const cone = (a, b, r, sides = 5, sq = 1) => { const A = V(...a), d = V(...b).sub(A), L = d.length(); const g = new THREE.ConeGeometry(r, L, sides, 4).translate(0, L / 2, 0).scale(sq, 1, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, .4 + uv.getY(i) * .6); return g; };
  // head along +z: skull, upper and lower jaw, horns, frills and the barbels
  const parts = [new THREE.SphereGeometry(.058, 12, 9).scale(.9, .8, 1.2), cone([0, .012, .02], [0, .030, .215], .050, 7), cone([0, -.030, .01], [0, -.092, .165], .032, 6),
    ...[-1, 1].flatMap(s => [cone([s * .030, .035, -.01], [s * .085, .135, -.155], .020), cone([s * .040, .005, -.02], [s * .135, .035, -.135], .022, 4, .3), cone([s * .035, -.02, -.02], [s * .105, -.075, -.13], .018, 4, .3), cone([s * .022, .01, .18], [s * .085, -.02, .06], .005, 4), cone([s * .024, -.005, .14], [s * .026, -.045, .15], .007, 4), cone([s * .030, .040, .050], [s * .050, .085, -.01], .012, 4)]),
    cone([0, .045, -.02], [0, .12, -.13], .022, 4, .3)];
  for (const g of parts) { head.add(new THREE.Mesh(g, mat)); }
  const body = new THREE.Mesh(tube, mat); group.add(body);
  const eyes = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 1.1), ...LIT_ADD, transparent: true, depthWrite: false });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.009, 8, 6), eyes); e.position.set(s * .036, .022, .052); head.add(e); }
  group.traverse(o => { o.frustumCulled = false; o.renderOrder = 12; });
  return { group, mat, dispose() { group.removeFromParent(); group.traverse(o => o.geometry?.dispose()); mat.dispose(); eyes.dispose(); } };
}
/** what lives on the Lance of Creation: 'ra' breathes gold motes and light, 'serpent' winds a green dragon round its head. update(dt, matrixOfTheWeapon) (fig.rig.weapon.m) */
export class LanceAura {
  constructor(scene, form, { n = 26, col } = {}) {
    this.form = form; this.t = 0; this.col = col || (form === 'ra' ? '#ffb030' : '#3dff8a'); this.cards = new Cards(scene, n + 1, MOTE, { col: { value: new THREE.Color(this.col) } }, 1);
    this.p = Array.from({ length: n }, () => ({ life: rand(1), y: rand(.3, 1.6), a: rand(TAU), r: rand(.03, .16), rate: rand(.6, 1.4), seed: rand(1) }));
    if (form !== 'ra') { this.snake = serpent(); this.snake.group.matrixAutoUpdate = false; scene.add(this.snake.group); }
  }
  update(dt, m) {
    this.t += dt; const p = V();
    this.p.forEach((s, i) => { s.life += dt * s.rate; if (s.life >= 1) { s.life %= 1; s.y = rand(.4, 1.65); s.a = rand(TAU); } const a = s.a + this.t * (this.form === 'ra' ? .8 : 2); p.set(Math.sin(a) * s.r, s.y + s.life * (this.form === 'ra' ? .28 : .14), Math.cos(a) * s.r).applyMatrix4(m); this.cards.put(i, p, s.life, .035 + .03 * s.seed, s.seed); });
    // the glow of the blade itself
    p.set(0, 1.42, 0).applyMatrix4(m); this.cards.put(this.p.length, p, .4, (this.form === 'ra' ? .95 : .7) * (1 + .08 * Math.sin(this.t * 5)), 0); this.cards.flush(this.t);
    if (this.snake) { this.snake.mat.uniforms.uT.value = this.t; this.snake.group.matrix.copy(m).multiply(new THREE.Matrix4().makeRotationY(-this.t * 1.4)); this.snake.group.matrixWorldNeedsUpdate = true; }
    if ((this.glow = (this.glow || 0) - dt) < 0) { this.glow = .12; lights.flash(p, this.col, 3, .25, .45); }
  }
  show(on) { this.cards.mesh.visible = on; if (this.snake) this.snake.group.visible = on; }
  dispose() { this.cards.dispose(); this.snake?.dispose(); }
}

/** compile the shaders off screen while the battle loads. Returns nothing to keep */
export function warm(scene, renderer, cam) {
  const fig = { fires: [{ point: new THREE.Object3D(), size: .1 }], group: { visible: false }, size: 1, at: () => V(0, -40, 0) }, list = [new HorseFire(scene, fig), new HexShield(scene), new LanceAura(scene, 'serpent')];
  renderer.compile(scene, cam); for (const x of list) x.dispose();
}
