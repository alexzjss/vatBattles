// The heart of the Beast of Kansas and the three roots that hold it. A body of its own (bosses.js: figure): the fight (combat/within.js) says where it floats, which roots stand and how bare it is.
import * as THREE from 'three'; import { G, NOISE } from '../render/cel.js'; import { peltUniforms } from '../render/pelt.js'; import { V } from '../core/math.js';
/** where the roots come out of the floor; the heart floats behind them */
export const ROOTS = [V(-5.2, 0, -3.2), V(0, 0, -1.4), V(5.2, 0, -3.2)], HEART = V(0, 2.9, -6.6);
const shader = (u, extra, disp) => new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, ...u }, vertexShader: `uniform float uTime,uBeat;varying vec3 vP,vN,vW;${NOISE}void main(){vec3 p=position,n=normal;${disp}vP=position;vN=normalize(mat3(modelMatrix)*n);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uTime,uBeat,uFlash,uDissolve${extra.u || ''};uniform vec3 uFlashCol;varying vec3 vP,vN,vW;${NOISE}void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float m=vn(vP.xy*2.3+vP.z*1.9+uTime*.35)*.6+vn(vP.zy*5.1-uTime*.5)*.4;if(m<uDissolve*1.1)discard;${extra.c}c=mix(c,uFlashCol*1.4,uFlash*.5);gl_FragColor=vec4(c,1.);}` });
export class HeartFig {
  constructor() {
    this.id = 'heart'; this.u = peltUniforms(); this.group = new THREE.Group(); this.cloths = []; this.w = { y0: 0, y1: 1 }; this.pos = V().copy(HEART); this.yaw = 0; this.beat = { value: 0 }; this.open = { value: 0 }; this.crack = { value: 0 }; this.p = V().copy(HEART); this.k = 0; this.t = 0;
    const U = { uBeat: this.beat, uFlash: this.u.uFlash, uFlashCol: this.u.uFlashCol, uDissolve: this.u.uDissolve, uOpen: this.open, uCrack: this.crack };
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 5), shader(U, { u: ',uOpen,uCrack', c: `float l=max(dot(n,normalize(vec3(.3,.8,.5))),0.);float ridge=smoothstep(.07,.0,abs(vn(vP.xy*1.7+vP.z*1.3)-.5));float fr=pow(1.-max(dot(n,v),0.),2.);vec3 c=mix(vec3(.10,.005,.02),vec3(.34,.015,.04),step(.35,l));c+=vec3(2.2,.22,.08)*ridge*(.35+uBeat*.8+uOpen*.6);c+=vec3(1.6,.30,.12)*fr*(.4+uOpen);float split=smoothstep(.12*uCrack+.001,.0,abs(vn(vP.yz*1.4+vP.x*.9+3.)-.5));c=mix(c,vec3(4.,3.4,2.6),split*step(.01,uCrack));c=mix(c,vec3(3.5,3.1,2.6),smoothstep(.6,1.,uCrack));` }, 'float s=1.+uBeat*.09+.05*vn(p.xy*2.+uTime)+.03*sin(p.y*6.+uTime*3.);p*=s;'));
    core.scale.set(1, 1.18, .95); core.frustumCulled = false; this.core = core; this.group.add(core);
    this.roots = ROOTS.map((b, i) => {
      const s = b.x < 0 ? -1 : b.x > 0 ? 1 : 0, c = new THREE.CatmullRomCurve3([b.clone().setY(-.4), b.clone().setY(1.1), b.clone().lerp(HEART, .35).setY(2.6 + i % 2 * .5), b.clone().lerp(HEART, .75).add(V(s * .9, .9, 0)), HEART.clone().add(V(s * .9, 0, .5))]), geo = new THREE.TubeGeometry(c, 40, .42, 9); const R = { cut: { value: 0 }, curve: c };
      const m = new THREE.Mesh(geo, shader({ ...U, uCut: R.cut, uDissolve: R.cut }, { c: `float l=max(dot(n,normalize(vec3(.3,.8,.5))),0.);vec3 c=mix(vec3(.08,.006,.015),vec3(.28,.02,.035),step(.35,l));float vein=smoothstep(.08,.0,abs(vn(vec2(vP.x*.7+vP.z*.7,vP.y*.9-uTime*1.6))-.5));c+=vec3(2.0,.20,.06)*vein*(.5+uBeat);c+=vec3(1.2,.22,.10)*pow(1.-max(dot(n,v),0.),2.);` }, 'p+=n*(.10*vn(vec2(p.y*2.-uTime*2.,p.x*2.))+uBeat*.04);'));
      m.frustumCulled = false; R.m = m; this.group.add(m); return R;
    });
    this.vol = {}; const I = new THREE.Matrix4(); this.rig = { pos: V(), yaw: 0, scale: 1, root: I, weapon: { m: I, p: V() }, vol: this.vol, look: null, world: (n, o = V()) => o.copy(this.core.position) };
  }
  at(n, o = V()) { return o.copy(this.core.position); }
  power() { } ghost() { } geki() { this.flash('#ffffff', .5, 9); } steel() { } snap() { }
  flash(c, a = 1, k = 9) { this.u.uFlashCol.value.set(c); this.u.uFlash.value = Math.max(this.u.uFlash.value, a); this.k = k; }
  update(dt) {
    this.t += dt; this.u.uFlash.value *= Math.exp(-(this.k || 9) * dt); if (this.u.uFlash.value < .01) this.u.uFlash.value = 0; const h = (this.t * (1 + this.open.value * .6)) % 1.15; this.beat.value = Math.exp(-h * 9) + .7 * Math.exp(-Math.abs(h - .24) * 16);
    this.core.position.lerp(this.p, 1 - Math.exp(-4 * dt)); this.core.rotation.y += dt * .12; this.group.updateMatrixWorld(true);
  }
}
let one = null; export const heartFigure = async () => one ||= new HeartFig();
