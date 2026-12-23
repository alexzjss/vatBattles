// HDR scene -> ink edges (depth) + bloom + radial blur + speed lines + impact frames + grade.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { G, NOISE } from './cel.js';
import { TUNE } from '../combat/tuning.js'; import { LENS } from '../vfx/lens.js';
const VS = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
export class Post {
  constructor(renderer, w, h) {
    this.r = renderer; this.quad = new FullScreenQuad();
    this.fx = { chroma: 0, radial: 0, speed: 0, impact: 0, flash: 0, vign: 0, desat: 0, red: 0, glass: 0, dark: 0 }; this.center = new THREE.Vector2(.5, .5); this.flashCol = new THREE.Color(1, 1, 1); this.bloomOn = true;
    this.down = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);c+=texture2D(t,vUv+px*vec2(-1,-1)).rgb;c+=texture2D(t,vUv+px*vec2(1,-1)).rgb;c+=texture2D(t,vUv+px*vec2(-1,1)).rgb;c+=texture2D(t,vUv+px*vec2(1,1)).rgb;c*=.25;if(th>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = mk(`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+px*vec2(-1,0)).rgb+texture2D(t,vUv+px*vec2(1,0)).rgb+texture2D(t,vUv+px*vec2(0,1)).rgb+texture2D(t,vUv+px*vec2(0,-1)).rgb)*2.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1,-1)).rgb+texture2D(t,vUv+px*vec2(-1,1)).rgb;gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .85 } });
    this.comp = mk(/* glsl */`varying vec2 vUv;uniform sampler2D tC,tB;uniform highp sampler2D tD;uniform vec2 px;uniform float near,far,uTime,chroma,radial,speed,impact,flash,vign,desat,red,asp,edge;uniform vec2 ctr;uniform vec3 flashCol,uInk;
${NOISE}
float iz(vec2 u){ float d=texture2D(tD,u).r; return (far-d*(far-near))/(near*far); } // 1/viewZ: linear across any plane
uniform float sat;
// paint stays paint: brightness is compressed on the strongest channel only, so colours keep their hue instead of washing out like film
vec3 tone(vec3 x){ x=max(x,0.); float m=max(x.r,max(x.g,x.b))+1e-5,k=m<.62?m:.62+.38*(1.-exp(-(m-.62)/.38)); return mix(x*(k/m),vec3(k),smoothstep(1.3,5.,m)*.85); }
uniform float glass,dark; ${LENS} void main(){ vec2 u=vUv; bend(u,asp,uTime); float gl=0.; if(glass>.01){ vec2 w=(vUv-ctr)*vec2(asp,1.); float r=length(w); vec2 p=w*(3.+5.*exp(-r*2.5))+3.7,i=floor(p),f=fract(p),id=i; float A=9.,B=9.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+vec2(h21(i+g),h21(i+g+31.))-f;float d=dot(o,o);if(d<A){B=A;A=d;id=i+g;}else if(d<B)B=d;} gl=smoothstep(.05,.0,sqrt(B)-sqrt(A))*smoothstep(0.,.25,glass); u+=(vec2(h21(id+5.),h21(id+9.))-.5)*.07*glass; u=clamp(u,.002,.998); gl+=.10*h21(id+2.)*glass; } vec2 dv=u-ctr; vec3 c;
  if(radial>.004||chroma>.004){ c=vec3(0.); float j=h21(gl_FragCoord.xy+uTime)*.12; for(int i=0;i<8;i++){float k=(float(i)/8.+j)*radial; vec2 q=u-dv*k; vec2 ca=dv*chroma*.03*(1.+k*4.); c+=vec3(texture2D(tC,q+ca).r,texture2D(tC,q).g,texture2D(tC,q-ca).b);} c/=8.; }
  else c=texture2D(tC,u).rgb;
  // ink: second difference of 1/z is zero on flat surfaces, large on creases and silhouettes
  if(edge>0.){ vec2 o=px*edge; float z=iz(u); float z4=iz(u+vec2(o.x,0.))+iz(u-vec2(o.x,0.)); float z5=iz(u+vec2(0.,o.y))+iz(u-vec2(0.,o.y)); float e=max(abs(z4-2.*z),abs(z5-2.*z))/z; float dist=1./z; float ink=smoothstep(.010,.03,e)*(1.-smoothstep(26.,72.,dist)); float lum=dot(c,vec3(.3,.6,.1)); ink*=(1.-smoothstep(.9,2.,lum))*clamp(texture2D(tC,u).a,0.,1.); c=mix(c,c*c*.55+uInk*.3,ink*.80*(1.-.75*smoothstep(9.,24.,dist))); }
  c+=texture2D(tB,u).rgb*.50;
  if(speed>.01){ vec2 a=dv*vec2(asp,1.); float an=atan(a.y,a.x),r=length(a); float s=floor(uTime*24.); float n=vn(vec2(an*26.+s*7.,s))*vn(vec2(an*61.,s*3.)); float l=smoothstep(.40,.46,n)*smoothstep(.34+n*.25,.85,r); c=mix(c,vec3(1.6),l*speed*.8); }
  c+=vec3(.55,.95,1.5)*gl*min(1.,glass*1.6);
  float hot=smoothstep(1.3,2.4,max(c.r,max(c.g,c.b))); c=tone(c*1.28); c=pow(c,vec3(1./2.2));
  float L=dot(c,vec3(.3,.59,.11)); c=mix(vec3(L),c,sat*(1.-desat)); c=clamp((c-.5)*1.05+.5,0.,1.);
  float vg=smoothstep(.35,1.05,length((u-.5)*vec2(asp*.75,1.))); c*=1.-vg*(.12+vign*.6); c=mix(c,vec3(.55,.02,.08)*(.4+L),vg*red);
  c*=mix(vec3(1.),mix(vec3(.30,.36,.54),vec3(1.),hot),dark); // the light is out: only what burns by itself is seen
  if(impact>.01){ float a=step(.60+.14*vn(u*vec2(9.,60.)),L); vec3 m=mix(vec3(.015,.0,.03),mix(vec3(1.),flashCol,.12),1.-a); float inv=step(.55,impact); m=mix(mix(vec3(.02),flashCol,a),m,inv); c=mix(c,m,step(.02,impact)); }
  c=mix(c,flashCol,flash); c+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.005; gl_FragColor=vec4(c,1.); }`,
      { tC: { value: null }, tB: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, near: { value: .1 }, far: { value: 100 }, uTime: G.uTime, chroma: { value: 0 }, radial: { value: 0 }, speed: { value: 0 }, impact: { value: 0 }, flash: { value: 0 }, vign: { value: 0 }, desat: { value: 0 }, red: { value: 0 }, glass: { value: 0 }, dark: { value: 0 }, lens: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, .1, 0)) }, asp: { value: 1 }, edge: { value: 1 }, sat: { value: TUNE.look.saturation }, ctr: { value: this.center }, flashCol: { value: this.flashCol }, uInk: { value: new THREE.Color(.012, .008, .02) } });
    this.samples = 4; this.size(w, h);
  }
  size(w, h) {
    this.w = w; this.h = h; this.rt?.dispose(); this.mips?.forEach(m => m.forEach(x => x.dispose()));
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.samples, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.mips = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.mips.push([new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(a, b, o)]); }
  }
  pass(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.quad.render(this.r); }
  render(scene, cam, out = null) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); let src = this.rt.texture, sw = this.w, sh = this.h;
    const d = this.down.uniforms, u = this.up.uniforms;
    if (this.bloomOn) {
      this.mips.forEach(([m], i) => { d.t.value = src; d.px.value.set(.5 / sw * (i ? 1 : 1.4), .5 / sh * (i ? 1 : 1.4)); d.th.value = i ? 0 : 1.15; this.pass(this.down, m); src = m.texture; sw = m.width; sh = m.height; });
      let last = this.mips[4][0]; for (let i = 3; i >= 0; i--) { u.t.value = last.texture; u.b.value = this.mips[i][0].texture; u.px.value.set(1 / last.width, 1 / last.height); this.pass(this.up, this.mips[i][1]); last = this.mips[i][1]; }
      this.comp.uniforms.tB.value = last.texture;
    }
    const c = this.comp.uniforms; c.tC.value = this.rt.texture; c.tD.value = this.rt.depthTexture; c.px.value.set(1 / this.w, 1 / this.h); c.near.value = cam.near; c.far.value = cam.far; c.asp.value = this.w / this.h; c.edge.value = Math.max(1, this.h / 1000);
    for (const k in this.fx) c[k].value = this.fx[k]; this.pass(this.comp, out);
  }
}
