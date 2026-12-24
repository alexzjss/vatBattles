// What every fighter's powers are made of, drawn in ink (tinta.js): cuts, blows, explosions, auras, rays, spheres, whirlwinds, bolts, rings.
// They take a palette { a, b, hot, style } like the rest of the game; tintaDe turns it into five flat paints and a way of drawing them.
// Mixed into VFX. `pinta` hands out a mesh painted that way; what lasts (ray, orb...) has set() and end().
import * as THREE from 'three';
import { G, lights } from '../render/cel.js'; import { paint } from './power.js'; import { FORMA, setInk, inkU, tintaDe, TINTA } from './tinta.js';
import { V, rand, clamp, lerp, TAU } from '../core/math.js'; import { TRACE } from './vfx.js';
const UP = V(0, 1, 0), TURN = new THREE.Quaternion(), ONE = new THREE.Color('#ffffff');
const VS = `varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
// two crescents that chase each other round a centre: closed, and without a seam. R0 inside, R1 outside, W fullness
const COROA = `vec4 coroa(vec2 p,float R0,float R1,float W,float spin,float n){float r=length(p),an=atan(p.y,p.x)/6.28318;vec4 c=vec4(0.);for(int i=0;i<2;i++){float A=fract(an+spin+float(i)*.5),y=(r-R0)/max(R1-R0,.01),w=W*pow(sin(3.14159*A),.55);if(y<-.02||w<.03)continue;vec4 q=stroke(A*n+float(i)*7.,y,w);c=lay(c,vec4(q.rgb/max(q.a,.001),q.a));}return c;}`;
// bands that climb round a cone. Whole turns only, so they close
const FAIXA = `vec4 faixa(float n,float rise,float fast,float full){float a=v.x*6.28318;vec2 cs=vec2(cos(a),sin(a))*1.4;float q=v.x*n+v.y*rise-t*fast,f=abs(fract(q)-.5)*2.;float wd=(.20+.75*vn(cs+vec2(seed,v.y*3.2-t*2.)))*full*smoothstep(0.,.10,v.y)*smoothstep(1.,.74,v.y);float F=(wd-f)*.4;vec4 c=bands(F,.05,.12,.20);float h=abs(fract(q*2.+.3)-.5);if(c.a<.01&&h<.045*full*smoothstep(1.,.8,v.y)*smoothstep(0.,.1,v.y))c=vec4(c3,1.);return c;}`;
const F = {
  arco: `void main(){float h=smoothstep(0.,.34,k)*1.02,x=v.x/h;if(x>1.)discard;float w=pow(smoothstep(0.,.62,x),.8)*(1.-.75*smoothstep(.90,1.,x))*(1.-smoothstep(x*.55+.30,x*.55+.50,k));if(w<.02)discard;vec4 u=el==1?vec4(0.):luz(v.x*5.,v.y,w*.86);float y=(v.y-.34)/.62;vec4 c=y>-.02?stroke(v.x*(el==1?3.:5.),y,w):vec4(0.);c=vec4(c.rgb+u.rgb*(1.-c.a),c.a+u.a*(1.-c.a));if(c.a<.01)discard;gl_FragColor=c;}`,
  estouro: COROA + `void main(){vec2 p=(v*2.-1.)*1.25;float r=length(p),g=1.-pow(1.-min(1.,k*1.7),3.),hole=smoothstep(.12,.95,k),die=1.-smoothstep(.45,1.,k);vec4 c=vec4(0.);float R=.46*g*(1.-smoothstep(.10,.42,k)),d=R-r+.05*(vn(p*7.+seed)-.5);if(d>0.){vec3 q=mix(c2,c3*1.1,step(.05,d));q=mix(q,c4*1.35,step(.12,d));c=vec4(q,1.);}vec4 u=coroa(p,.92*hole*g,(.55+.55*hole)*g+.12,(.35+.65*die)*step(.02,die),k*.22+seed,el==1?5.:7.);c=vec4(u.rgb+c.rgb*(1.-u.a),u.a+c.a*(1.-u.a));if(c.a<.01)discard;gl_FragColor=c;}`,
  raio: `uniform float len,near;void main(){float x=v.x*len,Y=abs(v.y*2.-1.),end=smoothstep(0.,.35,x)*step(.02,k);float side=v.y>.5?0.:19.,core=(.30+.05*vn(vec2(x*2.-t*9.,side)))*end*min(1.,k*1.3);float w=(.62+.38*vn(vec2(x*.7-t*5.,side+seed)))*end*k;vec4 c=vec4(0.);float y=(Y-.24)/.72;if(y>-.02)c=stroke(-x*(el==1?.7:1.1)-t*3.+side,y,w);float d=core-Y;if(d>0.){vec3 q=mix(c2,c3*1.15,step(.035,d));q=mix(q,c4*1.5,step(.085,d));c=vec4(q,1.);}float hair=step(abs(Y-.40-.10*sin(x*2.2-t*14.+side)),.018)*end;c=lay(c,vec4(c4*1.3,hair*step(.4,k)));if(c.a<.01)discard;gl_FragColor=c;}`,
  esfera: COROA + `void main(){vec2 p=(v*2.-1.)*1.2;float r=length(p);vec4 c=coroa(p,.40,1.02,.80*k,-t*1.3,el==1?5.:6.);float d=.50*k-r+.035*(vn(p*6.+vec2(seed,-t*6.))-.5);if(d>0.){vec3 q=mix(c0,c2,step(.022,d));q=mix(q,c3*1.1,step(.09,d));q=mix(q,c4*1.4,step(.17+.05*vn(p*4.-t*3.),d));c=vec4(q,1.);}if(c.a<.01)discard;gl_FragColor=c;}`,
  aura: `uniform float lv;void main(){float y=v.y,x=(v.x-.5)*2.;x+=(vn(vec2(y*3.2-t*4.,seed))-.5)*.16*y;
float by=clamp(y/.62,0.,1.),d=.52*pow(max(0.,sin(by*2.75+.30)),.7)*(1.-.18*by)-abs(x);d=min(d,(.70-1.1*abs(x)-y)*.7);
for(int i=-3;i<4;i++){float f=float(i),h=h11(f+9.+seed),q=t*(4.2+2.6*h)+h*40.;float H=(.97-.075*f*f)*(.80+.13*sin(q)+.07*sin(q*2.3+f));float z=y/H;if(z>1.)continue;float cx=f*.142*(.62+.80*sin(min(z,1.)*2.35))+.055*sin(z*5.2-q*1.3+f)*z;float w2=(.205-.014*abs(f))*pow(1.-z,.92)*(.55+.45*smoothstep(0.,.3,z));float e=w2-abs(x-cx);float m=clamp(.5+.5*(e-d)/.07,0.,1.);d=mix(d,e,m)+.07*m*(1.-m);}
for(int i=0;i<4;i++){float f=float(i),sd=mod(f,2.)*2.-1.,g=fract(t*(.85+.2*f)+h11(f+seed)),r=.05*sin(g*3.1416);vec2 c=vec2(sd*(.50-.22*g+.05*sin(t*7.+f)),.30+.72*g);vec2 q=(vec2(x,y)-c)*vec2(1.,.42);d=max(d,r*(1.-clamp((y-c.y)*4.,0.,.8))-length(q));}
float P=pix(d);vec4 c=vec4(0.);if(d>0.){float in_=smoothstep(.085,.095,d);vec3 q=mix(c1,c2,step(.022,d));q=mix(q,c3,step(.050,d)*step(d,.080));q=mix(q,c0,1.-smoothstep(1.6,2.4,d/P));float al=mix(.94,.07+.05*lv,in_);float st=step(.76,vn(vec2(x*(el==2?16.:26.)+seed,y*1.6-t*7.)))*smoothstep(.95,.3,y)*in_;q=mix(q,c3,st*.8);al=max(al,st*.5);c=vec4(q*al,al);}
if(el==1){for(int i=0;i<3;i++){float f=float(i),e=seed+f*13.+floor(t*12.)*3.;if(h11(e+4.)>.62)continue;float m=(h11(e)-.5)*1.1+jag(y*7.,e)*.26+jag(y*17.,e+5.)*.10;c=zap(c,abs(x-m)*.6,.020*smoothstep(.95,.5,y),P);}}
c*=k*smoothstep(0.,.10,y);if(c.a<.01)discard;gl_FragColor=vec4(c.rgb*.78,c.a);}`,
  pe: `void main(){vec2 p=v*2.-1.;float r=length(p),an=atan(p.y,p.x)/6.2832+.5;float n=vn(vec2(an*26.,seed+floor(t*7.))),R=.66+.16*(n-.5),d=.032*step(.42,n)-abs(r-R);d=max(d,.02*step(.6,vn(vec2(an*14.,seed+4.+floor(t*5.))))-abs(r-R*.72));if(d<0.)discard;gl_FragColor=vec4(mix(c1,c3,step(.012,d))*k,k);}`,
  torre: FAIXA + `void main(){vec4 c=faixa(2.,3.6,2.4,k*(gl_FrontFacing?.62:1.));if(c.a<.01)discard;gl_FragColor=c;}`,
  giro: FAIXA + `void main(){vec4 c=faixa(2.,2.4,2.6,k*(gl_FrontFacing?.42:1.))*smoothstep(1.2,3.2,distance(cameraPosition,w));if(c.a<.01)discard;gl_FragColor=c;}`,
  lua: `void main(){float x=1.-pow(abs(v.x-.5)*2.,2.2),y=(v.y-.26)/.70;if(x<.03)discard;vec4 u=luz(v.x*4.,v.y,x*.86*k),c=y>-.02?stroke(v.x*4.,y,x*k):vec4(0.);c=vec4(c.rgb+u.rgb*(1.-c.a),c.a+u.a*(1.-c.a));if(c.a<.01)discard;gl_FragColor=c;}`,
  onda: `void main(){float r=v.y,a=v.x*6.28318;float n=vn(vec2(cos(a),sin(a))*2.6+vec2(seed,r*5.-t*9.));float d=min(r+.02,(n*.9+.42-r)*.6);if(d<0.)discard;vec3 q=mix(c0,c1,step(.03,d));q=mix(q,c2,step(.09,d));q=mix(q,c3*1.05,step(.60,n+.25*r));q=mix(q,c4*1.2,step(.80,n+.10*r));gl_FragColor=vec4(q*k,k);}`,
  muro: `void main(){vec4 c=stroke(v.x*34.,v.y*1.08,.86*k);if(c.a<.01)discard;gl_FragColor=c;}`,
  anel: `void main(){float W=.19*(1.-k*.7),d=min(v.y-(1.-W),(.995-v.y)*1.3);if(d<0.)discard;gl_FragColor=vec4(mix(c1,c2,step(.25,d/W))*k,k);}`,
  rasen: `mat2 R(float q){float c=cos(q),d=sin(q);return mat2(c,-d,d,c);}void main(){vec2 p=(v-.5)*2.8;float r=length(p),an=atan(p.y,p.x);vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));float sw=0.;for(int i=0;i<3;i++){float j=float(i);vec3 q=n;q.xy=R(1.05*j+t*1.7)*q.xy;q.yz=R(.7+j*.9)*q.yz;sw=max(sw,sin(atan(q.z,q.x)*2.+q.y*8.-t*(21.+j*6.))*(1.-q.y*q.y));}
float d=1.-r,wh=step(.55,sin(an*5.+r*11.-t*30.))*step(1.,r)*step(r,1.30-.2*vn(vec2(an*3.,t*4.)));if(d<0.&&wh<.5)discard;vec3 q=mix(c1,c2,step(.45,sw));q=mix(q,c3,step(.78,sw));q=mix(q,c4*1.3,step(r,.34+.06*sw));q=mix(q,c0,step(d,.055));if(d<0.)q=c3;gl_FragColor=vec4(q*k,k);}`,
};
const extra = () => ({ lv: { value: 1 }, len: { value: 1 }, near: { value: 1 }, uTime: G.uTime });
/** a plane from p to q that turns its face to the eye */
const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4();
const span = (m, cam, p, q, w) => { X.subVectors(q, p); const L = X.length() || .01; X.divideScalar(L); m.position.copy(p).lerp(q, .5); Z.subVectors(cam.position, m.position); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); m.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); m.scale.set(L, w, 1); return L; };

export const Formas = {
  /** a mesh drawn with form f, in the paints of pal. Pooled, like mesh() */
  pinta(f, geo, pal, order = 11) {
    const pool = this.pools['~' + f] ||= []; let m = pool.find(x => !x.visible);
    if (!m) { m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...paint, uniforms: { ...inkU(), ...extra() }, vertexShader: VS, fragmentShader: FORMA + F[f] })); m.frustumCulled = false; this.scene.add(m); pool.push(m); }
    m.visible = true; m.renderOrder = order; m.rotation.set(0, 0, 0); m.rotation.order = 'XYZ'; m.scale.setScalar(1); const u = m.material.uniforms; setInk(u, tintaDe(pal)); u.seed.value = Math.random() * 40; u.k.value = 0; return m;
  },
  // ---- cuts ----
  arc(pal, pos, yaw, tilt, r, life = .22, flip = 1, pitch = 0) {
    if (this.olhos) return { life: 0, t: 0, fn() { } }; /* nothing crosses the lens while it is on his face (combat/cena.js) */
    if (pal.hero) { // one stroke to one blow: a second cut in the same place at the same moment is not drawn
      const near = this.strokes = (this.strokes || []).filter(s => this.now - s.t < TRACE.gap); if (near.some(s => Math.abs(s.tilt - tilt) < .5 && s.p.distanceTo(pos) < 1.3)) return { life: 0, t: 0, fn() { } }; near.push({ t: this.now, tilt, p: pos.clone() }); }
    pitch ||= -.72; /* seen from behind him a flat cut is only a line: it leans back to show its face */ life *= 1.45; if (!this.low) this.embers(pos.clone().add(V(Math.sin(yaw) * r * .8, 0, Math.cos(yaw) * r * .8)), pal, 4, r * .45);
    const m = this.pinta('arco', this.arcG, pal); m.position.copy(pos); m.rotation.order = 'YXZ'; const o = this.run(m, life, (t, m, u) => { u.k.value = t; const s = r * (.95 + .25 * t); m.scale.set(s * flip, s, s); m.rotation.set(pitch, yaw, tilt); }); o.ink = 1; return o;
  },
  /** flying blade, held until end(); p is the leading edge */
  crescent(pal) { const m = this.pinta('lua', this.arcG, pal); m.rotation.order = 'YXZ'; let gone = 0; return { set: (p, yaw, tilt, s, k) => { const c = s * .8; m.position.set(p.x - Math.sin(yaw) * c, p.y - s * .6, p.z - Math.cos(yaw) * c); m.rotation.set(-.64, yaw, tilt); /* leans back, so it reads from behind him */ m.scale.setScalar(s); m.material.uniforms.k.value = k; }, end: () => { if (!gone) { gone = 1; m.visible = false; } } }; },

  // ---- impact ----
  /** the drawing left by a blow. tier 0 light, 1 heavy, 2 finisher. dir: where the blow goes */
  hitMark(pal, p, tier = 0, dir) {
    if (pal.blood) { this.splash(p, 8 + tier * 8, 6 + tier * 3); return; }
    const ink = tintaDe(pal), to = V().subVectors(this.cam.position, p).normalize(), q = p.clone().addScaledVector(to, .4);
    if (!tier) { this.risca('choque', ink, q, .2, { s: .62, light: .5, order: 15 }); this.sparks(p, pal.a, 5, 8, { life: .25 }); return; }
    this.pancada(ink, p, tier > 1 ? 1 : .62, false); this.lens.shock(p.clone(), 1.6 + tier, .3 + tier * .15, .24); this.chunks(p, 2 + tier * 4, 5 + tier * 3);
    if (dir) { // what goes out on the far side
      const o = p.clone().addScaledVector(dir, .3), yaw = Math.atan2(dir.x, dir.z);
      if (ink.el === 2) for (let i = 0; i < tier; i++) this.arc(pal, o.clone().addScaledVector(dir, i * .5), yaw, rand(-1.4, 1.4), 1.2 + i * .5, .24, i % 2 ? 1 : -1);
      else if (ink.el === 1) for (let i = 0; i < tier + 1; i++) this.risca('feixe', ink, p, .26, { b: p.clone().addScaledVector(dir, rand(1.4, 2.6)).add(V(rand(-.8, .8), rand(-.8, .8), rand(-.8, .8))), s: .34, inn: .12, order: 13 });
      else if (ink.el === 3) for (let i = 0; i < 7 * tier; i++) this.nrm.emit({ p: o, v: dir.clone().multiplyScalar(rand(3, 9)).add(V(rand(-2, 2), rand(1, 5), rand(-2, 2))), life: rand(.4, .8), s: rand(.09, .2), s1: .03, g: 17, d: .6, c: i % 3 ? pal.a : pal.b, pow: 1, t: 1, floor: true });
    }
  },
  /** a burst of energy. s: about its radius in metres */
  burst(at, pal, s = 1) { if (pal.blood) return this.splash(at, 14 * s, 6 + 3 * s); this.blast(pal, at, .8 + s * .8, .34 + s * .12); this.risca('fagulha', tintaDe(pal), at, .5 + s * .15, { s: 1 + s * 1.1, dens: 9, order: 14 }); if (s >= 1.6) this.dome(at, pal, s * 1.5); },
  /** the cloud itself, behind whoever stands in it */
  blast(pal, p, r, life = .5) { const m = this.pinta('estouro', this.planeG, pal, 9), o = p.clone().addScaledVector(V().subVectors(p, this.cam.position).normalize(), .6), q0 = rand(TAU); this.run(m, life, (t, m, u) => { u.k.value = t; m.position.copy(o); m.position.y += t * t * r * .3; m.quaternion.copy(this.cam.quaternion); m.rotateZ(q0); m.scale.setScalar(r * 2.3); }).ink = 1; },
  /** a great explosion: the cloud, the flames that run along the floor, what it throws and what it leaves. s: radius in metres */
  dome(at, pal, s = 3, { life = .5 + s * .07, scar = true } = {}) {
    if (this.domes >= (this.low ? 1 : 3)) return; this.domes = (this.domes || 0) + 1; const p = at.clone(), ink = tintaDe(pal), to = V(this.cam.position.x - p.x, 0, this.cam.position.z - p.z).normalize(), face = new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(to.x, to.z)), low = p.y < s * .9;
    const m = this.pinta('estouro', this.planeG, pal, 6), o = p.clone().addScaledVector(to, -s * .35), q0 = rand(TAU); this.run(m, life, (t, m, u) => { u.k.value = t; m.position.copy(o); m.quaternion.copy(this.cam.quaternion); m.rotateZ(q0); m.scale.setScalar(s * 2.1); }, () => { this.domes--; }).ink = 1;
    if (low) for (const [d, h, w, n] of [[-.55, .34, 1.5, 8], [.35, .13, 1.1, 14]]) this.risca('chao', ink, V(p.x + to.x * s * d, s * h * .94, p.z + to.z * s * d), life * 1.1, { s: s * h, sx: s * w, order: n, face });
    this.risca('fagulha', ink, p, life * 1.5, { s: s * 1.4, dens: 13, order: 15 }); if (s > 3.2 && !this.low) this.pillar(p, pal, s * .3, s * 3.2, life * .8);
    this.lens.add(p, s * 1.7, .30, .34, t => 1 - t); if (scar && low) this.scar('burn', p, s * .62, pal); this.shock(p, pal, clamp(s / 4.5)); lights.flash(p, pal.a, s * 4, .5, 1.6);
  },
  /** column that goes up from a blast */
  pillar(p, pal, r, h, life = .5) { const m = this.pinta('raio', this.planeG, pal, 6), a = V(p.x, 0, p.z).addScaledVector(V(p.x - this.cam.position.x, 0, p.z - this.cam.position.z).normalize(), r + .4), b = a.clone().setY(h); this.run(m, life, (t, m, u) => { u.k.value = Math.sin(Math.min(1, t * 2.2 + .12) * Math.PI * .5) * (1 - t ** 3); u.len.value = span(m, this.cam, a, b, r * 3 * (1 - t * .7)); }).ink = 1; },

  // ---- ki ----
  /** flames drawn round the fighter: a sheet behind him, torn lines at his feet, sparks. lvl 2: an awakened form */
  aura(id, pal, pos, k, size = 1, lvl = 1) {
    const S = this.kis ||= {}; let A = S[id]; if (k < .02) { if (A) { A.on = 0; for (const m of A.all) m.visible = false; } return; }
    if (!A) { const sheet = this.pinta('aura', this.planeG, pal, 7), foot = this.pinta('pe', this.planeGF, pal, 3); for (const q of ['~aura', '~pe']) this.pools[q].pop(); /* his own, never lent */ A = S[id] = { sheet, foot, all: [sheet, foot], on: 0, t: 0, z: 0 }; }
    const now = G.uTime.value, dt = clamp(now - A.z, 0, .05), trace = id === 'trace', ink = tintaDe(pal); A.z = now; for (const m of A.all) { const u = m.material.uniforms; setInk(u, ink); u.k.value = Math.min(1, k); u.lv.value = lvl; m.visible = m === A.sheet || !trace && !this.low; }
    if (!A.on) { A.on = 1; A.age = 0; } A.age += dt; const pop = trace ? 0 : Math.max(0, 1 - A.age * 3.6), up = lvl > 1 ? 1.22 : 1; // it catches: a lick that overshoots
    const c = this.cam.position, d = V(pos.x - c.x, 0, pos.z - c.z).normalize(), y = pos.y || 0, H = 3 * size * up * (.8 + .2 * k) * (1 + pop * .45); A.sheet.position.copy(pos).addScaledVector(d, .5); A.sheet.position.y = y - .08 + H * .5; A.sheet.rotation.set(0, Math.atan2(-d.x, -d.z), 0); A.sheet.scale.set(2.55 * size * up * (.85 + .15 * k) * (1 + pop * .3), H, 1);
    if (trace) return; A.foot.position.set(pos.x, y + .035, pos.z); A.foot.scale.setScalar(2.6 * size * up); A.foot.visible &&= y < .4;
    if (!dt || this.low) return; if ((A.t -= dt) < 0) { A.t = lvl > 1 ? .06 : .11; const q = rand(TAU), r = rand(.35, .95) * size; this.add.emit({ p: V(pos.x + Math.sin(q) * r, y + rand(.05, .6) * size, pos.z + Math.cos(q) * r), v: V(0, rand(2.5, 5.5) * size, 0), life: rand(.3, .6), s: .05 * size, s1: .01, d: .6, c: rand() < .4 ? pal.hot : pal.a, pow: 1.4 }); }
  },

  // ---- rays and spheres ----
  /** thick beam between two points, held until end(): white heart, the element licking along it, a crown where it leaves (near: its size) and where it lands */
  ray(pal, near = 4.2) {
    const m = this.pinta('raio', this.planeG, pal, 11), g0 = this.pinta('esfera', this.planeG, pal, 13), g1 = this.pinta('esfera', this.planeG, pal, 13), all = [m, g0, g1], ink = tintaDe(pal), d = V(); let gone = 0, last = G.uTime.value;
    const o = {
      set: (p, q, w, k) => { if (gone) return; const u = m.material.uniforms; u.k.value = k; u.len.value = span(m, this.cam, p, q, w * 4.4); d.subVectors(q, p).normalize(); for (const [x, at, s] of [[g0, p, near * .62], [g1, q, 3.6]]) { x.position.copy(at); x.quaternion.copy(this.cam.quaternion); x.scale.setScalar(w * s); x.material.uniforms.k.value = k; }
        const now = G.uTime.value; if (w >= .22 && k > .5 && now - last > .09) { last = now; this.risca('fagulha', ink, q, .4, { s: .8 + w * 2.4, dens: 9, order: 14 }); this.sparks(q, pal.a, 4, 13, { dir: d.clone().negate(), spread: .9 }); lights.flash(q, pal.a, 6 + w * 5, .12, 1); } },
      end: () => { if (!gone) { gone = 1; for (const x of all) x.visible = false; } }, life: (t, fn) => { this.run(m, t, fn, o.end); } }; return o;
  },
  /** sphere of energy, held until end() */
  orb(pal) { const m = this.pinta('esfera', this.planeG, pal, 13); let gone = 0; return { set: (p, s, k) => { m.position.copy(p); m.quaternion.copy(this.cam.quaternion); m.scale.setScalar(s * 2.9); m.material.uniforms.k.value = k; }, end: () => { if (!gone) { gone = 1; m.visible = false; } } }; },
  /** sphere of wound wind */
  rasen(pal) { const m = this.pinta('rasen', this.planeG, pal, 13); let gone = 0; return { set: (p, s, k) => { m.position.copy(p); m.quaternion.copy(this.cam.quaternion); m.scale.setScalar(s * 2.8); m.material.uniforms.k.value = k; }, end: () => { if (!gone) { gone = 1; m.visible = false; } } }; },
  /** half shell of energy that travels */
  wave(pal, size) { const m = this.pinta('onda', this.waveG, pal); return { set: (p, yaw, k, pl) => { if (pl) setInk(m.material.uniforms, tintaDe(pl)); m.position.copy(p); m.rotation.set(0, yaw, 0); m.scale.set(size, size, size * 1.5); m.material.uniforms.k.value = Math.min(1, k); }, end: () => { m.visible = false; } }; },
  /** circle of energy that closes or opens round a point */
  wall(pal, pos) { const m = this.pinta('muro', this.wallG, pal), g = this.pinta('anel', this.ringG, pal, 4); m.position.set(pos.x, .02, pos.z); g.position.set(pos.x, .05, pos.z); return { set: (r, k) => { m.scale.set(r, 1.35, r); g.scale.setScalar(r); m.material.uniforms.k.value = g.material.uniforms.k.value = Math.min(1, k); }, end: () => { m.visible = g.visible = false; } }; },

  // ---- wind ----
  /** a tornado in drawn bands, narrow end at pos, along dir. The side nearest the eye is thin, so whoever stands inside stays in sight */
  gyre(pal, pos, dir, r, len, life) { const lie = new THREE.Quaternion().setFromUnitVectors(UP, dir), m = this.pinta('giro', this.gyreG ||= new THREE.CylinderGeometry(1, .16, 1, 40, 14, true).translate(0, .5, 0), pal); m.position.copy(pos); return this.run(m, life, (t, m, u) => { const g = 1 - (1 - Math.min(1, t * 2.4)) ** 3; u.k.value = 1 - Math.max(0, t - .6) / .4; m.scale.set(r * (.5 + .5 * g), len * g + .01, r * (.5 + .5 * g)); m.quaternion.copy(lie).multiply(TURN.setFromAxisAngle(UP, -t * life * 14)); }); },
  tornado(pal, pos, r, h, life) { for (const [k0, spin] of this.low ? [[1, 4]] : [[1, 4], [.62, 6.4]]) { const m = this.pinta('torre', this.coneG ||= new THREE.CylinderGeometry(1, .34, 1, 40, 10, true).translate(0, .5, 0), pal, k0 < 1 ? 10 : 11); m.position.copy(pos).setY(.02); this.run(m, life, (t, m, u) => { const g = Math.min(1, t * 5); u.k.value = 1 - Math.max(0, t - .7) / .3; m.scale.set(r * k0 * (.6 + .4 * g), h * g, r * k0 * (.6 + .4 * g)); m.rotation.y = t * life * spin; }).ink = 1; } },

  // ---- lines ----
  /** a bolt from a to b: white heart, one colour, a line of ink */
  bolt(a, b, col = '#8fd0ff', w = .07, life = .16) { const Q = this.olhos; if (Q) { if (Math.random() < .6) return; const o = Q.d.clone().multiplyScalar(-1.5).addScaledVector(Q.s, -.7); a = a.clone().add(o); b = b.clone().add(o); } const c = ONE.clone().set(col), hsl = c.getHSL({}), pal = hsl.s < .15 && hsl.l > .8 ? TINTA.raio : { a: col, b: '#' + c.clone().multiplyScalar(.32).getHexString(), hot: '#ffffff', style: 0 }; this.risca('feixe', pal.c ? pal : tintaDe(pal), a, Math.max(life, .15) * 1.3, { b, s: Math.min(Math.max(.16, w * 6), .06 + a.distanceTo(b) * .16), inn: .13, order: 13 }); },
};
