// The powers of the items of Act II, in the semirealistic style (CLAUDE.md): translucent energy with a bright core, no ink line, nothing that bends the picture.
// Light is additive with LIT_ADD; only the dark heart of the sphere covers what is behind it. warm() (vfx/power.js) builds one of each through aquecer().
import * as THREE from 'three'; import { LIT_ADD, G, lights } from '../../render/cel.js'; import { V, clamp, rand, damp, TAU } from '../../core/math.js';

const ADD = { ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true };
const COVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const NZ = 'float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const VN = 'varying vec3 o,n,e;varying vec2 v;void main(){o=position;v=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}';
const mesh = (scene, geo, mat, order = 12) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
const drop = m => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); };

/** streams of energy that wind from round about into one point, each a thin ribbon facing the eye with light running along it */
export class Fios {
  constructor(scene, { n = 20, halo = '#2f7bff', core = '#cfe6ff', reach = 1.4, turns = 1 } = {}) {
    const S = 28, pos = new Float32Array(n * (S + 1) * 3), A = new Float32Array(n * (S + 1) * 4), idx = [];
    for (let i = 0; i < n; i++) { const a = rand(TAU), y = rand(-.75, .95), r = reach * rand(.55, 1), ph = rand(1), w = rand(.012, .030), tw = turns * rand(.7, 1.3); for (let j = 0; j <= S; j++) { const k = (i * (S + 1) + j); A.set([j / S, ph, w, tw], k * 4); pos.set([a, y, r], k * 3); } }
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * (S + 1) * 2 * 3), B = new Float32Array(n * (S + 1) * 2 * 4), Q = new Float32Array(n * (S + 1) * 2 * 2);
    for (let i = 0; i < n * (S + 1); i++) for (let s = 0; s < 2; s++) { P.set(pos.subarray(i * 3, i * 3 + 3), (i * 2 + s) * 3); B.set(A.subarray(i * 4, i * 4 + 4), (i * 2 + s) * 4); Q.set([s * 2 - 1, 0], (i * 2 + s) * 2); }
    for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const k = (i * (S + 1) + j) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('A', new THREE.BufferAttribute(B, 4)); g.setAttribute('s', new THREE.BufferAttribute(Q, 2)); g.setIndex(idx);
    this.u = { uT: { value: 0 }, k: { value: 0 }, span: { value: 1 }, at: { value: V() }, halo: { value: new THREE.Color(halo) }, core: { value: new THREE.Color(core) } };
    this.m = mesh(scene, g, new THREE.ShaderMaterial({ ...ADD, uniforms: this.u, vertexShader: `attribute vec4 A;attribute vec2 s;uniform float uT,span;uniform vec3 at;varying float u,side,ph,d;
vec3 path(float u){float q=1.-u,a=position.x+u*u*A.w*3.6-uT*.9,r=position.z*span*q*(.55+.45*q);return at+vec3(sin(a)*r,position.y*span*q*q+sin(u*9.+A.y*20.-uT*3.)*.035*q,cos(a)*r);}
void main(){u=A.x;side=s.x;ph=A.y;vec3 p=path(u),t=path(min(1.,u+.02))-path(max(0.,u-.02)),w=normalize(cross(t,cameraPosition-p));d=fract(u*.9-uT*.85+A.y);p+=w*s.x*A.z*(.35+1.3*sin(u*3.14159))*(.4+d*d);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float k;uniform vec3 halo,core;varying float u,side,ph,d;void main(){float a=abs(side),head=d*d*d,fade=smoothstep(0.,.25,u)*smoothstep(1.,.93,u);vec3 c=halo*exp(-a*3.)*(.30+head*1.0)+core*smoothstep(.30,.05,a)*head*1.1;gl_FragColor=vec4(c*k*fade,1.);}` }));
  }
  update(dt, at, k = 1, span = 1) { this.u.uT.value += dt; this.u.at.value.copy(at); this.u.k.value = damp(this.u.k.value, k, 8, dt || 1); this.u.span.value = span; this.m.visible = this.u.k.value > .01; }
  dispose() { drop(this.m); }
}

/** the sphere: a dark blue heart you almost see through at the rim, currents running over it, a bright skin, a thin disc of light falling into it */
export class Esfera {
  constructor(scene) {
    this.u = { uT: { value: 0 }, k: { value: 0 } }; const uni = this.u;
    this.heart = mesh(scene, new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ ...COVER, uniforms: uni, vertexShader: VN, fragmentShader: NZ + 'uniform float uT,k;varying vec3 o,n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));float al=smoothstep(.05,.85,f)*.93*k;vec3 c=mix(vec3(.02,.09,.30),vec3(.001,.004,.022),smoothstep(.35,.95,f));gl_FragColor=vec4(c*al,al);}' }), 10);
    this.skin = mesh(scene, new THREE.SphereGeometry(1.04, 48, 32), new THREE.ShaderMaterial({ ...ADD, side: THREE.FrontSide, uniforms: uni, vertexShader: VN, fragmentShader: NZ + `uniform float uT,k;varying vec3 o,n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));
float a=uT*1.7+o.y*3.2,c_=cos(a),s_=sin(a);vec3 q=vec3(c_*o.x-s_*o.z,o.y,s_*o.x+c_*o.z);float m=n3(q*3.1)+.5*n3(q*6.7+uT);float vein=pow(1.-min(1.,abs(m-.75)*3.2),4.);
float rim=pow(1.-f,2.2);vec3 c=vec3(.04,.28,1.)*rim*1.5+vec3(.55,.82,1.)*pow(1.-f,7.)*1.4+vec3(.10,.45,1.)*vein*(.25+rim);gl_FragColor=vec4(c*k,1.);}` }), 13);
    this.disc = mesh(scene, new THREE.RingGeometry(1.02, 2.1, 72, 1), new THREE.ShaderMaterial({ ...ADD, uniforms: uni, vertexShader: VN, fragmentShader: NZ + `uniform float uT,k;varying vec3 o;void main(){float r=length(o.xy),a=atan(o.y,o.x),t=(r-1.02)/1.08;float q=a+r*3.4-uT*4.;float m=n3(vec3(cos(q)*4.,sin(q)*4.,r*5.+uT*1.4));float st=smoothstep(.52,.9,m);vec3 c=mix(vec3(.55,.82,1.),vec3(.02,.20,.85),smoothstep(0.,.55,t))*(st*.85+.10*(1.-t))*pow(1.-t,1.4)*smoothstep(0.,.05,t);gl_FragColor=vec4(c*k,1.);}` }), 14);
  }
  set(at, R, k = 1) { this.u.uT.value = G.uTime.value; this.u.k.value = k; for (const m of [this.heart, this.skin, this.disc]) { m.position.copy(at); m.scale.setScalar(R); m.visible = k > 0 && R > .01; } this.disc.rotation.set(-1.32, .22, 0); }
  dispose() { for (const m of [this.heart, this.skin, this.disc]) drop(m); }
}

/** the catalyst's aura: a ring of light drawn on the floor, a low dome of pale threads and motes going up. White, the colour of common aura */
export class Aura {
  constructor(scene, { radius = 1.5, height = 2.3 } = {}) {
    this.u = { uT: { value: 0 }, k: { value: 0 } }; this.R = radius; this.H = height; const uni = this.u;
    this.floor = mesh(scene, new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...ADD, uniforms: uni, vertexShader: VN, fragmentShader: NZ + `uniform float uT,k;varying vec3 o;void main(){float r=length(o.xz),a=atan(o.z,o.x);if(r>1.15)discard;
float ring=exp(-pow((r-1.)*38.,2.))+exp(-pow((r-.82)*60.,2.))*.5;float runes=step(.82,r)*step(r,1.)*step(.56,n3(vec3(floor(a*14.+uT*1.2),floor(r*22.),0.)))*.35;float pool=pow(max(0.,1.-r),1.5)*.55;float wave=exp(-pow((r-fract(uT*.55))*16.,2.))*(1.-r)*.6;
vec3 c=vec3(1.,.93,.74)*(ring*1.1+runes)+vec3(.72,.80,.95)*(pool+wave);gl_FragColor=vec4(c*k,1.);}` }), 9);
    this.shell = mesh(scene, new THREE.CylinderGeometry(1, 1.02, 1, 64, 1, true).translate(0, .5, 0), new THREE.ShaderMaterial({ ...ADD, uniforms: uni, vertexShader: VN, fragmentShader: NZ + `uniform float uT,k;varying vec3 o,n,e;void main(){float f=abs(dot(normalize(n),normalize(e))),y=o.y,a=atan(o.z,o.x);
vec3 q=vec3(cos(a)*7.,sin(a)*7.,y*1.6-uT*1.9);float m=n3(q)*.65+n3(q*2.3)*.35;float st=smoothstep(.55,.82,m);float fall=pow(1.-y,1.7);float al=(st*.55+pow(1.-f,2.5)*.35+.04)*fall*smoothstep(0.,.03,y);gl_FragColor=vec4(mix(vec3(.78,.86,1.),vec3(1.,.95,.80),st)*al*k,1.);}` }), 12);
    const N = 70, g = new THREE.BufferGeometry(), d = new Float32Array(N * 4); for (let i = 0; i < N; i++) d.set([rand(TAU), Math.sqrt(Math.random()), rand(1), rand(.4, 1)], i * 4);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('D', new THREE.BufferAttribute(d, 4));
    this.motes = new THREE.Points(g, new THREE.ShaderMaterial({ ...ADD, uniforms: { ...uni, R: { value: radius }, H: { value: height } }, vertexShader: 'attribute vec4 D;uniform float uT,R,H;varying float l;void main(){float u=fract(D.z+uT*.28*D.w);l=sin(u*3.14159);float a=D.x+uT*.3;vec4 m=modelViewMatrix*vec4(sin(a)*D.y*R,u*H,cos(a)*D.y*R,1.);gl_Position=projectionMatrix*m;gl_PointSize=(14.+16.*D.w)/-m.z;}', fragmentShader: 'uniform float k;varying float l;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.95,.82)*pow(max(0.,1.-r),2.)*l*k*1.6,1.);}' })); this.motes.frustumCulled = false; this.motes.renderOrder = 14; scene.add(this.motes);
    this.k = 0;
  }
  update(dt, at, on = 1) {
    this.k = damp(this.k, on, on ? 3 : 2, dt || 0); const k = this.k, grow = 1 - (1 - clamp(k)) ** 3; this.u.uT.value += dt; this.u.k.value = k;
    for (const m of [this.floor, this.shell, this.motes]) { m.visible = k > .01; m.position.set(at.x, at.y + .02, at.z); }
    this.floor.scale.set(this.R * grow, 1, this.R * grow); this.shell.scale.set(this.R * grow, this.H * grow, this.R * grow);
    if ((this.glow = (this.glow || 0) - dt) < 0 && k > .2) { this.glow = .12; lights.flash(V(at.x, at.y + .7, at.z), '#fff0cf', 4 * k, .3, this.R * 2.6); }
  }
  dispose() { for (const m of [this.floor, this.shell, this.motes]) drop(m); }
}

/** one of each, for VFX.warm: compiles their shaders while the loading screen is up. Kept, hidden, so the programs stay */
export function aquecer(scene) {
  const list = [new Fios(scene, { n: 1 }), new Esfera(scene), new Aura(scene)], far = V(0, -40, 0);
  const show = on => { list[0].update(0, far, on ? 1 : 0); list[0].m.visible = on; list[1].set(far, 1, on ? 1 : 0); list[2].update(0, far, 0); for (const m of [list[2].floor, list[2].shell, list[2].motes]) m.visible = on; };
  return { show };
}
