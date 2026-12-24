// The drawn effects: ink shapes in flat paints with light laid over them. Mixed into VFX.
// Every shape is a field F (0 at its rim, growing inwards) cut into flat colours, with an ink line of constant width on the screen.
// They move "on twos", twelve drawings a second, as hand-drawn effects do. They are paint (power.js): they cover, and clear the alpha.
import * as THREE from 'three';
import { NOISE } from '../render/cel.js'; import { paint } from './power.js'; import { V, rand, clamp, lerp } from '../core/math.js';
const C = (...h) => h.map(x => new THREE.Color(x));
/** ink, deep, mid, bright, hot; el: how it is drawn (0 flame, 1 lightning, 2 wind, 3 venom, 4 steel) */
export const TINTA = {
  fogo: { el: 0, c: C('#1c0402', '#b80d04', '#ff5200', '#ffb60e', '#ffef9a') }, raio: { el: 1, c: C('#0a0a2e', '#1c46d8', '#2f9dff', '#9be4ff', '#ffffff') }, ouro: { el: 1, c: C('#1d0a02', '#b45200', '#ff9d0a', '#ffdf3c', '#fffbe0') },
  vento: { el: 2, c: C('#04211f', '#0f6f68', '#2fc4ac', '#a8f5e0', '#ffffff') }, veneno: { el: 3, c: C('#061204', '#175c10', '#46b51c', '#b4f23c', '#f6ffd0') },
};
const MADE = new Map(), LUM = c => c.r * .3 + c.g * .6 + c.b * .1;
/** the paints of any palette { a, b, hot, style }: made once, kept */
export const tintaDe = pal => {
  if (pal.c) return pal; const key = pal.a + pal.b + pal.hot + pal.style + (pal.storm || ''); let T = MADE.get(key); if (T) return T;
  const [a, b, hot] = C(pal.a, pal.b, pal.hot), h = a.getHSL({}), green = h.h > .2 && h.h < .45 && h.s > .4, mid = LUM(a) > .45 ? b.clone().lerp(a, .42) : a.clone().multiplyScalar(.92), deep = LUM(b) < .02 ? b.clone().lerp(a, .22) : b.clone(); if (green) mid.multiplyScalar(.72); else if (h.s > .2) mid.offsetHSL(0, .08, 0);
  T = { el: pal.storm ? 1 : pal.style === 1 ? green ? 3 : 0 : [1, 0, 2, 4, 4][pal.style] ?? 4, c: [deep.clone().multiplyScalar(.10), deep, mid, a.clone().lerp(hot, LUM(a) > .6 ? .12 : .35).offsetHSL(0, green ? -.22 : 0, 0).multiplyScalar(green ? .74 : 1), hot] }; MADE.set(key, T); return T;
};
const WORLDS = new Map();
/** the painted world of a palette that has none of its own */
export const mundoDe = pal => { const T = tintaDe(pal); let W = WORLDS.get(T); if (!W) { const [c0, c1, c2, c3, c4] = T.c; WORLDS.set(T, W = [c0.clone().multiplyScalar(.5), c1.clone().multiplyScalar(.28), c1.clone().lerp(c2, .30).multiplyScalar(.75), c3, c4]); } return W; };
/** what the arena turns into for a moment (post.js, uniform mundo) */
export const MUNDO = { noite: C('#04040f', '#0c1140', '#2437a8', '#ffc61e', '#fff6c8'), vento: C('#020c12', '#08283a', '#17627a', '#8fe6d4', '#f2fff9'), veneno: C('#040803', '#0d2010', '#2a5e1c', '#a8e034', '#f4ffcc'),
  doente: C('#0c0308', '#330a22', '#8a1840', '#ff6a4a', '#ffe6d0'), alma: C('#03060f', '#0b1c46', '#2458b8', '#9cd4ff', '#ffffff'), tempestade: C('#03050f', '#0c1746', '#2350c0', '#8fdcff', '#ffffff'), prata: C('#06060f', '#1c1a44', '#5a4fc0', '#cfd6ff', '#ffffff') };
const LIB = /* glsl */`uniform vec3 c0,c1,c2,c3,c4;uniform float t,seed,k;uniform int el;${NOISE}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,h=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+h22(i+g)-f;float d=dot(o,o);if(d<a){b=a;a=d;h=h21(i+g);}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),sqrt(a),h);}
float jag(float s,float o){float i=floor(s),f=s-i;return mix(h11(i+o),h11(i+1.+o),f)-.5;} // straight between random points: a drawn bolt, not a wave
vec4 lay(vec4 u,vec4 o){return vec4(o.rgb*o.a+u.rgb*(1.-o.a),o.a+u.a*(1.-o.a));} // o over u, u already multiplied
float px(float f){return f/max(fwidth(f),1e-5);}
float pix(float y){return max(length(vec2(dFdx(y),dFdy(y))),1e-5);}
float soft3(vec2 p){return vn(p)*.55+vn(p*2.07+7.)*.29+vn(p*4.31+3.)*.16;}
// a discharge: a white-hot thread inside a halo. Premultiplied
vec4 zap(vec4 o,float d,float W,float P){if(W<P*.6)return o;float g=exp(-d/(W*.9+P)),core=smoothstep(W*.34+P,0.,d);o.rgb+=c2*g*g*.55+c2*g*.16+mix(c3,c4*1.7,core)*core;o.a=clamp(o.a+core*.8+g*.22,0.,1.);return o;}
`;
const STROKE = /* glsl */`
/** a soft mass: F is how deep inside the shape, a b c the depths where it grows brighter */
vec4 bands(float F,float a,float b,float c){if(F<=-a)return vec4(0.);float al=smoothstep(-a*.5,b,F);vec3 q=mix(c1,c2,smoothstep(0.,a*1.5,F));q=mix(q,c3,smoothstep(a,c,F));q=mix(q,c4*1.35,smoothstep(c*.8,c*1.7,F));al*=.92;return vec4(q*al,al);}
/** s along (grows to the head), y 0 root .. 1+ rim, w fullness 0..1 */
vec4 stroke(float s,float y,float w){
 float ends=smoothstep(-.02,.12,y);
 if(el==0){vec2 q=vec2(s*1.6-t*2.4+y*.9,y*2.1-t*1.3);q+=(vec2(soft3(q*1.3+seed),soft3(q*1.3+seed+9.))-.5)*1.3;float n=soft3(q*1.7+seed);
  float d=w*(.18+1.35*n)-y,al=smoothstep(-.04,.42,d)*ends;if(al<.01)return vec4(0.);vec3 col=mix(c1*.55,c2,smoothstep(.02,.26,d));col=mix(col,c3,smoothstep(.22,.52,d));col=mix(col,c4*1.5,smoothstep(.48,.82,d));return vec4(col*al,al*(.5+.45*smoothstep(0.,.3,d)));}
 if(el==1){float P=pix(y);vec4 o=vec4(0.);float T=floor(t*30.);for(int i=0;i<3;i++){float j=float(i),e=seed+j*13.+T*3.,m=.34+.22*j+jag(s*1.3,e)*.34+jag(s*3.7,e+5.)*.17+jag(s*11.,e+9.)*.075+jag(s*29.,e+2.)*.03;
   o=zap(o,abs(y-m)*.55,(i==1?.055:.022)*w,P);
   float q=s*1.1+h11(e),st=fract(q),b=floor(q)+e;if(h11(b+2.)>.45)o=zap(o,abs(y-m-(h11(b)>.5?1.:-1.)*st*.45-jag(s*13.,e+9.)*.1)*.55,.016*w*(1.-st),P);}return o*ends*smoothstep(0.,.25,w);}
 if(el==4){float lip=w*.86,d=y-lip,edge=exp(-d*d*520.),trail=smoothstep(lip-.55,lip,y)*step(d,0.),h=soft3(vec2(s*1.2-t*2.+seed,y*26.));
  float al=clamp(edge*.95+trail*trail*(.25+.55*h),0.,1.)*smoothstep(0.,.2,w)*ends;vec3 col=mix(c2,c4*1.6,clamp(edge+trail*h*.5,0.,1.));return vec4(col*al,al*.8);}
 if(el==2){vec2 q=vec2(s*.8-t*2.8,y+.09*sin(s*2.1+seed-t*3.));float n=soft3(vec2(q.x*1.3+seed,q.y*9.)),h=soft3(vec2(q.x*2.6,q.y*27.+seed));
  float body=smoothstep(-.08,.3,w*(.95+.2*n)-y)*smoothstep(.05,.45,y+.3*(w-1.)),al=body*smoothstep(.42,.78,n*.65+h*.5)*.72;if(al<.01)return vec4(0.);vec3 col=mix(c2,c4*1.15,smoothstep(.55,.9,h*.6+n*.4));return vec4(col*al,al*.75);}
 vec2 q=vec2(s*1.3-t*.9,y*2.4-t*.8);q+=(vec2(soft3(q+seed),soft3(q+seed+5.))-.5)*1.6;float n=soft3(q*1.6+seed);
 float d=w*(.25+1.15*n)-y,al=smoothstep(-.06,.4,d)*ends*.9;if(al<.01)return vec4(0.);float glow=smoothstep(.56,.8,soft3(q*2.6-t*.7));vec3 col=mix(c0*1.4,c1,smoothstep(.0,.3,d));col=mix(col,c2*.8,smoothstep(.25,.6,d));col+=c3*glow*glow*1.3*smoothstep(.05,.35,d);return vec4(col*al,al*.85);}
/** the faint light that trails a stroke */
vec4 luz(float s,float y,float w){float lane=soft3(vec2(s*.45-t*1.4+seed,y*9.)),fib=vn(vec2(s*.7-t*3.+seed,y*48.));float g=smoothstep(.45,.82,lane*.7+fib*.45)*exp(-pow((y-w*.78)*3.2,2.))*smoothstep(0.,.25,w);vec3 col=mix(c2,c4*1.4,smoothstep(.6,1.,g));return vec4(col*g*.6,g*.12);}
`;
const VS = `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const KIND = {
  // a sweep round a centre. a0 where it began, a1 where the blade is (radians), inn: inner radius. k: it is thrown, then eaten from the tail
  arco: STROKE + `uniform float a0,a1,inn,light;void main(){vec2 p=v*1.55;float r=length(p),A=atan(p.y,p.x);if(A>a0)A-=6.28318;if(A<a0-6.28318)A+=6.28318;float x=(a0-A)/(a0-a1),h=smoothstep(0.,.22,k)*1.02;x=x/h;if(x<0.||x>1.)discard;
   float w=pow(smoothstep(0.,.62,x),.8)*(1.-.75*smoothstep(.90,1.,x))*(1.-smoothstep(x*.55+.25,x*.55+.45,k));float y=(r-inn)/(1.08-inn);if(y<-.02||w<.02)discard;vec4 c=light>.5?luz(x*7.,y,w):stroke(x*(el==1?4.5:7.),y,w);if(c.a<.01)discard;gl_FragColor=c;}`,
  // standing on the floor
  chao: STROKE + `void main(){float y=(v.y+1.)*.62,g=smoothstep(0.,.18,k),w=(1.-pow(abs(v.x)/g,2.2))*(.6+.4*vn(vec2(v.x*3.+seed,1.)))*(1.-smoothstep(.35,1.,k));if(w<.03)discard;vec4 c=stroke(v.x*(el==1?1.7:4.)+seed,y,w);if(c.a<.01)discard;gl_FragColor=c;}`,
  // a bolt from one end of the plane to the other. len: metres, so the zigzag keeps its size
  feixe: `uniform float len,inn;void main(){float x=v.x*.5+.5,P=pix(v.y),e0=seed+floor(t*12.)*3.,pin=smoothstep(0.,.06,x)*smoothstep(1.,.94,x),th=(1.-smoothstep(x*.5+.25,x*.5+.5,k))*step(x,smoothstep(0.,.14,k)*1.01)*smoothstep(0.,.12,x)*smoothstep(1.,.90,x);vec4 o=vec4(0.);
   for(int i=0;i<4;i++){float e=e0+float(i)*17.,big=i==3?1.:0.;float m=(jag(x*len*mix(.9,.55,big),e)*mix(1.5,1.,big)+jag(x*len*2.7,e+5.)*.34)*pin;o=zap(o,abs(v.y-m)*.72,mix(.05,inn,big)*th*(.45+.55*pin)*(1.+.8*jag(x*len*1.1,e+3.)),P);
    if(i>1){float q=x*len*.8+h11(e),st=fract(q),b=floor(q)+e;if(h11(b+2.)>.4)o=zap(o,abs(v.y-m-(h11(b)>.5?1.:-1.)*st*.7-jag(x*len*4.,e+9.)*.2)*.6,.05*th*(1.-st),P);}}
   if(o.a<.01)discard;gl_FragColor=o;}`,
  // the point of contact: the glare of the strike and fine needles of light, gone at once
  choque: `uniform float light;void main(){vec2 p=v;float r=length(p),an=atan(p.y,p.x),g=1.-pow(1.-min(1.,k*1.8),4.),die=pow(1.-smoothstep(0.,.75,k),1.6);
   float n=40.,q=an/6.28318*n+seed,i=mod(floor(q),n),f=abs(fract(q)-.5),L=(.2+.75*pow(h11(i+seed),3.))*g,needle=smoothstep(.22,0.,f*(.4+r*3.))*smoothstep(L,L*.2,r)*smoothstep(.02,.12,r);
   float heart=exp(-r*r*mix(90.,420.,k)),halo=exp(-r*5.5)*.55;vec3 col=(c4*2.2*heart+c3*halo+mix(c2,c4*1.6,1.-r)*needle*1.3)*die*(.5+.5*light);float al=clamp((heart+halo*.4+needle*.6)*die,0.,1.)*smoothstep(1.,.8,r);if(al<.01)discard;gl_FragColor=vec4(col*smoothstep(1.,.8,r),al*.6);}`,
  // two long blades of light that cross on the blow
  cruz: `void main(){float g=1.-pow(1.-min(1.,k*2.),4.),die=1.-smoothstep(.25,1.,k),m=min(abs(v.x),abs(v.y)),L=max(abs(v.x),abs(v.y))/max(g,.01);if(L>1.)discard;float W=.014*(1.-L*.8)*die,F=W-m,al=smoothstep(-.004,.001,F);vec3 c=mix(c3*1.6,c4*2.6,step(.35*W,F));float h=smoothstep(.10,.06,length(v)*(1.+.7*abs(sin(atan(v.y,v.x)*4.)))/max(die,.01));al=max(al*step(.02,die),h);if(al<.01)discard;gl_FragColor=vec4(mix(c,c4*2.8,h)*al,al);}`,
  // hot grains thrown outwards, streaked along the way they fly
  fagulha: `uniform float dens;void main(){float g=.3+.8*(1.-pow(1.-k,2.5));vec2 p=(v+vec2(0.,.22*k*k))/g;float r=length(p),an=atan(p.y,p.x)/6.28318;
   float n=floor(dens*5.),i=mod(floor(an*n),n),h=h11(i+seed),f=(fract(an*n)-.5)*6.28318/n*r,rr=.18+.72*h11(i+seed+7.),len=.04+.16*h11(i+3.)*(1.-k);
   float along=smoothstep(len,0.,abs(r-rr)),thick=exp(-f*f/.00006),al=along*thick*step(.35,h)*(1.-smoothstep(.45,.95,k));if(al<.01)discard;vec3 col=mix(c2*1.2,c4*2.4,along*along);gl_FragColor=vec4(col*al,al*.7);}`,
};
/** for the ribbon a weapon leaves (Trail in vfx.js): the same stroke along the path of the edge */
export const RISCO = LIB + STROKE + `varying vec2 v;void main(){float w=pow(smoothstep(0.,.55,v.x),.8)*(1.-.6*smoothstep(.92,1.,v.x)),y=el==1?(v.y-.62)/.38:(v.y-.30)/.70;vec4 c=el==1?vec4(0.):luz(v.x*5.,v.y,w*.9),q=y>-.02?stroke(v.x*(el==1?4.:6.),y,w):vec4(0.);c=vec4(q.rgb+c.rgb*(1.-q.a),q.a+c.a*(1.-q.a));if(c.a<.01)discard;gl_FragColor=c;}`;
/** the same strokes for a mesh of its own (formas.js): 0..1 uv, the clock on twos */
export const FORMA = 'varying vec2 v;varying vec3 w;uniform float uTime;\n' + LIB.replace('uniform float t,seed,k;', 'uniform float seed,k;').replace(NOISE, NOISE + '\n#define t (floor(uTime*30.)/30.)\n') + STROKE;
export const inkU = () => ({ c0: { value: null }, c1: { value: null }, c2: { value: null }, c3: { value: null }, c4: { value: null }, el: { value: 0 }, t: { value: 0 }, seed: { value: 0 }, k: { value: 0 } });
export const setInk = (u, ink) => { ink.c.forEach((c, i) => { u['c' + i].value = c; }); u.el.value = ink.el; };
const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4();

export const Tinta = {
  /** a scene ends: what was drawn for its camera goes out at once */
  apaga() { for (const o of this.live) if (o.ink) o.t = Math.max(o.t, o.life * .72); },
  /** how many drawn shapes are in sight; the glow of the whole picture is held back for them (post.js, seco) */
  get drawn() { let n = 0; for (const o of this.live) if (o.ink) n++; return n; },
  /** one drawn shape. face: a quaternion, or nothing to look at the camera; a, b: the two ends, for feixe */
  risca(kind, ink, p, life, o = {}) {
    if (kind === 'feixe') return this.relampago(p, o.b || p, Math.min(.05, .016 + (o.s ?? .3) * .05), life, { halo: ink.c[2], core: ink.c[4] });
    const pool = (this.inks ||= {})[kind] ||= []; let m = pool.find(x => !x.visible);
    if (!m) { const u = { ...inkU(), a0: { value: 0 }, a1: { value: 0 }, inn: { value: 0 }, light: { value: 0 }, len: { value: 1 }, dens: { value: 9 } }; m = new THREE.Mesh(this.inkG ||= new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...paint, uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;' + LIB + KIND[kind] })); m.frustumCulled = false; this.scene.add(m); pool.push(m); }
    const u = m.material.uniforms; setInk(u, ink); u.seed.value = o.seed ?? rand(40); u.a0.value = o.a0 ?? 3.3; u.a1.value = o.a1 ?? -.7; u.inn.value = o.inn ?? .5; u.light.value = o.light ?? 0; u.dens.value = o.dens ?? 9; m.renderOrder = o.order ?? 12; m.visible = true;
    const s = o.s ?? 1, sx = o.sx ?? s, t0 = rand(9), rot = o.rot ?? 0; if (o.b) { u.len.value = p.distanceTo(o.b); m.position.copy(p).lerp(o.b, .5); m.scale.set(u.len.value / 2, s, 1); } else { m.position.copy(p); m.scale.set(sx, s, s); }
    const h = this.run(m, life, (k, m, u, t = 0) => { u.k.value = k; u.t.value = t0 + Math.floor(t * 30) / 30; if (o.b) { X.subVectors(o.b, p).normalize(); Z.subVectors(this.cam.position, m.position); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); m.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); } else { m.quaternion.copy(o.face || this.cam.quaternion); if (rot) m.rotateZ(rot); } }); h.ink = 1; return h;
  },
  /** the blow lands: star, needles, bits flying, and what runs along the floor. k: 1 a special, less for smaller ones */
  pancada(ink, p, k = 1, floor = true) {
    const to = V().subVectors(this.cam.position, p).normalize(), q = p.clone().addScaledVector(to, .5); this.risca('choque', ink, q, .42 + .1 * k, { s: 1.9 * k, light: 1, order: 16 }); this.risca('fagulha', ink, q, .8, { s: 2.6 * k, dens: 11, order: 15 });
    if (!this.low) this.risca('fagulha', ink, p.clone().addScaledVector(to, -.8), 1.1, { s: 3.6 * k, dens: 16, order: 9 }); if (floor) for (const [d, s, w, o] of [[-.5, .5, 2.2, 10], [.6, .24, 1.5, 14]]) this.risca('chao', ink, V(p.x + to.x * d, s * .94, p.z + to.z * d), .7, { s: s * k, sx: w * k, order: o, face: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(to.x, to.z)) });
  },
  warmInk(p) { for (const k in KIND) this.risca(k, TINTA.ouro, p, .1, k === 'feixe' ? { b: p.clone().setX(1) } : {}); },
};
