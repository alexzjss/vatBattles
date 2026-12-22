// Cel shader shared by every opaque surface in the game. See docs/SHADERS.md.
import * as THREE from 'three';

/** Uniforms shared by reference across all cel materials: change once, everything follows. */
export const G = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(-.62, .66, .42).normalize() },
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
  uDial: { value: 0 },       // clock dial on the floor
  uDialRot: { value: 0 },
  uDialPos: { value: new THREE.Vector2() },
  uInk: { value: new THREE.Color(.035, .025, .05) },
};

const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
export { NOISE };

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 aColor; attribute vec3 aSN; attribute float aMat;
#ifdef CHAR
attribute vec4 aFold; varying vec4 vFo; uniform float uLift;
#endif
#ifdef FACE
varying vec2 vUv; uniform vec4 uHead;
#endif
#ifdef CHAR
attribute vec2 aArm;
uniform vec3 uSmear,uSmearL,uSmearR;
#endif
uniform float uTime,uOut;
varying vec3 vW,vN,vC,vR,vRN; varying float vMat,vInst;
void main(){
  vec3 p=position,n=normal,sn=aSN; vR=position; vRN=normal;
  #ifdef CHAR
    if(uLift>0.)vR.y=vR.y<.92+uLift?vR.y*.92/(.92+uLift):vR.y-uLift; // back to the un-stretched pattern space
  #endif
  vC=aColor; vMat=aMat; vInst=0.;
  #ifdef CHAR
    vFo=aFold;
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
    p=(sk*vec4(p,1.)).xyz; n=mat3(sk)*n; sn=mat3(sk)*sn;
  #endif
  #ifdef USE_INSTANCING
    m=modelMatrix*instanceMatrix; vInst=fract(instanceMatrix[3].x*3.17+instanceMatrix[3].z*7.31+instanceMatrix[3].y*1.7);
  #endif
  vec4 w=m*vec4(p,1.); vN=normalize(mat3(m)*n); vec3 wsn=normalize(mat3(m)*sn);
  #ifdef CHAR
    vec3 sm=uSmear+uSmearL*aArm.x+uSmearR*aArm.y; float sl=length(sm);
    if(sl>.002){ float f=max(0.,dot(wsn,-sm/sl)); float st=fract(sin(floor(dot(position,vec3(31.,47.,29.)))*12.9)*4375.5); w.xyz-=sm*f*(.3+.7*st); }
  #endif
  #ifdef OUTLINE
    float d=length(cameraPosition-w.xyz); w.xyz+=wsn*uOut*(.35+clamp(d,1.5,16.)*.17);
  #endif
  vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
}`;

const FRAG = /* glsl */`
precision highp float;
uniform float uTime,uPhase,uCrack,uDial,uDialRot,uFlash,uDissolve,uGhost,uFace,uRimAmt; uniform vec2 uDialPos;
uniform vec3 uSunDir,uSunCol,uShade,uDeep,uRimCol,uFogCol,uFog,uFlashCol,uInk,uAura; uniform vec4 uPLp[4]; uniform vec3 uPLc[4];
uniform highp sampler2D uShS,uShD; uniform mat4 uShSm,uShDm; 
#ifdef CHAR
varying vec4 vFo; uniform float uSho,uInkBody;
#ifdef FACE
varying vec2 vUv; uniform sampler2D uFaceTex;
#endif
#endif
varying vec3 vW,vN,vC,vR,vRN; varying float vMat,vInst;
${NOISE}
float shade1(highp sampler2D t,mat4 m,vec3 p,float bias,float px){
  vec3 c=(m*vec4(p,1.)).xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
  // 3x3 bilinear-weighted compare: a continuous ramp, which the caller sharpens into a clean cel edge
  vec2 u=c.xy*px-.5,f=fract(u); u=(floor(u)+.5)/px; float s=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x<0?1.-f.x:x>0?f.x:1.)*(y<0?1.-f.y:y>0?f.y:1.); s+=w*step(c.z-bias,texture2D(t,u+vec2(x,y)/px).r); } return s*.25; }
vec3 fogIt(vec3 c){ float d=length(vW-cameraPosition); float f=smoothstep(uFog.x,uFog.y,d); f=max(f,smoothstep(8.,40.,d)*.45*exp(-max(vW.y,0.)*.22)); return mix(c,uFogCol*(1.+.25*exp(-max(vW.y,0.)*.1)),f*uFog.z); }
float line(float x,float w){return 1.-smoothstep(w*.5,w*.5+fwidth(x)*1.2+1e-4,abs(x));}
#ifdef CHAR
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
float tattooAA(vec3 p){ vec3 a=dFdx(p)*.33,b=dFdy(p)*.33; return .25*(tattoo(p+a*.4+b)+tattoo(p-a*.4-b)+tattoo(p+a-b*.4)+tattoo(p-a+b*.4)); }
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
#define K(ax,ay,bx,by,bw,w) f=max(f,stk(p,vec2(ax,ay),vec2(bx,by),bw,w,aa));
// drawn anatomy of arms and neck, all fighters
vec2 anatomy(){
  float x=abs(vR.x); vec2 f=vec2(0.);
  if(x>uSho-.06&&vR.y>1.2){ float b=abs(atan(vR.z,-(vR.y-1.405)))*.065; vec2 p=vec2(x-uSho,b); float aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4;
    K(-.02,.03,.105,.125,.016,.0042) K(.105,.125,.045,.185,.010,.0036) K(.105,.066,.205,.082,.010,.0040) K(.115,.150,.195,.140,-.008,.0032)
    K(.235,.050,.385,.085,-.012,.0040) K(.225,.140,.345,.112,.012,.0036) K(.205,.082,.232,.118,.006,.0036) }
  else if(vR.y>1.44&&vR.y<1.57&&vR.z>.0){ vec2 p=vec2(x,vR.y); float aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4; K(.058,1.560,.014,1.478,-.004,.0040) }
  return f; }
// one jittered layer of wedge folds. returns (shadow, stroke)
vec2 wedge(vec2 p,float cols,float seed,float slant){
  p.x+=p.y*slant; vec2 id=floor(p),f=fract(p); id.x=mod(id.x,cols); float r1=h21(id+seed),r2=h21(id*1.7+seed+3.1),r3=h21(id+seed*2.+7.7); if(r3<.42)return vec2(0.);
  float x0=.25+.45*r1,len_=.55+.4*r2,a=(f.y-.03)/len_; if(r1<.5)a=1.-a; float cx=x0+(r2-.5)*.35*a+.05*sin(a*5.+r1*6.); float w=.26*(1.-a)*smoothstep(0.,.12,a)*(.6+.6*r2);
  float d=f.x-cx,in_=step(0.,a)*step(a,1.); float aa=fwidth(p.x)*.8+.004; float sh=smoothstep(-aa,aa,d)*(1.-smoothstep(w-aa,w+aa,d))*in_; float lw=.022*(1.-a*.7); float ln=(1.-smoothstep(lw,lw+aa*1.3,abs(d)))*in_*smoothstep(1.,.85,a)*smoothstep(0.,.05,a); return vec2(sh,ln); }
vec3 drapery(){
  if(vFo.z>.5){ vec2 q=vFo.xy; vec2 a=wedge(q,64.,1.3,0.); return vec3(-.95*a.x+.05,a.y,0.); }
  float x=abs(vR.x); vec2 f=vec2(0.),p; float aa;
  if(x>uSho&&vR.y>1.2){ p=vec2(x-uSho+.006*sign(vR.z),abs(atan(vR.z,-(vR.y-1.405)))*.065+.005*sign(vR.x)); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4;
    K(-.03,.030,.085,.120,.014,.0062) K(-.02,.085,.065,.170,.010,.0052) K(-.02,.002,.120,.062,.013,.0058) K(.155,.020,.215,.105,-.014,.0060) K(.255,.015,.180,.095,-.012,.0052) K(.185,.165,.265,.095,.011,.0050) }
  else if(vR.y<.93){ float a=atan(vR.z,x-.085); p=vec2(abs(a)*.1+.004*sign(vR.x),vR.y+.012*sign(a)+.008*sign(vR.x)); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4;
    K(.055,.91,.098,.70,.008,.0062) K(.115,.92,.138,.67,.012,.0072) K(.205,.91,.170,.75,-.010,.0060) K(.312,.83,.190,.765,.014,.0066) K(.312,.79,.145,.645,.018,.0076) K(.312,.73,.215,.60,.012,.0060)
    K(.005,.605,.150,.530,-.022,.0076) K(.305,.590,.162,.522,.020,.0070) K(-.005,.505,.140,.425,-.026,.0080) K(.314,.495,.172,.415,.024,.0074) K(.030,.415,.168,.340,-.020,.0070) K(.300,.405,.150,.330,.018,.0064)
    K(.050,.285,.072,.372,.006,.0056) K(.122,.285,.112,.350,-.005,.0052) K(.200,.285,.218,.356,.006,.0056) K(.268,.285,.256,.368,-.005,.0052) }
  else { p=vec2(abs(atan(vR.x,vR.z))*.15,vR.y+.012*sign(vR.x)); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4;
    K(.225,1.350,.090,1.310,-.013,.0062) K(.238,1.310,.100,1.232,-.016,.0070) K(.242,1.245,.130,1.165,-.012,.0058) K(.205,1.000,.100,1.095,.011,.0064) K(.112,.985,.044,1.085,.009,.0056) K(.252,1.000,.192,1.130,.011,.0062)
    K(.270,1.365,.400,1.245,.020,.0072) K(.262,1.285,.415,1.150,.020,.0070) K(.300,1.000,.385,1.125,-.012,.0062) K(.455,1.425,.425,1.220,.010,.0062) K(.360,1.000,.440,1.090,-.010,.0052) }
  return vec3(-1.6*f.x,f.y,0.); }
#endif
void main(){
  vec3 N=normalize(vN),Vd=normalize(cameraPosition-vW); vec3 base=vC; float spec=0.,emi=0.,hatchAmt=0.,line_=0.; vec3 emc=vec3(0.);
  if(uDissolve>0.){ float n=fbm(vR.xy*14.+vR.z*9.)*.75+ (vR.y*.18); float e=n-uDissolve*1.35+.2; if(e<0.)discard; if(e<.06){emi=1.;emc=mix(vec3(6.,.6,1.2),vec3(3.,1.6,.7),e*16.);} }
  #ifdef OUTLINE
    vec3 oc=mix(base*.10,uInk,.55); oc=mix(oc,uFlashCol*2.,uFlash*.8); if(emi>0.)oc=emc; gl_FragColor=vec4(fogIt(oc),1.); return;
  #else
  float mt=floor(vMat+.5); float ndlBias=0.; vec3 Ns=N;
  #ifdef CHAR
    if(!gl_FrontFacing)Ns=-N;
    #ifdef FACE
      vec4 ft=texture2D(uFaceTex,vUv); if(ft.a<.45)discard; base=ft.rgb;
    #endif
    if(mt==1.||mt==2.){
      if(mt==2.)base=mix(base,vec3(.035,.07,.22),tattooAA(vR));
      #ifndef FACE
      if(uInkBody>0.)line_=max(line_,muscle(vR)*uInkBody);
      #endif
      #ifndef FACE
      vec2 an_=anatomy(); ndlBias=-1.1*an_.x; line_=max(line_,an_.y*.8);
      #endif
    } else if(mt==0.||mt==5.){ // cloth: drawn wedge folds, shadow shape plus a tapering ink stroke on one edge
      if(vFo.z>1.5&&vFo.w<.026)base=vec3(.55,.36,.11); vec3 fo=drapery(); float k=mt==5.?0.:1.; ndlBias=fo.x*k; line_=max(line_,fo.y*k*.85); 
    } else if(mt==3.){ // hair: anisotropic band
      float st=vFo.x; float n1=vn(vec2(st*26.,vFo.y*1.5)); ndlBias=(n1-.5)*.10; // strands
      float hl2=1.-smoothstep(.0,.05+.05*n1,abs(vFo.y-.36-.10*n1)); spec=hl2*step(.60,n1)*.20*(.07+base.g)*step(.0,dot(Ns,uSunDir)+.35); line_=max(line_,(1.-smoothstep(.0,.05,abs(fract(st*3.)-.5)))*.0); hatchAmt=.0;
    } else if(mt==4.){ // metal
      float s=dot(reflect(-Vd,Ns),uSunDir); spec=step(.6,s)*.55+step(.0,s)*.1; 
    } else if(mt==6.){ // wraps / bandage
      float s=vR.y*46.+vR.x*9.+sin(vR.z*20.)*.8; line_=line(fract(s)-.5,.12)*.75; hatchAmt=.4;
    } else if(mt==7.){ emi=1.; emc=base*3.; }
    line_=max(line_,smoothstep(.5,.8,vFo.w));
  #else
    float wet=0.;
    if(mt==0.||mt==1.){ // masonry: triplanar brick with chips + grime
      vec3 an=abs(N); vec2 q=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy); if(mt==1.)q=vR.xy*3.1+vInst*37.;
      vec2 b=q*vec2(.85,1.75); float row=floor(b.y); b.x+=.5*mod(row,2.)+.13*h11(row); vec2 id=floor(b); vec2 f=fract(b); float r=h21(id);
      float g=min(min(f.x,1.-f.x)/.85,min(f.y,1.-f.y)/1.75); float n=fbm(q*1.6);
      float fade=1.-smoothstep(25.,70.,length(vW-cameraPosition)); 
      if(mt==0.){ line_=(1.-smoothstep(.022,.022+fwidth(b.y)*1.3+.012,g+ (n-.5)*.035))*.8*fade*step(.32,r+n*.5); base*=.72+.42*r; }
      base*=.62+.75*n; base=mix(base,base*vec3(.6,.62,.7),smoothstep(3.,0.,vW.y)*.5); ndlBias=(n-.5)*.5+(r-.5)*.25; hatchAmt=.8;
      if(mt==1.)base*=.75+.5*vInst;
    } else if(mt==8.){ // courtyard floor
      vec2 q=vW.xz; float rr=length(q); vec2 b=q*vec2(1.15,.8); float row=floor(b.y); b.x+=.5*mod(row,2.)+.3*h11(row); vec2 id=floor(b),f=fract(b)-.5; float r=h21(id),fw=length(fwidth(q));
      vec2 c=abs(f)-vec2(.47,.46)+.10; float d=length(max(c,0.))-.10+(vn(q*7.)-.5)*.05; float n=fbm(q*.7),n2=fbm(q*3.1+4.);
      float fade=1.-smoothstep(12.,42.,length(vW-cameraPosition)); line_=smoothstep(-.035,.0+fw,d)*.85*fade;
      base*=(.68+.5*r)*(.55+.85*n); base*=.85+.3*n2; ndlBias=(r-.5)*.18+(n2-.5)*.3;
      Ns=normalize(N+vec3(h11(r*91.)-.5,0.,h11(r*57.)-.5)*.16+vec3(n2-.5,0.,vn(q*4.)-.5)*.10*(1.-line_));
      wet=smoothstep(.42,.62,fbm(q*.33+9.)); base*=1.-.38*wet;
      vec3 R=reflect(-Vd,Ns); float fr=pow(1.-max(dot(Vd,Ns),0.),3.);
      float gate=smoothstep(.80,.985,dot(normalize(R.xz+1e-4),normalize(vec2(0.,-27.)-q)))*smoothstep(.7,.05,R.y);
      spec=(gate*(.25+fr)*mix(.18,.75,wet)+smoothstep(.9,.96,dot(R,uSunDir))*.5*wet)*(1.-line_); hatchAmt=.5;
      // glowing fissures (phase shifts)
      if(uCrack>0.){ vec2 cq=q*.28; vec2 ic=floor(cq),fc=fract(cq); float d1=9.,d2=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y); vec2 pp=o+h22(ic+o)*.9-fc; float dd=dot(pp,pp); if(dd<d1){d2=d1;d1=dd;}else d2=min(d2,dd);} float e=sqrt(d2)-sqrt(d1)+(n2-.5)*.10;
        float w=.055*uCrack*smoothstep(24.,4.,rr+n*10.-8.*uCrack); float g=smoothstep(w,w*.4,e); emi=max(emi,g); emc=mix(vec3(3.2,.35,.9),vec3(5.,2.2,.9),smoothstep(w*.5,0.,e))*(.75+.25*sin(uTime*3.+rr)); base*=1.-.6*smoothstep(w*3.,w,e); }
      // Cronos's clock dial
      if(uDial>0.){ vec2 k=q-uDialPos; float dr=length(k),an=atan(k.x,k.y)+uDialRot; float a12=abs(fract(an/6.28318*12.+.5)-.5)/12.*6.28318*dr,a60=abs(fract(an/6.28318*60.+.5)-.5)/60.*6.28318*dr;
        float g=line(dr-11.6,.10)+line(dr-10.2,.05)+line(dr-4.,.06)+line(dr-4.3,.03); g+=step(a12,.09)*step(8.6,dr)*step(dr,10.2); g+=step(a60,.03)*step(9.7,dr)*step(dr,10.2); g+=line(dr-7.2,.03);
        vec2 o=vec2(sin(floor(an/6.28318*12.+.5)/12.*6.28318),cos(floor(an/6.28318*12.+.5)/12.*6.28318)); float ca=an; vec2 lp=vec2(sin(ca),cos(ca))*dr-o*10.9; g+=line(length(lp)-.32,.05);
        g=clamp(g,0.,1.)*smoothstep(uDial*14.,uDial*14.-1.,dr); emi=max(emi,g*uDial*.9); emc=mix(emc,vec3(2.6,.55,1.5),g); }
    } else if(mt==7.){ emi=1.; emc=base*3.; }
  #endif
  // --- lighting: two hard bands + deep band ---
  float nd=dot(Ns,uSunDir)+ndlBias*.55;
  float sh=shade1(uShS,uShSm,vW+N*.06,.0012,2048.);
  sh=min(sh,shade1(uShD,uShDm,vW+N*.025,.0011,1536.)); sh=smoothstep(.35,.65,sh);
  float aa=fwidth(nd)*.8+.012; float lit=smoothstep(.10-aa,.10+aa,nd)*sh; float deep=smoothstep(-.42-aa,-.42+aa,nd);
  #ifdef CHAR
    #ifdef FACE
      float s2=smoothstep(-.12,-.08,dot(Ns*vec3(1.,.35,1.),uSunDir)); lit=s2*sh; deep=1.; if(mt==8.)lit=max(lit,.55); if(mt==9.){lit=1.;} hatchAmt=0.;
      if(mt==8.&&dot(uAura,vec3(1.))>0.&&ft.r>.75&&ft.g>.4&&ft.b<.35){emi=.8;emc=ft.rgb*2.2;}
    #endif
  #endif
  vec3 sun=uSunCol;
  #ifdef CHAR
    base=mix(vec3(dot(base,vec3(.3,.55,.15))),base,.82); sun=mix(vec3(.90),uSunCol,.45)*.88;
  #endif
  vec3 shd=base*mix(uDeep,uShade,deep); 
  // manga hatching just past the terminator
  float hz=(vR.x+vR.y*1.3+vR.z*.7); 
  #ifndef CHAR
    hz=(vW.x+vW.y*1.3+vW.z*.6)*.16;
  #endif
  float hd=smoothstep(.10,-.06,nd)*smoothstep(-.36,-.05,nd)*hatchAmt*sh; float hw=fwidth(hz*95.); float hl=(1.-smoothstep(.16,.16+hw,abs(fract(hz*95.)-.5)))*(1.-smoothstep(.25,.7,hw));
  shd*=1.-hl*hd*.5;
  vec3 col=mix(shd,base*sun,lit); col=mix(col,col*.16,line_);
  col+=spec*uSunCol*(.25+.75*lit)*mix(vec3(1.),base+.3,.4);
  // rim: hard-edged, biased to the light side and to the top
  float fr=1.-max(dot(Ns,Vd),0.); 
  #ifdef CHAR
    vec3 rdir=normalize(cross(vec3(0.,1.,0.),Vd)*sign(dot(cross(vec3(0.,1.,0.),Vd),uSunDir)+1e-3)*.8+vec3(0.,.55,0.));
    float rm=smoothstep(.70,.73,fr*(.62+.55*max(dot(Ns,rdir),0.))); col+=rm*uRimCol*(base*.65+.16)*uRimAmt*mix(.55,1.,sh)*(mt==3.?.3:1.)*(1.-.8*clamp(dot(base,vec3(.3,.55,.15)),0.,1.));
    float am=smoothstep(.5,.62,fr); col+=am*uAura;
  #else
    col+=smoothstep(.72,.8,fr)*uRimCol*base*.22*sh*step(.4,mt+1.)*(mt==8.?0.:1.);
  #endif
  for(int i=0;i<4;i++){ vec3 L=uPLp[i].xyz-vW; float d=length(L); float at=max(0.,1.-d/uPLp[i].w); float q=at*at*(.45+.55*smoothstep(-.05,.05,dot(Ns,L/max(d,.01)))); q=q*.6+.4*floor(q*4.+.5)/4.; 
    #ifdef CHAR
      col+=min(uPLc[i]*q,vec3(.55))*(base*.7+.02);
    #else
      col+=uPLc[i]*q*(base*.85+.05);
    #endif
  }
  col=mix(col,emc,clamp(emi,0.,1.)); col=mix(col,uFlashCol*(.55+col*.6+fr*.9),min(uFlash*.4,.26));
  gl_FragColor=vec4(fogIt(col),1.);
  #endif
}`;

const GHOST_F = /* glsl */`uniform vec3 uFlashCol; uniform float uGhost,uTime; varying vec3 vW,vN,vC,vR,vRN; varying float vMat,vInst;
void main(){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); float b=step(.35,fract(vW.y*14.-uTime*4.)); gl_FragColor=vec4(uFlashCol*(.25+f*1.6)*uGhost*(.6+.4*b),uGhost); }`;

export function charUniforms(face) {
  return { uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uDissolve: { value: 0 }, uGhost: { value: 0 }, uFace: { value: 0 }, uRimAmt: { value: 1 }, uAura: { value: new THREE.Color(0, 0, 0) },
    uSmear: { value: new THREE.Vector3() }, uSmearL: { value: new THREE.Vector3() }, uSmearR: { value: new THREE.Vector3() }, uFaceTex: { value: face || null }, uHead: { value: new THREE.Vector4(0, 1.6, 0, 0) }, uLift: { value: 0 }, uSho: { value: .2 }, uInkBody: { value: 0 }, uOut: { value: .0056 } };
}
export function celChar(u, side = THREE.FrontSide) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { CHAR: 1 }, side }); }
export function outlineChar(u) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { CHAR: 1, OUTLINE: 1 }, side: THREE.BackSide }); }
export function ghostChar(u) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GHOST_F, uniforms: { ...G, ...u }, defines: { CHAR: 1 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); }
export function celFace(u) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, defines: { CHAR: 1, FACE: 1 }, side: THREE.DoubleSide }); }
export function celEnv() { const u = charUniforms(); return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, ...u }, side: THREE.FrontSide }); }

/** Give any BufferGeometry the attributes the cel shader expects. */
export function prep(g, color, mat = 0) {
  const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3), m = new Float32Array(n).fill(mat);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('aColor', new THREE.BufferAttribute(a, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(m, 1));
  if (!g.attributes.normal) g.computeVertexNormals();
  g.setAttribute('aSN', g.attributes.normal.clone()); g.deleteAttribute('uv'); return g;
}

/** Four pooled "toon" lights used for impacts, projectiles and charge-ups. */
export const lights = {
  pool: [0, 1, 2, 3].map(() => ({ life: 0, max: 1, col: new THREE.Color(), pos: new THREE.Vector3(), r: 1, hold: false })),
  flash(pos, col, r = 7, life = .25, power = 1) { let b = this.pool[0], s = 1e9; for (const p of this.pool) { const k = p.life / p.max; if (k < s) { s = k; b = p; } } b.life = b.max = life; b.pos.copy(pos); b.col.set(col).multiplyScalar(power); b.r = r; return b; },
  update(dt) { this.pool.forEach((p, i) => { p.life = Math.max(0, p.life - dt); const k = p.life / p.max; G.uPLp.value[i].set(p.pos.x, p.pos.y, p.pos.z, p.r); G.uPLc.value[i].set(p.col.r, p.col.g, p.col.b).multiplyScalar(k * 1.7); }); },
};
