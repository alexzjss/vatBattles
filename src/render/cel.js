// Cel shader shared by every opaque surface in the game. See docs/SHADERS.md.
import * as THREE from 'three';
import { TUNE } from '../combat/tuning.js'; import { TEX } from './tex.js';

/** every cell of a 256x256 lattice and its three neighbours, hashed as h21() does, one texel each */
function noiseTexture() {
  const N = 256, f = Math.fround, fr = x => f(x - Math.floor(x)), D = new Uint8Array(N * N * 4);
  const h = (x, y) => { let a = fr(f(x * .1031)), b = fr(f(y * .1031)), c = a; const d = f(a * f(b + 33.33) + b * f(c + 33.33) + c * f(a + 33.33)); a = f(a + d); b = f(b + d); c = f(c + d); return Math.round(fr(f(f(a + b) * c)) * 255); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) D.set([h(x, y), h((x + 1) % N, y), h(x, (y + 1) % N), h((x + 1) % N, (y + 1) % N)], (y * N + x) * 4);
  const t = new THREE.DataTexture(D, N, N); t.needsUpdate = true; return t;
}

/** Uniforms shared by reference across all cel materials: change once, everything follows. */
/** additive light that leaves the alpha alone: post.js reads there what each pixel is */
export const LIT_ADD = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const G = {
  ...TEX,
  uReal: { value: 1 },       // the scenery lit and surfaced as things are, on every stage and not only out in the open world
  uTime: { value: 0 },
  uFour: { value: 4 }, // a loop bound the shader compiler cannot see through
  uNoise: { value: noiseTexture() }, // the noise lattice of the painted surfaces (see CEL_NOISE)
  uSunDir: { value: new THREE.Vector3(-.62, .66, .42).normalize() },
  uKey: { value: new THREE.Vector3(-.5, .6, .6).normalize() },   // the fighters' own light: always up and to one side of the camera, so the shadow edge is always in view
  uSunCol: { value: new THREE.Color(1.04, .9, .73) },
  uShade: { value: new THREE.Color(.42, .37, .5) },
  uDeep: { value: new THREE.Color(.2, .17, .3) },
  uRimCol: { value: new THREE.Color(1.5, 1.05, .65) },
  uFogCol: { value: new THREE.Color(.62, .45, .32) },
  uFog: { value: new THREE.Vector3(18, 95, .85) }, // near, far, max
  uPLp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -50, 0, 1)) },
  uPLc: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
  uShS: { value: null }, uShD: { value: null },
  uShSm: { value: new THREE.Matrix4() }, uShDm: { value: new THREE.Matrix4() },
  uPhase: { value: 0 },      // 0..2, continuous: drives arena transformation
  uCrack: { value: 0 },      // glowing ground cracks
  uCrackA: { value: new THREE.Color(3.2, .35, .9) }, uCrackB: { value: new THREE.Color(5, 2.2, .9) },   // edge and core of the glow
  uDial: { value: 0 },       // clock dial on the floor
  uDialRot: { value: 0 },
  uShift: { value: 0 },      // how far the scenery has slid up, so that painted stone does not swim on it
  uDialPos: { value: new THREE.Vector2() },
  uInk: { value: new THREE.Color(.035, .025, .05) },
  uFlat: { value: 0 },       // 1 when the processor is doing the drawing: no cast shadows
  uMist: { value: 0 }, uCloudS: { value: 0 }, uWet: { value: 0 }, uLamp: { value: 1 }, // the open world by the hour and the land (world/wild/ambience.js): mist in the low ground, shadows of the clouds that go over, rain on the ground, how bright windows and lamps burn
  uWild: { value: 0 },       // 1 in the open world: thinner haze near the ground, and mist down in the abyss
  uFine: { value: 1 },       // small detail of stone and earth; 0 on Low quality
  // the look of the fighters, from TUNE.look
  uGloss: { value: TUNE.look.gloss }, uRimK: { value: TUNE.look.rim }, uShadowK: { value: TUNE.look.shadow }, uLineK: { value: TUNE.look.line }, uDeepK: { value: TUNE.look.deep }, uRim2K: { value: TUNE.look.rim2 }, uEnergyK: { value: TUNE.look.energy }, uInkK: { value: 1 }, // share of the painted leather lines
  uAnime: { value: TUNE.look.anime }, // the clothes of the fighters drawn as in an anime: 0 off, 1 clean, 2 with the photographed grain, 3 heavy ink
  uAnimeHead: { value: TUNE.look.animeHead }, // the same drawing on face, skin and hair; 0 off
  uScene: { value: TUNE.look.scene }, // the scenery in cut tones: 0 off, 1 painted, 2 ink
  uPaint: { value: TUNE.look.paint }, // 0..1: the scenery as a painted backdrop: broad flat colour, little texture, thin haze
};

const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
export { NOISE };
/** Every fighter is drawn the full way (own shadow, soft ramps, painted stuff, little shine). `map`/`m` are his window on the shadow maps that
 *  shadows.js lends to whoever is on stage; without one he reads the blank map, far outside its square. */
export const FIGURES = new Set(), NOSELF = { map: null, m: new THREE.Matrix4().set(0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 1) };
export function realLook(u, f) { f.self = { map: { value: NOSELF.map }, m: { value: NOSELF.m.clone() } }; FIGURES.add(f); Object.assign(u, { uReal: { value: 1 }, uSelf: f.self.map, uSelfM: f.self.m, uGloss: { value: .22 }, uRimK: { value: .55 }, uRim2K: { value: .35 } }); }
// The same noise for the cel shader, its four corners read from a texture in one go. vn() is called dozens of times here, and
// Windows' shader compiler copies the whole of it at every call: written out in arithmetic it took seconds of loading per shader.
const CEL_NOISE = 'uniform highp sampler2D uNoise;' + NOISE.replace(/float vn\(vec2 p\)\{.*\}\n/, 'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=texelFetch(uNoise,ivec2(i)&255,0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}\n');

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 aColor; attribute vec3 aSN; attribute float aMat;
#ifdef WILD
attribute vec4 aLay; varying vec4 vLay; // metres to the edge of the road, how much snow lies there, how much sun the hills let through, how open it is to the sky
#endif
#ifdef SOFT
attribute vec4 aSoftI,aSoftW; uniform highp sampler2D uSoft;
#endif
#ifdef CHAR
attribute vec4 aFold; varying vec4 vFo; uniform float uLift; varying float vBody; // 1 on the skinned body; 0 on what hangs or is held, which has no seams to crease from
#endif
#if defined(FACE)||defined(MAP)||defined(CARD)
varying vec2 vUv;
#endif
#ifdef FACE
uniform vec4 uHead;
#endif
#ifdef CHAR
attribute vec2 aArm;
#ifdef PHOTO
attribute vec3 aRest; varying vec3 vP; // on a hanging panel: metres on the cloth, and z = 1
#endif
uniform vec3 uSmear,uSmearL,uSmearR; varying vec2 vSm; attribute float aSway; uniform vec3 uSway,uSwayC; uniform float uSwayA; // loose hair (characters/sway.js)
 uniform vec3 uElbK; uniform highp vec4 uElb; uniform highp float uElbZ;
#endif
uniform float uTime,uOut,uLineK,uEdgeK; uniform vec3 uSunDir,uKey;
varying vec3 vW,vN,vC,vR,vRN; varying float vMat,vInst;
void main(){
  vec3 p=position,n=normal,sn=aSN; vR=position; vRN=normal;
  #ifdef CHAR
    if(uLift>0.)vR.y=vR.y<.92+uLift?vR.y*.92/(.92+uLift):vR.y-uLift; // back to the un-stretched pattern space
  #endif
  vC=aColor; vMat=aMat; vInst=0.;
  #ifdef WILD
    vLay=aLay;
  #endif
  #ifdef CHAR
    vFo=vec4(aFold.x*16.,aFold.yzw); vBody=0.;
    #ifdef USE_SKINNING
      vBody=1.;
    #endif
    #ifdef PHOTO
      vP=aRest;
    #endif
  #endif
  #if defined(MAP)||defined(CARD)
    vUv=uv;
  #endif
  #ifdef FACE
    vUv=uv; n=normalize(mix(n,normalize((p-uHead.xyz)*vec3(1.,.45,1.1)),.75));
  #endif
  mat4 m=modelMatrix;
  #ifdef USE_SKINNING
    #include <skinbase_vertex>
    mat4 sk=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;
    sk=bindMatrixInverse*sk*bindMatrix;
    #ifdef CHAR
    if(aMat>2.5&&aMat<3.5){ float s=length(aSN-normal)*0.; p.xz+=vec2(sin(uTime*3.+position.y*30.),cos(uTime*2.3+position.x*30.))*.0025*clamp((length(position-vec3(0.,1.66,0.))-.12)*10.,0.,1.); }
    #endif
    #ifdef CHAR
    { float be=p.x>0.?uElb.z:uElb.w,e=abs(p.x)-uElb.x; vec2 r=vec2(p.y-uElb.y,p.z-uElbZ); float l=length(r); // bending pushes the elbow bone out and bunches the biceps; sleeves follow the arm under them
      if(be>.01&&e>-.26&&e<.1&&l<.17&&l>.004){ r/=l; float bk=max(0.,-r.y),fr=max(0.,r.y),b=e+.115,T=uElbK.x*exp(-e*e/.0009)*bk*bk,B=uElbK.y*exp(-b*b/.0032)*fr,C=uElbK.z*exp(-e*e/.0012)*fr;
        p.yz+=r*(T+B-C)*be; float g=(-2.*e/.0009*T-2.*b/.0032*B)*be*(p.x>0.?1.:-1.); n=normalize(n-vec3(g,0.,0.)*.8); } }
    #endif
    p=(sk*vec4(p,1.)).xyz; n=mat3(sk)*n; sn=mat3(sk)*sn;
  #endif
  #ifdef USE_INSTANCING
    m=modelMatrix*instanceMatrix; vInst=fract(instanceMatrix[3].x*3.17+instanceMatrix[3].z*7.31+instanceMatrix[3].y*1.7);
  #endif
  vec4 w=m*vec4(p,1.); vN=normalize(mat3(m)*n); vec3 wsn=normalize(mat3(m)*sn);
  #ifdef SOFT
    if(aSoftW.x>0.){ vec3 so=vec3(0.),sr=vec3(0.); for(int i=0;i<4;i++){ int k=int(aSoftI[i]+.5); so+=texelFetch(uSoft,ivec2(k,0),0).xyz*aSoftW[i]; sr+=texelFetch(uSoft,ivec2(k,1),0).xyz*aSoftW[i]; } w.xyz+=so; vN=normalize(vN+cross(sr,vN)); wsn=normalize(wsn+cross(sr,wsn)); }
  #endif
  #ifdef CHAR
    vec3 sl_=uSmearL*aArm.x+uSmearR*aArm.y,sm=uSmear+sl_; float sl=length(sm); vSm=vec2(length(sl_),length(uSmear));
    if(sl>.002){ float f=max(0.,dot(wsn,-sm/sl)); float st=fract(sin(floor(dot(position,vec3(31.,47.,29.)))*12.9)*4375.5); w.xyz-=sm*f*(.3+.7*st); }
  #endif
  #ifdef CHAR
    if(aSway>0.){ float ph=position.x*17.+position.z*23.+position.y*11.; vec3 off=uSway+vec3(sin(uTime*2.3+ph),.35*sin(uTime*3.4+ph*1.3),cos(uTime*1.9+ph))*uSwayA; vec3 r=normalize(w.xyz-uSwayC); off-=r*min(dot(off,r),0.)*.8; w.xyz+=off*aSway; } // never into the head
  #endif
  #ifdef OUTLINE
    float d=length(cameraPosition-w.xyz); float lw=1.;
    #ifdef CHAR
      lw=mix(1.45,.8,smoothstep(-.5,.75,dot(wsn,uKey)))*uLineK;
      #ifdef REAL
        lw=mix(.92,.30,smoothstep(-.5,.75,dot(wsn,uKey)))*uLineK;
      #endif
      lw*=.92+.16*sin(position.y*19.+position.x*11.); if(aMat>2.5&&aMat<3.5)lw*=.8; // brush line: heavy in shadow, thin towards the light
    #endif
    #ifdef GLOW
      lw=lw*1.1+uEdgeK*(1.7+.5*sin(uTime*23.+position.y*17.)); // a second, wider hull behind the ink: the burning outline
    #endif
    w.xyz+=wsn*uOut*lw*(.35+clamp(d,1.5,16.)*.17);
  #endif
  vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
  #ifdef GLOW
    { vec4 q=projectionMatrix*viewMatrix*vec4(w.xyz+normalize(w.xyz-cameraPosition)*.9,1.); gl_Position.z=q.z/q.w*gl_Position.w; } // sunk behind the whole body, so only the silhouette burns and never the lines inside it
  #endif
}`;

const FRAG = /* glsl */`
precision highp float;
#ifdef CHAR
#define WHO 2.
#else
#define WHO 1.
#endif
uniform float uScene,uPaint,uShift,uTime,uPhase,uCrack,uDial,uDialRot,uFlash,uDissolve,uGhost,uFace,uRimAmt; uniform vec2 uDialPos;
uniform vec3 uSunDir,uKey,uSunCol,uShade,uDeep,uRimCol,uFogCol,uFog,uFlashCol,uInk,uAura,uCrackA,uCrackB,uAwakeCol,uEyeCol; uniform float uAwake,uEye,uEyeDark,uVein; uniform vec4 uPLp[4]; uniform vec3 uPLc[4];
uniform float uFlat; uniform highp sampler2DShadow uShS,uShD; uniform mat4 uShSm,uShDm; 
#ifdef CARD
varying vec2 vUv; uniform sampler2D uCards;
#endif
#ifdef CHAR
varying vec4 vFo; varying float vBody; varying vec2 vSm; uniform highp vec4 uElb; uniform vec4 uTint; uniform highp float uElbZ; uniform float uSho,uInkBody,uHairY,uGloss,uRimK,uShadowK,uGeki,uDeepK,uRim2K,uEnergyK,uEdgeK,uEnK,uInkK; uniform int uFour; uniform vec3 uEdge,uEn; uniform vec3 uGekiDir; uniform sampler2D uFolds;
#if defined(FACE)||defined(MAP)
varying vec2 vUv; uniform sampler2D uFaceTex,uMap;
#endif
#endif
varying vec3 vW,vN,vC,vR,vRN; varying float vMat,vInst; uniform float uFine,uWild,uReal,uMist,uCloudS,uWet,uLamp;
#ifdef WILD
varying vec4 vLay;
#endif
${CEL_NOISE}
#ifdef REAL
uniform highp sampler2DShadow uSelf; uniform mat4 uSelfM;
#endif
float shade1(highp sampler2DShadow t,mat4 m,vec3 p,float bias,float px){
  if(uFlat>.5)return 1.;
  vec3 c=(m*vec4(p,1.)).xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
  // four looks, each already a blend of four compares: a continuous ramp, which the caller sharpens into a clean cel edge
  float z=c.z-bias,o=.7/px; return .25*(texture(t,vec3(c.xy+vec2(-o,-o),z))+texture(t,vec3(c.xy+vec2(o,-o),z))+texture(t,vec3(c.xy+vec2(-o,o),z))+texture(t,vec3(c.xy+vec2(o,o),z))); }
vec3 fogIt(vec3 c){ float d=length(vW-cameraPosition); float f=smoothstep(uFog.x,uFog.y,d); f=max(f,smoothstep(8.,40.,d)*mix(.45,.10,uWild)*exp(-max(vW.y,0.)*.22)); if(uWild>.5)f=max(f,smoothstep(4.,-46.,vW.y-uShift)); if(uMist>.01){ float q=vn(vW.xz*.021+vec2(uTime*.045,uTime*.02))*.62+vn(vW.xz*.067-vec2(uTime*.07,0.))*.38; f=max(f,uMist*smoothstep(9.,70.,d)*smoothstep(7.5,-2.,vW.y+(.5-q)*13.)*(.45+.65*q)); } /* mist lies where the ground is lower than he stands, and drifts */ vec3 air=uFogCol*(1.+.25*exp(-max(vW.y,0.)*.1)); if(uWild>.5){ float s=max(dot(normalize(vW-cameraPosition),uSunDir),0.); air+=uSunCol*s*s*s*s*.10*dot(uFogCol,vec3(.6,1.,.4)); } /* the haze takes the sun's colour towards it */ c=mix(c,air,f*uFog.z*(1.-.5*uPaint)); if(uWild>.5){ float high=smoothstep(24.,58.,cameraPosition.y-uShift); if(high>0.){ float n=vn(vW.xz*.011+vec2(uTime*.018,0.))*.65+vn(vW.xz*.034-vec2(uTime*.03,0.))*.35; float sea=smoothstep(150.,380.,d)*smoothstep(34.,8.,vW.y-uShift+(n-.5)*40.)*high*smoothstep(.36,.62,n); c=mix(c,air*1.18+uSunCol*.06,sea*.85); } } /* seen from high up, the low land lies under a sea of cloud */ return c; }
#ifndef CHAR
// Photographed surfaces (render/tex.js). rel(): a picture divided by its own mean, so that the place keeps its colour and takes the detail
uniform float uTexOn; uniform highp sampler2DArray uTA,uNA;
#define P_GRASS 0.
#define P_DIRT 1.
#define P_ROCK 2.
#define P_BARK 3.
#define P_WOOD 4.
#define P_BLOCKS 5.
#define P_TILES 6.
#define P_PLASTER 7.
#define P_BRICK 8.
#define P_COBBLE 9.
#define P_THATCH 10.
#define P_STRATA 11.
#define P_SAND 12.
#define P_SHINGLE 13.
#define P_MOSS 14.
vec3 rel(float t,vec2 q){ return texture(uTA,vec3(q,t)).rgb/max(textureLod(uTA,vec3(q,t),12.).rgb,vec3(.01)); }
vec2 bump2(float t,vec2 q){ return texture(uNA,vec3(q,t)).xy*2.-1.; }
// on all three axes, for anything that is not flat ground: colour detail, and how the relief leans the surface
vec3 tri(float t,vec3 p,vec3 w){ return rel(t,p.zy)*w.x+rel(t,p.xz)*w.y+rel(t,p.xy)*w.z; }
vec3 triN(float t,vec3 p,vec3 w){ vec2 a=bump2(t,p.zy),b=bump2(t,p.xz),c=bump2(t,p.xy); return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z; }
vec3 blendW(vec3 n){ vec3 w=pow(abs(n),vec3(4.)); return w/(w.x+w.y+w.z); }
// Painted stone. grain(): the small relief; carve(): how that relief leans the surface; vein(): cracks that come and go
float grain(vec2 q){ return vn(q*4.3)*.55+vn(q*11.7+3.1)*.30+vn(q*29.+7.7)*.15; }
vec2 carve(vec2 q){ float h=grain(q); return vec2(h-grain(q+vec2(.035,0.)),h-grain(q+vec2(0.,.035)))*3.4; }
float vein(vec2 q){ vec2 p=q+vec2(vn(q*2.7),vn(q*2.7+9.))*.55; float a=abs(vn(p*1.15+4.)-.5),w=.010+.016*vn(q*6.); return (1.-smoothstep(w*.4,w+fwidth(a)*1.2,a))*smoothstep(.50,.62,vn(q*.55+21.)); }
#endif
#ifdef PHOTO
varying vec3 vP; uniform float uPhoto,uPSoft,uPWeap,uPOn; uniform sampler2D uPCloth,uPLeather,uPMetal,uPSkin,uPHair;
// one flat look at a surface map: adds how the relief leans the surface (frame taken from the screen, so it follows the skinned body) and returns its grain
float flat_(sampler2D t,vec2 q,vec3 n,float w,inout vec3 lean){
  vec3 m=texture(t,q).xyz; vec2 a=dFdx(q),b=dFdy(q); vec3 r1=cross(dFdy(vW),n),r2=cross(n,dFdx(vW)); vec3 T=r1*a.x+r2*b.x,B=r1*a.y+r2*b.y; float l=max(dot(T,T),dot(B,B));
  if(l>1e-20){ T*=inversesqrt(l); B*=inversesqrt(l); float s=sign(dot(dFdx(vW),r1)); lean+=(T*(m.x*2.-1.)+B*(m.y*2.-1.))*s*w; }
  return (m.z-.5)*w; }
// all three ways round the rest pose, so the grain is fixed to the body
float wrap_(sampler2D t,vec3 p,vec3 w,float k,vec3 n,inout vec3 lean){ return flat_(t,p.zy*k,n,w.x,lean)+flat_(t,p.xz*k,n,w.y,lean)+flat_(t,p.xy*k,n,w.z,lean); }
#endif
float line(float x,float w){return 1.-smoothstep(w*.5,w*.5+fwidth(x)*1.2+1e-4,abs(x));}
#ifdef CHAR
// The artist's own folds, unrolled round torso / legs / sleeves by forge/trace.py. x = shadow shape, y = ink.
vec2 strip(float row,float u,float v){ if(v<.004||v>.996)return vec2(0.); return textureLod(uFolds,vec2(u,(row+v)/5.),0.).xy; }
// Leather work: r = drawn shadow, g = ink, b = light. Rows: torso, legs (mirrored), unused, skirt panel, sleeves
vec3 hide(float mt){ if(mt==20.)return vec3(0.); float T=6.2831853,x=vR.x,s=x<0.?-1.:1.,row,u,v; float px=length(fwidth(vR));
  if(mt==19.){ row=3.; u=vFo.x; v=vFo.y; px=max(fwidth(u)*2048.,fwidth(v)*768.)/1500.; }
  else if(mt==18.){ float t=clamp((.92-vR.y)/.805,0.,1.); row=1.; u=atan(abs(x)-mix(.094,.055,t),vR.z-mix(.006,-.032,t))/T+.5; v=(1.-vR.y)/.92; }
  else if(abs(x)>uSho+.012){ row=4.; u=atan(vR.z,1.400-vR.y)/T+.5; v=(abs(x)-uSho)/.56; }
  else { row=0.; u=atan(x,vR.z)/T+.5; v=(1.52-vR.y)/.66; }
  if(v<.006||v>.994)return vec3(0.); return textureLod(uFolds,vec2(u,(row+v)/5.),clamp(log2(px*1500.),0.,3.)).xyz; }
vec2 folds(float mt){ float T=6.2831853;
  if(mt==13.)return strip(3.,vFo.x,vFo.y);
  float x=vR.x,s=x<0.?-1.:1.;
  if(mt==12.){ float t=clamp((.92-vR.y)/.805,0.,1.); return strip(s<0.?1.:2.,atan(x-s*mix(.094,.055,t),vR.z-mix(.006,-.032,t))/T+.5,(1.-vR.y)/.92); }
  if(abs(x)>uSho+.005)return strip(4.,atan(vR.z,1.405-vR.y)/T+.5,(abs(x)-uSho)/.34);
  return strip(0.,atan(x,vR.z)/T+.5,(1.52-vR.y)/.66); }
// Cronos body markings, evaluated in rest-pose space so they stay razor sharp at any resolution.
float tattoo(vec3 p){
  float s=sign(p.x),x=abs(p.x),m=0.; vec3 q=vec3(x,p.y,p.z);
  if(p.y>1.545){ // face: nose bar + concentric arcs round each eye
    float fr=step(.0,p.z),ey=p.y-1.627; m=max(m,step(x,.0135-.006*smoothstep(1.66,1.60,p.y))*step(1.605,p.y)*fr);
    vec2 e=vec2(x-.047,ey>0.?ey*.72:ey*.95); float r=length(e); float ar=fract((r-.030)/.0185); m=max(m,step(.52,ar)*step(.031,r)*step(r,.115)*step(.0195,x)*step(1.572,p.y)*step(-.045,p.z));
    return m; }
  if(x>.292&&p.y>1.2){ // arms (T-pose rest): stepped bands that wrap round each segment
    float t=x-.292,up=step(1.42,p.y),z=step(0.,p.z)*.03+up*.024; float tt=t+z;
    m=max(m,step(.10,tt)*step(tt,.126)); m=max(m,step(.158,tt)*step(tt,.184)); m=max(m,step(abs(p.y-1.436),.011)*step(.03,t)*step(t,.128)*step(0.,p.z));
    m=max(m,step(.265,t)*step(t,.29)); m=max(m,step(.345,t+z*.5)*step(t+z*.5,.37)); m=max(m,step(.40,t)*step(t,.418)); return m; }
  // torso: centre line, chest brackets, rib and waist stripes
  if(p.y>1.485){ m=step(.42,fract((p.y-1.48)*36.)); return m; }
  m=max(m,step(x,.016-.010*step(p.y,1.17))*step(1.10,p.y));
  float c=p.y+x*.10,ch=step(.0,p.z);
  m=max(m,ch*step(abs(x-.058),.0085)*step(1.335,p.y)*step(p.y,1.425)); m=max(m,ch*step(abs(p.y-1.418),.0085)*step(.05,x)*step(x,.125));
  m=max(m,step(abs(p.y+x*.12-1.392),.0085)*step(.058,x)*step(x,.17)); m=max(m,step(abs(p.y+x*.10-1.358),.0085)*step(.058,x)*step(x,.2));
  m=max(m,step(abs(p.y-x*.16-1.285),.0085)*step(.09,x));
  m=max(m,step(1.205,c)*step(c,1.224)*step(.092,x)); m=max(m,step(1.135,c)*step(c,1.155)*step(.082,x)); m=max(m,step(1.065,c)*step(c,1.085)*step(.09,x));
  if(p.z<0.){ m=max(m,step(abs(x-.06),.012)*step(1.0,p.y)); }
  return m; }
float tattooAA(vec3 p){ vec3 a=dFdx(p)*.33,b=dFdy(p)*.33; vec3 o0=a*.4+b,o1=a-b*.4; float m=0.; for(int i=0;i<uFour;i++){ vec3 o=i<2?o0:o1; m+=tattoo(i==0||i==2?p+o:p-o); } return .25*m; }
float ell(vec2 p,vec2 c,vec2 r,float w){ return 1.-smoothstep(w*.5,w*.5+.0012,abs(length((p-c)/r)-1.)*min(r.x,r.y)); }
// inked anatomy for the bare torso
float muscle(vec3 p){
  float x=abs(p.x),m=0.; if(p.z<.0||x>.24)return 0.; vec2 q=vec2(x,p.y);
  m=max(m,ell(q,vec2(.104,1.345),vec2(.104,.07),.0046)*step(q.y,1.335)*step(.018,x));
  m=max(m,(1.-smoothstep(.0012,.0028,x))*step(p.y,1.30)*step(1.0,p.y));
  for(int i=0;i<3;i++){ float y=1.225-float(i)*.062; m=max(m,(1.-smoothstep(.001,.0026,abs(q.y-y-.10*abs(x-.034))))*step(.008,x)*step(x,.062)); }
  m=max(m,(1.-smoothstep(.001,.0028,abs(x-.074-.03*smoothstep(1.1,1.25,p.y))))*step(1.06,p.y)*step(p.y,1.27));
  m=max(m,(1.-smoothstep(.001,.0028,abs(q.y-1.425-.12*(x-.04))))*step(.03,x)*step(x,.15));
  return m; }
// One brush stroke from A to B (metres on the surface): x = shadow shape on one side, y = tapering ink line.
vec2 stk(vec2 p,vec2 A,vec2 B,float bow,float w,float aa){
  vec2 d=B-A; float L=length(d); d/=L; vec2 q=p-A; float t=dot(q,d)/L; if(t<0.||t>1.)return vec2(0.);
  float n=d.x*q.y-d.y*q.x-bow*4.*t*(1.-t),s=sign(bow); n*=s; float th=w*smoothstep(0.,.10,t)*(1.-.88*t); float sw=w*4.2*smoothstep(0.,.25,t)*(1.-t);
  return vec2(smoothstep(-aa,aa,n)*(1.-smoothstep(sw-aa,sw+aa,n))*step(.0008,sw),(1.-smoothstep(th*.5,th*.5+aa,abs(n)))*smoothstep(1.,.93,t)); }
// drawn anatomy of arms and neck, all fighters
const vec4 ANA[13]=vec4[13](vec4(-0.01,0.035,0.118,0.135),vec4(0.118,0.135,0.050,0.192),vec4(0.112,0.066,0.226,0.078),vec4(0.128,0.150,0.222,0.128),vec4(0.222,0.080,0.244,0.128),vec4(0.215,0.158,0.360,0.108),vec4(0.285,0.060,0.400,0.082),vec4(0.405,0.088,0.462,0.092),vec4(0.105,0.082,0.198,0.118),vec4(0.120,0.160,0.198,0.122),vec4(0.236,0.078,0.262,0.120),vec4(0.262,0.128,0.400,0.104),vec4(0.058,1.560,0.014,1.478));
const vec2 ANW[13]=vec2[13](vec2(0.018,0.0052),vec2(0.012,0.0046),vec2(0.014,0.0050),vec2(-0.010,0.0040),vec2(0.008,0.0044),vec2(-0.014,0.0046),vec2(-0.010,0.0040),vec2(0.002,0.0034),vec2(0.014,0.0048),vec2(-0.010,0.0042),vec2(0.009,0.0048),vec2(-0.012,0.0044),vec2(-0.004,0.0040)); // bow, width
// shoulder cap 0-1; front of the arm 2-7 (biceps, crook, forearm bundle, tendon); back 8-11 (triceps horseshoe, elbow bone, forearm); neck 12
vec2 anatomy(){
  float x=abs(vR.x),aa=0.; vec2 f=vec2(0.),p=vec2(0.); int from=0,to=0,skip=0;
  if(x>uSho-.06&&vR.y>1.2){ // p.x: 0 shoulder, .25 elbow, then metres down the forearm. p.y: 0 under the arm, .1 facing front or back, .2 on top
    float b=abs(atan(vR.z-uElbZ,-(vR.y-1.405)))*.065,u=x-uSho,el=uElb.x-uSho; p=vec2(x<uElb.x?u/el*.25:.25+x-uElb.x,b); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4;
    if(vR.z>uElbZ)to=8; else { to=6; skip=6; } } // the back of the arm: the shoulder cap, then jump over the front strokes
  else if(vR.y>1.44&&vR.y<1.57&&vR.z>.0){ p=vec2(x,vR.y); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4; from=12; to=13; }
  for(int i=from;i<to;i++){ int k=skip>0&&i>1?i+skip:i; f=max(f,stk(p,ANA[k].xy,ANA[k].zw,ANW[k].x,ANW[k].y,aa)); }
  return f; }
// The folds an animator draws on clothes, in metres on the rest pose: a wedge of shadow, wide at the seam that pulls (A) and dying at B, with a pen line along its upper edge.
uniform float uAnime,uAnimeHead;
// torso 0-5 (from the armpit, to the waist, across the belly); sleeve 6-9 (shoulder, inside of the elbow, forearm); leg 10-16 (hip, knee, ankle). x y = A, z w = B
const vec4 GARB[17]=vec4[17](vec4(.170,1.345,.058,1.265),vec4(.158,1.292,.085,1.225),vec4(.152,1.135,.030,1.172),vec4(.148,1.078,.052,1.062),vec4(.190,1.262,.118,1.215),vec4(.150,1.215,.092,1.150),
  vec4(.012,.105,.135,.150),vec4(.232,.055,.208,.170),vec4(.272,.170,.322,.080),vec4(.405,.075,.350,.150),
  vec4(-.085,.905,.030,.775),vec4(.095,.880,.010,.815),vec4(-.095,.545,.050,.470),vec4(.090,.470,-.015,.425),vec4(-.060,.405,.045,.360),vec4(-.090,.205,.055,.160),vec4(.085,.150,-.020,.118));
const float GARW[17]=float[17](.040,.026,.034,.022,.022,.020, .040,.036,.030,.024, .050,.030,.046,.032,.022,.034,.024);
vec2 wedge(vec2 p,vec2 A,vec2 B,float w,float aa){
  vec2 d=B-A; float L=length(d); d/=L; vec2 q=p-A; float t=dot(q,d)/L; if(t<0.||t>1.)return vec2(0.);
  float n=(d.x*q.y-d.y*q.x)*(d.x>=0.?1.:-1.); float k=1.-t,up=w*.10*k,dn=w*.90*k; // n grows upwards
  float sh=(1.-smoothstep(up-aa,up+aa,n))*smoothstep(-dn-aa,-dn+aa,n)*smoothstep(0.,.08,t);
  float th=.0034*smoothstep(0.,.15,t)*(1.-.8*t); return vec2(sh,(1.-smoothstep(th*.5,th*.5+aa,abs(n-up)))*smoothstep(0.,.10,t)); }
vec2 garb(){
  float x=abs(vR.x),y=vR.y,aa; vec2 p,f=vec2(0.); int from,to;
  if(x>uSho+.01&&y>1.2){ p=vec2(x-uSho,abs(atan(vR.z-uElbZ,-(y-1.405)))*.065); from=6; to=10; }
  else if(y>.95){ if(y>1.5)return f; p=vec2(x+(vR.x<0.?.012:0.),y+(vR.x<0.?.028:-.004)); from=vR.z<0.?2:0; to=6; } // nor do the two sides: mirrored, they read as a stamp
  else { float t=clamp((.92-y)/.805,0.,1.); float a=atan(x-mix(.094,.055,t),vR.z-mix(.006,-.032,t)); p=vec2(a*.062+(vR.x<0.?.012:-.008),y+(vR.x<0.?.014:0.)); from=10; to=17; } // the two legs never crease alike
  aa=max(fwidth(vR.x)+fwidth(vR.z),fwidth(y))*.6+2e-4;
  for(int i=from;i<to;i++)f=max(f,wedge(p,GARB[i].xy,GARB[i].zw,GARW[i],aa));
  return f; }
#endif
void main(){
  vec3 N=normalize(vN),Vd=normalize(cameraPosition-vW); vec3 base=vC; float spec=0.,emi=0.,line_=0.; vec3 emc=vec3(0.);
  #ifdef SEE
    { vec3 r=vW-cameraPosition,f=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); float a=dot(r,f),k=max(smoothstep(8.5,5.5,a)*smoothstep(3.2,1.8,length(r-f*a)),smoothstep(3.6,2.4,length(r))); if(k>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<k)discard; } // leaves between the camera and the hero
  #endif
  if(uDissolve>0.){ float n=fbm(vR.xy*14.+vR.z*9.)*.75+ (vR.y*.18); float e=n-uDissolve*1.35+.2; if(e<0.)discard; if(e<.06){emi=1.;emc=mix(vec3(6.,.6,1.2),vec3(3.,1.6,.7),e*16.);} }
  #ifdef MAP
    vec4 mt_=texture2D(uMap,vUv); if(mt_.a<.5)discard; base*=mt_.rgb;
  #endif
  #ifdef CHAR
    if(uTint.a>0.)base=mix(base,uTint.rgb*(dot(base,vec3(.4,.45,.15))*1.7+.05),uTint.a); // the open world: the same body, another creature
  #endif
  #ifdef GLOW
    if(uEdgeK<.02)discard; gl_FragColor=vec4(uEdge*(1.5+.35*sin(uTime*31.+vW.y*9.))*(.4+.6*uEdgeK),0.); return; // alpha 0: post.js reads it as energy
  #endif
  #ifdef OUTLINE
    vec3 oc=mix(base*.10,uInk,.55);
    #ifdef CHAR
      oc=mix(base*base*.16+base*.03,uInk,.38); if(mod(floor(vMat+.5),10.)<2.5&&vMat<2.5&&vMat>.5)oc=mix(vec3(.12,.022,.012),uInk,vMat>1.5?.7:.25); // skin is drawn in red-brown, the rest in its own darkest colour
      #ifdef REAL
        oc*=.6;
      #endif
    #endif
    oc=mix(oc,uFlashCol*2.,uFlash*.8); if(emi>0.)oc=emc; gl_FragColor=vec4(fogIt(oc),WHO); return;
  #else
  float mt=floor(vMat+.5),drawn=0.; vec3 hd_=vec3(0.); float ndlBias=0.; vec3 Ns=N;
  #ifdef CARD
    if(vUv.x>=0.){ vec4 ph=texture(uCards,vUv); vec2 tp=fwidth(vUv)*vec2(1024.,1536.); float lod=max(0.,log2(max(tp.x,tp.y))); if(ph.a*(1.+lod*.22)<.45||uTexOn<.5)discard; base=ph.rgb*vC; } // thin leaves do not vanish far off
  #endif
  #ifdef CHAR
    if(!gl_FrontFacing)Ns=-N;
    #ifdef FACE
      vec4 ft=texture2D(uFaceTex,vUv); if(ft.a<.45)discard; base=ft.rgb;
    #endif
    bool bare=mt==1.||mt==2.,tight=mt==16.; // bare skin, and skin-tight cloth with the muscles underneath drawn on it
    if(bare||tight){
      if(mt==2.)base=mix(base,vec3(.035,.07,.22),tattooAA(vR));
      #ifndef FACE
      float mk=tight?.7:uInkBody; if(mk>0.)line_=max(line_,muscle(vR)*mk);
      vec2 an_=anatomy(); ndlBias=(tight?-.8:-1.5)*an_.x; line_=max(line_,an_.y*(tight?.7:1.));
      #ifdef REAL
        ndlBias=(tight?-1.3:-2.4)*an_.x; line_*=.6; // muscle is shade more than ink
      #endif
      #endif
    } else if(mt>10.5&&mt<14.){ // traced folds: a few chosen shapes, the light only decides the big planes
      vec2 fd=folds(mt); float w=fwidth(fd.x)*.7+.02; drawn=smoothstep(.5-w,.5+w,fd.x); line_=max(line_,smoothstep(.35,.6,fd.y)*.85); ndlBias=.16+min(0.,vFo.z)*.25;
    } else if(mt==10.){ // sewn cloth: shadow shapes and crease ink were baked from the simulated folds
      ndlBias=vFo.z*1.15; line_=max(line_,smoothstep(.42,.62,vFo.w)*.72);
    } else if(mt>16.5&&mt<20.5){ // black leather: painted seams, creases and worn edges (forge/kit/leather.js) over three flat tones
      hd_=hide(mt); float w=fwidth(hd_.x)*.7+.03; drawn=smoothstep(.45-w,.45+w,hd_.x); line_=max(line_,smoothstep(.22,.60,hd_.y)*.95*uInkK); ndlBias=vFo.z*.7;
      float hl=dot(Ns,normalize(uKey+Vd))-vFo.z*.10+(vn(vec2(vRN.x*5.+vR.y*9.,vRN.z*5.+vR.x*6.))-.5)*.10,e=fwidth(hl)+.008; spec=smoothstep(.955-e,.955+e,hl)+.45*smoothstep(.86-e,.86+e,hl);
    } else if(mt==3.&&vFo.w>.6&&vFo.w<.9){ // hair copied from the character sheets (forge/kit/sheet.js): flat like the drawing, its streaks are painted geometry
      ndlBias=0.;
    } else if(mt==3.&&vFo.w>.5){ // hair in big locks (flames() in forge/kit/hair.js): each has its own tone, one crescent of light and two strands
      float id=h11(floor(vFo.x)+3.),f=fract(vFo.x),u=abs(f-.5)*2.,t=vFo.y,e=fwidth(t)+.006; ndlBias=(id-.5)*.26-.12*u*u;
      vec2 sl=abs(vec2(f)-vec2(.34,.62)-(id-.5)*.12); float lw=.030*(1.-t)*smoothstep(.16,.45,t),le=fwidth(f)*.8+.002; line_=max(line_,(1.-smoothstep(lw,lw+le,min(sl.x,sl.y)))*step(.16,t)*.42);
      if(uGloss>0.){ float c=.34+.10*id+.13*u*u,h=.060*(1.-u*u*1.15); spec=smoothstep(-e,e,h-abs(t-c))*smoothstep(.62,.68,dot(Ns,normalize(uKey+Vd+vec3(0.,.5,0.))))*.8; }
    } else if(mt==3.){ // hair: anisotropic band
      float st=vFo.x; float n1=vn(vec2(st*26.,vFo.y*1.5)); ndlBias=(vn(vec2(st*9.,vFo.y*1.2+3.))-.5)*.30; // strands: the shadow edge breaks up into points
      float q_=abs(fract(st*.9+.5)-.5),e_=fwidth(st)*.9; line_=max(line_,(1.-smoothstep(.012,.012+e_,q_))*smoothstep(.12,.3,vFo.y)*(1.-smoothstep(.75,.95,vFo.y))*.30); // a few thin strand lines
      if(uGloss>0.){ float tooth=abs(fract(st*2.5)-.5)*2.,lo=.28+.15*tooth,hi=.50-.10*tooth,e=fwidth(vFo.y)+.006; spec=smoothstep(lo-e,lo+e,vFo.y)*(1.-smoothstep(hi-e,hi+e,vFo.y))*smoothstep(.66,.72,dot(Ns,normalize(uKey+Vd+vec3(0.,.5,0.)))); spec=max(spec,smoothstep(.72,.78,vn(vec2(st*13.+7.,vFo.y*1.1)))*smoothstep(.12,.2,vFo.y)*(1.-smoothstep(.80,.96,vFo.y))*.42); } // one toothed shine per lock
    } else if(mt==4.){ // metal
      float s=dot(reflect(-Vd,Ns),uKey); spec=step(.55,s)*.6+step(-.05,s)*.12; 
    } else if(mt==6.){ // wraps / bandage
      float s=vR.y*46.+vR.x*9.+sin(vR.z*20.)*.8; line_=line(fract(s)-.5,.12)*.75;
    } else if(mt==7.){ emi=1.; emc=base*3.; }
    if(mt<9.5||mt==14.||mt==16.)ndlBias+=mt==3.?.12+vFo.z*1.9:vFo.z*.8; // baked contact shadow
  #else
    float wet=0.;
    #ifdef WILD
    { vec2 q=vW.xz; float n=fbm(q*.09),m=vn(q*1.3),k=vn(q*.45+7.),up=N.y+(m-.5)*.07; float rock=1.-smoothstep(.71,.75,up),sn=step(.5,vLay.y+(n-.5)*.55+(m-.5)*.10-rock*.45),rd=1.-smoothstep(-.35,.35,vLay.x+(k-.5)*2.6+(m-.5)*.7);
      // grass, trodden earth, rock and snow, each from its photograph; they meet along the grain of the pictures
      vec3 pw=vec3(vW.x,vW.y-uShift,vW.z),bw=blendW(N); vec2 ug=q*.34,ug2=mat2(.8,.6,-.6,.8)*q*.071;
      float far_=smoothstep(50.,230.,length(vW-cameraPosition))*.85; vec3 gr=mix(rel(P_GRASS,ug),vec3(1.),far_),gr2=rel(P_GRASS,ug2),dt=rel(P_DIRT,q*.29),rk=tri(P_ROCK,pw*.16,bw)*mix(vec3(1.),tri(P_ROCK,pw*.033,bw),.75);
      float gl=dot(gr,vec3(.33)),dl=dot(dt,vec3(.33)),rl=dot(rk,vec3(.33));
      rock=1.-smoothstep(.66,.80,up+(rl-1.)*.10); rd=1.-smoothstep(-.8,.8,vLay.x+(k-.5)*2.6+(m-.5)*.7+(gl-dl)*1.1);
      float bare=max(rd,smoothstep(.58,.74,vn(q*.11+31.)+(dl-gl)*.25)*.75); // the road, and patches where the grass gave up
      vec3 green=base*mix(vec3(gl),gr,.75)*mix(vec3(1.),gr2,.55)*(.80+.40*n);
      vec3 soil=mix(vec3(.175,.130,.092),base*.8,.25)*dt*mix(vec3(1.),gr2,.35);
      float sd=clamp(vLay.z-1.,0.,1.),cb=smoothstep(.25,.6,clamp(vLay.z-2.,0.,1.)+(k-.5)*.5),st_=clamp(vLay.w-1.,0.,1.); green=mix(green,base*rel(P_SAND,q*.21)*mix(vec3(1.),rel(P_SAND,q*.043),.5)*(.86+.28*n),sd); soil=mix(soil,base*.74*dt,sd); bare=mix(bare,rd,sd); // sand and ash: no grass in it
      vec3 stone=mix(vec3(.175,.165,.170),base*.8,sd*.7)*rk*(.82+.36*vn(vec2(dot(q,vec2(.11,.09)),(vW.y-uShift)*.55+n*3.)));
      if(st_>.01){ bool sx=abs(N.x)>abs(N.z); vec2 bq=vec2(sx?pw.z:pw.x,pw.y+(n-.5)*5.); stone=mix(stone,mix(stone,base,.72)*rel(P_STRATA,bq*.066)*mix(vec3(1.),rel(P_STRATA,bq*.017+.3),.8),st_*step(abs(N.y),.8)); } // beds of rock, one on the other
      stone=mix(stone,green*.8*mix(vec3(1.),rel(P_MOSS,q*.31),.7),smoothstep(.55,.80,up+(gl-1.)*.3)*rock*.8); // moss creeps up the gentler faces
      base=mix(mix(green,soil,bare),stone,rock); if(cb>.01){ base=mix(base,mix(vec3(.30,.285,.27),base,.25)*rel(P_COBBLE,q*.23)*mix(vec3(1.),gr2,.3)*(.8+.4*n),cb*(1.-rock)); } mt=30.;
      vec2 ng=mix(bump2(P_GRASS,ug),bump2(P_DIRT,q*.29),bare); ng=mix(ng,bump2(P_SAND,q*.21),sd*(1.-bare)); if(cb>.01)ng=mix(ng,bump2(P_COBBLE,q*.23)*1.2,cb); Ns=normalize(N+mix(vec3(ng.x,0.,ng.y)*.9,triN(P_ROCK,pw*.16,bw)*1.3+triN(P_ROCK,pw*.033,bw),rock));
      if(sn>.5){ mt=21.; base=mix(vec3(.72,.80,.92),vec3(.47,.50,.60),rd*.55)*mix(vec3(1.),gr,.12); } }
    #endif
    #ifndef WILD
    if(uReal>.5&&uTexOn>.5&&mt!=7.&&mt!=23.){ // wood and stone that are not the ground
      vec3 op=vR; vec3 sp=vec3(vW.x,vW.y-uShift,vW.z),sw=blendW(N); vec3 base0=base,Ns0=Ns;
      if(mt==22.){ vec2 bq=vec2((op.x+op.z)*.9,op.y*.38); vec3 bk=rel(P_BARK,bq); base*=mix(vec3(dot(bk,vec3(.33))),bk,.6); vec2 bn=bump2(P_BARK,bq); Ns=normalize(Ns+vec3(bn.x,bn.y*.4,-bn.x)*.9); }
      else if(mt==21.){ base*=mix(1.,dot(tri(P_DIRT,sp*.22,sw),vec3(.33)),.14); Ns=normalize(Ns+triN(P_DIRT,sp*.22,sw)*.3); } // snow: its own grain, faintly
      else if(mt==25.){ vec3 st=tri(P_ROCK,sp*.055,sw)*mix(vec3(1.),tri(P_ROCK,sp*.013,sw),.8); base*=mix(vec3(1.),vec3(dot(st,vec3(.33))),.8); Ns=normalize(Ns+triN(P_ROCK,sp*.055,sw)*.9+triN(P_ROCK,sp*.013,sw)*1.1); } // the mountains far off
      else if(mt==9.){ base*=mix(vec3(1.),tri(P_DIRT,sp*.3,sw),.75); Ns=normalize(Ns+triN(P_DIRT,sp*.3,sw)*.8); } // bare earth
      else if(mt>26.5&&mt<36.){ // what is built or laid, each of its own stuff: 27 plaster, 28 brick, 29 cobbles, 31 thatch, 32 shingles, 33 mossy stone, 34 bedded rock, 35 sand
        bool side=abs(N.x)>abs(N.z),flat_=abs(N.y)>.93; vec3 T=side&&!flat_?vec3(0.,0.,1.):vec3(1.,0.,0.); vec2 bq=flat_?sp.xz:vec2(side?sp.z:sp.x,sp.y/max(sqrt(1.-N.y*N.y),.3)); // up a slope the courses keep their height
        float L=mt==27.?P_PLASTER:mt==28.?P_BRICK:mt==29.?P_COBBLE:mt==31.?P_THATCH:mt==32.?P_SHINGLE:mt==33.?P_MOSS:mt==34.?P_STRATA:P_SAND; bq*=mt==27.?.155:mt==28.?.42:mt==29.?.24:mt==31.?.40:mt==32.?.30:mt==33.?.36:mt==34.?.12:.20;
        if(flat_&&(mt==31.||mt==32.||mt==34.))L=P_ROCK; vec3 pic=rel(L,bq); vec2 bn=bump2(L,bq); float pl=dot(pic,vec3(.33)),k=uScene>.5&&N.y>.7&&uWild<.5?.45:1.;
        base*=mix(vec3(1.),mix(vec3(pl),pic,mt==33.||mt==29.||mt==27.?.85:.5),k*.95); base*=mix(1.,dot(rel(P_ROCK,sp.xz*.05+sp.y*.04),vec3(.33)),.28); Ns=normalize(Ns+(T*bn.x+(flat_?vec3(0.,0.,bn.y):vec3(0.,bn.y,0.)))*k); mt=0.; }
      else if(mt==26.||mt<2.5&&(mt<1.5||(uWild>.5&&N.y<.93))&&!(mt==2.&&N.y<.35&&vC.g>vC.r*1.12)){ // what was built: tiles on the slopes, boards where the colour is that of wood, cut stone elsewhere
        bool side=abs(N.x)>abs(N.z),flat_=abs(N.y)>.93; vec2 bq=flat_?sp.xz:side?sp.zy:sp.xy; /* 26: cut stone whatever its colour, for sandstone and limestone that would pass for boards */ vec3 T=side&&!flat_?vec3(0.,0.,1.):vec3(1.,0.,0.); vec3 pic; vec2 bn; float k=.8;
        if(mt!=26.&&N.y>.35&&!flat_){ bq*=vec2(.42,.55); pic=rel(P_TILES,bq); bn=bump2(P_TILES,bq); }
        else if(mt!=26.&&vC.r>vC.b*(uScene>.5&&N.y<.7?2.4:1.22)){ bq*=.55; // painted: a warm pale wall is stone, not boards (floors stay as they were)
          pic=rel(P_WOOD,bq); bn=bump2(P_WOOD,bq); }
        else { bool big=mt==26.; bq*=big?.15:.36; pic=rel(P_BLOCKS,bq); bn=bump2(P_BLOCKS,bq)*(big?.7:1.); k=big?.5:.65; }
        if(uScene>.5&&N.y>.7){ k*=.35; bn*=.4; } // the floor of the fight stays calm: the painting barely shows on it
        base*=mix(vec3(1.),mix(vec3(dot(pic,vec3(.33))),pic,.4),k)*mix(1.,dot(rel(P_ROCK,sp.xz*.07+sp.y*.05),vec3(.33)),.35); Ns=normalize(Ns+(T*bn.x+(flat_?vec3(0.,0.,bn.y):vec3(0.,bn.y,0.)))*1.1); if(mt==26.)mt=0.;
        if(uScene>.5){ float pl=dot(pic,vec3(.33)); base*=mix(1.,clamp(pl,.55,1.35),.45); line_=max(line_,(1.-smoothstep(.34,uScene>1.5?.58:.52,pl))*(uScene>1.5?.75:.45)*step(abs(N.y),.6)); } } // the painted joints and cracks, inked
      else { vec3 st=tri(P_ROCK,sp*.42,sw)*mix(vec3(1.),tri(P_ROCK,sp*.09,sw),.6)*mix(vec3(1.),tri(P_ROCK,sp*.024,sw),.75);
        if(mt==24.){ base=mix(vec3(.19,.18,.175),vC*1.6,.5)*st; base=mix(base,vec3(.075,.105,.035)*tri(P_GRASS,sp*.6,sw),smoothstep(.45,.75,N.y+(st.g-1.)*.5)*.85); }
        else base*=mix(vec3(1.),st,.75);
        if(uScene>.5){ float pl=dot(rel(P_ROCK,(abs(N.y)>.6?sp.xz:abs(N.x)>abs(N.z)?sp.zy:sp.xy)*.34),vec3(.33)); line_=max(line_,(1.-smoothstep(.24,uScene>1.5?.40:.36,pl))*(uScene>1.5?.4:.25)*step(abs(N.y),.6)); }
        Ns=normalize(Ns+triN(P_ROCK,sp*.42,sw)*(mt==24.?1.2:.6)+triN(P_ROCK,sp*.024,sw)*.7); }
      if(uWild<.5&&N.y>.8&&mt!=25.&&mt!=21.){ base=mix(base0,base,.45); Ns=normalize(mix(Ns0,Ns,.45)); } // the floor of a fight stays quiet under the blows
      else if(uWild<.5&&mt!=25.){ base=mix(base0,base,.7); Ns=normalize(mix(Ns0,Ns,.75)); } // walls and things of a stage: a step under the open world's
    }
    #endif
    if((mt==0.||mt==1.)&&vMat<26.5&&(uReal<.5||uTexOn<.5||(uWild<.5&&N.y>.8))){ // (the floor of a fight keeps its drawn joints) // masonry: triplanar brick with chips + grime
      vec3 an=abs(N),pW=vec3(vW.x,vW.y-uShift,vW.z); vec2 q=an.y>.6?pW.xz:(an.x>an.z?pW.zy:pW.xy); if(mt==1.)q=vR.xy*3.1+vInst*37.;
      vec2 b=q*vec2(.85,1.75); float row=floor(b.y); b.x+=.5*mod(row,2.)+.13*h11(row); vec2 id=floor(b); vec2 f=fract(b); float r=h21(id);
      float g=min(min(f.x,1.-f.x)/.85,min(f.y,1.-f.y)/1.75); float n=fbm(q*1.6);
      float fade=1.-smoothstep(25.,70.,length(vW-cameraPosition)); 
      if(mt==0.){ line_=(1.-smoothstep(.022,.022+fwidth(b.y)*1.3+.012,g+ (n-.5)*.035))*.8*fade*step(.32,r+n*.5); base*=.72+.42*r; }
      base*=.62+.75*n; base=mix(base,base*vec3(.6,.62,.7),smoothstep(3.,0.,vW.y)*.5); ndlBias=(n-.5)*.5+(r-.5)*.25;
      base*=1.+.16*(smoothstep(.50,.53,vn(q*vec2(1.1,3.7)+n*2.))-.5); // dry brush
      if(mt==1.)base*=.75+.5*vInst;
      if(uFine>.5&&fade>.02){ // relief, one hue per stone, worn edges that catch the light, cracks and soot
        vec2 g2=carve(q)*fade; Ns=normalize(N+(an.y>.6?vec3(g2.x,0.,g2.y):an.x>an.z?vec3(0.,g2.y,g2.x):vec3(g2.x,g2.y,0.))*.55);
        base*=mix(vec3(1.),mix(vec3(1.13,1.0,.84),vec3(.84,.94,1.13),h21(id+3.7)),.75*fade); float gr=grain(q*.9+5.); base*=1.+(step(.60,gr)*.16-step(gr,.36)*.20)*fade;
        if(mt==0.){ float up_=smoothstep(.13,.06,1.-f.y)*step(.03,1.-f.y),dn=smoothstep(.16,.05,f.y); base*=1.+(up_*.34*step(.35,n)-dn*.26)*fade*(1.-line_); }
        float vv=vein(q*.8+(mt==1.?vInst*9.:0.))*fade; line_=max(line_,vv*.75); }
    } else if(mt==8.){ // courtyard floor
      vec2 q=vW.xz; float rr=length(q); vec2 b=q*vec2(1.15,.8); float row=floor(b.y); b.x+=.5*mod(row,2.)+.3*h11(row); vec2 id=floor(b),f=fract(b)-.5; float r=h21(id),fw=length(fwidth(q));
      vec2 c=abs(f)-vec2(.47,.46)+.10; float d=length(max(c,0.))-.10+(vn(q*7.)-.5)*.05; float n=fbm(q*.7),n2=fbm(q*3.1+4.);
      float fade=1.-smoothstep(12.,42.,length(vW-cameraPosition)); line_=smoothstep(-.035,.0+fw,d)*.85*fade;
      base*=(.68+.5*r)*(.55+.85*n); base*=.85+.3*n2; ndlBias=(r-.5)*.18+(n2-.5)*.3;
      vec2 cv=vec2(0.); if(uFine>.5&&fade>.02){ cv=carve(q*.8)*fade; base*=mix(vec3(1.),mix(vec3(1.14,1.0,.82),vec3(.84,.93,1.12),h21(id+3.7)),.62*fade); float gr=grain(q*.7+5.); base*=1.+(step(.60,gr)*.13-step(gr,.37)*.17)*fade;
        vec2 ed=smoothstep(.36,.43,abs(f))*sign(f); base*=1.+dot(ed,uSunDir.xz)*.30*fade*(1.-line_); line_=max(line_,vein(q*.55)*.8*fade); base*=1.-.35*step(.80,vn(q*23.))*step(.55,vn(q*1.9+2.))*fade; } // each slab: its own hue, a lit and a shaded edge, cracks, grit
      Ns=normalize(N+vec3(h11(r*91.)-.5,0.,h11(r*57.)-.5)*.16+vec3(n2-.5,0.,vn(q*4.)-.5)*.10*(1.-line_)+vec3(cv.x,0.,cv.y)*.42);
      wet=smoothstep(.42,.62,fbm(q*.33+9.)); base*=1.-.38*wet;
      vec3 R=reflect(-Vd,normalize(Ns-vec3(cv.x,0.,cv.y)*.40)); float fr=pow(1.-max(dot(Vd,Ns),0.),3.);
      float gate=smoothstep(.80,.985,dot(normalize(R.xz+1e-4),normalize(vec2(0.,-27.)-q)))*smoothstep(.7,.05,R.y);
      spec=(gate*(.25+fr)*mix(.18,.75,wet)+smoothstep(.9,.96,dot(R,uSunDir))*.5*wet)*(1.-line_); base*=1.+.14*(smoothstep(.50,.53,vn(q*vec2(.8,2.6)+n*3.))-.5);
      // glowing fissures (phase shifts)
      if(uCrack>0.){ vec2 cq=q*.28; vec2 ic=floor(cq),fc=fract(cq); float d1=9.,d2=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y); vec2 pp=o+h22(ic+o)*.9-fc; float dd=dot(pp,pp); if(dd<d1){d2=d1;d1=dd;}else d2=min(d2,dd);} float e=sqrt(d2)-sqrt(d1)+(n2-.5)*.10;
        float w=.055*uCrack*smoothstep(24.,4.,rr+n*10.-8.*uCrack); float g=w>.0005?smoothstep(w,w*.4,e):0.; emi=max(emi,g); emc=mix(uCrackA,uCrackB,smoothstep(w*.5,0.,e))*(.75+.25*sin(uTime*3.+rr)); base*=1.-.6*smoothstep(w*3.,w,e); }
      // Cronos's clock dial
      if(uDial>0.){ vec2 k=q-uDialPos; float dr=length(k),an=atan(k.x,k.y)+uDialRot; float a12=abs(fract(an/6.28318*12.+.5)-.5)/12.*6.28318*dr,a60=abs(fract(an/6.28318*60.+.5)-.5)/60.*6.28318*dr;
        float g=line(dr-11.6,.10)+line(dr-10.2,.05)+line(dr-4.,.06)+line(dr-4.3,.03); g+=step(a12,.09)*step(8.6,dr)*step(dr,10.2); g+=step(a60,.03)*step(9.7,dr)*step(dr,10.2); g+=line(dr-7.2,.03);
        vec2 o=vec2(sin(floor(an/6.28318*12.+.5)/12.*6.28318),cos(floor(an/6.28318*12.+.5)/12.*6.28318)); float ca=an; vec2 lp=vec2(sin(ca),cos(ca))*dr-o*10.9; g+=line(length(lp)-.32,.05);
        g=clamp(g,0.,1.)*smoothstep(uDial*14.,uDial*14.-1.,dr); emi=max(emi,g*uDial*.9); emc=mix(emc,vec3(2.6,.55,1.5),g); }
    } else if(mt==21.){ // snow: soft drifts, a glitter that moves with the eye, and paving that shows through where the ground was walked bare
      vec2 q=vW.xz; float n=fbm(q*.42+3.),n2=fbm(q*2.1+n*2.),fl=step(abs(vW.y),.03)*step(.9,N.y),fw=length(fwidth(q)),far=1.-smoothstep(14.,46.,length(vW-cameraPosition));
      float ex=smoothstep(.585,.60+fw,n+(n2-.5)*.16)*fl*(1.-uWild); vec2 b=q*vec2(1.15,.8); float row=floor(b.y); b.x+=.5*mod(row,2.)+.3*h11(row); vec2 id=floor(b),f=fract(b)-.5; float r=h21(id); vec2 c=abs(f)-vec2(.37,.36); float d=length(max(c,0.))-.10+(vn(q*7.)-.5)*.05;
      Ns=normalize(N+(vec3(vn(q*1.1+.35),0.,vn(q*1.1+vec2(0.,.35)))-vn(q*1.1))*.75*(1.-ex)); ndlBias=(n2-.5)*.55*(1.-ex)+(r-.5)*.2*ex; base*=.90+.16*smoothstep(.45,.55,n2); base=mix(base,vec3(.115,.135,.205)*(.75+.5*r),ex*(1.-.35*smoothstep(.45,.6,n2))); line_=smoothstep(-.035,fw,d)*.8*ex*far;
      vec2 g=floor(q*26.); float s=h21(g); spec=step(.972,s)*step(.90,fract(s*91.+dot(Vd,vec3(7.,3.,5.))))*(1.-ex)*far*.8;
    } else if(mt==9.){ // bare earth: broad painted patches and dry leaves
      vec2 q=vW.xz; float n=fbm(q*.5),n2=fbm(q*2.1+7.),far_=1.-smoothstep(10.,34.,length(vW-cameraPosition)); base*=.66+.24*smoothstep(.44,.46,n)+.22*smoothstep(.50,.52,n2*.6+n*.4); ndlBias=(n2-.5)*.5;
      vec2 c=q*2.3,i=floor(c),d=fract(c)-.5-(h22(i)-.5)*.5; float a=h21(i)*6.28,k=h21(i+9.); d=mat2(cos(a),-sin(a),sin(a),cos(a))*d; base=mix(base,base*vec3(1.75,1.45,1.15),step(length(d*vec2(1.,2.4)),.11+.10*k)*step(.45,k)*far_);
      if(uFine>.5&&far_>.02){ vec2 cv=carve(q*.7)*far_; Ns=normalize(N+vec3(cv.x,0.,cv.y)*.6); float gr=grain(q*.6+5.); base*=1.+(step(.61,gr)*.16-step(gr,.36)*.18)*far_; vec2 pc=q*3.7,pi_=floor(pc),pf=fract(pc)-.5-(h22(pi_+5.)-.5)*.6; float ps=.05+.13*h21(pi_+2.),pd=length(pf),on=step(.62,h21(pi_+8.))*far_; base=mix(base,base*(pf.y+pf.x*.5>0.?1.45:.62),step(pd,ps)*on); base*=1.-.35*step(pd,ps+.05)*step(ps,pd)*on; }
    } else if(mt==7.){ emi=1.; emc=base*3.*(uWild>.5?uLamp:1.); }
    base*=1.-.72*smoothstep(-1.6,-7.,vW.y)*step(.001,uShift); // the turns of the stair below sink into the dark
  #endif
  // a painted backdrop: each surface keeps its own colour in two or three broad patches, and the small texture goes
  #if !defined(CHAR)&&!defined(WILD)
    if(uPaint>0.&&mt!=7.&&(uReal<.5||(uWild<.5&&N.y>.8))){ float k=uPaint*.78; vec3 pq=vec3(vW.x,vW.y-uShift,vW.z); float big=vn(pq.xz*.19+pq.y*.23)*.7+vn(pq.xz*.47-pq.y*.31+7.)*.3,pw=fwidth(big)+.012;
      vec3 flat_=vC*(.86+.16*smoothstep(.46-pw,.46+pw,big)+.10*smoothstep(.62-pw,.62+pw,big)); base=mix(base,flat_,k); line_*=1.-.7*k; spec*=1.-k; Ns=normalize(mix(Ns,N,k)); ndlBias*=1.-k; }
  #endif
  #ifdef CHAR
    bool garbed=false,drawnSkin=false,drawnHair=false; float own_=1.,cut_=1.;
    #ifndef FACE
      garbed=uAnime>.5&&(mt==0.||mt==5.||mt==6.||(mt>9.5&&mt<14.)||(mt>15.5&&mt<20.5));
    #endif
    drawnSkin=uAnimeHead>.5&&(mt==1.||mt==2.); drawnHair=uAnimeHead>.5&&mt==3.;
    vec3 flatBase=base;
  #endif
  #if defined(REAL)&&!defined(FACE)
    // painted stuff, fixed to the body: skin is mottled, leather creased and scuffed, cloth grained and dirtied from the ground up
    if(mt!=3.&&mt!=8.&&mt!=9.){ vec3 q=vR; float big=vn(q.xy*9.+q.z*7.+3.)-.5,mid=vn(q.zy*34.+q.x*23.)-.5,fine=(vn(q.xy*170.+q.z*130.)-.5)*clamp(1.6-fwidth(q.x+q.y)*200.,0.,1.);
      if(mt==1.||mt==2.){ base*=1.+big*.12+mid*.07+fine*.05; base*=mix(vec3(1.),vec3(1.05,.93,.90),smoothstep(.05,.35,vn(q.xy*21.+q.z*17.)-.45)); }
      else if(mt>16.5&&mt<20.5){ base*=1.+big*.05+mid*.06+fine*.10;
        #ifndef PHOTO
        base+=vec3(.014,.012,.010)*smoothstep(.20,.36,vn(vec2(q.x*16.+q.y*47.,q.y*19.-q.x*40.+q.z*30.))-.5+big*.3); // the scuffs: on a black coat they read as camouflage, so the photographed leather has none
        #endif
      }
      else { base*=1.+big*.04+mid*.04+fine*.14; float fold=vn(vec2(q.x*26.+q.z*19.+big*2.,q.y*6.))-.5; base*=1.+fold*.11;
        float dirt=smoothstep(.55,.02,q.y)*smoothstep(.35,.75,vn(q.xz*13.+q.y*8.)); base=mix(base,base*vec3(.70,.60,.50)+vec3(.012,.008,.004),dirt*.8); } }
    if(garbed&&abs(uAnime-2.)>.5||drawnSkin||drawnHair)base=flatBase; // a drawn thing is one colour: no grain, no dirt
  #endif
  #ifdef PHOTO
    int pk=-1; // 0 cloth, 1 leather, 2 metal, 3 skin, 4 hair
    float hairG=0.;
    if(uPOn>.5){
      if(mt==1.||mt==2.)pk=3; else if(mt==3.)pk=4; else if(mt==4.)pk=2; else if(mt>16.5&&mt<20.5)pk=1;
      else if(mt==0.||mt==5.||mt==6.||(mt>9.5&&mt<14.)||mt==16.){ pk=0; if(uPWeap>.5||(vC.r>vC.b*1.7&&vC.r>vC.g*1.2&&vC.r<.45))pk=1; } // what is brown is strapwork and belts
    }
    #ifdef CHAR
      if(garbed&&abs(uAnime-2.)>.5&&pk>=0&&pk<2||drawnSkin||drawnHair)pk=-1;
    #endif
    if(pk>=0){
      vec3 pp=vP.z>.5?vec3(vP.xy,0.):vR,pw=pow(abs(vP.z>.5?vec3(0.,0.,1.):vRN),vec3(6.)); pw/=max(pw.x+pw.y+pw.z,1e-4);
      vec3 lean=vec3(0.); float g=0.,worn=0.;
      if(pk==0){ g=wrap_(uPCloth,pp,pw,5.,Ns,lean); worn=texture(uPLeather,(pp.xy+pp.z*.7)*1.1).z-.5; base*=1.+(g*1.7+worn*.35)*uPhoto; base+=vec3(.022,.021,.022)*g*1.6*uPhoto; Ns=normalize(Ns+lean*1.5*uPhoto); } // the added part is what shows on black
      else if(pk==1){ g=wrap_(uPLeather,pp,pw,3.,Ns,lean); worn=texture(uPMetal,(pp.xy+pp.z*.6)*1.3).z-.5; base*=1.+(g*1.6+worn*.45)*uPhoto; base+=vec3(.026,.023,.022)*max(g,0.)*uPhoto; Ns=normalize(Ns+lean*1.4*uPhoto); }
      else if(pk==2){ g=wrap_(uPMetal,pp,pw,3.5,Ns,lean); base*=1.+g*1.9*uPhoto; Ns=normalize(Ns+lean*.7*uPhoto); }
      else if(pk==3){
        #ifdef FACE
          if(mt==1.){ g=wrap_(uPSkin,pp,pw,7.,Ns,lean); base*=1.+g*.22*uPhoto; }
        #else
          g=wrap_(uPSkin,pp,pw,4.,Ns,lean); base*=1.+g*.75*uPhoto; base*=mix(vec3(1.),vec3(1.04,.94,.91),clamp(-g*4.,0.,1.)*uPhoto); Ns=normalize(Ns+lean*.55*uPhoto);
        #endif
      }
      else { float a=atan(vR.x,vR.z+.004); vec2 q=vec2(a*.48,vR.y*1.4); g=flat_(uPHair,q,Ns,1.,lean); hairG=g; float pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15))); base*=1.+g*mix(4.,1.4,pale)*uPhoto; base+=vec3(.022,.028,.045)*max(g,0.)*(1.-pale)*uPhoto; Ns=normalize(Ns+lean*1.8*uPhoto); } // round the head and down: the strands of the finish, from the map
      #ifdef CHAR
        if(garbed&&pk<2)base=mix(flatBase,base,.55);
      #endif
      drawn*=1.-.7*uPSoft; line_*=1.-(pk==3?0.:.4)*uPSoft; hd_.z*=1.-.75*uPSoft; hd_.x*=1.-.5*uPSoft; // the drawing steps back where the material speaks
    }
  #endif
  #ifdef REAL
    base*=mix(1.,.82,smoothstep(.55,.92,dot(base,vec3(.3,.55,.15)))); // whites and pale skin held back, so they keep their shading
  #endif
  // --- lighting: two hard bands + deep band ---
  #ifdef CHAR
  // Fighters are lit like a drawing: their own key light, two flat tones and one deep tone. The world's shadows never land on them.
  float nd=dot(Ns,uKey)+ndlBias*.55,sh=1.;
  #else
  float nd=dot(Ns,uSunDir)+ndlBias*.55;
  float sh=shade1(uShS,uShSm,vW+N*.06,.0012,2048.);
  sh=min(sh,shade1(uShD,uShDm,vW+N*.025,.0011,1536.)); sh=smoothstep(.35,.65,sh);
  #endif
  #ifdef WILD
    sh=min(sh,smoothstep(.30,.70,vLay.z)); // the shadow of the hills themselves, far past what the shadow maps reach
  #endif
  #ifndef CHAR
    if(uCloudS>.01)sh*=1.-uCloudS*smoothstep(.50,.66,vn(vW.xz*.0052+vec2(uTime*.011,uTime*.004))*.7+vn(vW.xz*.017+vec2(uTime*.016,0.))*.3); // the shadow of a cloud crosses the land
  #endif
  float aa=fwidth(nd)*.8+.006;
  #ifdef CHAR
    aa+=.03;
  #endif
  #ifdef CHAR
    const float EDGE=.17;
  #else
    const float EDGE=.10;
  #endif
  float lit=smoothstep(EDGE-aa,EDGE+aa,nd)*sh; if(mt==15.)lit=1.; // painted by hand, keeps its own shadows
  float deep=smoothstep(-.42-aa,-.42+aa,nd); lit*=1.-drawn;
  vec3 sun=uSunCol,shd=base*mix(uDeep,uShade,deep); float wetK=0.;
  #ifdef CHAR
    #ifdef FACE
      float hs=vR.y-uHairY-.012*abs(fract(vR.x*26.+.25)-.5)*2.; float s2=smoothstep(-.02,.02,dot(Ns*vec3(1.,.3,1.),uKey)+.10); lit=s2*(1.-smoothstep(-.0008,.0008,hs)); cut_=lit; deep=1.;
      if(mt==8.)lit=max(lit,.6); if(mt==9.)lit=1.;
      if(mt==8.&&dot(uAura,vec3(1.))>0.&&ft.r>.75&&ft.g>.4&&ft.b<.35){emi=.8;emc=ft.rgb*2.2;}
    #endif
    bool skinCore=mt==1.||mt==2.||mt==8.; float da=fwidth(nd)*.8+.03; deep=smoothstep(-.30-da,-.30+da,nd);
    #ifdef FACE
      deep=1.;
    #endif
    float lum=dot(base,vec3(.3,.55,.15)); base=max(mix(vec3(lum),base,.94),0.); sun=mix(vec3(1.02),uSunCol,.28);
    vec3 tint=mix(vec3(.44,.43,.56),vec3(.58,.56,.72),smoothstep(.03,.5,lum)); // a cut shadow with a deeper tone inside it
    if(mt==1.||mt==2.||mt==8.)tint=vec3(.80,.49,.40);                                       // skin turns red in shadow
    if(mt==3.)tint=mix(vec3(.48,.46,.60),vec3(.56,.56,.76),smoothstep(.05,.6,lum));
    if(mt==3.&&vFo.w>.6&&vFo.w<.9)tint=mix(tint,vec3(.62,.65,.73),smoothstep(.2,.6,lum)); // pale sheet hair shades to a neutral grey-blue, not lilac
    shd=base*tint*mix(mix(vec3(1.),skinCore?vec3(.80,.62,.60):vec3(.66,.64,.74),uDeepK),vec3(1.),deep)*(1.-.25*drawn)*mix(vec3(1.),uShade/max(max(uShade.r,uShade.g),uShade.b),.35); shd=mix(base,shd,uShadowK);
  #endif
  #ifndef CHAR
    if(uWet>.01&&mt!=7.&&mt!=21.&&mt!=23.){ float up=smoothstep(.55,.95,N.y); base*=1.-uWet*(.16+.24*up); shd*=1.-uWet*(.14+.22*up); wetK=uWet*(.18+.82*smoothstep(.965,.995,N.y)*smoothstep(.52,.62,vn(vW.xz*.34)*.6+vn(vW.xz*1.3)*.4)); } // rain darkens what it falls on, and stands in the hollows
    if(uWild>.5)shd+=base*uFogCol*.20*max(Ns.y,0.); // open air: what the sun misses, the sky still reaches
  #endif
  #ifdef REAL
  { // a soft turn from light to shade, what the body throws on itself, and the colour of the place on both sides of it
    float own=smoothstep(.25,.75,shade1(uSelf,uSelfM,vW+N*.010+uKey*.012,.0022,460.));
    #ifdef CHAR
      own_=own;
    #endif
    #ifdef FACE
      own=mix(1.,own,.55); // a face keeps most of its light: the hair's shadow is a tint over it, not a stain
    #endif
    if(mt!=9.){ lit=mix(lit,smoothstep(-.10,.70,nd),.6); lit*=mix(1.,own,.92); }
    vec3 key=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,.001)),amb=uShade/max(max(uShade.r,uShade.g),max(uShade.b,.001));
    #ifdef PHOTO
      if(mt!=9.&&mt!=8.){ float fall=smoothstep(-.45,.95,nd)*(mt==3.||mt==1.||mt==2.?1.:.86);
        #ifdef FACE
          fall=max(fall,.35*lit);
        #endif
        lit=mix(lit,fall*mix(1.,own,.9),uPSoft*.9); shd=mix(shd,shd*(.62+.5*smoothstep(-1.,.1,nd)),uPSoft*.6); }
    #endif
    sun=mix(vec3(1.),key,.6)*.99; shd*=mix(vec3(1.),amb,.55)*(.78+.30*clamp(Ns.y*.5+.5,0.,1.));
    shd+=base*uFogCol*.10*max(-Ns.y*.5+.5,0.);
    #ifdef FACE
      if(mt!=9.)shd=base*vec3(.80,.56,.52); // skin turns warm in shadow, never grey
    #endif
  }
  #endif
  vec3 col=mix(shd,base*sun,lit);
  if(wetK>0.){ vec3 V_=normalize(cameraPosition-vW); float fr=pow(1.-max(dot(vec3(0.,1.,0.),V_),0.),3.); col=mix(col,uFogCol*1.05,wetK*(.12+.62*fr)*max(N.y,0.)); }
  #ifdef WILD
    col*=mix(.60,1.,min(vLay.w,1.)); // hollows and the floor of the woods hold less of the sky
  #endif
  #ifdef CHAR
    bool skin=mt==1.||mt==2.||mt==8.; vec3 H=normalize(uKey+Vd); float nh=dot(Ns,H),gw=fwidth(nh)+.004;
    #ifndef FACE
    if(skin){ float sh1=smoothstep(.80-gw*2.,.80+gw*2.+.03,nh),sh2=smoothstep(.955-gw,.955+gw,nh); col+=(sh1*.20+sh2*.55)*lit*uGloss*(mt==2.?vec3(.40,.42,.50):vec3(.74,.62,.50)); } // polish on muscle: a broad sheen with a hard shine inside it
    else if(mt==0.||mt==5.||(mt>9.5&&mt<14.)||mt==16.){ float top=smoothstep(.74-da,.74+da,nd),sh2=smoothstep(.93-gw,.93+gw,nh); col+=(top*.16+sh2*(mt==16.?.34:.14))*lit*(1.-line_)*uGloss*(base*.9+.05); } // cloth: a third, lighter plane facing the key
    #endif
    col=mix(col,mt==1.?base*vec3(.20,.05,.035):col*.16,line_); // skin is inked in red-brown
    if(mt==3.){ col=mix(col,base*1.28+vec3(.035,.04,.06),smoothstep(.50-da,.50+da,nd)*(vFo.w>.6&&vFo.w<.9?.22:.8)*min(1.,uGloss)); col=mix(col,base*1.85+vec3(.11,.13,.19),min(1.,spec*uGloss)*(.35+.6*lit)); } else if(mt>16.5&&mt<20.5){ float dk=max(1.-smoothstep(-.34-aa,-.34+aa,nd),drawn*(1.-smoothstep(.10-aa,.10+aa,nd))); vec3 hi=base*1.7+vec3(.075,.08,.098); col=mix(base*uShade/max(max(uShade.r,uShade.g),uShade.b)*.50,base*sun*1.12,lit); col=mix(col,base*.24,dk); col=mix(col,hi*1.35,clamp(spec*uGloss*.62,0.,.85)*lit); col=mix(col,hi*1.25,hd_.z*(.30+.60*lit)); col=mix(col,base*.10,line_); } else col+=spec*uSunCol*(.25+.75*lit)*mix(vec3(1.),base+.3,.4);
  #else
    col=mix(col,col*mix(uShade,vec3(1.),.12)*.62,line_); col+=spec*uSunCol*(.25+.75*lit)*mix(vec3(1.),base+.3,.4); // joints are painted in a darker stone colour, never in ink
  #endif
  #if defined(REAL)&&!defined(FACE)
    if(mt==3.){ // the finish on hair, paint alone: the shape is the model's. Strands run down the head, a broken band of shine circles it, the under layers sit darker
      float a=atan(vR.x,vR.z+.004),fade=clamp(1.5-fwidth(a)*70.,0.,1.),n1=vn(vec2(a*34.,vR.y*7.))-.5,n2=(vn(vec2(a*105.+7.,vR.y*15.))-.5)*fade,pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15)));
      col*=1.+(n1*.30+n2*.26)*(1.-.45*pale);
      col*=1.-.30*smoothstep(.22,.34,n2*.9+n1*.3)*fade; // a few dark partings between bundles
      col=mix(col,col*vec3(.66,.69,.84),pale*fade*max(smoothstep(.04,.24,n2),.8*smoothstep(.14,.30,n1))); // pale hair has no shine to show: its strands are drawn in the grey-blue of its shade
      vec3 T=normalize(vec3(0.,1.,0.)-Ns*Ns.y+1e-4),H=normalize(uKey+Vd); float th=dot(T,H)+n1*.34+n2*.22,ring=1.-smoothstep(.03,.17,abs(th-.06)); ring*=smoothstep(-.12,.10,n2+n1*.4);
      col=mix(col,col+(base*1.1+vec3(.085,.10,.15))*(1.-.75*pale),ring*(.20+.65*lit)*(1.-line_));
      col*=mix(.74,1.,smoothstep(1.52,1.76,vR.y)); }
  #endif
  #ifdef CHAR
    if(garbed){ // cel: one lit colour, one cut shadow, folds drawn by hand
      bool heavy=uAnime>2.5,grainy=abs(uAnime-2.)<.5; vec2 gf=vBody>.5?garb():vec2(0.); float tone_=dot(base,vec3(.3,.55,.15)),dark=1.-smoothstep(.015,.10,tone_);
      vec3 paint=base+vec3(.011,.012,.018)*dark; // black cloth is painted a shade lifted and cool, so that it has a shadow to show and still reads black
      float t=dot(Ns,uKey)+(mt<9.5?vFo.z*.22:0.),w=fwidth(t)*.8+(grainy?.05:.006);
      float l=smoothstep(.22-w,.22+w,t)*smoothstep(.42,.58,own_)*(1.-drawn)*(1.-gf.x);
      vec3 key=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,.001)),amb=uShade/max(max(uShade.r,uShade.g),max(uShade.b,.001));
      vec3 top=paint*mix(vec3(1.),key,.55)*(heavy?1.14:1.06),low=paint*mix(heavy?vec3(.36,.33,.52):vec3(.50,.47,.66),heavy?vec3(.30):vec3(.42),dark)*mix(vec3(1.),amb,.4);
      col=mix(low,top,l);
      float e=smoothstep(-.38-w,-.38+w,t); col*=mix(heavy?.45:.78,1.,max(e,l)); // the far side, one step deeper
      float hi=smoothstep(.86-w,.86+w,t)*l; float gloss_=mt>16.5&&mt<20.5?1.:.4; col+=(paint*.30+vec3(.016,.020,.032)*dark)*hi*gloss_*(heavy?1.6:1.);
      if(mt>16.5&&mt<20.5)col=mix(col,paint*1.8+vec3(.05,.058,.085),smoothstep(.45,.60,hd_.z)*(.25+.55*l)); // the worn edges of leather, as strokes
      float ink=max(line_,gf.y*(heavy?1.:.85)); col=mix(col,paint*(heavy?.06:.14),ink);
    }
    vec3 keyH=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,.001));
    if(drawnSkin){ // face and skin: one lit tone, one warm shadow with a hard edge, the hair's shadow cut across the brow
      float t=dot(Ns,uKey)+ndlBias*.55,w=fwidth(t)*.8+.008,own=smoothstep(.42,.58,own_);
      #ifdef FACE
        float l=cut_*mix(1.,own,.85);
      #else
        float l=smoothstep(.17-w,.17+w,t)*own;
      #endif
      vec3 top=base*mix(vec3(1.),keyH,.5)*1.04,low=base*vec3(.66,.40,.40);
      col=mix(low,top,l);
      #ifndef FACE
        col*=mix(vec3(.70,.60,.66),vec3(1.),max(l,smoothstep(-.42-w,-.42+w,t)));
        col+=vec3(.16,.13,.10)*smoothstep(.90-w,.90+w,t)*l;
      #endif
      col=mix(col,base*vec3(.20,.05,.035),line_);
    }
    if(drawnHair){ // hair: two cut tones, a deeper one behind, one toothed ring of light round the head
      bool sheet=vFo.w>.6&&vFo.w<.9; float t=dot(Ns,uKey)+ndlBias*.55,w=fwidth(t)*.8+.008,pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15)));
      float l=smoothstep(.20-w,.20+w,t)*smoothstep(.42,.58,own_);
      vec3 paint=base+vec3(.010,.012,.022)*(1.-pale);
      col=mix(paint*mix(vec3(.34,.32,.52),vec3(.46,.49,.66),pale),paint*mix(vec3(1.),keyH,.4)*mix(1.06,.86,pale),l);
      col*=mix(mix(.45,.80,pale),1.,max(l,smoothstep(-.36-w,-.36+w,t)));
      float a=atan(vR.x,vR.z+.004),tooth=abs(fract(a*5.5)-.5)*2.,tooth2=abs(fract(a*13.+.3)-.5)*2.;
      float y0=1.712+.030*tooth+.012*tooth2,th=.006+.022*tooth*tooth,e=fwidth(vR.y)+.001;
      float ring=(1.-smoothstep(th-e,th+e,abs(vR.y-y0)))*smoothstep(-.15,.25,dot(Ns,uKey)); // only where the key can reach
      col=mix(col,mix(paint*2.2+vec3(.10,.15,.30),paint*1.12+vec3(.10,.11,.15),pale),ring*(sheet?.8:.9)*mix(1.,.8,pale));
      col=mix(col,paint*.06,line_);
    }
  #endif
  #ifdef PHOTO
    #ifdef CHAR
      if(garbed&&pk<2&&abs(uAnime-2.)>.5||drawnSkin||drawnHair)pk=-1;
    #endif
    if(pk>=0&&uPSoft>0.){ // each stuff answers the light in its own way: cloth not at all, leather and skin with a soft gleam, steel sharply
      vec3 H2=normalize(uKey+Vd); float h=max(dot(Ns,H2),0.); vec3 R=reflect(-Vd,Ns);
      if(pk==1)col+=pow(h,40.)*(vP.z>.5?.025:.11)*(.3+.7*lit)*uSunCol*uPSoft; /* a hanging panel is flat: any more and the whole of it shines like satin */
      else if(pk==4){ vec3 T=normalize(vec3(0.,1.,0.)-Ns*Ns.y+1e-4); float th=dot(T,H2)+hairG*1.5,ring=exp(-pow((th-.08)/.10,2.)),pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15))); col+=ring*(base*.9+vec3(.055,.07,.115))*(1.-.8*pale)*(.25+.75*lit)*(1.-line_)*clamp(.6+hairG*5.,0.,1.)*uPSoft; } // the gleam of hair, broken strand by strand
      else if(pk==3)col+=pow(h,22.)*.09*lit*uSunCol*uPSoft;
      else if(pk==2){ vec3 env=mix(vec3(.10,.085,.07),vec3(.62,.70,.85),smoothstep(-.35,.55,R.y)); col=mix(col,base*env*1.5+base*col*.4,.6*uPSoft)+pow(h,70.)*.9*uSunCol*uPSoft; }
      else if(pk==0)col+=pow(1.-max(dot(Ns,Vd),0.),3.)*(base*.35+.012)*uPSoft; // the nap of cloth at the edge
    }
  #endif
  // rim: hard-edged, biased to the light side and to the top
  float fr=1.-max(dot(Ns,Vd),0.); 
  #ifdef CHAR
    vec3 bk=normalize(vec3(-uKey.x,.25,-uKey.z)); float re=mt<.5?.70:.58; float rm=smoothstep(re,re+.04,fr*(.55+.6*max(dot(Ns,bk),0.))); // thin cut of light on the side away from the key
    col+=rm*mix(vec3(1.),uRimCol,.6)*(base*.60+.24)*uRimAmt*uRimK*(mt==3.?.35:mt==12.&&abs(vR.x)<.03?0.:mt==0.&&vFo.w>.5?.1:1.);
    #ifndef FACE
      { vec3 kd=normalize(vec3(uKey.x,.45,uKey.z)); float r2=smoothstep(.50,.54,fr*(.35+.85*max(dot(Ns,kd),0.))); vec3 cool=mix(vec3(.55,.72,1.),uShade/max(max(uShade.r,uShade.g),uShade.b),.5)+uAura*.6; col+=r2*(1.-rm)*cool*(base*.40+.13)*uRim2K*(mt==3.?.7:mt==0.&&vFo.w>.5?.1:1.); } // the second rim, on the key side, takes the colour of the place
    #endif
    #ifndef FACE
      if(vSm.x+vSm.y>.03){ // painted motion blur: the limb becomes strokes of its own colours
        float sa=clamp(vSm.x*3.2,0.,1.),sb=clamp(vSm.y*2.2,0.,1.); float k1=h11(floor(atan(vR.z,vR.y-1.405)*7.)+3.),k2=h11(floor(vR.y*70.)); float k=sa>sb?k1:k2;
        col=mix(col,k>.68?base*sun*1.25+.03:k<.30?shd*.8:base*sun*.92,max(sa,sb*.5)*step(.2,abs(k-.5)*2.)*.75); }
    #endif
    if(uGeki>.01){ // rough pen strokes thrown over the figure, along the direction of the blow
      vec3 gp=normalize(cross(uGekiDir,Vd)+1e-4); float gt=dot(vW,gp)*64.,ga=dot(vW,uGekiDir),gs=floor(uTime*18.); float id=floor(gt),gr=h11(id+gs*7.),gw=(.06+.26*gr)*smoothstep(0.,.25,uGeki); float brk=vn(vec2(ga*5.+gr*40.,id+gs)); 
      float gl=(1.-smoothstep(gw-.05,gw+.05,abs(fract(gt)-.5)))*step(.55,gr)*smoothstep(.40,.50,brk+uGeki*.12); col=mix(col,mix(uInk,shd*.12,.4),gl*mix(.90,.30,lit)*min(1.,uGeki*2.)); }
    bool inked=false;
    #ifdef FACE
      inked=vUv.x<.5&&vUv.y<.34&&ft.b>ft.r&&max(ft.r,max(ft.g,ft.b))<.12; // a hairline painted on the forehead is hair too
    #endif
    if(uAwake>.01&&(mt==3.||inked))col=mix(col,mix(uAwakeCol*.55,vec3(1.15),smoothstep(.12,.55,lum+lit*.22)*.7)*(.7+.5*lit),uAwake*.82); // awakened hair burns in his colour
    #ifdef FACE
      if(uEye>.01&&mt==9.){ float hi=max(ft.r,max(ft.g,ft.b)),blue=(ft.b-ft.g)/max(hi,.01); col=mix(col,uEyeCol*(.12+.95*hi),uEye*smoothstep(.10,.28,blue)*step(ft.r,ft.b)); } // the iris changes colour with the form that asks for it
    #endif
    if(uVein>.01){ // poison in the blood (combat/signature.js): branching lines that pulse outwards from the heart, clearest on bare skin
      vec3 vq=vR*vec3(19.,13.,19.); vq+=vec3(vn(vq.xy*.6),vn(vq.yz*.6),vn(vq.zx*.6))*2.6; float vl=1.-smoothstep(.012,.055,abs(vn(vec2(vq.x+vq.z*.8,vq.y))-.5)); float beat=.7+.3*sin(uTime*8.-length(vR.xy-vec2(0.,1.3))*11.);
      col=mix(col,vec3(.28,1.35,.16)*beat,vl*uVein*(mt==1.?1.:.3)); col+=vec3(.01,.07,0.)*uVein*beat; }
    if(uEnK>.01){ // his own energy lights him from below and from the far side, in two flat steps that flicker like the flames do
      vec3 sr=normalize(cross(Vd,vec3(0.,1.,0.))+1e-4),le=normalize(sr*(dot(sr,uKey)>0.?-.85:.85)+Vd*.12+vec3(0.,-.32,0.)); float ne=dot(Ns,le)+(vn(vec2(vR.x*7.+vR.z*7.,vR.y*6.-floor(uTime*14.)*.35))-.5)*.34,ew=fwidth(ne)+.01;
      float e1=smoothstep(.22-ew,.22+ew,ne),e2=smoothstep(.62-ew,.62+ew,ne); vec3 pc=uEn*(.30+base*1.15); col=mix(col,pc,(e1*.38+e2*.34)*uEnK*(1.-line_*.7)); }
    float am=smoothstep(.5,.62,fr); col+=am*uAura;
  #else
    col+=smoothstep(.72,.8,fr)*uRimCol*base*.22*sh*step(.4,mt+1.)*(mt==8.?0.:1.)*(1.-uReal);
  #endif
  #ifndef CHAR
    if(uReal>.5&&mt!=7.&&mt!=15.){ // out of doors, lit as things are: the sun falls off smoothly, the sky fills from above, the ground bounces from below
      float soft=min(shade1(uShS,uShSm,vW+N*.06,.0012,900.),shade1(uShD,uShDm,vW+N*.025,.0011,800.));
      #ifdef WILD
        soft=min(soft,smoothstep(.15,.85,vLay.z));
      #endif
      float ndl=dot(Ns,uSunDir),dif=clamp(ndl,0.,1.); vec3 sky=mix(uDeep,uShade,clamp(Ns.y*.5+.5,0.,1.))*1.25+uFogCol*.22*max(Ns.y,0.)+vec3(.05,.035,.02)*max(-Ns.y,0.);
      #ifdef CARD
        if(vUv.x>=0.){ dif=clamp(ndl*.55+.45,0.,1.); dif+=pow(clamp(dot(-Vd,uSunDir),0.,1.),3.)*.6; sky*=1.15; soft=mix(.25,1.,soft); } // light comes through leaves
      #endif
      col=base*(sky+uSunCol*dif*soft*1.25); col=mix(col,col*mix(uShade,vec3(1.),.12)*.62,line_); // the joints between stones stay
      #ifdef WILD
        col*=mix(.55,1.,min(vLay.w,1.));
      #endif
      col+=spec*uSunCol*soft*.6;
    }
    if(uScene>.5&&mt!=7.&&mt!=15.){ // the backdrop as an anime paints it: sun and shadow parted by a cut edge, the shadow one cool colour
      bool ink=uScene>1.5; float soft=min(shade1(uShS,uShSm,vW+N*.06,.0012,1400.),shade1(uShD,uShDm,vW+N*.025,.0011,1100.));
      #ifdef WILD
        soft=min(soft,smoothstep(.15,.85,vLay.z));
      #endif
      float t=dot(Ns,uSunDir),w=fwidth(t)*.8+(ink?.008:.07),card=0.;
      #ifdef CARD
        if(vUv.x>=0.){ t=t*.55+.45; soft=mix(.25,1.,soft); card=1.; }
      #endif
      float l=smoothstep(.14-w,.14+w,t)*smoothstep(.40,.60,soft),far_=smoothstep(-.45-w,-.45+w,t);
      vec3 low=base*(mix(uDeep,uShade,max(far_,l))*(ink?1.05:1.30)+uFogCol*.14*max(Ns.y,0.)),top=base*uSunCol*(ink?1.18:1.08);
      col=mix(low,top,l);
      col+=(top*.22)*smoothstep(.80-w,.80+w,t)*l*(1.-card)*step(N.y,.8); // the faces and arrises square to the sun, one step brighter
      col=mix(col,base*uDeep*(ink?.30:.75),line_*(ink?1.:.8)*(1.-.6*step(.7,N.y))); // the floor's joints stay soft
      #ifdef WILD
        col*=mix(.55,1.,min(vLay.w,1.));
      #endif
    }
  #endif
  for(int i=0;i<4;i++){ vec3 L=uPLp[i].xyz-vW; float d=length(L); float at=max(0.,1.-d/uPLp[i].w); float q=at*at*(.45+.55*smoothstep(-.05,.05,dot(Ns,L/max(d,.01)))); q=q*.6+.4*floor(q*4.+.5)/4.; 
    #ifdef CHAR
      col+=min(uPLc[i]*q,vec3(.52+.3*uEnergyK))*(base*.72+.025+.10*uEnergyK*smoothstep(.42,.5,fr)); // blows and auras light the body, most of all along its edge
    #else
      col+=uPLc[i]*q*(base*.85+.05)*(mt==21.?.5:1.); // snow is bright already
    #endif
  }
  #ifdef FACE
    if(uEyeDark>.01&&(mt==8.||mt==9.)) col=mix(col,vec3(.004,.003,.007),uEyeDark); // taken over: the whole eye goes black, white and all; after every light, or a fire in the room paints it back
  #endif
  col=mix(col,emc,clamp(emi,0.,1.)); col=mix(col,uFlashCol*(.35+col*.8+smoothstep(.45,.6,fr)*.9),min(uFlash*.4,.24));
  gl_FragColor=vec4(fogIt(col),WHO);
  #endif
}`;

const GHOST_F = /* glsl */`uniform vec3 uFlashCol; uniform float uGhost,uTime; varying vec3 vW,vN,vC,vR,vRN; varying float vMat,vInst;
void main(){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); float st=fract(sin(floor(vR.y*46.)*12.9898)*43758.5); float on=step(st*.8,uGhost); gl_FragColor=vec4(uFlashCol*(.20+.75*step(.55,f))*on*min(1.,uGhost*1.6),1.); }`;

export function charUniforms(face) {
  return { uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uDissolve: { value: 0 }, uGhost: { value: 0 }, uFace: { value: 0 }, uRimAmt: { value: .4 }, uAura: { value: new THREE.Color(0, 0, 0) }, uAwake: { value: 0 }, uEye: { value: 0 }, uEyeDark: { value: 0 }, uEyeCol: { value: new THREE.Color(1, 1, 1) }, uVein: { value: 0 }, uAwakeCol: { value: new THREE.Color(1, 1, 1) }, uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uGeki: { value: 0 }, uGekiDir: { value: new THREE.Vector3(1, 0, 0) }, uEdge: { value: new THREE.Color(1, 1, 1) }, uEdgeK: { value: 0 }, uEn: { value: new THREE.Color(1, 1, 1) }, uEnK: { value: 0 },
    uSway: { value: new THREE.Vector3() }, uSwayC: { value: new THREE.Vector3() }, uSwayA: { value: 0 }, uSmear: { value: new THREE.Vector3() }, uSmearL: { value: new THREE.Vector3() }, uSmearR: { value: new THREE.Vector3() }, uHairY: { value: 9 }, uFaceTex: { value: face || null }, uMap: { value: null }, uFolds: { value: null }, uSoft: { value: null }, uHead: { value: new THREE.Vector4(0, 1.6, 0, 0) }, uLift: { value: 0 }, uElb: { value: new THREE.Vector4(9, 0, 0, 0) }, uElbZ: { value: 0 }, uElbK: { value: new THREE.Vector3(.017, .017, .008) }, uSho: { value: .2 }, uInkBody: { value: 0 }, uOut: { value: .0062 } };
}
export function celChar(u, side = THREE.FrontSide, map = false, soft = false) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { ...(u.uReal && { REAL: 1 }), ...(u.uPhoto && { PHOTO: 1 }), CHAR: 1, ...(map && { MAP: 1 }), ...(soft && { SOFT: 1 }) }, side }); }
export function outlineChar(u, map = false, soft = false) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { ...(u.uReal && { REAL: 1 }), CHAR: 1, OUTLINE: 1, ...(map && { MAP: 1 }), ...(soft && { SOFT: 1 }) }, side: THREE.BackSide }); }
/** the burning outline of a powered fighter: drawn behind the ink, brighter than white can hold */
export function glowChar(u, map = false, soft = false) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { CHAR: 1, OUTLINE: 1, GLOW: 1, ...(map && { MAP: 1 }), ...(soft && { SOFT: 1 }) }, side: THREE.BackSide }); }
export function ghostChar(u) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GHOST_F, uniforms: { ...G, ...u }, defines: { CHAR: 1 }, transparent: true, depthWrite: false, ...LIT_ADD }); }
export function celFace(u) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { ...(u.uReal && { REAL: 1 }), ...(u.uPhoto && { PHOTO: 1 }), CHAR: 1, FACE: 1 }, side: THREE.DoubleSide }); }
export function celEnv() { const u = charUniforms(); return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, side: THREE.FrontSide }); }

/** the ground of the open world: earth, road, rock and snow chosen pixel by pixel from the attribute aLay */
/** what may stand in the camera's way: it thins out there */
export function celSee() { const m = celEnv(); m.defines = { SEE: 1 }; return m; }
/** trees and bushes: wood and cards of leaves in one */
export function celTree(see = true) { const m = celEnv(); m.defines = see ? { SEE: 1, CARD: 1 } : { CARD: 1 }; m.side = THREE.DoubleSide; return m; }
export function celWild() { const m = celEnv(); m.defines = { WILD: 1 }; return m; }

/** Give any BufferGeometry the attributes the cel shader expects. */
export function prep(g, color, mat = 0) {
  const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3), m = new Float32Array(n).fill(mat);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('aColor', new THREE.BufferAttribute(a, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(m, 1));
  if (!g.attributes.normal) g.computeVertexNormals();
  g.setAttribute('aSN', g.attributes.normal.clone()); g.deleteAttribute('uv'); return g;
}

const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _b = new THREE.Vector3(); let side = -1;
/** Aim the fighters' key light from the camera; it leans to whichever side the sun is on and slides over when that changes. */
export function aimKey(cam, dt = 1) { cam.matrixWorld.extractBasis(_r, _u, _b); const want = _r.dot(G.uSunDir.value) < -.08 ? -1 : _r.dot(G.uSunDir.value) > .08 ? 1 : Math.sign(side) || 1; side += (want - side) * Math.min(1, dt * 3); G.uKey.value.copy(_b).setY(0).normalize().multiplyScalar(.52).addScaledVector(_r, side * .66).addScaledVector(_u.set(0, 1, 0), .60).normalize(); }

/** Four pooled "toon" lights used for impacts, projectiles and charge-ups. */
export const lights = {
  pool: [0, 1, 2, 3].map(() => ({ life: 0, max: 1, col: new THREE.Color(), pos: new THREE.Vector3(), r: 1, hold: false })),
  flash(pos, col, r = 7, life = .25, power = 1) { let b = this.pool[0], s = 1e9; for (const p of this.pool) { const k = p.life / p.max; if (k < s) { s = k; b = p; } } b.life = b.max = life; b.pos.copy(pos); b.col.set(col).multiplyScalar(power); b.r = r; return b; },
  update(dt) { this.pool.forEach((p, i) => { p.life = Math.max(0, p.life - dt); const k = p.life / p.max; G.uPLp.value[i].set(p.pos.x, p.pos.y, p.pos.z, p.r); G.uPLc.value[i].set(p.col.r, p.col.g, p.col.b).multiplyScalar(k * 1.7); }); },
};
