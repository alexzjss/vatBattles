shader_type spatial;
render_mode skip_vertex_transform, cull_front, fog_disabled, unshaded;
// GERADO por tools/shaders.py a partir do sombreador do jogo; não editar à mão
uniform float uTime;
uniform float uFlashS;
uniform float uStars;
uniform float uCover;
uniform float uOdd;
uniform float uAur;
uniform vec3 c_top;
uniform vec3 c_hor;
uniform vec3 c_ca;
uniform vec3 c_cb;
uniform vec3 uMoon;
uniform vec4 uGold;
uniform vec3 uSun;
uniform float uSunK;
uniform sampler2D uCloudT : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D uStarsT : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D uMoonT : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform float uTexOn;
varying vec3 d;
varying vec3 vCam;
varying vec3 vCamF;

float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
 
float moonFace(vec3 n,vec3 e,float R){ if(uTexOn<.5)return 1.; vec3 x=normalize(cross(e,vec3(0.,1.,0.))),y=cross(x,e); return .30+textureLod(uMoonT,vec2(dot(n,x),dot(n,y))/R*.43+.5,0.).r*1.02; }
vec2 skyAt(vec3 n,float turn){ return vec2(atan(n.x,-n.z)/6.2831853*2.+.5+turn, 1.-.86*exp(-asin(clamp(n.y,0.,1.))*1.25)); }
vec4 cloudAt(vec3 n,float turn){ vec3 c=textureLod(uCloudT,skyAt(n,turn),0.).rgb; return vec4(smoothstep(.28,1.,c.r),c.gb, smoothstep(.02,.14,n.y)); }
vec3 starsAt(vec3 n,float turn){ return textureLod(uStarsT,vec2(atan(n.x,-n.z)/6.2831853+.5+turn,min(asin(clamp(n.y,0.,1.))/1.5707963,.9)),0.).rgb*smoothstep(.02,.22,n.y); }
vec3 skyDetail(vec3 col,vec3 n,float t){ if(uTexOn<.5)return col; float l=dot(col,vec3(.3,.55,.15)); vec4 c=cloudAt(n,t*.0011); float k=c.r*c.a*(1.-smoothstep(.36,.62,l));
  vec3 dark=col*.60, lit=col*1.62+l*.34+.008; col=mix(col,mix(dark,lit,c.g*c.g),k*.92);
  col+=cloudAt(n,.37-t*.0006).b*c.a*(l*.32+.004)*(1.-k);
  col+=starsAt(n,t*.00012)*(1.-smoothstep(.02,.11,l))*(1.-k)*.85; return col; }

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


void vertex(){
  vec3 position=VERTEX;
  vCam=CAMERA_POSITION_WORLD; vCamF=-vec3(VIEW_MATRIX[0][2],VIEW_MATRIX[1][2],VIEW_MATRIX[2][2]);
d=position;vec4 p=PROJECTION_MATRIX*mat4(mat3(VIEW_MATRIX))*vec4(position,1.);POSITION=p; POSITION.z=p.w*1e-6; VERTEX=(VIEW_MATRIX*vec4(d,1.)).xyz;
}
void fragment(){
 vec3 n=normalize(d); float y=n.y; vec2 q=n.xz/(max(y,0.)+.24); float t=uTime*.010; vec3 gd=normalize(uGold.xyz);
    vec3 sky=mix(c_hor,c_top,smoothstep(-.02,.52,y)); vec3 sd=normalize(uSun); float sg=max(dot(n,sd),0.),warm=1.-smoothstep(.0,.35,sd.y);
    vec4 cv=cloudAt(n,uTime*.0012); float over=smoothstep(.6,1.05,uCover), k=smoothstep(max(.95-uCover,0.),1.22,cv.r)*cv.a;
    float st=smoothstep(.02,.25,uStars);
    if(uStars>.01){ sky+=starsAt(n,uTime*.00012)*uStars*1.2;
      vec3 mr=normalize(cross(uMoon,vec3(0.,1.,0.))),mu=cross(mr,uMoon); vec2 muv=vec2(dot(n,mr),dot(n,mu))/.072; float r=acos(clamp(dot(n,uMoon),-1.,1.));
      if(dot(n,uMoon)>0.&&max(abs(muv.x),abs(muv.y))<1.){ vec4 mt=textureLod(uMoonT,muv*.5+.5,0.); sky=mix(sky,mt.rgb*vec3(1.5,1.56,1.75),mt.a*st*(1.-uOdd)); }
      sky+=(exp(-r*14.)*vec3(.16,.20,.34)+exp(-r*3.5)*vec3(.035,.05,.10))*uStars*(1.-uOdd); }
    if(uAur>.01&&y>.02){
      vec2 p=n.xz/(y+.35); vec3 au=vec3(0.); for(int i=0;i<3;i++){ float fi=float(i),w=p.y*1.3+fi*1.1+vn(vec2(p.x*1.1+uTime*.02*(1.+fi),fi*9.))*2.2-1.1; float r=abs(fract(w*.33+fi*.21)-.5)*2.; float fold=exp(-r*r*26.)*(.35+.65*vn(vec2(p.x*7.+w*3.,uTime*.22+fi*5.))); au+=mix(vec3(.10,.85,.55),vec3(.42,.30,.85),smoothstep(.15,.75,y))*fold; }
      sky+=au*uAur*1.5*smoothstep(.04,.22,y)*smoothstep(1.,.5,y); }
    float sun=uSunK*(1.-uOdd)*(1.-over); vec3 sc=mix(vec3(1.25,1.16,.98),vec3(1.5,.72,.30),warm);
    sky+=sc*sun*(smoothstep(.99955,.99975,dot(n,sd))*3.+pow(sg,900.)*.9+pow(sg,60.)*.22+pow(sg,6.)*.10*(1.+warm*1.6));
    sky+=sc*sun*warm*pow(sg,3.)*(1.-smoothstep(0.,.3,y))*.28;
    vec3 cl=mix(mix(c_cb,c_hor,.45)*.80,mix(c_cb,c_ca,.6)*.92,smoothstep(.25,.72,cv.g)); cl=mix(cl,c_ca*.94,smoothstep(.68,1.,cv.g));
    cl+=sc*sun*pow(sg,8.)*(1.-smoothstep(.25,.85,k))*.55; cl=mix(cl,cl*.6+c_hor*.45,exp(-max(y,0.)*6.)*.7);
    k*=1.-.9*smoothstep(.20,.07,acos(clamp(dot(n,uMoon),-1.,1.)))*st;
    vec3 col=mix(sky,cl,k*.93);
    vec4 cw=cloudAt(n,.41-uTime*.0007); col=mix(col,mix(c_hor,c_ca,.6),cw.b*cw.a*.45*(1.-k)*(1.-uOdd));
    if(over>0.){ float o2=vn(q*1.3+vec2(t*4.,0.))*.6+vn(q*3.7-vec2(t*6.,0.))*.4; vec3 lid=mix(c_cb*.8,mix(c_cb,c_ca,.55),o2*.6+cv.g*.4*cv.r); col=mix(col,lid,over*smoothstep(-.02,.16,y)); }
    float a=k,b=cv.g,lit=cv.g*cv.r;
    float gl=max(dot(n,gd),0.); float sh=vn(vec2(atan(n.x-gd.x,n.y-gd.y)*7.,uTime*.05)); col+=vec3(1.0,.72,.30)*uGold.w*.55*(pow(gl,26.)*(.55+.5*a)+pow(gl,5.)*.22*(.6+.7*b)+pow(gl,9.)*.16*step(.55,sh)+lit*a*pow(gl,3.)*.7);
    if(uOdd>.5){ float an=atan(n.x,n.z)*1.6+y*3.-uTime*.02,v=fbm(vec2(an*1.7,y*5.+uTime*.03)); col+=mix(vec3(.40,.07,.70),vec3(.10,.04,.4),v)*smoothstep(.56,.60,v)*.45; vec3 e2=normalize(vec3(.1,.5,-1.)); float r=acos(clamp(dot(n,e2),-1.,1.)); col+=exp(-max(r-.19,0.)*7.)*vec3(.24,.05,.46); col=mix(col,vec3(.004,0.,.012),smoothstep(.192,.186,r)); col+=smoothstep(.013,0.,abs(r-.192))*vec3(2.0,.8,3.2); }
    col+=uFlashS*vec3(.55,.6,.85)*(.25+a); ALBEDO=finish(vec4((vec4(col,1.)).rgb,1.)); 
}
