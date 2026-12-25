// The wolf in flames of the dark forest (Prologue C): the Void wolf of Prologue A, its black coat unchanged, its green turned to live coal, red eyes,
// a mane and a tail that burn and leave sparks. Same attacks as VoidWolf ('orb', 'sniff'); muzzle() for the spheres. douse(k) puts the fire out (0..1).
import * as THREE from 'three'; import { VoidWolf } from '../prologue/wolves.js'; import { LIT_ADD } from '../../render/cel.js'; import { V, rand, clamp } from '../../core/math.js';
const NZ = 'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}';
const add = { ...LIT_ADD, transparent: true, depthWrite: false };
/** a tongue of fire that always faces the eye and rises: see-through, torn at the edges, bright only at the root */
const flame = seed => new THREE.ShaderMaterial({ ...add, uniforms: { t: { value: 0 }, k: { value: 1 }, s: { value: seed }, size: { value: new THREE.Vector2(.3, .5) }, lean: { value: new THREE.Vector3() } },
  vertexShader: 'uniform vec2 size;uniform vec3 lean;varying vec2 v;void main(){v=uv;vec4 m=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);vec3 l=mat3(viewMatrix)*lean;m.xy+=vec2((uv.x-.5)*size.x,(uv.y-.18)*size.y);m.xy+=l.xy*uv.y*uv.y;m.z+=.05;gl_Position=projectionMatrix*m;}',
  fragmentShader: NZ + `uniform float t,k,s;varying vec2 v;void main(){vec2 q=vec2((v.x-.5)*2.,v.y);float n=n2(vec2(q.x*2.4+s,q.y*3.-t*3.6))*.65+n2(vec2(q.x*5.5-s,q.y*7.-t*7.))*.35;
    float w=(1.-q.y)*(.35+.65*smoothstep(0.,.3,q.y)),d=abs(q.x+(n-.5)*.9*q.y)/max(.02,w),a=smoothstep(1.05,.25,d)*smoothstep(0.,.12,q.y)*smoothstep(1.,.45,q.y+(.5-n)*.7);
    vec3 c=mix(vec3(.55,.03,.0),vec3(1.,.34,.02),smoothstep(.2,.7,n+(1.-q.y)*.3));c=mix(c,vec3(1.,.78,.36),smoothstep(.55,0.,d)*smoothstep(.55,.1,q.y));gl_FragColor=vec4(c*a*k*.85,1.);}` });
export class EmberWolf extends VoidWolf {
  constructor() {
    super();
    // the green of the other one turns to coal: every pure green and pale green of its colours
    const coal = new THREE.Color('#ff5a0c'), pale = new THREE.Color('#ffc46a'), eye = new THREE.Color('#ff1206'), c = new THREE.Color(), seen = new Set(), near = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < .03;
    const G = new THREE.Color('#38ff6a'), G2 = new THREE.Color('#b8ffc0'), GD = new THREE.Color('#0b3a1c'), GO = new THREE.Color('#06140a');
    this.body.traverse(o => { const a = o.isMesh && o.geometry.attributes.aColor; if (!a || seen.has(a)) return; seen.add(a); for (let i = 0; i < a.count; i++) { c.fromBufferAttribute(a, i); const to = near(c, G) ? coal : near(c, G2) ? eye : near(c, GD) ? new THREE.Color('#3a0c04') : near(c, GO) ? new THREE.Color('#140402') : null; if (to) a.setXYZ(i, to.r, to.g, to.b); } a.needsUpdate = true; });
    const quad = new THREE.PlaneGeometry(1, 1); this.flames = [];
    const put = (parent, x, y, z, w, h) => { const m = new THREE.Mesh(quad, flame(rand(0, 60))); m.position.set(x, y, z); m.frustumCulled = false; m.renderOrder = 14; m.material.uniforms.size.value.set(w, h); parent.add(m); this.flames.push({ m, w, h, ph: rand(0, 6) }); };
    for (let i = 0; i < 6; i++) { const u = i / 5; put(this.chestJ, (i % 2 ? .10 : -.10) * (1 - u * .4), .26 - Math.abs(u - .3) * .06, .14 - u * .40, .24, .46 - u * .12); }
    put(this.neck, .0, .16, .04, .24, .44); put(this.neck, .10, .10, .12, .18, .32); put(this.neck, -.10, .10, .12, .18, .32);
    for (let i = 0; i < 4; i++) put(this.tor, (i % 2 ? .07 : -.07), .20 - i * .012, .34 - i * .15, .18, .30);
    this.tail.forEach((o, i) => put(o, 0, .06, -.10, .20 + i * .02, .30 + i * .07));
    // sparks left in the air behind it
    const n = 70; this.spark = Array.from({ length: n }, () => ({ p: V(0, -9, 0), v: V(), life: 0, max: 1 }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
    this.points_ = new THREE.Points(g, new THREE.ShaderMaterial({ ...add, uniforms: {}, vertexShader: 'attribute float a;varying float k;void main(){k=a;vec4 m=viewMatrix*vec4(position,1.);gl_PointSize=(2.+a*5.)*(3./max(1.,-m.z));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(.9,.12,0.),vec3(1.,.72,.3),k)*max(0.,1.-r*r)*k*1.4,1.);}' }));
    this.points_.frustumCulled = false; this.heat = 1; this.group.add(this.points_); this.next = 0; this.i = 0; this.last = null;
  }
  douse(k = 1) { this.heat = 1 - clamp(k); }
  animate(dt, B) {
    super.animate(dt, B); const t = this.t, p = this.rig.pos, was = this.last ||= p.clone(), back = was.clone().sub(p).multiplyScalar(dt > 0 ? .05 / Math.max(dt, .004) : 0).clampLength(0, .5); was.copy(p);
    for (const { m, w, h, ph } of this.flames) { const f = .86 + .14 * Math.sin(t * 9 + ph) * Math.sin(t * 5.3 + ph * 2); m.material.uniforms.t.value = t + ph; m.material.uniforms.k.value = this.heat; m.material.uniforms.size.value.set(w * f, h * (1.9 - f) * (.4 + .6 * this.heat)); m.material.uniforms.lean.value.copy(back); m.visible = this.heat > .02; }
    // sparks live in the world; the figure's own group is turned and moved, so they are written back into its space
    this.group.updateMatrixWorld(true); this.next -= dt; while (this.next <= 0 && this.heat > .1 && dt > 0) { this.next += .025; const f = this.flames[(this.i * 7) % this.flames.length].m, s = this.spark[this.i++ % this.spark.length]; f.getWorldPosition(s.p).add(V(rand(-.08, .08), rand(0, .12), rand(-.08, .08))); s.v.set(rand(-.2, .2), rand(.4, 1.0), rand(-.2, .2)); s.life = s.max = rand(.5, 1.2); }
    const P = this.points_.geometry.attributes.position, A = this.points_.geometry.attributes.a, inv = this.group.matrixWorld.clone().invert(), q = V();
    this.spark.forEach((s, i) => { s.life -= dt; if (s.life > 0) { s.p.addScaledVector(s.v, dt); s.v.x += Math.sin(t * 7 + i) * dt * .8; } q.copy(s.p).applyMatrix4(inv); P.setXYZ(i, q.x, q.y, q.z); A.setX(i, Math.max(0, s.life / s.max)); }); P.needsUpdate = A.needsUpdate = true;
  }
}
