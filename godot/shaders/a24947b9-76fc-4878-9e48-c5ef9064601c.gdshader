shader_type spatial;
render_mode skip_vertex_transform, cull_back, fog_disabled, ambient_light_disabled, specular_disabled;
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
uniform float uPhoto;
uniform float uPSoft;
uniform float uPWeap;
uniform float uPOn;
uniform sampler2D uPCloth : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D uPLeather : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D uPMetal : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D uPSkin : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D uPHair : repeat_enable, filter_linear_mipmap_anisotropic;
uniform float uAnime;
uniform float uAnimeHead;
uniform float uInst;
varying vec4 vFo;
varying float vBody;
varying vec3 vP;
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
  
float flat_(sampler2D t,vec2 q,vec3 n,float w,inout vec3 lean){
  vec3 m=texture(t,q).xyz; vec2 a=dFdx(q),b=dFdy(q); vec3 r1=cross(dFdy(vW),n),r2=cross(n,dFdx(vW)); vec3 T=r1*a.x+r2*b.x,B=r1*a.y+r2*b.y; float l=max(dot(T,T),dot(B,B));
  if(l>1e-20){ T*=inversesqrt(l); B*=inversesqrt(l); float s=sign(dot(dFdx(vW),r1)); lean+=(T*(m.x*2.-1.)+B*(m.y*2.-1.))*s*w; }
  return (m.z-.5)*w; }
float wrap_(sampler2D t,vec3 p,vec3 w,float k,vec3 n,inout vec3 lean){ return flat_(t,p.zy*k,n,w.x,lean)+flat_(t,p.xz*k,n,w.y,lean)+flat_(t,p.xy*k,n,w.z,lean); }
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
  float mt=floor(vMat+.5),drawn=0.; vec3 hd_=vec3(0.); float ndlBias=0.; vec3 Ns=N;
    if(!FF_)Ns=-N;
    bool bare=mt==1.||mt==2.,tight=mt==16.;
    if(bare||tight){
      if(mt==2.)base=mix(base,vec3(.035,.07,.22),tattooAA(vR));
      float mk=tight?.7:uInkBody; if(mk>0.)line_=max(line_,muscle(vR)*mk);
      vec2 an_=anatomy(); ndlBias=(tight?-.8:-1.5)*an_.x; line_=max(line_,an_.y*(tight?.7:1.));
        ndlBias=(tight?-1.3:-2.4)*an_.x; line_*=.6;
    } else if(mt>10.5&&mt<14.){
      vec2 fd=folds(mt); float w=fwidth(fd.x)*.7+.02; drawn=smoothstep(.5-w,.5+w,fd.x); line_=max(line_,smoothstep(.35,.6,fd.y)*.85); ndlBias=.16+min(0.,vFo.z)*.25;
    } else if(mt==10.){
      ndlBias=vFo.z*1.15; line_=max(line_,smoothstep(.42,.62,vFo.w)*.72);
    } else if(mt>16.5&&mt<20.5){
      hd_=hide(mt); float w=fwidth(hd_.x)*.7+.03; drawn=smoothstep(.45-w,.45+w,hd_.x); line_=max(line_,smoothstep(.22,.60,hd_.y)*.95*uInkK); ndlBias=vFo.z*.7;
      float hl=dot(Ns,normalize(uKey+Vd))-vFo.z*.10+(vn(vec2(vRN.x*5.+vR.y*9.,vRN.z*5.+vR.x*6.))-.5)*.10,e=fwidth(hl)+.008; spec=smoothstep(.955-e,.955+e,hl)+.45*smoothstep(.86-e,.86+e,hl);
    } else if(mt==3.&&vFo.w>.6&&vFo.w<.9){
      ndlBias=0.;
    } else if(mt==3.&&vFo.w>.5){
      float id=h11(floor(vFo.x)+3.),f=fract(vFo.x),u=abs(f-.5)*2.,t=vFo.y,e=fwidth(t)+.006; ndlBias=(id-.5)*.26-.12*u*u;
      vec2 sl=abs(vec2(f)-vec2(.34,.62)-(id-.5)*.12); float lw=.030*(1.-t)*smoothstep(.16,.45,t),le=fwidth(f)*.8+.002; line_=max(line_,(1.-smoothstep(lw,lw+le,min(sl.x,sl.y)))*step(.16,t)*.42);
      if(uGloss>0.){ float c=.34+.10*id+.13*u*u,h=.060*(1.-u*u*1.15); spec=smoothstep(-e,e,h-abs(t-c))*smoothstep(.62,.68,dot(Ns,normalize(uKey+Vd+vec3(0.,.5,0.))))*.8; }
    } else if(mt==3.){
      float st=vFo.x; float n1=vn(vec2(st*26.,vFo.y*1.5)); ndlBias=(vn(vec2(st*9.,vFo.y*1.2+3.))-.5)*.30;
      float q_=abs(fract(st*.9+.5)-.5),e_=fwidth(st)*.9; line_=max(line_,(1.-smoothstep(.012,.012+e_,q_))*smoothstep(.12,.3,vFo.y)*(1.-smoothstep(.75,.95,vFo.y))*.30);
      if(uGloss>0.){ float tooth=abs(fract(st*2.5)-.5)*2.,lo=.28+.15*tooth,hi=.50-.10*tooth,e=fwidth(vFo.y)+.006; spec=smoothstep(lo-e,lo+e,vFo.y)*(1.-smoothstep(hi-e,hi+e,vFo.y))*smoothstep(.66,.72,dot(Ns,normalize(uKey+Vd+vec3(0.,.5,0.)))); spec=max(spec,smoothstep(.72,.78,vn(vec2(st*13.+7.,vFo.y*1.1)))*smoothstep(.12,.2,vFo.y)*(1.-smoothstep(.80,.96,vFo.y))*.42); }
    } else if(mt==4.){
      float s=dot(reflect(-Vd,Ns),uKey); spec=step(.55,s)*.6+step(-.05,s)*.12;
    } else if(mt==6.){
      float s=vR.y*46.+vR.x*9.+sin(vR.z*20.)*.8; line_=line(fract(s)-.5,.12)*.75;
    } else if(mt==7.){ emi=1.; emc=base*3.; }
    if(mt<9.5||mt==14.||mt==16.)ndlBias+=mt==3.?.12+vFo.z*1.9:vFo.z*.8;
    bool garbed=false,drawnSkin=false,drawnHair=false; float own_=1.,cut_=1.;
      garbed=uAnime>.5&&(mt==0.||mt==5.||mt==6.||(mt>9.5&&mt<14.)||(mt>15.5&&mt<20.5));
    drawnSkin=uAnimeHead>.5&&(mt==1.||mt==2.); drawnHair=uAnimeHead>.5&&mt==3.;
    vec3 flatBase=base;
    if(mt!=3.&&mt!=8.&&mt!=9.){ vec3 q=vR; float big=vn(q.xy*9.+q.z*7.+3.)-.5,mid=vn(q.zy*34.+q.x*23.)-.5,fine=(vn(q.xy*170.+q.z*130.)-.5)*clamp(1.6-fwidth(q.x+q.y)*200.,0.,1.);
      if(mt==1.||mt==2.){ base*=1.+big*.12+mid*.07+fine*.05; base*=mix(vec3(1.),vec3(1.05,.93,.90),smoothstep(.05,.35,vn(q.xy*21.+q.z*17.)-.45)); }
      else if(mt>16.5&&mt<20.5){ base*=1.+big*.05+mid*.06+fine*.10;
      }
      else { base*=1.+big*.04+mid*.04+fine*.14; float fold=vn(vec2(q.x*26.+q.z*19.+big*2.,q.y*6.))-.5; base*=1.+fold*.11;
        float dirt=smoothstep(.55,.02,q.y)*smoothstep(.35,.75,vn(q.xz*13.+q.y*8.)); base=mix(base,base*vec3(.70,.60,.50)+vec3(.012,.008,.004),dirt*.8); } }
    if(garbed&&abs(uAnime-2.)>.5||drawnSkin||drawnHair)base=flatBase;
    int pk=-1;
    float hairG=0.;
    if(uPOn>.5){
      if(mt==1.||mt==2.)pk=3; else if(mt==3.)pk=4; else if(mt==4.)pk=2; else if(mt>16.5&&mt<20.5)pk=1;
      else if(mt==0.||mt==5.||mt==6.||(mt>9.5&&mt<14.)||mt==16.){ pk=0; if(uPWeap>.5||(vC.r>vC.b*1.7&&vC.r>vC.g*1.2&&vC.r<.45))pk=1; }
    }
      if(garbed&&abs(uAnime-2.)>.5&&pk>=0&&pk<2||drawnSkin||drawnHair)pk=-1;
    if(pk>=0){
      vec3 pp=vP.z>.5?vec3(vP.xy,0.):vR,pw=pow(abs(vP.z>.5?vec3(0.,0.,1.):vRN),vec3(6.)); pw/=max(pw.x+pw.y+pw.z,1e-4);
      vec3 lean=vec3(0.); float g=0.,worn=0.;
      if(pk==0){ g=wrap_(uPCloth,pp,pw,5.,Ns,lean); worn=texture(uPLeather,(pp.xy+pp.z*.7)*1.1).z-.5; base*=1.+(g*1.7+worn*.35)*uPhoto; base+=vec3(.022,.021,.022)*g*1.6*uPhoto; Ns=normalize(Ns+lean*1.5*uPhoto); }
      else if(pk==1){ g=wrap_(uPLeather,pp,pw,3.,Ns,lean); worn=texture(uPMetal,(pp.xy+pp.z*.6)*1.3).z-.5; base*=1.+(g*1.6+worn*.45)*uPhoto; base+=vec3(.026,.023,.022)*max(g,0.)*uPhoto; Ns=normalize(Ns+lean*1.4*uPhoto); }
      else if(pk==2){ g=wrap_(uPMetal,pp,pw,3.5,Ns,lean); base*=1.+g*1.9*uPhoto; Ns=normalize(Ns+lean*.7*uPhoto); }
      else if(pk==3){
          g=wrap_(uPSkin,pp,pw,4.,Ns,lean); base*=1.+g*.75*uPhoto; base*=mix(vec3(1.),vec3(1.04,.94,.91),clamp(-g*4.,0.,1.)*uPhoto); Ns=normalize(Ns+lean*.55*uPhoto);
      }
      else { float a=atan(vR.x,vR.z+.004); vec2 q=vec2(a*.48,vR.y*1.4); g=flat_(uPHair,q,Ns,1.,lean); hairG=g; float pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15))); base*=1.+g*mix(4.,1.4,pale)*uPhoto; base+=vec3(.022,.028,.045)*max(g,0.)*(1.-pale)*uPhoto; Ns=normalize(Ns+lean*1.8*uPhoto); }
        if(garbed&&pk<2)base=mix(flatBase,base,.55);
      drawn*=1.-.7*uPSoft; line_*=1.-(pk==3?0.:.4)*uPSoft; hd_.z*=1.-.75*uPSoft; hd_.x*=1.-.5*uPSoft;
    }
    base*=mix(1.,.82,smoothstep(.55,.92,dot(base,vec3(.3,.55,.15))));
  float nd=dot(Ns,uKey)+ndlBias*.55,sh=1.;
  float aa=fwidth(nd)*.8+.006;
    aa+=.03;
    const float EDGE=.17;
  float lit=smoothstep(EDGE-aa,EDGE+aa,nd)*sh; if(mt==15.)lit=1.;
  float deep=smoothstep(-.42-aa,-.42+aa,nd); lit*=1.-drawn;
  vec3 sun=uSunCol,shd=base*mix(uDeep,uShade,deep); float wetK=0.;
    bool skinCore=mt==1.||mt==2.||mt==8.; float da=fwidth(nd)*.8+.03; deep=smoothstep(-.30-da,-.30+da,nd);
    float lum=dot(base,vec3(.3,.55,.15)); base=max(mix(vec3(lum),base,.94),0.); sun=mix(vec3(1.02),uSunCol,.28);
    vec3 tint=mix(vec3(.44,.43,.56),vec3(.58,.56,.72),smoothstep(.03,.5,lum));
    if(mt==1.||mt==2.||mt==8.)tint=vec3(.80,.49,.40);
    if(mt==3.)tint=mix(vec3(.48,.46,.60),vec3(.56,.56,.76),smoothstep(.05,.6,lum));
    if(mt==3.&&vFo.w>.6&&vFo.w<.9)tint=mix(tint,vec3(.62,.65,.73),smoothstep(.2,.6,lum));
    shd=base*tint*mix(mix(vec3(1.),skinCore?vec3(.80,.62,.60):vec3(.66,.64,.74),uDeepK),vec3(1.),deep)*(1.-.25*drawn)*mix(vec3(1.),uShade/max(max(uShade.r,uShade.g),uShade.b),.35); shd=mix(base,shd,uShadowK);
  {
    float own=smoothstep(.25,.75,1.);
      own_=own;
    if(mt!=9.){ lit=mix(lit,smoothstep(-.10,.70,nd),.6); lit*=mix(1.,own,.92); }
    vec3 key=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,.001)),amb=uShade/max(max(uShade.r,uShade.g),max(uShade.b,.001));
      if(mt!=9.&&mt!=8.){ float fall=smoothstep(-.45,.95,nd)*(mt==3.||mt==1.||mt==2.?1.:.86);
        lit=mix(lit,fall*mix(1.,own,.9),uPSoft*.9); shd=mix(shd,shd*(.62+.5*smoothstep(-1.,.1,nd)),uPSoft*.6); }
    sun=mix(vec3(1.),key,.6)*.99; shd*=mix(vec3(1.),amb,.55)*(.78+.30*clamp(Ns.y*.5+.5,0.,1.));
    shd+=base*uFogCol*.10*max(-Ns.y*.5+.5,0.);
  }
  vec3 col=mix(shd,base*sun,lit);
  if(wetK>0.){ vec3 V_=normalize(vCam-vW); float fr=pow(1.-max(dot(vec3(0.,1.,0.),V_),0.),3.); col=mix(col,uFogCol*1.05,wetK*(.12+.62*fr)*max(N.y,0.)); }
    bool skin=mt==1.||mt==2.||mt==8.; vec3 H=normalize(uKey+Vd); float nh=dot(Ns,H),gw=fwidth(nh)+.004;
    if(skin){ float sh1=smoothstep(.80-gw*2.,.80+gw*2.+.03,nh),sh2=smoothstep(.955-gw,.955+gw,nh); col+=(sh1*.20+sh2*.55)*lit*uGloss*(mt==2.?vec3(.40,.42,.50):vec3(.74,.62,.50)); }
    else if(mt==0.||mt==5.||(mt>9.5&&mt<14.)||mt==16.){ float top=smoothstep(.74-da,.74+da,nd),sh2=smoothstep(.93-gw,.93+gw,nh); col+=(top*.16+sh2*(mt==16.?.34:.14))*lit*(1.-line_)*uGloss*(base*.9+.05); }
    col=mix(col,mt==1.?base*vec3(.20,.05,.035):col*.16,line_);
    if(mt==3.){ col=mix(col,base*1.28+vec3(.035,.04,.06),smoothstep(.50-da,.50+da,nd)*(vFo.w>.6&&vFo.w<.9?.22:.8)*min(1.,uGloss)); col=mix(col,base*1.85+vec3(.11,.13,.19),min(1.,spec*uGloss)*(.35+.6*lit)); } else if(mt>16.5&&mt<20.5){ float dk=max(1.-smoothstep(-.34-aa,-.34+aa,nd),drawn*(1.-smoothstep(.10-aa,.10+aa,nd))); vec3 hi=base*1.7+vec3(.075,.08,.098); col=mix(base*uShade/max(max(uShade.r,uShade.g),uShade.b)*.50,base*sun*1.12,lit); col=mix(col,base*.24,dk); col=mix(col,hi*1.35,clamp(spec*uGloss*.62,0.,.85)*lit); col=mix(col,hi*1.25,hd_.z*(.30+.60*lit)); col=mix(col,base*.10,line_); } else col+=spec*uSunCol*(.25+.75*lit)*mix(vec3(1.),base+.3,.4);
    if(mt==3.){
      float a=atan(vR.x,vR.z+.004),fade=clamp(1.5-fwidth(a)*70.,0.,1.),n1=vn(vec2(a*34.,vR.y*7.))-.5,n2=(vn(vec2(a*105.+7.,vR.y*15.))-.5)*fade,pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15)));
      col*=1.+(n1*.30+n2*.26)*(1.-.45*pale);
      col*=1.-.30*smoothstep(.22,.34,n2*.9+n1*.3)*fade;
      col=mix(col,col*vec3(.66,.69,.84),pale*fade*max(smoothstep(.04,.24,n2),.8*smoothstep(.14,.30,n1)));
      vec3 T=normalize(vec3(0.,1.,0.)-Ns*Ns.y+1e-4),H=normalize(uKey+Vd); float th=dot(T,H)+n1*.34+n2*.22,ring=1.-smoothstep(.03,.17,abs(th-.06)); ring*=smoothstep(-.12,.10,n2+n1*.4);
      col=mix(col,col+(base*1.1+vec3(.085,.10,.15))*(1.-.75*pale),ring*(.20+.65*lit)*(1.-line_));
      col*=mix(.74,1.,smoothstep(1.52,1.76,vR.y)); }
    if(garbed){
      bool heavy=uAnime>2.5,grainy=abs(uAnime-2.)<.5; vec2 gf=vBody>.5?garb():vec2(0.); float tone_=dot(base,vec3(.3,.55,.15)),dark=1.-smoothstep(.015,.10,tone_);
      vec3 paint=base+vec3(.011,.012,.018)*dark;
      float t=dot(Ns,uKey)+(mt<9.5?vFo.z*.22:0.),w=fwidth(t)*.8+(grainy?.05:.006);
      float l=smoothstep(.22-w,.22+w,t)*smoothstep(.42,.58,own_)*(1.-drawn)*(1.-gf.x);
      vec3 key=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,.001)),amb=uShade/max(max(uShade.r,uShade.g),max(uShade.b,.001));
      vec3 top=paint*mix(vec3(1.),key,.55)*(heavy?1.14:1.06),low=paint*mix(heavy?vec3(.36,.33,.52):vec3(.50,.47,.66),heavy?vec3(.30):vec3(.42),dark)*mix(vec3(1.),amb,.4);
      col=mix(low,top,l);
      float e=smoothstep(-.38-w,-.38+w,t); col*=mix(heavy?.45:.78,1.,max(e,l));
      float hi=smoothstep(.86-w,.86+w,t)*l; float gloss_=mt>16.5&&mt<20.5?1.:.4; col+=(paint*.30+vec3(.016,.020,.032)*dark)*hi*gloss_*(heavy?1.6:1.);
      if(mt>16.5&&mt<20.5)col=mix(col,paint*1.8+vec3(.05,.058,.085),smoothstep(.45,.60,hd_.z)*(.25+.55*l));
      float ink=max(line_,gf.y*(heavy?1.:.85)); col=mix(col,paint*(heavy?.06:.14),ink);
    }
    vec3 keyH=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,.001));
    if(drawnSkin){
      float t=dot(Ns,uKey)+ndlBias*.55,w=fwidth(t)*.8+.008,own=smoothstep(.42,.58,own_);
        float l=smoothstep(.17-w,.17+w,t)*own;
      vec3 top=base*mix(vec3(1.),keyH,.5)*1.04,low=base*vec3(.66,.40,.40);
      col=mix(low,top,l);
        col*=mix(vec3(.70,.60,.66),vec3(1.),max(l,smoothstep(-.42-w,-.42+w,t)));
        col+=vec3(.16,.13,.10)*smoothstep(.90-w,.90+w,t)*l;
      col=mix(col,base*vec3(.20,.05,.035),line_);
    }
    if(drawnHair){
      bool sheet=vFo.w>.6&&vFo.w<.9; float t=dot(Ns,uKey)+ndlBias*.55,w=fwidth(t)*.8+.008,pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15)));
      float l=smoothstep(.20-w,.20+w,t)*smoothstep(.42,.58,own_);
      vec3 paint=base+vec3(.010,.012,.022)*(1.-pale);
      col=mix(paint*mix(vec3(.34,.32,.52),vec3(.46,.49,.66),pale),paint*mix(vec3(1.),keyH,.4)*mix(1.06,.86,pale),l);
      col*=mix(mix(.45,.80,pale),1.,max(l,smoothstep(-.36-w,-.36+w,t)));
      float a=atan(vR.x,vR.z+.004),tooth=abs(fract(a*5.5)-.5)*2.,tooth2=abs(fract(a*13.+.3)-.5)*2.;
      float y0=1.712+.030*tooth+.012*tooth2,th=.006+.022*tooth*tooth,e=fwidth(vR.y)+.001;
      float ring=(1.-smoothstep(th-e,th+e,abs(vR.y-y0)))*smoothstep(-.15,.25,dot(Ns,uKey));
      col=mix(col,mix(paint*2.2+vec3(.10,.15,.30),paint*1.12+vec3(.10,.11,.15),pale),ring*(sheet?.8:.9)*mix(1.,.8,pale));
      col=mix(col,paint*.06,line_);
    }
      if(garbed&&pk<2&&abs(uAnime-2.)>.5||drawnSkin||drawnHair)pk=-1;
    if(pk>=0&&uPSoft>0.){
      vec3 H2=normalize(uKey+Vd); float h=max(dot(Ns,H2),0.); vec3 R=reflect(-Vd,Ns);
      if(pk==1)col+=pow(h,40.)*(vP.z>.5?.025:.11)*(.3+.7*lit)*uSunCol*uPSoft;
      else if(pk==4){ vec3 T=normalize(vec3(0.,1.,0.)-Ns*Ns.y+1e-4); float th=dot(T,H2)+hairG*1.5,ring=exp(-pow((th-.08)/.10,2.)),pale=smoothstep(.22,.6,dot(base,vec3(.3,.55,.15))); col+=ring*(base*.9+vec3(.055,.07,.115))*(1.-.8*pale)*(.25+.75*lit)*(1.-line_)*clamp(.6+hairG*5.,0.,1.)*uPSoft; }
      else if(pk==3)col+=pow(h,22.)*.09*lit*uSunCol*uPSoft;
      else if(pk==2){ vec3 env=mix(vec3(.10,.085,.07),vec3(.62,.70,.85),smoothstep(-.35,.55,R.y)); col=mix(col,base*env*1.5+base*col*.4,.6*uPSoft)+pow(h,70.)*.9*uSunCol*uPSoft; }
      else if(pk==0)col+=pow(1.-max(dot(Ns,Vd),0.),3.)*(base*.35+.012)*uPSoft;
    }
  float fr=1.-max(dot(Ns,Vd),0.);
    vec3 bk=normalize(vec3(-uKey.x,.25,-uKey.z)); float re=mt<.5?.70:.58; float rm=smoothstep(re,re+.04,fr*(.55+.6*max(dot(Ns,bk),0.)));
    col+=rm*mix(vec3(1.),uRimCol,.6)*(base*.60+.24)*uRimAmt*uRimK*(mt==3.?.35:mt==12.&&abs(vR.x)<.03?0.:mt==0.&&vFo.w>.5?.1:1.);
      { vec3 kd=normalize(vec3(uKey.x,.45,uKey.z)); float r2=smoothstep(.50,.54,fr*(.35+.85*max(dot(Ns,kd),0.))); vec3 cool=mix(vec3(.55,.72,1.),uShade/max(max(uShade.r,uShade.g),uShade.b),.5)+uAura*.6; col+=r2*(1.-rm)*cool*(base*.40+.13)*uRim2K*(mt==3.?.7:mt==0.&&vFo.w>.5?.1:1.); }
      if(vSm.x+vSm.y>.03){
        float sa=clamp(vSm.x*3.2,0.,1.),sb=clamp(vSm.y*2.2,0.,1.); float k1=h11(floor(atan(vR.z,vR.y-1.405)*7.)+3.),k2=h11(floor(vR.y*70.)); float k=sa>sb?k1:k2;
        col=mix(col,k>.68?base*sun*1.25+.03:k<.30?shd*.8:base*sun*.92,max(sa,sb*.5)*step(.2,abs(k-.5)*2.)*.75); }
    if(uGeki>.01){
      vec3 gp=normalize(cross(uGekiDir,Vd)+1e-4); float gt=dot(vW,gp)*64.,ga=dot(vW,uGekiDir),gs=floor(uTime*18.); float id=floor(gt),gr=h11(id+gs*7.),gw=(.06+.26*gr)*smoothstep(0.,.25,uGeki); float brk=vn(vec2(ga*5.+gr*40.,id+gs));
      float gl=(1.-smoothstep(gw-.05,gw+.05,abs(fract(gt)-.5)))*step(.55,gr)*smoothstep(.40,.50,brk+uGeki*.12); col=mix(col,mix(uInk,shd*.12,.4),gl*mix(.90,.30,lit)*min(1.,uGeki*2.)); }
    bool inked=false;
    if(uAwake>.01&&(mt==3.||inked))col=mix(col,mix(uAwakeCol*.55,vec3(1.15),smoothstep(.12,.55,lum+lit*.22)*.7)*(.7+.5*lit),uAwake*.82);
    if(uVein>.01){
      vec3 vq=vR*vec3(19.,13.,19.); vq+=vec3(vn(vq.xy*.6),vn(vq.yz*.6),vn(vq.zx*.6))*2.6; float vl=1.-smoothstep(.012,.055,abs(vn(vec2(vq.x+vq.z*.8,vq.y))-.5)); float beat=.7+.3*sin(uTime*8.-length(vR.xy-vec2(0.,1.3))*11.);
      col=mix(col,vec3(.28,1.35,.16)*beat,vl*uVein*(mt==1.?1.:.3)); col+=vec3(.01,.07,0.)*uVein*beat; }
    if(uEnK>.01){
      vec3 sr=normalize(cross(Vd,vec3(0.,1.,0.))+1e-4),le=normalize(sr*(dot(sr,uKey)>0.?-.85:.85)+Vd*.12+vec3(0.,-.32,0.)); float ne=dot(Ns,le)+(vn(vec2(vR.x*7.+vR.z*7.,vR.y*6.-floor(uTime*14.)*.35))-.5)*.34,ew=fwidth(ne)+.01;
      float e1=smoothstep(.22-ew,.22+ew,ne),e2=smoothstep(.62-ew,.62+ew,ne); vec3 pc=uEn*(.30+base*1.15); col=mix(col,pc,(e1*.38+e2*.34)*uEnK*(1.-line_*.7)); }
    float am=smoothstep(.5,.62,fr); col+=am*uAura;
  for(int i=0;i<4;i++){ vec3 L=uPLp[i].xyz-vW; float d=length(L); float at=max(0.,1.-d/uPLp[i].w); float q=at*at*(.45+.55*smoothstep(-.05,.05,dot(Ns,L/max(d,.01)))); q=q*.6+.4*floor(q*4.+.5)/4.;
      col+=min(uPLc[i]*q,vec3(.52+.3*uEnergyK))*(base*.72+.025+.10*uEnergyK*smoothstep(.42,.5,fr));
  }
  col=mix(col,emc,clamp(emi,0.,1.)); col=mix(col,uFlashCol*(.35+col*.8+smoothstep(.45,.6,fr)*.9),min(uFlash*.4,.24));
  return vec4(fogIt(col),2.);

}
void vertex(){
  vec3 position=VERTEX; vec3 normal=NORMAL;
  vec3 aSN=CUSTOM0.xyz;
  float aMat=CUSTOM0.w;
  vec3 aColor=CUSTOM1.xyz;
  float aSway=CUSTOM1.w;
  vec4 aFold=CUSTOM2;
  vec2 aArm=CUSTOM3.xy;
  vec3 aRest=vec3(UV,UV2.x);
  vec2 uv=UV;
  vec4 skinWeight=COLOR;
  vCam=CAMERA_POSITION_WORLD; vCamF=-vec3(VIEW_MATRIX[0][2],VIEW_MATRIX[1][2],VIEW_MATRIX[2][2]);

  vec3 p=position,n=normal,sn=aSN; vR=position; vRN=normal;
    if(uLift>0.)vR.y=vR.y<.92+uLift?vR.y*.92/(.92+uLift):vR.y-uLift;
  vC=aColor; vMat=aMat; vInst=0.;
    vFo=vec4(aFold.x*16.,aFold.yzw); vBody=0.;
      vBody=1.;
      vP=aRest;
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
  vW=w.xyz; VERTEX=(VIEW_MATRIX*w).xyz;

  vInst=uInst>.5?fract(MODEL_MATRIX[3].x*3.17+MODEL_MATRIX[3].z*7.31+MODEL_MATRIX[3].y*1.7):0.;
  NORMAL=normalize(mat3(VIEW_MATRIX)*vN);
}
void fragment(){
  vFront=FRONT_FACING?1.:0.;
  ALBEDO=vec3(1.);
}
void light(){ if(LIGHT_IS_DIRECTIONAL){ vec4 o=cel_main(vFront>.5,FRAGCOORD.xy,ATTENUATION); DIFFUSE_LIGHT=finish(o); } }
