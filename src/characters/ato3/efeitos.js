// The powers of the items of Act III, semirealistic (CLAUDE.md): translucent energy with a bright core, light and embers, no ink line, nothing that bends the picture.
// All light is additive (LIT_ADD). aquecer() builds one of each for VFX.warm (vfx/power.js).
import * as THREE from 'three'; import { LIT_ADD, G, lights } from '../../render/cel.js'; import { V, clamp, rand, damp, TAU } from '../../core/math.js';
import { Fios, Esfera } from '../ato2/efeitos.js'; import { Fio } from './fio.js';
export { Fios, Esfera };

const ADD = { ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true };
const NZ = 'float h2(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const C = c => ({ value: new THREE.Color(c) });
const mesh = (parent, geo, mat, order = 12) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; };
const drop = m => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); };

/** tongues of flame that rise from points of a thing (local points of `parent`): they go up in the world, however the thing is turned */
export class Chamas {
  constructor(parent, anchors, { halo = '#6a18d8', core = '#e6c2ff', size = .045, rise = .26, per = 7 } = {}) {
    const n = anchors.length * per, P = new Float32Array(n * 4 * 3), Q = new Float32Array(n * 4 * 2), D = new Float32Array(n * 4 * 2), idx = [];
    for (let i = 0; i < n; i++) { const a = anchors[i % anchors.length], ph = rand(1), sp = rand(.7, 1.4); for (let v = 0; v < 4; v++) { P.set(a, (i * 4 + v) * 3); Q.set([v & 1 ? 1 : -1, v & 2 ? 1 : -1], (i * 4 + v) * 2); D.set([ph, sp], (i * 4 + v) * 2); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('q', new THREE.BufferAttribute(Q, 2)); g.setAttribute('D', new THREE.BufferAttribute(D, 2)); g.setIndex(idx);
    this.u = { uT: { value: 0 }, k: { value: 0 }, halo: C(halo), core: C(core), size: { value: size }, rise: { value: rise } };
    this.m = mesh(parent, g, new THREE.ShaderMaterial({ ...ADD, uniforms: this.u, vertexShader: `attribute vec2 q,D;uniform float uT,size,rise;varying vec2 v;varying float u,ph;
void main(){ph=D.x;u=fract(uT*D.y*1.3+D.x);vec4 w=modelMatrix*vec4(position,1.);w.y+=u*rise*(.6+.6*D.x);w.x+=sin(uT*5.+D.x*40.)*.016*u;w.z+=cos(uT*4.+D.x*31.)*.016*u;vec4 m=viewMatrix*w;
float s=size*(1.-u*.6)*(.7+D.x*.6);m.xy+=q*vec2(s*.55,s*1.25);v=q;gl_Position=projectionMatrix*m;}`,
      fragmentShader: NZ + `uniform float uT,k;uniform vec3 halo,core;varying vec2 v;varying float u,ph;void main(){vec2 p=v;p.x+=(n2(vec2(p.y*2.2-uT*6.,ph*30.))-.5)*.9*(p.y*.5+.5);
float w=1.-smoothstep(-.6,1.,p.y)*.8;float r=length(vec2(p.x/max(w,.05),p.y*.92));float body=smoothstep(1.,.15,r);float t=n2(p*vec2(3.,2.)+vec2(ph*17.,-uT*7.));body*=smoothstep(.15,.75,t+body*.5);
float life=smoothstep(0.,.12,u)*(1.-u)*(1.-u);vec3 c=halo*body*1.5+core*pow(body,4.)*(1.-u)*1.3;gl_FragColor=vec4(c*life*k,1.);}` }), 13);
  }
  update(dt, k = 1) { this.u.uT.value += dt; this.u.k.value = damp(this.u.k.value, k, 6, dt || 0); this.m.visible = this.u.k.value > .01; }
  dispose() { drop(this.m); }
}

/** a column of energy thrown up into the sky: a thin white-hot core, streaks running up round it, a pool of light under it */
export class Jorro {
  constructor(scene, { halo = '#5c12d0', core = '#d9b2ff', radius = .32, height = 14 } = {}) {
    this.u = { uT: { value: 0 }, k: { value: 0 }, top: { value: 0 }, halo: C(halo), core: C(core) }; this.R = radius; this.H = height;
    const tube = () => new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0), vs = 'varying vec3 o,n,e;void main(){o=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}';
    const shell = (fs, order) => mesh(scene, tube(), new THREE.ShaderMaterial({ ...ADD, side: THREE.FrontSide, uniforms: this.u, vertexShader: vs, fragmentShader: NZ + 'uniform float uT,k,top;uniform vec3 halo,core;varying vec3 o,n,e;void main(){float f=abs(dot(normalize(n),normalize(e))),y=o.y,a=atan(o.z,o.x);float cut=smoothstep(top,top-.12,y)*smoothstep(1.,.55,y);' + fs + '}' }), order);
    this.inner = shell('float s=n2(vec2(a*3.,y*60.-uT*30.));vec3 c=core*pow(f,3.)*(.8+.5*s)+halo*f*.9;gl_FragColor=vec4(c*cut*k,1.);', 14);
    this.outer = shell('float s=n2(vec2((a+y*9.)*4.,y*22.-uT*11.))*.7+n2(vec2(a*11.,y*40.-uT*17.))*.3;float st=smoothstep(.55,.85,s);vec3 c=halo*(st*1.3+pow(1.-f,2.)*.55)+core*st*st*.35;gl_FragColor=vec4(c*cut*k*smoothstep(0.,.25,f+.1),1.);', 12);
    this.pool = mesh(scene, new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...ADD, uniforms: this.u, vertexShader: vs, fragmentShader: NZ + 'uniform float uT,k;uniform vec3 halo,core;varying vec3 o;void main(){float r=length(o.xz);if(r>1.)discard;float wave=exp(-pow((r-fract(uT*1.3))*12.,2.))*(1.-r);vec3 c=halo*(pow(1.-r,2.)*1.2+wave)+core*pow(max(0.,1.-r*3.),2.);gl_FragColor=vec4(c*k,1.);}' }), 9);
    this.t = 0;
  }
  /** at: where it leaves from. on: 1 while it is thrown */
  update(dt, at, on = 1) {
    this.t = on ? this.t + dt : 0; this.u.uT.value += dt; const k = this.u.k.value = damp(this.u.k.value, on, on ? 12 : 3, dt || 0); this.u.top.value = Math.min(1.15, this.t * 3 + (on ? 0 : 1.15));
    for (const [m, r] of [[this.inner, this.R * .28], [this.outer, this.R]]) { m.visible = k > .01; m.position.copy(at); m.scale.set(r, this.H, r); }
    this.pool.visible = k > .01 && at.y < .4; /* the pool only under a column that leaves from the floor */ this.pool.position.copy(at); this.pool.scale.setScalar(this.R * 3);
    if ((this.glow = (this.glow || 0) - dt) < 0 && k > .2) { this.glow = .1; lights.flash(V(at.x, at.y + .5, at.z), this.u.halo.value, 3 * k, .25, 2.5); }
  }
  dispose() { for (const m of [this.inner, this.outer, this.pool]) drop(m); }
}

/** motes of light that leave a point, drift and die: the breath of a note, the shine of a stone */
export class Poeira {
  constructor(scene, { color = '#9affc8', n = 50, radius = .5, size = 16, rise = .15, speed = .35 } = {}) {
    const g = new THREE.BufferGeometry(), d = new Float32Array(n * 4); for (let i = 0; i < n; i++) d.set([rand(TAU), rand(-.8, 1), rand(1), rand(.6, 1.4)], i * 4);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('D', new THREE.BufferAttribute(d, 4));
    this.u = { uT: { value: 0 }, k: { value: 0 }, R: { value: radius }, size: { value: size }, rise: { value: rise }, speed: { value: speed }, col: C(color) };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ ...ADD, uniforms: this.u, vertexShader: 'attribute vec4 D;uniform float uT,R,size,rise,speed;varying float l;void main(){float u=fract(D.z+uT*speed*D.w);l=sin(u*3.14159);float a=D.x+uT*.6*D.w,c=sqrt(max(0.,1.-D.y*D.y));vec3 p=vec3(sin(a)*c,D.y,cos(a)*c)*R*u;p.y+=rise*u*u;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*D.w/-m.z;}', fragmentShader: 'uniform float k;uniform vec3 col;varying float l;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col*pow(max(0.,1.-r),2.)*l*k*1.8,1.);}' }));
    this.m.frustumCulled = false; this.m.renderOrder = 14; scene.add(this.m);
  }
  update(dt, at, k = 1) { this.u.uT.value += dt; this.u.k.value = damp(this.u.k.value, k, 6, dt || 0); this.m.visible = this.u.k.value > .01; this.m.position.copy(at); }
  dispose() { drop(this.m); }
}

/** a soft round glow that always faces the eye */
export class Halo {
  constructor(scene, color = '#ffb060') {
    this.u = { k: { value: 0 }, R: { value: .1 }, col: C(color) };
    this.m = mesh(scene, new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ADD, uniforms: this.u, vertexShader: 'uniform float R;varying vec2 v;void main(){v=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*R;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float k;uniform vec3 col;varying vec2 v;void main(){float r=length(v);if(r>1.)discard;gl_FragColor=vec4((col*pow(1.-r,2.)+vec3(1.)*pow(max(0.,1.-r*3.),2.)*.7)*k,1.);}' }), 15);
  }
  set(at, R, k = 1) { this.m.position.copy(at); this.u.R.value = R; this.u.k.value = k; this.m.visible = k > .01; }
  dispose() { drop(this.m); }
}

/** water gone to ice: a frozen skin spreading on the floor and clear crystals that break out of it, seen through and lit at their edges */
export class Gelo {
  constructor(scene, at = V(), { radius = .9, n = 34 } = {}) {
    this.u = { g: { value: 0 }, uT: { value: 0 } }; this.g = new THREE.Group(); this.g.position.copy(at); scene.add(this.g); this.R = radius;
    this.floor = mesh(this.g, new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2).translate(0, .012, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 o;void main(){o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: NZ + 'uniform float g;varying vec3 o;void main(){float r=length(o.xz),a=atan(o.z,o.x),edge=g*(.72+.28*n2(vec2(a*5.,3.)));if(r>edge)discard;float cr=1.-abs(n2(o.xz*7.)*2.-1.);float fern=pow(1.-abs(n2(vec2(a*14.,r*3.))*2.-1.),6.);vec3 c=mix(vec3(.30,.52,.68),vec3(.80,.93,1.),pow(cr,5.)*.8+fern*.6+smoothstep(edge-.10,edge,r));gl_FragColor=vec4(c,.78*smoothstep(0.,.02,edge-r)+.1);}' }), 2);
    const spike = new THREE.ConeGeometry(1, 1, 5, 1).translate(0, .5, 0).toNonIndexed(); spike.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: this.u, vertexShader: 'varying vec3 n,e;varying float y;void main(){y=position.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=-m.xyz;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec3 n,e;varying float y;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(e)));float l=max(0.,dot(N,normalize(vec3(.4,.7,.5))));vec3 c=mix(vec3(.08,.26,.44),vec3(.45,.74,.90),l)+vec3(.85,.96,1.)*(pow(f,3.)*.8+smoothstep(.75,1.,y)*.35+pow(l,12.)*.5);gl_FragColor=vec4(c,.62+.34*f);}' });
    this.spikes = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(spike, mat), a = i * 2.39996, d = Math.sqrt((i + .5) / n) * radius * .92, h = rand(.06, .30) * (1.25 - d / radius), w = h * rand(.16, .28); m.position.set(Math.sin(a) * d, 0, Math.cos(a) * d); m.rotation.set(Math.cos(a) * rand(.1, .6), rand(TAU), -Math.sin(a) * rand(.1, .6)); m.frustumCulled = false; this.g.add(m); return { m, h, w, wait: d / radius * .9 + rand(0, .15) }; });
    this.t = 0; this.update(0);
  }
  update(dt) {
    const t = this.t += dt; this.u.g.value = clamp(t / 1.1) ** .6; this.floor.scale.setScalar(this.R);
    for (const s of this.spikes) { const k = 1 - (1 - clamp((t - s.wait) / .35)) ** 3; s.m.visible = k > 0; s.m.scale.set(s.w * (.4 + .6 * k), Math.max(.001, s.h * k), s.w * (.4 + .6 * k)); }
    if (t < 1.4 && (this.glow = (this.glow || 0) - dt) < 0) { this.glow = .12; lights.flash(V().copy(this.g.position).setY(.4), '#8fd4ff', 4, .3, this.R * 2.5); }
  }
  dispose() { this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

/** one of each, for VFX.warm. Kept, hidden, so the programs stay */
export function aquecer(scene) {
  const far = V(0, -40, 0), ch = new Chamas(scene, [[0, -40, 0]]), j = new Jorro(scene), po = new Poeira(scene, { n: 1 }), h = new Halo(scene), ge = new Gelo(scene, far, { n: 1 }), w = [new Fio(scene, 'metal'), new Fio(scene, 'aura')];
  return { show(on) { ch.u.k.value = on ? 1 : 0; ch.m.visible = on; j.update(0, far, 0); for (const m of [j.inner, j.outer, j.pool]) m.visible = on; po.update(0, far, 0); po.m.visible = on; h.set(far, 1, 0); h.m.visible = on; ge.g.visible = on; for (const x of w) { x.u.a.value.copy(far); x.u.b.value.copy(far); for (const m of x.m) m.visible = on; } } };
}
