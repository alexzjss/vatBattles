shader_type spatial;
render_mode skip_vertex_transform, cull_front, fog_disabled, unshaded;
// GERADO por tools/shaders.py a partir do sombreador do jogo; não editar à mão
uniform mat4 bones[80];
uniform float uLift;
uniform vec3 uSmear;
uniform vec3 uSmearL;
uniform vec3 uSmearR;
uniform vec3 uSway;
uniform vec3 uSwayC;
uniform float uSwayA;
uniform vec3 uElbK;
uniform vec4 uElb;
uniform float uElbZ;
uniform float uTime;
uniform float uOut;
uniform float uLineK;
uniform float uEdgeK;
uniform vec3 uSunDir;
uniform vec3 uKey;
uniform float uScene;
uniform float uPaint;
uniform float uShift;
uniform float uPhase;
uniform float uCrack;
uniform float uDial;
uniform float uDialRot;
uniform float uFlash;
uniform float uDissolve;
uniform float uGhost;
uniform float uFace;
uniform float uRimAmt;
uniform vec2 uDialPos;
uniform vec3 uSunCol;
uniform vec3 uShade;
uniform vec3 uDeep;
uniform vec3 uRimCol;
uniform vec3 uFogCol;
uniform vec3 uFog;
uniform vec3 uFlashCol;
uniform vec3 uInk;
uniform vec3 uAura;
uniform vec3 uCrackA;
uniform vec3 uCrackB;
uniform vec3 uAwakeCol;
uniform vec3 uEyeCol;
uniform float uAwake;
uniform float uEye;
uniform float uEyeDark;
uniform float uVein;
uniform vec4 uPLp[4];
uniform vec3 uPLc[4];
uniform float uFlat;
uniform mat4 uShSm;
uniform mat4 uShDm;
uniform vec4 uTint;
uniform float uSho;
uniform float uInkBody;
uniform float uHairY;
uniform float uGloss;
uniform float uRimK;
uniform float uShadowK;
uniform float uGeki;
uniform float uDeepK;
uniform float uRim2K;
uniform float uEnergyK;
uniform float uEnK;
uniform float uInkK;
uniform int uFour;
uniform vec3 uEdge;
uniform vec3 uEn;
uniform vec3 uGekiDir;
uniform sampler2D uFolds : repeat_enable, filter_linear_mipmap_anisotropic;
uniform float uFine;
uniform float uWild;
uniform float uReal;
uniform float uMist;
uniform float uCloudS;
uniform float uWet;
uniform float uLamp;
uniform sampler2D uNoise : repeat_disable, filter_nearest;
uniform mat4 uSelfM;
uniform float uAnime;
uniform float uAnimeHead;
uniform float uInst;
varying vec4 vFo;
varying float vBody;
varying vec2 vSm;
varying vec3 vW;
varying vec3 vN;
varying vec3 vC;
varying vec3 vR;
varying vec3 vRN;
varying float vMat;
varying float vInst;
varying vec3 vCam;
varying vec3 vCamF;
varying float vFront;

float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=texelFetch(uNoise,ivec2(int(i.x)&255,int(i.y)&255),0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
 
vec3 fogIt(vec3 c){ float d=length(vW-vCam); float f=smoothstep(uFog.x,uFog.y,d); f=max(f,smoothstep(8.,40.,d)*mix(.45,.10,uWild)*exp(-max(vW.y,0.)*.22)); if(uWild>.5)f=max(f,smoothstep(4.,-46.,vW.y-uShift)); if(uMist>.01){ float q=vn(vW.xz*.021+vec2(uTime*.045,uTime*.02))*.62+vn(vW.xz*.067-vec2(uTime*.07,0.))*.38; f=max(f,uMist*smoothstep(9.,70.,d)*smoothstep(7.5,-2.,vW.y+(.5-q)*13.)*(.45+.65*q)); } vec3 air=uFogCol*(1.+.25*exp(-max(vW.y,0.)*.1)); if(uWild>.5){ float s=max(dot(normalize(vW-vCam),uSunDir),0.); air+=uSunCol*s*s*s*s*.10*dot(uFogCol,vec3(.6,1.,.4)); } c=mix(c,air,f*uFog.z*(1.-.5*uPaint)); if(uWild>.5){ float high=smoothstep(24.,58.,vCam.y-uShift); if(high>0.){ float n=vn(vW.xz*.011+vec2(uTime*.018,0.))*.65+vn(vW.xz*.034-vec2(uTime*.03,0.))*.35; float sea=smoothstep(150.,380.,d)*smoothstep(34.,8.,vW.y-uShift+(n-.5)*40.)*high*smoothstep(.36,.62,n); c=mix(c,air*1.18+uSunCol*.06,sea*.85); } } return c; }
float line(float x,float w){return 1.-smoothstep(w*.5,w*.5+fwidth(x)*1.2+1e-4,abs(x));}
vec2 strip(float row,float u,float v){ if(v<.004||v>.996)return vec2(0.); return textureLod(uFolds,vec2(u,(row+v)/5.),0.).xy; }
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
float tattoo(vec3 p){
  float s=sign(p.x),x=abs(p.x),m=0.; vec3 q=vec3(x,p.y,p.z);
  if(p.y>1.545){
    float fr=step(.0,p.z),ey=p.y-1.627; m=max(m,step(x,.0135-.006*smoothstep(1.66,1.60,p.y))*step(1.605,p.y)*fr);
    vec2 e=vec2(x-.047,ey>0.?ey*.72:ey*.95); float r=length(e); float ar=fract((r-.030)/.0185); m=max(m,step(.52,ar)*step(.031,r)*step(r,.115)*step(.0195,x)*step(1.572,p.y)*step(-.045,p.z));
    return m; }
  if(x>.292&&p.y>1.2){
    float t=x-.292,up=step(1.42,p.y),z=step(0.,p.z)*.03+up*.024; float tt=t+z;
    m=max(m,step(.10,tt)*step(tt,.126)); m=max(m,step(.158,tt)*step(tt,.184)); m=max(m,step(abs(p.y-1.436),.011)*step(.03,t)*step(t,.128)*step(0.,p.z));
    m=max(m,step(.265,t)*step(t,.29)); m=max(m,step(.345,t+z*.5)*step(t+z*.5,.37)); m=max(m,step(.40,t)*step(t,.418)); return m; }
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
float muscle(vec3 p){
  float x=abs(p.x),m=0.; if(p.z<.0||x>.24)return 0.; vec2 q=vec2(x,p.y);
  m=max(m,ell(q,vec2(.104,1.345),vec2(.104,.07),.0046)*step(q.y,1.335)*step(.018,x));
  m=max(m,(1.-smoothstep(.0012,.0028,x))*step(p.y,1.30)*step(1.0,p.y));
  for(int i=0;i<3;i++){ float y=1.225-float(i)*.062; m=max(m,(1.-smoothstep(.001,.0026,abs(q.y-y-.10*abs(x-.034))))*step(.008,x)*step(x,.062)); }
  m=max(m,(1.-smoothstep(.001,.0028,abs(x-.074-.03*smoothstep(1.1,1.25,p.y))))*step(1.06,p.y)*step(p.y,1.27));
  m=max(m,(1.-smoothstep(.001,.0028,abs(q.y-1.425-.12*(x-.04))))*step(.03,x)*step(x,.15));
  return m; }
vec2 stk(vec2 p,vec2 A,vec2 B,float bow,float w,float aa){
  vec2 d=B-A; float L=length(d); d/=L; vec2 q=p-A; float t=dot(q,d)/L; if(t<0.||t>1.)return vec2(0.);
  float n=d.x*q.y-d.y*q.x-bow*4.*t*(1.-t),s=sign(bow); n*=s; float th=w*smoothstep(0.,.10,t)*(1.-.88*t); float sw=w*4.2*smoothstep(0.,.25,t)*(1.-t);
  return vec2(smoothstep(-aa,aa,n)*(1.-smoothstep(sw-aa,sw+aa,n))*step(.0008,sw),(1.-smoothstep(th*.5,th*.5+aa,abs(n)))*smoothstep(1.,.93,t)); }
const vec4 ANA[13]=vec4[13](vec4(-0.01,0.035,0.118,0.135),vec4(0.118,0.135,0.050,0.192),vec4(0.112,0.066,0.226,0.078),vec4(0.128,0.150,0.222,0.128),vec4(0.222,0.080,0.244,0.128),vec4(0.215,0.158,0.360,0.108),vec4(0.285,0.060,0.400,0.082),vec4(0.405,0.088,0.462,0.092),vec4(0.105,0.082,0.198,0.118),vec4(0.120,0.160,0.198,0.122),vec4(0.236,0.078,0.262,0.120),vec4(0.262,0.128,0.400,0.104),vec4(0.058,1.560,0.014,1.478));
const vec2 ANW[13]=vec2[13](vec2(0.018,0.0052),vec2(0.012,0.0046),vec2(0.014,0.0050),vec2(-0.010,0.0040),vec2(0.008,0.0044),vec2(-0.014,0.0046),vec2(-0.010,0.0040),vec2(0.002,0.0034),vec2(0.014,0.0048),vec2(-0.010,0.0042),vec2(0.009,0.0048),vec2(-0.012,0.0044),vec2(-0.004,0.0040));
vec2 anatomy(){
  float x=abs(vR.x),aa=0.; vec2 f=vec2(0.),p=vec2(0.); int from=0,to=0,skip=0;
  if(x>uSho-.06&&vR.y>1.2){
    float b=abs(atan(vR.z-uElbZ,-(vR.y-1.405)))*.065,u=x-uSho,el=uElb.x-uSho; p=vec2(x<uElb.x?u/el*.25:.25+x-uElb.x,b); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4;
    if(vR.z>uElbZ)to=8; else { to=6; skip=6; } }
  else if(vR.y>1.44&&vR.y<1.57&&vR.z>.0){ p=vec2(x,vR.y); aa=max(fwidth(p.x),fwidth(p.y))*.9+1e-4; from=12; to=13; }
  for(int i=from;i<to;i++){ int k=skip>0&&i>1?i+skip:i; f=max(f,stk(p,ANA[k].xy,ANA[k].zw,ANW[k].x,ANW[k].y,aa)); }
  return f; }

const vec4 GARB[17]=vec4[17](vec4(.170,1.345,.058,1.265),vec4(.158,1.292,.085,1.225),vec4(.152,1.135,.030,1.172),vec4(.148,1.078,.052,1.062),vec4(.190,1.262,.118,1.215),vec4(.150,1.215,.092,1.150),
  vec4(.012,.105,.135,.150),vec4(.232,.055,.208,.170),vec4(.272,.170,.322,.080),vec4(.405,.075,.350,.150),
  vec4(-.085,.905,.030,.775),vec4(.095,.880,.010,.815),vec4(-.095,.545,.050,.470),vec4(.090,.470,-.015,.425),vec4(-.060,.405,.045,.360),vec4(-.090,.205,.055,.160),vec4(.085,.150,-.020,.118));
const float GARW[17]=float[17](.040,.026,.034,.022,.022,.020, .040,.036,.030,.024, .050,.030,.046,.032,.022,.034,.024);
vec2 wedge(vec2 p,vec2 A,vec2 B,float w,float aa){
  vec2 d=B-A; float L=length(d); d/=L; vec2 q=p-A; float t=dot(q,d)/L; if(t<0.||t>1.)return vec2(0.);
  float n=(d.x*q.y-d.y*q.x)*(d.x>=0.?1.:-1.); float k=1.-t,up=w*.10*k,dn=w*.90*k;
  float sh=(1.-smoothstep(up-aa,up+aa,n))*smoothstep(-dn-aa,-dn+aa,n)*smoothstep(0.,.08,t);
  float th=.0034*smoothstep(0.,.15,t)*(1.-.8*t); return vec2(sh,(1.-smoothstep(th*.5,th*.5+aa,abs(n-up)))*smoothstep(0.,.10,t)); }
vec2 garb(){
  float x=abs(vR.x),y=vR.y,aa; vec2 p,f=vec2(0.); int from,to;
  if(x>uSho+.01&&y>1.2){ p=vec2(x-uSho,abs(atan(vR.z-uElbZ,-(y-1.405)))*.065); from=6; to=10; }
  else if(y>.95){ if(y>1.5)return f; p=vec2(x+(vR.x<0.?.012:0.),y+(vR.x<0.?.028:-.004)); from=vR.z<0.?2:0; to=6; }
  else { float t=clamp((.92-y)/.805,0.,1.); float a=atan(x-mix(.094,.055,t),vR.z-mix(.006,-.032,t)); p=vec2(a*.062+(vR.x<0.?.012:-.008),y+(vR.x<0.?.014:0.)); from=10; to=17; }
  aa=max(fwidth(vR.x)+fwidth(vR.z),fwidth(y))*.6+2e-4;
  for(int i=from;i<to;i++)f=max(f,wedge(p,GARB[i].xy,GARB[i].zw,GARW[i],aa));
  return f; }

// o que o pós-processamento do jogo faz com a cor (src/render/post.js), aqui por material. who: 1 cenário, 2 lutador
vec3 tone_(vec3 x){ x=max(x,vec3(0.)); float m=max(x.r,max(x.g,x.b))+1e-5,k=m<.62?m:.62+.38*(1.-exp(-(m-.62)/.38)); return mix(x*(k/m),vec3(k),smoothstep(1.3,5.,m)*.85); }
vec3 finish(vec4 o){ vec3 c=o.rgb; float raw=max(c.r,max(c.g,c.b)),chr=(raw-min(c.r,min(c.g,c.b)))/(raw+.001); float hot=smoothstep(1.3,2.4,raw);
  c=pow(tone_(c*1.28),vec3(1./2.2)); float L=dot(c,vec3(.3,.59,.11)); c=mix(vec3(L),c,1.26000); c=clamp((c-.46)*1.12000+.46,vec3(0.),vec3(1.));
  float sc=clamp(1.-abs(o.a-1.),0.,1.)*1.000, fig=clamp(o.a-1.,0.,1.)*1.000; float l=dot(c,vec3(.3,.59,.11));
  vec3 b=mix(vec3(l),c,1.10); b=(b-.55)*1.18+.47; b*=mix(vec3(.80,.90,1.18),vec3(1.03,1.0,.95),smoothstep(.25,.75,l)); c=mix(c,clamp(b,vec3(0.),vec3(1.)),sc*(1.-hot));
  c=mix(c,clamp((mix(vec3(l),c,1.18)-.5)*1.10+.54,vec3(0.),vec3(1.)),fig);
  float keep=max(smoothstep(.9,1.4,raw)*smoothstep(.2,.55,chr),smoothstep(3.,5.,raw)), w=clamp(1.-abs(o.a-1.),0.,1.)*(1.-keep);
  vec3 md=mix(vec3(dot(c,vec3(.3,.59,.11))),c,0.88320)*0.92000*vec3(1,1,1); c=clamp(mix(c,md,w),vec3(0.),vec3(1.));
  return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(vec3(.04045), c)); }

vec4 cel_main(bool FF_, vec2 FC_, float SH_){
  vec3 N=normalize(vN),Vd=normalize(vCam-vW); vec3 base=vC; float spec=0.,emi=0.,line_=0.; vec3 emc=vec3(0.);
  if(uDissolve>0.){ float n=fbm(vR.xy*14.+vR.z*9.)*.75+ (vR.y*.18); float e=n-uDissolve*1.35+.2; if(e<0.)return vec4(0.); if(e<.06){emi=1.;emc=mix(vec3(6.,.6,1.2),vec3(3.,1.6,.7),e*16.);} }
    if(uTint.a>0.)base=mix(base,uTint.rgb*(dot(base,vec3(.4,.45,.15))*1.7+.05),uTint.a);
    vec3 oc=mix(base*.10,uInk,.55);
      oc=mix(base*base*.16+base*.03,uInk,.38); if(mod(floor(vMat+.5),10.)<2.5&&vMat<2.5&&vMat>.5)oc=mix(vec3(.12,.022,.012),uInk,vMat>1.5?.7:.25);
        oc*=.6;
    oc=mix(oc,uFlashCol*2.,uFlash*.8); if(emi>0.)oc=emc; return vec4(fogIt(oc),2.);

}
void vertex(){
  vec3 position=VERTEX; vec3 normal=NORMAL;
  vec3 aSN=CUSTOM0.xyz;
  float aMat=CUSTOM0.w;
  vec3 aColor=CUSTOM1.xyz;
  float aSway=CUSTOM1.w;
  vec4 aFold=CUSTOM2;
  vec2 aArm=CUSTOM3.xy;
  vec2 uv=UV;
  vec4 skinWeight=COLOR;
  vCam=CAMERA_POSITION_WORLD; vCamF=-vec3(VIEW_MATRIX[0][2],VIEW_MATRIX[1][2],VIEW_MATRIX[2][2]);

  vec3 p=position,n=normal,sn=aSN; vR=position; vRN=normal;
    if(uLift>0.)vR.y=vR.y<.92+uLift?vR.y*.92/(.92+uLift):vR.y-uLift;
  vC=aColor; vMat=aMat; vInst=0.;
    vFo=vec4(aFold.x*16.,aFold.yzw); vBody=0.;
      vBody=1.;
  mat4 m=MODEL_MATRIX;
    int bi0=int(UV2.x+.5),bi1=int(UV2.y+.5); mat4 boneMatX=bones[bi0%256],boneMatY=bones[bi0/256],boneMatZ=bones[bi1%256],boneMatW=bones[bi1/256];
    mat4 sk=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;
    sk=sk;
    if(aMat>2.5&&aMat<3.5){ float s=length(aSN-normal)*0.; p.xz+=vec2(sin(uTime*3.+position.y*30.),cos(uTime*2.3+position.x*30.))*.0025*clamp((length(position-vec3(0.,1.66,0.))-.12)*10.,0.,1.); }
    { float be=p.x>0.?uElb.z:uElb.w,e=abs(p.x)-uElb.x; vec2 r=vec2(p.y-uElb.y,p.z-uElbZ); float l=length(r);
      if(be>.01&&e>-.26&&e<.1&&l<.17&&l>.004){ r/=l; float bk=max(0.,-r.y),fr=max(0.,r.y),b=e+.115,T=uElbK.x*exp(-e*e/.0009)*bk*bk,B=uElbK.y*exp(-b*b/.0032)*fr,C=uElbK.z*exp(-e*e/.0012)*fr;
        p.yz+=r*(T+B-C)*be; float g=(-2.*e/.0009*T-2.*b/.0032*B)*be*(p.x>0.?1.:-1.); n=normalize(n-vec3(g,0.,0.)*.8); } }
    p=(sk*vec4(p,1.)).xyz; n=mat3(sk)*n; sn=mat3(sk)*sn;
  vec4 w=m*vec4(p,1.); vN=normalize(mat3(m)*n); vec3 wsn=normalize(mat3(m)*sn);
    vec3 sl_=uSmearL*aArm.x+uSmearR*aArm.y,sm=uSmear+sl_; float sl=length(sm); vSm=vec2(length(sl_),length(uSmear));
    if(sl>.002){ float f=max(0.,dot(wsn,-sm/sl)); float st=fract(sin(floor(dot(position,vec3(31.,47.,29.)))*12.9)*4375.5); w.xyz-=sm*f*(.3+.7*st); }
    if(aSway>0.){ float ph=position.x*17.+position.z*23.+position.y*11.; vec3 off=uSway+vec3(sin(uTime*2.3+ph),.35*sin(uTime*3.4+ph*1.3),cos(uTime*1.9+ph))*uSwayA; vec3 r=normalize(w.xyz-uSwayC); off-=r*min(dot(off,r),0.)*.8; w.xyz+=off*aSway; }
    float d=length(vCam-w.xyz); float lw=1.;
      lw=mix(1.45,.8,smoothstep(-.5,.75,dot(wsn,uKey)))*uLineK;
        lw=mix(.92,.30,smoothstep(-.5,.75,dot(wsn,uKey)))*uLineK;
      lw*=.92+.16*sin(position.y*19.+position.x*11.); if(aMat>2.5&&aMat<3.5)lw*=.8;
    w.xyz+=wsn*uOut*lw*(.35+clamp(d,1.5,16.)*.17);
  vW=w.xyz; VERTEX=(VIEW_MATRIX*w).xyz;

  vInst=uInst>.5?fract(MODEL_MATRIX[3].x*3.17+MODEL_MATRIX[3].z*7.31+MODEL_MATRIX[3].y*1.7):0.;
  NORMAL=normalize(mat3(VIEW_MATRIX)*vN);
}
void fragment(){
  ALBEDO=finish(cel_main(FRONT_FACING,FRAGCOORD.xy,1.));
}
