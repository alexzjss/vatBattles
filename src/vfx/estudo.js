// Dev-only study of the new effects: not imported by the game. tools/estudo.mjs places these over a paused fight and photographs them.
// Every shape is a field F (0 at its rim, growing inwards) cut into flat paints, with an ink line of constant width on the screen (fwidth).
import * as THREE from 'three';
import { NOISE } from '../render/cel.js'; import { paint } from './power.js';
const C = (...h) => h.map(x => new THREE.Color(x));
/** ink, deep, mid, bright, hot */
export const TINTA = {
  fogo: C('#1c0402', '#b80d04', '#ff5200', '#ffb60e', '#ffef9a'), raio: C('#0a0a2e', '#1c46d8', '#2f9dff', '#9be4ff', '#ffffff'),
  vento: C('#04211f', '#0f6f68', '#2fc4ac', '#a8f5e0', '#ffffff'), veneno: C('#061204', '#175c10', '#46b51c', '#b4f23c', '#f6ffd0'),
};
const EL = { fogo: 0, raio: 1, vento: 2, veneno: 3 };
const LIB = /* glsl */`varying vec2 v;uniform vec3 c0,c1,c2,c3,c4;uniform float t,seed,k,dens;uniform int el;${NOISE}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p),id=i;float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+h22(i+g)-f;float d=dot(o,o);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),sqrt(a),h21(id));}
float jag(float s,float o){float i=floor(s),f=s-i;return mix(h11(i+o),h11(i+1.+o),f)-.5;} // straight between random points: a drawn bolt, not a wave
vec4 lay(vec4 under,vec4 over){return vec4(over.rgb*over.a+under.rgb*(1.-over.a),over.a+under.a*(1.-over.a));}
float px(float f){return f/max(fwidth(f),1e-5);}
vec4 bands(float F,float a,float b,float c){float p=px(F);if(p<0.)return vec4(0.);vec3 q=c1;q=mix(q,c2,step(a,F));q=mix(q,c3*1.05,step(b,F));q=mix(q,c4*1.25,step(c,F));q=mix(q,c0,1.-smoothstep(3.0,4.0,p));return vec4(q,smoothstep(0.,1.,p));}
/* s along (grows to the head), y 0 root .. 1+ rim, w fullness 0..1 */
vec4 stroke(float s,float y,float w,float x){
 if(el==0){vec2 q=vec2(s-t*2.+y*.9,y);q+=.55*(vec2(vn(q*vec2(1.4,1.8)+seed),vn(q*vec2(1.4,1.8)+seed+9.))-.5);
  float n=vn(vec2(q.x*2.3+seed,q.y*.8))*.52+vn(vec2(q.x*6.1+seed,q.y*1.5+4.))*.48;float lick=pow(smoothstep(.25,.80,n),1.2);
  float F=min(w*(.30+1.02*lick)-y,(y-.10*(1.-w)+.10*vn(vec2(q.x*3.,seed))-.05)*1.4);
  float h=vn(vec2(q.x*1.9+seed*2.,q.y*3.4));F=min(F,(.70+.25*w-h)*.9);return bands(F,.075,.20,.36);}
 if(el==1){float P1=max(length(vec2(dFdx(y),dFdy(y))),1e-5);vec4 o=vec4(0.);for(int i=0;i<4;i++){float j=float(i),e=seed+j*13.+floor(t*12.)*3.;float m=.22+.21*j+jag(s*2.1,e)*.42+jag(s*5.7,e+5.)*.20;float W=(i==1?.105:.045)*w*(1.+.9*jag(s*2.3,e+3.));float d=abs(y-m)/sqrt(1.+2.);
   float F=W-d;float p=F/P1;if(p>-3.5){vec3 q=mix(c0,c2,step(0.,p));q=mix(q,c3,step(.28*W,F));q=mix(q,c4*1.5,step(.5*W,F));o=lay(o,vec4(q,smoothstep(-3.5,-2.5,p)*step(.02,W)));}
   if(i==1||i==3){float st=fract(s*1.3+h11(e)),b=floor(s*1.3+h11(e));float dir=h11(b+e)>.5?1.:-1.;float d2=abs(y-m-dir*st*.55-jag(s*8.,e+9.)*.14);float F2=.03*w*(1.-st)-d2*.55;float p2=F2/P1;if(p2>-3.&&w>.25&&h11(b+e+2.)>.35){o=lay(o,vec4(p2>0.?mix(c2,c4*1.4,step(.008,F2)):c0,smoothstep(-3.,-2.,p2)));}}}
  float veil=step(.60,vn(vec2(s*1.5-t*3.+seed,y*9.)))*step(.05,y)*step(y,.9*w)*.38;return lay(vec4(c1*veil,veil),o);}
 if(el==2){vec2 q=vec2(s-t*2.6,y+.10*sin(s*2.1+seed));float band=vn(vec2(q.x*.55+seed,q.y*7.)),hair=vn(vec2(q.x*.9+seed,q.y*26.));float rim=w*(.86+.16*vn(vec2(q.x*2.4,seed)));
  float F=min(rim-y,(y-.42*(1.-w))*1.2);F=min(F,(band-.34)*.55);F=min(F,(hair-.16)*.3+.03);float p=px(F);if(p<0.)return vec4(0.);
  vec3 c=mix(c1,c2,step(.46,band+hair*.2));c=mix(c,c3,step(.62,band+hair*.22));c=mix(c,c4*1.2,step(.80,band*.7+y*.42/w+hair*.12));c=mix(c,c0,1.-smoothstep(1.8,2.8,p));return vec4(c,smoothstep(0.,1.,p)*.97);}
 vec2 q=vec2(s-t*.9,y);float b=vn(vec2(q.x*1.5+seed,y*.6)),b2=vn(vec2(q.x*3.1+seed,y*1.4+3.));vec3 u=vor(vec2(q.x*2.6,y*3.4+t*.6)+seed);
  float F=min(w*(.50+.60*smoothstep(.30,.72,b*.7+b2*.3))-y,(y+.02)*1.4);vec4 c=bands(F,.07,.20,.9);if(c.a>0.&&F>.03){float r=u.y;float R=.16+.26*u.z;float d=px(R-r);if(u.z>.42){vec3 k2=mix(c3,c2,step(R*.72,r));k2=mix(k2,c4*1.2,step(length(vec2(r-R*.45,(u.x-.3)*.5)),.07));if(d>0.)c.rgb=mix(c0,k2,step(2.2,d));}}
  return c;}
/* the light version: no ink, many fine fibres, overbright, dark slits */
vec4 luz(float s,float y,float w,float x){float lane=vn(vec2(s*.45-t*1.4+seed,y*8.)),fib=vn(vec2(s*.7-t*3.+seed,y*60.)),f2=vn(vec2(s*1.6-t*4.+seed,y*24.));
 float body=step(.38*(1.-w),y)*step(y,w*(.80+.05*lane))*step(.27*(1.-w)+.13,lane);
 vec3 c=mix(c1*1.0,c2*1.25,step(.40,lane+fib*.25));c=mix(c,c3*1.5,step(.60,lane*.75+fib*.4));c=mix(c,c4*2.0,step(.62,f2*.45+fib*.25+y*.32));c=mix(c,c0,step(fib,.17)*step(y,.72));
 float e1=step(abs(y-w*.93),.012)+step(abs(y-w*1.02),.008)*step(.3,f2)+step(abs(y-w*1.14),.006)*step(.45,lane);e1=clamp(e1,0.,1.);
 vec4 o=vec4(c,body*(.86+.14*fib));return lay(vec4(o.rgb*o.a,o.a),vec4(c4*1.8,e1*w));}
`;
const VS = `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const MAIN = {
  // a blade's sweep. a0 where it began, a1 where it is (radians); inn: inner radius
  arco: `uniform float a0,a1,inn,light;void main(){vec2 p=v*1.55;float r=length(p),an=atan(p.y,p.x);float A=an;if(A>a0)A-=6.28318;if(A<a0-6.28318)A+=6.28318;float x=(a0-A)/(a0-a1);if(x<0.||x>1.)discard;
   float w=pow(smoothstep(0.,.62,x),.8)*(1.-.75*smoothstep(.90,1.,x));float y=(r-inn)/(1.08-inn);if(y<-.02)discard;vec4 c=light>.5?luz(x*7.,y,w,x):stroke(x*7.,y,w,x);if(c.a<.01)discard;gl_FragColor=c;}`,
  // flame, water or sparks standing on the floor
  chao: `uniform float light;void main(){float x=v.x,y=(v.y+1.)*.62;float w=(1.-pow(abs(x),2.2))*(.6+.4*vn(vec2(x*3.+seed,1.)));vec4 c=light>.5?luz(x*5.,y*1.4,w,x):stroke(x*4.+seed,y,w,x);if(c.a<.01)discard;gl_FragColor=c;}`,
  // the point of contact
  choque: `uniform float light;void main(){vec2 p=v;float r=length(p),an=atan(p.y,p.x);vec4 o=vec4(0.);
   if(light<.5){float n=17.,q=an/6.28318*n+seed,i=floor(q),f=abs(fract(q)-.5)*2.;i=mod(i,n);float L=.20+.30*pow(h11(i+seed),2.);float R=mix(L,.13,pow(f,.6));float F=R-r;if(px(F)>0.){vec3 c=mix(c1,c2,step(.025,F));c=mix(c,c3*1.1,step(.055,F));c=mix(c,c4*1.7,step(.095,F));c=mix(c,c0,1.-smoothstep(2.,3.,px(F)));o=vec4(c,1.);}}
   for(int i=0;i<18;i++){float j=float(i)+seed;float a=h11(j)*6.28318;vec2 d=vec2(cos(a),sin(a));float big=step(14.5,float(i));float L=big>.5?1.:.28+.5*h11(j+3.),st=big>.5?-.0:.06+.32*h11(j+7.);float al=dot(p,d)-st,ac=abs(dot(p,vec2(-d.y,d.x)));float len=min(L,1.-st);float h=al/len;if(h<0.||h>1.)continue;float W=(big>.5?.013:.008)*pow(sin(3.14159*pow(h,.6)),.8)*(1.-h*.4);float F=W-ac;float P=px(F);if(P>-1.){vec3 c=mix(c2*1.4,c4*2.2,step(.35*W,F));o=lay(o,vec4(c,smoothstep(-1.,.3,P)));}}
   float g=light*exp(-r*r*70.);o=lay(o,vec4(c4*2.4,clamp(g*1.4,0.,1.)));if(o.a<.01)discard;gl_FragColor=o;}`,
  // two long blades of light that cross on the blow
  cruz: `void main(){vec2 p=v;float al=0.;vec3 c=vec3(0.);float m=min(abs(p.x)*1.,abs(p.y)),L=max(abs(p.x),abs(p.y));float W=.012*(1.-L*.75);float F=W-m;al=smoothstep(-.004,.001,F);c=mix(c3*1.6,c4*2.6,step(.35*W,F));float s=length(p)*(1.+.7*abs(sin(atan(p.y,p.x)*4.)));float h=smoothstep(.10,.06,s);al=max(al,h);c=mix(c,c4*2.8,h);if(al<.01)discard;gl_FragColor=vec4(c*al,al);}`,
  // bits torn off: each cell holds one drop, drawn like the rest
  fagulha: `void main(){vec2 g=v*dens;vec2 id=floor(g),f=fract(g)-.5;float h=h21(id+seed);if(h<.70+.25*length(v))discard;vec2 o=(h22(id+seed)-.5)*.5;f-=o;float a=(h-.5)*5.;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float sz=.05+.20*pow(h21(id+3.),2.5);float n=el==1?0.:.35*(vn(f*9.+id)-.5);float d;if(el==1)d=abs(f.x)*3.2+abs(f.y);else if(el==2)d=length(f*vec2(1.,3.6)+vec2(0.,f.x*f.x*8.));else d=length(f*vec2(1.5,.8))*(1.+n)+.4*max(0.,f.y);float F=sz-d;float p=px(F);if(p<0.)discard;vec3 c=mix(c2,c3*1.1,step(sz*.3,F));c=mix(c,c4*1.4,step(sz*.62,F));c=mix(c,c1*.7,1.-smoothstep(1.,1.8,p));gl_FragColor=vec4(c,1.);}`,
  // the painted world that takes the place of the arena for a moment
  fundo: `uniform float asp,kind;void main(){vec2 p=v*vec2(asp,1.);float s,n,l;if(kind<.5){s=p.x*9.;n=vn(vec2(s+seed,p.y*.35-t*1.5));l=vn(vec2(s*4.3+seed,p.y*.55-t*3.));}else{vec2 q=p-vec2(.15,.0);float a=atan(q.y,q.x);n=vn(vec2(a*7.+seed,length(q)*.5-t));l=vn(vec2(a*31.+seed,length(q)*.8-t*3.));}
   float e=n*.62+l*.38;vec3 c=mix(c0,c1,step(.40,e));c=mix(c,mix(c1,c2,.6),step(.52,e));c=mix(c,c2,step(.60,e));c=mix(c,c3,step(.69,e));c=mix(c,c4,step(.78,e));gl_FragColor=vec4(c*k,1.);}`,
};
export class Estudo {
  constructor(scene) { this.scene = scene; this.all = []; this.g = new THREE.PlaneGeometry(2, 2); }
  put(kind, el, o = {}) {
    const c = TINTA[el], u = { t: { value: o.t ?? 1.3 }, seed: { value: o.seed ?? 3 }, k: { value: o.k ?? 1 }, dens: { value: o.dens ?? 9 }, el: { value: EL[el] }, light: { value: o.light ? 1 : 0 }, a0: { value: o.a0 ?? 3.3 }, a1: { value: o.a1 ?? -.7 }, inn: { value: o.inn ?? .5 }, asp: { value: o.asp ?? 1.78 }, kind: { value: o.kind ?? 0 } };
    c.forEach((x, i) => { u['c' + i] = { value: x }; });
    const m = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ ...paint, ...(o.mat || {}), uniforms: u, vertexShader: VS, fragmentShader: LIB + MAIN[kind].replace('uniform float light;', '').replace(/uniform float ([^;]*);/, (s, l) => 'uniform float ' + l + ';').replace(/^/, MAIN[kind].includes('light') && !/uniform float [^;]*light/.test(MAIN[kind].replace('uniform float light;', '')) ? 'uniform float light;' : '') }));
    m.frustumCulled = false; m.renderOrder = o.order ?? 12; m.position.copy(o.p); m.scale.setScalar(o.s ?? 1); if (o.sx) m.scale.x = o.sx; if (o.face) m.quaternion.copy(o.face); if (o.rot) m.rotateZ(o.rot); if (o.tilt) m.rotateX(o.tilt); if (o.turn) m.rotateY(o.turn); this.scene.add(m); this.all.push(m); return m;
  }
  clear() { for (const m of this.all) { this.scene.remove(m); m.material.dispose(); } this.all = []; }
}
