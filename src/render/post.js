// HDR scene -> ink edges (depth) + bloom + radial blur + speed lines + impact frames + grade.
// The alpha channel says what a pixel is: 0 energy or smoke, 1 scenery, 2 a fighter (cel.js, power.js). Energy glows easily and in its own colour; only scenery is dimmed.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { G, NOISE } from './cel.js';
import { TUNE } from '../combat/tuning.js';
const VS = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
/** the last pass: smooths every stair left in the picture (FXAA) while it is stretched to the screen's own pixels, and gives back the edge that stretching takes away */
const SMOOTH = /* glsl */`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float sharp;
float L(vec2 u){return dot(texture2D(t,u).rgb,vec3(.299,.587,.114));}
void main(){ vec3 m=texture2D(t,vUv).rgb; float lm=dot(m,vec3(.299,.587,.114));
  float n=L(vUv+vec2(0.,px.y)),s=L(vUv-vec2(0.,px.y)),e=L(vUv+vec2(px.x,0.)),w=L(vUv-vec2(px.x,0.));
  float hi=max(lm,max(max(n,s),max(e,w))),lo=min(lm,min(min(n,s),min(e,w))),range=hi-lo;
  if(range<max(.035,hi*.11)){ gl_FragColor=vec4(m,1.); return; }
  float ne=L(vUv+px),nw=L(vUv+vec2(-px.x,px.y)),se=L(vUv+vec2(px.x,-px.y)),sw=L(vUv-px);
  float eh=abs(nw+sw-2.*w)+2.*abs(n+s-2.*lm)+abs(ne+se-2.*e),ev=abs(nw+ne-2.*n)+2.*abs(w+e-2.*lm)+abs(sw+se-2.*s);
  bool hz=eh>=ev; float a=hz?n:e,b=hz?s:w,ga=abs(a-lm),gb=abs(b-lm);
  vec2 across=hz?vec2(0.,px.y):vec2(px.x,0.),along=hz?vec2(px.x,0.):vec2(0.,px.y); if(gb>ga)across=-across;
  float mid=.5*((gb>ga?b:a)+lm),g=.25*max(ga,gb);
  vec2 u=vUv+across*.5; float d1=0.,d2=0.,v1=0.,v2=0.; bool f1=false,f2=false;
  for(int i=1;i<=8;i++){ float st=float(i)+max(0.,float(i-4))*1.5;
    if(!f1){d1=st;v1=L(u-along*st)-mid;f1=abs(v1)>=g;}
    if(!f2){d2=st;v2=L(u+along*st)-mid;f2=abs(v2)>=g;}
    if(f1&&f2)break; }
  float near=min(d1,d2),off=((d1<d2?v1:v2)<0.)!=(lm<mid)?.5-near/(d1+d2):0.;
  float avg=(2.*(n+s+e+w)+ne+nw+se+sw)/12.,sub=clamp(abs(avg-lm)/range,0.,1.); sub=sub*sub*(3.-2.*sub); off=max(off,sub*sub*.7);
  vec3 c=texture2D(t,vUv+across*off).rgb;
  if(sharp>0.){ vec3 around=(texture2D(t,vUv+across).rgb+texture2D(t,vUv-across).rgb+texture2D(t,vUv+along).rgb+texture2D(t,vUv-along).rgb)*.25; c=clamp(c+(c-around)*sharp*(1.-clamp(off*2.,0.,1.)),0.,1.); }
  gl_FragColor=vec4(c,1.); }`;
export class Post {
  constructor(renderer, w, h) {
    this.r = renderer; this.quad = new FullScreenQuad();
    this.fx = { chroma: 0, radial: 0, speed: 0, impact: 0, flash: 0, vign: 0, desat: 0, red: 0, glass: 0, dark: 0, tintK: 0, power: 0, mundo: 0, seco: 0 }; this.mode = 0; this.quadro = 0; this.reach = 8; this.tint = new THREE.Color(1, 1, 1); this.floor = new THREE.Vector4(); this.center = new THREE.Vector2(.5, .5); this.flashCol = new THREE.Color(1, 1, 1); this.bloomOn = true;
    this.down = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th,mBloom;void main(){if(th>0.){vec3 o=vec3(0.);for(int i=0;i<4;i++){vec4 s=texture2D(t,vUv+px*(vec2(i&1,i>>1)*2.-1.));if(!(s.r>=0.&&s.g>=0.&&s.b>=0.&&s.r+s.g+s.b<6e4)||!(s.a>-9.&&s.a<9.))s=vec4(0.,0.,0.,1.);float m=max(s.r,max(s.g,s.b)),n=min(s.r,min(s.g,s.b));vec3 lit=min(s.rgb,vec3(12.))*smoothstep(th,th+.7,m)*mix(1.,mBloom,clamp(1.-abs(s.a-1.),0.,1.))*(1.-.78*clamp(s.a-1.,0.,1.));float en=(1.-clamp(s.a,0.,1.))*smoothstep(.12,.45,(m-n)/(m+.01)+step(1.25,m));vec3 e=s.rgb*min(1.,1.5/(m+.001))*smoothstep(.45,.95,m)*en;e=max(mix(vec3(dot(e,vec3(.333))),e,1.4),0.);o+=max(lit*(1.-.5*en),e);}gl_FragColor=vec4(o*.25,1.);return;}vec3 c=vec3(0.);c+=texture2D(t,vUv+px*vec2(-1,-1)).rgb;c+=texture2D(t,vUv+px*vec2(1,-1)).rgb;c+=texture2D(t,vUv+px*vec2(-1,1)).rgb;c+=texture2D(t,vUv+px*vec2(1,1)).rgb;c*=.25;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, mBloom: { value: 1 }, th: { value: 0 } });
    this.up = mk(`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+px*vec2(-1,0)).rgb+texture2D(t,vUv+px*vec2(1,0)).rgb+texture2D(t,vUv+px*vec2(0,1)).rgb+texture2D(t,vUv+px*vec2(0,-1)).rgb)*2.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1,-1)).rgb+texture2D(t,vUv+px*vec2(-1,1)).rgb;gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .85 } });
    this.comp = mk(/* glsl */`varying vec2 vUv;uniform sampler2D tC,tB;uniform highp sampler2D tD;uniform vec2 px;uniform float near,far,uTime,chroma,radial,speed,impact,flash,vign,desat,red,asp,edge;uniform vec2 ctr;uniform vec3 flashCol,uInk;
${NOISE}
float iz(vec2 u){ float d=texture2D(tD,u).r; return (far-d*(far-near))/(near*far); } // 1/viewZ: linear across any plane
uniform float sat,glow,contrast,dim,power,uPaint,farBlur,dofA,dofB,dofR,mSat,mExpo;uniform vec3 mTint;
// paint stays paint: brightness is compressed on the strongest channel only, so colours keep their hue instead of washing out like film
vec3 tone(vec3 x){ x=max(x,0.); float m=max(x.r,max(x.g,x.b))+1e-5,k=m<.62?m:.62+.38*(1.-exp(-(m-.62)/.38)); return mix(x*(k/m),vec3(k),smoothstep(1.3,5.,m)*.85); }
uniform float glass,dark,tintK,reach,mundo,calm,seco;uniform vec3 m0,m1,m2,m3,m4;uniform int quadro;uniform vec3 tint;uniform vec4 floor_;uniform int mode;
// the fighters alone: near enough, and not the floor (whose 1/z is known for every pixel, because it is a plane)
float body(vec2 u){ float z=iz(u); vec2 n=u*2.-1.; float g=-(floor_.x*n.x+floor_.y*n.y+floor_.z)/floor_.w; return step(1./reach,z)*step(.035,abs(z-g)/z); }
void main(){ vec2 u=vUv; float gl=0.; if(glass>.01){ vec2 w=(vUv-ctr)*vec2(asp,1.); float r=length(w); vec2 p=w*(3.+5.*exp(-r*2.5))+3.7,i=floor(p),f=fract(p),id=i; float A=9.,B=9.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+vec2(h21(i+g),h21(i+g+31.))-f;float d=dot(o,o);if(d<A){B=A;A=d;id=i+g;}else if(d<B)B=d;} gl=smoothstep(.05,.0,sqrt(B)-sqrt(A))*smoothstep(0.,.25,glass); u+=(vec2(h21(id+5.),h21(id+9.))-.5)*.07*glass; u=clamp(u,.002,.998); gl+=.10*h21(id+2.)*glass; } vec2 dv=u-ctr; vec3 c;
  if(radial>.004||chroma>.004){ c=vec3(0.); float j=h21(gl_FragCoord.xy+uTime)*.12; for(int i=0;i<8;i++){float k=(float(i)/8.+j)*radial; vec2 q=u-dv*k; vec2 ca=dv*chroma*.03*(1.+k*4.); c+=vec3(texture2D(tC,q+ca).r,texture2D(tC,q).g,texture2D(tC,q-ca).b);} c/=8.; }
  else c=texture2D(tC,u).rgb;
  if(!(c.r>-1.&&c.g>-1.&&c.b>-1.&&c.r+c.g+c.b<2e5)) c=vec3(0.); // one broken pixel stays one pixel
  // the backdrop behind the action goes soft and cool, like a background painting behind drawn figures
  float farK=0.; if(uPaint>0.){ farK=smoothstep(dofA,dofB,1./iz(u))*clamp(1.-abs(texture2D(tC,u).a-1.),0.,1.)*uPaint; if(farK>.01){ vec3 b=c; for(int i=0;i<8;i++){ float g=float(i)*.785+.4; b+=texture2D(tC,u+vec2(cos(g),sin(g))*px*edge*dofR*(mod(float(i),2.)<.5?3.4:1.8)).rgb; } c=mix(c,b/9.,farK*farBlur); } }
  // ink: second difference of 1/z is zero on flat surfaces, large on creases and silhouettes
  if(edge>0.){ vec2 o=px*edge; float z=iz(u); float z4=iz(u+vec2(o.x,0.))+iz(u-vec2(o.x,0.)); float z5=iz(u+vec2(0.,o.y))+iz(u-vec2(0.,o.y)); float e=max(abs(z4-2.*z),abs(z5-2.*z))/z; float dist=1./z; float ink=smoothstep(.010,.03,e)*(1.-smoothstep(26.,72.,dist)); float lum=dot(c,vec3(.3,.6,.1)); ink*=(1.-smoothstep(.9,2.,lum))*clamp(texture2D(tC,u).a,0.,1.); float far_=1.-.45*uPaint*(1.-step(1.5,texture2D(tC,u).a)); c=mix(c,c*c*.55+uInk*.3,ink*.80*far_*(1.-.75*smoothstep(9.,24.,dist))); }
  { float al=texture2D(tC,u).a,own=max(clamp(al-1.,0.,1.),smoothstep(.35,.9,max(c.r,max(c.g,c.b)))*(1.-clamp(al,0.,1.))),self=smoothstep(.9,1.8,max(c.r,max(c.g,c.b)))*(1.-.55*power); // what the dark leaves alone: fighters, energy, and part of what shines by itself
    c*=mix(.88,1.,max(own,self)); c=mix(c,mix(vec3(dot(c,vec3(.3,.59,.11))),c,.72)*vec3(.24,.25,.36),(1.-max(own,self))*power*dim); }
  { vec3 g=texture2D(tB,u).rgb*.5*glow*(1.-seco); float m=max(g.r,max(g.g,g.b)); c+=g/(1.+.55*m); } // a great light saturates instead of whiting out the screen
  if(speed>.01){ vec2 a=dv*vec2(asp,1.); float an=atan(a.y,a.x),r=length(a); float s=floor(uTime*24.); float n=vn(vec2(an*26.+s*7.,s))*vn(vec2(an*61.,s*3.)); float l=smoothstep(.40,.46,n)*smoothstep(.34+n*.25,.85,r); c=mix(c,vec3(1.6),l*speed*.8); }
  c+=vec3(.55,.95,1.5)*gl*min(1.,glass*1.6);
  float hot=smoothstep(1.3,2.4,max(c.r,max(c.g,c.b))); float raw=max(c.r,max(c.g,c.b)),chr=(raw-min(c.r,min(c.g,c.b)))/(raw+.001); c=tone(c*1.28); c=pow(c,vec3(1./2.2));
  float L=dot(c,vec3(.3,.59,.11)); c=mix(vec3(L),c,sat*(1.-desat)); c=clamp((c-.46)*contrast+.46,0.,1.);
  // the backdrop is graded apart from the fighters: richer and a step darker, its shadows turned towards blue, so that they stand out of it
  if(uPaint>0.){ float al=texture2D(tC,u).a,sc=clamp(1.-abs(al-1.),0.,1.)*uPaint,fig=clamp(al-1.,0.,1.)*uPaint; float l=dot(c,vec3(.3,.59,.11));
    vec3 b=mix(vec3(l),c,1.10); b=(b-.55)*1.18+.47; b*=mix(vec3(.80,.90,1.18),vec3(1.03,1.0,.95),smoothstep(.25,.75,l)); c=mix(c,clamp(b,0.,1.),sc*(1.-hot));
    c=mix(c,c*vec3(.80,.90,1.10)+vec3(.035,.06,.12),farK*.75*(1.-hot));
    c=mix(c,clamp((mix(vec3(l),c,1.18)-.5)*1.10+.54,0.,1.),fig); }
  // contact shadow: a fighter's pixel that lies deeper than the two beside it sits in a fold, an armpit, under a chin
  { if(texture2D(tC,u).a>1.5&&near>0.){ float w0=iz(u),z=1./w0,ao=0.,rad=clamp(.05/z,.003,.03);
      for(int i=0;i<6;i++){ float a=float(i)*.5236; vec2 o=vec2(cos(a)/asp,sin(a))*rad*(i<3?1.:.55);
        float dm=((iz(u+o)+iz(u-o))*.5-w0)*z*z; // metres this pixel lies behind the line between its two neighbours
        ao+=smoothstep(.006,.035,dm)*(1.-smoothstep(.10,.22,dm)); }
      c*=1.-min(.42,ao*.16)*vec3(.72,1.,.96); } } // darkened towards warm: skin must not turn grey-green
  // the stage's mood (world/moods.js), on the scenery alone: light that a blow adds over it is bright and coloured, and is let through
  { float al=texture2D(tC,u).a,keep=max(smoothstep(.9,1.4,raw)*smoothstep(.2,.55,chr),smoothstep(3.,5.,raw)),w=clamp(1.-abs(al-1.),0.,1.)*(1.-keep);
    vec3 d=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mSat)*mExpo*mTint; d-=max(d-.66,0.)*.45*step(mExpo,.8); c=mix(c,d,w); }
  float vg=smoothstep(.35,1.05,length((u-.5)*vec2(asp*.75,1.))); c*=1.-vg*(.12+vign*.6); c=mix(c,vec3(.55,.02,.08)*(.4+L),vg*red);
  c*=mix(vec3(1.),mix(vec3(.30,.36,.54),vec3(1.),hot),dark); // the light is out: only what burns by itself is seen
  if(tintK>.01){ vec3 q=tint/max(.001,max(tint.r,max(tint.g,tint.b))); c=mix(c,c*(q*1.25+.12)+q*.04,tintK*.58); }
  // a painted world in place of the scenery (combat/cena.js): the alpha tells it apart, so fighters and energy stay. quadro: 0 falling streaks, 1 rushing past, 2 thrown out of the blow
  if(mundo>.01){ float al=texture2D(tC,u).a,T=floor(uTime*12.)/12.,n,l; vec2 e=(u-ctr)*vec2(asp,1.); if(quadro==0){ n=vn(vec2(u.x*asp*7.,u.y*.7-T*3.)); l=vn(vec2(u.x*asp*31.,u.y*1.1-T*6.)); } else if(quadro==1){ n=vn(vec2(u.x*1.1-T*9.,u.y*9.)); l=vn(vec2(u.x*1.6-T*17.,u.y*47.)); } else { float an=atan(e.y,e.x),r=length(e); vec2 q=vec2(cos(an),sin(an)); n=vn(q*(3.4+.25*r)+floor(T*4.)*3.7+20.); l=vn(q*(15.+r)+floor(T*12.)*1.7+60.); }
    float v=n*.62+l*.38; vec3 m=mix(m0,m1,step(.38,v)); m=mix(m,m2,step(.53,v)); m=mix(m,mix(m3,m2,calm),step(.70,v)); m=mix(m,mix(m4,m2,calm),step(.78,v)); vec3 g=texture2D(tB,u).rgb*.5*glow*(1.-seco); m=pow(m,vec3(1./2.2))+g/(1.+max(g.r,max(g.g,g.b)));
    c=mix(c,m,clamp(1.-max(0.,al-1.),0.,1.)*clamp(al,0.,1.)*step(1.-mundo,.02+.96*v)); }
  // impact frames: a drawing that replaces the picture for two or three frames, then its opposite
  if(impact>.01){ float inv=step(.55,impact); vec3 m; vec2 e=(u-ctr)*vec2(asp,1.); float r=length(e),an=atan(e.y,e.x);
    if(mode==1){ float s=body(u); float g=step(.5,fract(r*2.2-.1))*.0+step(.62,vn(vec2(an*9.,2.)))*smoothstep(.12,.5,r)*.35; vec3 bg=mix(vec3(1.),flashCol,.35+g); m=mix(bg,vec3(.02,.0,.03),s); m=mix(mix(vec3(.02,.0,.03),flashCol*1.1,s),m,inv); } // two colours, two bodies
    else if(mode==2){ float w=vn(vec2(an*17.+3.,1.))*.65+vn(vec2(an*47.,5.))*.35; float ln=step(.60-.10*inv,w)*smoothstep(.05,.05+.5*w,r)*step(.10+.32*vn(vec2(an*23.,9.)),r); float blot=step(r,.05+.05*vn(vec2(an*5.,3.))); float a=step(.46+.12*vn(u*vec2(9.,60.)),L); m=mix(vec3(.02,.0,.03),mix(vec3(1.),flashCol,.18),a); m=mix(m,mix(vec3(.02,.0,.03),flashCol,1.-inv),max(ln,blot)); } // ink thrown out from the point of contact
    else if(mode==3){ vec3 q=1.-c; float l2=dot(q,vec3(.3,.59,.11)); m=mix(vec3(l2),q,.25); m=floor(m*4.+.5)/4.; m=mix(m*mix(vec3(1.),flashCol,.5),1.-m,1.-inv); } // the negative of the film
    else { float a=step(.60+.14*vn(u*vec2(9.,60.)),L); m=mix(vec3(.015,.0,.03),mix(vec3(1.),flashCol,.12),1.-a); m=mix(mix(vec3(.02),flashCol,a),m,inv); }
    c=m; }
  c=mix(c,flashCol,flash); c+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.005; gl_FragColor=vec4(c,1.); }`,
      { tC: { value: null }, tB: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, near: { value: .1 }, far: { value: 100 }, uTime: G.uTime, uPaint: G.uPaint, farBlur: { value: 1 }, dofA: { value: 11 }, dofB: { value: 32 }, dofR: { value: 1 }, mSat: { value: 1 }, mExpo: { value: 1 }, mTint: { value: new THREE.Vector3(1, 1, 1) }, chroma: { value: 0 }, radial: { value: 0 }, speed: { value: 0 }, impact: { value: 0 }, flash: { value: 0 }, vign: { value: 0 }, desat: { value: 0 }, red: { value: 0 }, glass: { value: 0 }, dark: { value: 0 }, tintK: { value: 0 }, tint: { value: this.tint }, reach: { value: 8 }, mode: { value: 0 }, quadro: { value: 0 }, mundo: { value: 0 }, seco: { value: 0 }, calm: { value: 0 }, ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['m' + i, { value: new THREE.Color() }])), floor_: { value: this.floor }, asp: { value: 1 }, edge: { value: 1 }, sat: { value: TUNE.look.saturation }, glow: { value: TUNE.look.glow }, contrast: { value: TUNE.look.contrast }, dim: { value: TUNE.look.dim }, power: { value: 0 }, ctr: { value: this.center }, flashCol: { value: this.flashCol }, uInk: { value: new THREE.Color(.012, .008, .02) } });
    this.smooth = mk(SMOOTH, { t: { value: null }, px: { value: new THREE.Vector2() }, sharp: { value: 0 } }); this.aa = true; this.samples = 4; this.size(w, h);
  }
  size(w, h) {
    this.w = w; this.h = h; this.rt?.dispose(); this.mips?.forEach(m => m.forEach(x => x.dispose())); this.ldr?.dispose(); this.ldr = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.samples, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.mips = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.mips.push([new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(a, b, o)]); }
  }
  /** how the backdrop of this stage is to be shown (world/moods.js) */
  mood(M) { const c = this.comp.uniforms; c.mSat.value = M.sat; c.mExpo.value = M.expo; c.mTint.value.fromArray(M.tint); this.down.uniforms.mBloom.value = M.bloom; }
  pass(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.quad.render(this.r); }
  /** the colours of the painted world (vfx/tinta.js, MUNDO) */
  mundo(cs, calm = 0) { this.comp.uniforms.calm.value = calm; cs.forEach((c, i) => this.comp.uniforms['m' + i].value.copy(c)); }
  render(scene, cam, out = null) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); let src = this.rt.texture, sw = this.w, sh = this.h;
    const d = this.down.uniforms, u = this.up.uniforms;
    if (this.bloomOn) {
      this.mips.forEach(([m], i) => { d.t.value = src; d.px.value.set(.5 / sw * (i ? 1 : 1.4), .5 / sh * (i ? 1 : 1.4)); d.th.value = i ? 0 : 1.15; this.pass(this.down, m); src = m.texture; sw = m.width; sh = m.height; });
      let last = this.mips[4][0]; for (let i = 3; i >= 0; i--) { u.t.value = last.texture; u.b.value = this.mips[i][0].texture; u.px.value.set(1 / last.width, 1 / last.height); this.pass(this.up, this.mips[i][1]); last = this.mips[i][1]; }
      this.comp.uniforms.tB.value = last.texture;
    }
    const c = this.comp.uniforms; c.tC.value = this.rt.texture; c.tD.value = this.rt.depthTexture; c.px.value.set(1 / this.w, 1 / this.h); c.near.value = cam.near; c.far.value = cam.far; c.asp.value = this.w / this.h; c.edge.value = Math.max(1, this.h / 1000);
    { const e = cam.matrixWorld.elements, h = Math.tan(cam.fov * Math.PI / 360); this.floor.set(e[1] * h * cam.aspect, e[5] * h, -e[9], Math.max(.05, cam.position.y)); c.mode.value = this.mode; c.quadro.value = this.quadro; c.reach.value = this.reach; } c.farBlur.value = G.uWild.value ? TUNE.roam.farBlur : 1; for (const k in this.fx) c[k].value = this.fx[k];
    if (!this.aa || out) { this.pass(this.comp, out); return; }
    this.pass(this.comp, this.ldr); const s = this.smooth.uniforms, size = r.getDrawingBufferSize(this.screen ||= new THREE.Vector2()); s.t.value = this.ldr.texture; s.px.value.set(1 / this.w, 1 / this.h); s.sharp.value = Math.min(.45, Math.max(0, size.x / this.w - 1) * .9); this.pass(this.smooth, null);
  }
}
