// The coat of the Beast of Kansas: flat reds with pen strokes that follow the hair, veins of light under them, and a burning edge instead of an ink line.
// A shader of its own, because it is drawn at the size of a building: the cel shader's details are measured for people. It reads the shared light of the scene (G in cel.js).
// _MAT: 0 fur, 1 bone and claw, 2 eye, 3 inside of the mouth, 4 tail, 5 black. aFold: direction of the hair (xyz) and place along a tail or a lock (w); on bone, w is how much light shines through (the spine).
import * as THREE from 'three'; import { G, NOISE } from './cel.js';
export const peltUniforms = () => ({ uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uDissolve: { value: 0 }, uRage: { value: 0 }, uPulse: { value: 0 }, uSpine: { value: 0 }, uEye: { value: 1 }, uNear: { value: 7.5 }, uEdge: { value: .075 }, uHot: { value: new THREE.Color(2.3, .36, .08) }, uFlashPos: { value: new THREE.Vector4(0, 0, 0, 0) },
  /* names the game sets on every fighter */ uFace: { value: 0 }, uAura: { value: new THREE.Color(0, 0, 0) }, uAwake: { value: 0 }, uEye: { value: 0 }, uSmear: { value: new THREE.Vector3() }, uGeki: { value: 0 }, uGekiDir: { value: new THREE.Vector3(1, 0, 0) } });
const VS = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 aColor,aSN; attribute float aMat; attribute vec4 aFold; uniform float uTime,uEdge,uDissolve,uRage;
varying vec3 vW,vN,vC,vR,vT; varying float vL,vJ; flat varying float vMat; ${NOISE}
void main(){ vec3 p=position,n=normal,sn=aSN,t=aFold.xyz; vR=position; vC=aColor; vMat=aMat; vL=aFold.w; vT=aFold.xyz;
  #include <skinbase_vertex>
  mat4 sk=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;
  p=(sk*vec4(p,1.)).xyz; n=normalize(mat3(sk)*n); sn=normalize(mat3(sk)*sn); t=normalize(mat3(sk)*t);
  float j=vn(position.xy*vec2(1.9,1.3)+position.z*1.7),sw=vn(vec2(uTime*2.6+position.z*.35,position.y*.4+position.x*.2)); vJ=j;
  if(aMat<.5||aMat>3.5)p+=t*(sw-.5)*.10+n*(j-.5)*.05; // the coat is never still
  #ifdef EDGE
    float d=length(cameraPosition-p); float w=uEdge*(.55+.030*min(d,45.)); float sp=pow(vn(position.xy*3.1+vec2(position.z*2.7,uTime*3.)),2.); if(aMat>.5&&aMat<3.5)w*=.45; else w*=.8+2.1*sp*(1.+uRage*.8);
    p+=sn*w+(aMat<.5||aMat>3.5?t*sp*w*2.2:vec3(0.));
  #endif
  vN=n; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FS = /* glsl */`precision highp float;
uniform float uSpine,uNear,uTime,uFlash,uDissolve,uRage,uPulse,uEye; uniform vec3 uKey,uSunDir,uSunCol,uFogCol,uFog,uFlashCol,uHot,uInk; uniform vec4 uPLp[4]; uniform vec3 uPLc[4];
varying vec3 vW,vN,vC,vR,vT; varying float vL,vJ; flat varying float vMat; /* flat: between two materials there is no third */ ${NOISE}
float v3(vec3 p){ float a=vn(p.xy+vec2(0.,floor(p.z)*17.3)),b=vn(p.xy+vec2(0.,floor(p.z)*17.3+17.3)); float f=fract(p.z); return mix(a,b,f*f*(3.-2.*f)); }
void main(){ float mt=floor(vMat+.5); vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing)N=-N; float D=length(vW-cameraPosition); bool fur=mt<.5||mt>3.5&&mt<4.5; vec3 T=normalize(vT);
  // mist: it comes apart along the hair, and the ends of the tails are always half gone
  float mist=v3((vR-T*dot(vR,T)*.8)*.55+vec3(0.,uTime*.5,0.))*.62+vn(vR.xz*1.7+uTime*.6)*.38; float gone=uDissolve*1.25+(mt>3.5&&mt<4.5?smoothstep(.80,1.03,vL)*.62:0.); if(gone>.001&&mist<gone)discard; float ember=gone>.001?1.-smoothstep(0.,.07,mist-gone):0.;
  // whatever comes between the eye and the hero thins out into a grid of dots
  if(D<9.){ vec2 g=mod(floor(gl_FragCoord.xy),4.); float b=mod(g.x*2.+g.y*3.+floor(g.y*.5)*g.x,8.)/8.; if(b>smoothstep(uNear*.45,uNear,D))discard; }
  #ifdef EDGE
    if(mt==2.)discard; vec3 h=uHot*(.26+.44*vJ+uRage*.35+uPulse*.35)*(.85+.15*sin(uTime*5.+vR.y)); h=mix(h,uInk,mt==1.||mt==3.?.95:mt==5.?.6:mt<.5&&vL>.01?.45*(1.-smoothstep(.3,.7,vL)):0.); h=mix(h,uFlashCol*2.,uFlash*.6); float f0=smoothstep(uFog.x,uFog.y*1.4,D)*.45; gl_FragColor=vec4(mix(h,uFogCol*1.2,f0),0.); return;
  #else
  vec3 base=vC; float px=length(fwidth(vR));
  vec3 L=normalize(uSunDir*vec3(1.,1.,1.)+vec3(0.,.25,0.)); float nd=dot(N,L)*.62+dot(N,uKey)*.38;
  // pen strokes: noise squashed along the hair, thicker where the light leaves
  float ink=0.,hi=0.; if(fur){ vec3 q=vR-T*dot(vR,T)*.90; float f=1.-smoothstep(.05,.40,px); float a=v3(q*3.1+3.),b=v3(q*7.3+9.); float dark=smoothstep(.55,-.45,nd); ink=smoothstep(.60-.25*dark,.68-.25*dark,a)*.55+smoothstep(.62-.20*dark,.70-.20*dark,b)*.55*f; hi=smoothstep(.66,.74,v3(q*4.7+21.))*smoothstep(.10,.65,nd); nd+=(a-.5)*.35; }
  float aa=fwidth(nd)*.7+.015,lit=smoothstep(.16-aa,.16+aa,nd),deep=smoothstep(-.30-aa,-.30+aa,nd);
  vec3 sh=base*mix(vec3(.10,.055,.10),vec3(.30,.17,.24),deep),col=mix(sh,base*mix(vec3(1.),uSunCol,.35),lit); if(mt==1.)col=mix(base*vec3(.34,.27,.34),base*.95,lit); if(mt==5.)col=mix(vec3(.010,.004,.008),base*1.4,lit);
  col=mix(col,sh*.16+vec3(.012,.0,.004),clamp(ink,0.,1.)*(fur?.88:0.)); col+=base*hi*.75;
  if(mt==1.&&vL>.02)col=mix(col,vec3(2.6,.85,.22),smoothstep(.15,.95,vL+.25*sin(uTime*7.+vR.z*1.3))*(.10+.12*uRage+.95*uSpine)); // the plates of the spine: marrow shines through when it is down
  // it is not made of flesh: something burns under the coat and moves up from the claws
  if(fur){ float vein=abs(vn(vR.zy*vec2(.42,.30)+vec2(vR.x*.22,-uTime*.10))-.5); float g=smoothstep(.030+.012*uRage,.0,vein)*smoothstep(.38,.62,vn(vR.zy*.21+vR.x*.13+5.)); g*=mt==4.?.35:1.; float p=.55+.45*sin(uTime*2.2-vR.y*.55+vR.z*.25); col+=uHot*g*(.30+.55*p+uRage*.8+uPulse*.6); }
  // moon on the backs, fire from below
  float fr=1.-max(dot(N,V),0.); vec3 moon=vec3(.62,.72,1.05); col=mix(col,vec3(.80,.66,.70)*mix(vec3(1.),moon,.4),smoothstep(.66,.70,fr*(.35+.85*max(dot(N,normalize(uSunDir+vec3(0.,.6,0.))),0.)))*(mt==5.?.12:.62)); col+=uHot*smoothstep(.66,.72,fr*(.55+.6*max(-N.y,0.)))*(.14+.35*uRage+.4*uPulse);
  if(mt==2.){ float e=.75+.25*sin(uTime*9.+vR.x*4.); col=mix(vec3(.35,.02,.02),vec3(2.6,1.9,1.25)*e,uEye); }
  if(mt==3.)col=mix(col,uHot*.55,uPulse*.8+uRage*.15);
  for(int i=0;i<4;i++){ vec3 l=uPLp[i].xyz-vW; float d=length(l),at=max(0.,1.-d/(uPLp[i].w*1.6)),q=at*at*(.4+.6*step(0.,dot(N,l))); q=q*.5+.5*floor(q*4.+.5)/4.; col+=min(uPLc[i]*q,vec3(.7))*(base*.8+.03); }
  float hit=uFlash; col=mix(col,uFlashCol*(.45+col*.7+smoothstep(.4,.6,fr)*1.2),min(hit*.55,.45));
  col=mix(col,uHot*1.6,ember); float f=smoothstep(uFog.x,uFog.y*1.5,D)*.55+smoothstep(10.,45.,D)*.28*exp(-max(vW.y,0.)*.16); col=mix(col,uFogCol*1.1,clamp(f,0.,.8)); gl_FragColor=vec4(col,1.);
  #endif
}`;
export const pelt = u => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { ...G, ...u }, side: THREE.FrontSide });
export const peltEdge = u => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { ...G, ...u }, defines: { EDGE: 1 }, side: THREE.BackSide });
