shader_type spatial;
render_mode skip_vertex_transform, cull_disabled, fog_disabled, ambient_light_disabled, specular_disabled;
// GERADO por tools/shaders.py a partir do sombreador do jogo; não editar à mão
uniform mat4 bones[80];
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
uniform sampler2D uCards : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform float uFine;
uniform float uWild;
uniform float uReal;
uniform float uMist;
uniform float uCloudS;
uniform float uWet;
uniform float uLamp;
uniform sampler2D uNoise : repeat_disable, filter_nearest;
uniform float uTexOn;
uniform sampler2DArray uTA : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2DArray uNA : repeat_enable, filter_linear_mipmap_anisotropic;
uniform float uInst;
varying vec2 vUv;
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
 
vec3 rel(float t,vec2 q){ return texture(uTA,vec3(q,t)).rgb/max(textureLod(uTA,vec3(q,t),12.).rgb,vec3(.01)); }
vec2 bump2(float t,vec2 q){ return texture(uNA,vec3(q,t)).xy*2.-1.; }
vec3 tri(float t,vec3 p,vec3 w){ return rel(t,p.zy)*w.x+rel(t,p.xz)*w.y+rel(t,p.xy)*w.z; }
vec3 triN(float t,vec3 p,vec3 w){ vec2 a=bump2(t,p.zy),b=bump2(t,p.xz),c=bump2(t,p.xy); return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z; }
vec3 blendW(vec3 n){ vec3 w=pow(abs(n),vec3(4.)); return w/(w.x+w.y+w.z); }
float grain(vec2 q){ return vn(q*4.3)*.55+vn(q*11.7+3.1)*.30+vn(q*29.+7.7)*.15; }
vec2 carve(vec2 q){ float h=grain(q); return vec2(h-grain(q+vec2(.035,0.)),h-grain(q+vec2(0.,.035)))*3.4; }
float vein(vec2 q){ vec2 p=q+vec2(vn(q*2.7),vn(q*2.7+9.))*.55; float a=abs(vn(p*1.15+4.)-.5),w=.010+.016*vn(q*6.); return (1.-smoothstep(w*.4,w+fwidth(a)*1.2,a))*smoothstep(.50,.62,vn(q*.55+21.)); }
float line(float x,float w){return 1.-smoothstep(w*.5,w*.5+fwidth(x)*1.2+1e-4,abs(x));}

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
  float mt=floor(vMat+.5),drawn=0.; vec3 hd_=vec3(0.); float ndlBias=0.; vec3 Ns=N;
    if(vUv.x>=0.){ vec4 ph=texture(uCards,vUv); vec2 tp=fwidth(vUv)*vec2(1024.,1536.); float lod=max(0.,log2(max(tp.x,tp.y))); if(ph.a*(1.+lod*.22)<.45||uTexOn<.5)return vec4(0.); base=ph.rgb*vC; }
    float wet=0.;
    if(uReal>.5&&uTexOn>.5&&mt!=7.&&mt!=23.){
      vec3 op=vR; vec3 sp=vec3(vW.x,vW.y-uShift,vW.z),sw=blendW(N); vec3 base0=base,Ns0=Ns;
      if(mt==22.){ vec2 bq=vec2((op.x+op.z)*.9,op.y*.38); vec3 bk=rel(3.,bq); base*=mix(vec3(dot(bk,vec3(.33))),bk,.6); vec2 bn=bump2(3.,bq); Ns=normalize(Ns+vec3(bn.x,bn.y*.4,-bn.x)*.9); }
      else if(mt==21.){ base*=mix(1.,dot(tri(1.,sp*.22,sw),vec3(.33)),.14); Ns=normalize(Ns+triN(1.,sp*.22,sw)*.3); }
      else if(mt==25.){ vec3 st=tri(2.,sp*.055,sw)*mix(vec3(1.),tri(2.,sp*.013,sw),.8); base*=mix(vec3(1.),vec3(dot(st,vec3(.33))),.8); Ns=normalize(Ns+triN(2.,sp*.055,sw)*.9+triN(2.,sp*.013,sw)*1.1); }
      else if(mt==9.){ base*=mix(vec3(1.),tri(1.,sp*.3,sw),.75); Ns=normalize(Ns+triN(1.,sp*.3,sw)*.8); }
      else if(mt>26.5&&mt<36.){
        bool side=abs(N.x)>abs(N.z),flat_=abs(N.y)>.93; vec3 T=side&&!flat_?vec3(0.,0.,1.):vec3(1.,0.,0.); vec2 bq=flat_?sp.xz:vec2(side?sp.z:sp.x,sp.y/max(sqrt(1.-N.y*N.y),.3));
        float L=mt==27.?7.:mt==28.?8.:mt==29.?9.:mt==31.?10.:mt==32.?13.:mt==33.?14.:mt==34.?11.:12.; bq*=mt==27.?.155:mt==28.?.42:mt==29.?.24:mt==31.?.40:mt==32.?.30:mt==33.?.36:mt==34.?.12:.20;
        if(flat_&&(mt==31.||mt==32.||mt==34.))L=2.; vec3 pic=rel(L,bq); vec2 bn=bump2(L,bq); float pl=dot(pic,vec3(.33)),k=uScene>.5&&N.y>.7&&uWild<.5?.45:1.;
        base*=mix(vec3(1.),mix(vec3(pl),pic,mt==33.||mt==29.||mt==27.?.85:.5),k*.95); base*=mix(1.,dot(rel(2.,sp.xz*.05+sp.y*.04),vec3(.33)),.28); Ns=normalize(Ns+(T*bn.x+(flat_?vec3(0.,0.,bn.y):vec3(0.,bn.y,0.)))*k); mt=0.; }
      else if(mt==26.||mt<2.5&&(mt<1.5||(uWild>.5&&N.y<.93))&&!(mt==2.&&N.y<.35&&vC.g>vC.r*1.12)){
        bool side=abs(N.x)>abs(N.z),flat_=abs(N.y)>.93; vec2 bq=flat_?sp.xz:side?sp.zy:sp.xy; vec3 T=side&&!flat_?vec3(0.,0.,1.):vec3(1.,0.,0.); vec3 pic; vec2 bn; float k=.8;
        if(mt!=26.&&N.y>.35&&!flat_){ bq*=vec2(.42,.55); pic=rel(6.,bq); bn=bump2(6.,bq); }
        else if(mt!=26.&&vC.r>vC.b*(uScene>.5&&N.y<.7?2.4:1.22)){ bq*=.55;
          pic=rel(4.,bq); bn=bump2(4.,bq); }
        else { bool big=mt==26.; bq*=big?.15:.36; pic=rel(5.,bq); bn=bump2(5.,bq)*(big?.7:1.); k=big?.5:.65; }
        if(uScene>.5&&N.y>.7){ k*=.35; bn*=.4; }
        base*=mix(vec3(1.),mix(vec3(dot(pic,vec3(.33))),pic,.4),k)*mix(1.,dot(rel(2.,sp.xz*.07+sp.y*.05),vec3(.33)),.35); Ns=normalize(Ns+(T*bn.x+(flat_?vec3(0.,0.,bn.y):vec3(0.,bn.y,0.)))*1.1); if(mt==26.)mt=0.;
        if(uScene>.5){ float pl=dot(pic,vec3(.33)); base*=mix(1.,clamp(pl,.55,1.35),.45); line_=max(line_,(1.-smoothstep(.34,uScene>1.5?.58:.52,pl))*(uScene>1.5?.75:.45)*step(abs(N.y),.6)); } }
      else { vec3 st=tri(2.,sp*.42,sw)*mix(vec3(1.),tri(2.,sp*.09,sw),.6)*mix(vec3(1.),tri(2.,sp*.024,sw),.75);
        if(mt==24.){ base=mix(vec3(.19,.18,.175),vC*1.6,.5)*st; base=mix(base,vec3(.075,.105,.035)*tri(0.,sp*.6,sw),smoothstep(.45,.75,N.y+(st.g-1.)*.5)*.85); }
        else base*=mix(vec3(1.),st,.75);
        if(uScene>.5){ float pl=dot(rel(2.,(abs(N.y)>.6?sp.xz:abs(N.x)>abs(N.z)?sp.zy:sp.xy)*.34),vec3(.33)); line_=max(line_,(1.-smoothstep(.24,uScene>1.5?.40:.36,pl))*(uScene>1.5?.4:.25)*step(abs(N.y),.6)); }
        Ns=normalize(Ns+triN(2.,sp*.42,sw)*(mt==24.?1.2:.6)+triN(2.,sp*.024,sw)*.7); }
      if(uWild<.5&&N.y>.8&&mt!=25.&&mt!=21.){ base=mix(base0,base,.45); Ns=normalize(mix(Ns0,Ns,.45)); }
      else if(uWild<.5&&mt!=25.){ base=mix(base0,base,.7); Ns=normalize(mix(Ns0,Ns,.75)); }
    }
    if((mt==0.||mt==1.)&&vMat<26.5&&(uReal<.5||uTexOn<.5||(uWild<.5&&N.y>.8))){
      vec3 an=abs(N),pW=vec3(vW.x,vW.y-uShift,vW.z); vec2 q=an.y>.6?pW.xz:(an.x>an.z?pW.zy:pW.xy); if(mt==1.)q=vR.xy*3.1+vInst*37.;
      vec2 b=q*vec2(.85,1.75); float row=floor(b.y); b.x+=.5*mod(row,2.)+.13*h11(row); vec2 id=floor(b); vec2 f=fract(b); float r=h21(id);
      float g=min(min(f.x,1.-f.x)/.85,min(f.y,1.-f.y)/1.75); float n=fbm(q*1.6);
      float fade=1.-smoothstep(25.,70.,length(vW-vCam));
      if(mt==0.){ line_=(1.-smoothstep(.022,.022+fwidth(b.y)*1.3+.012,g+ (n-.5)*.035))*.8*fade*step(.32,r+n*.5); base*=.72+.42*r; }
      base*=.62+.75*n; base=mix(base,base*vec3(.6,.62,.7),smoothstep(3.,0.,vW.y)*.5); ndlBias=(n-.5)*.5+(r-.5)*.25;
      base*=1.+.16*(smoothstep(.50,.53,vn(q*vec2(1.1,3.7)+n*2.))-.5);
      if(mt==1.)base*=.75+.5*vInst;
      if(uFine>.5&&fade>.02){
        vec2 g2=carve(q)*fade; Ns=normalize(N+(an.y>.6?vec3(g2.x,0.,g2.y):an.x>an.z?vec3(0.,g2.y,g2.x):vec3(g2.x,g2.y,0.))*.55);
        base*=mix(vec3(1.),mix(vec3(1.13,1.0,.84),vec3(.84,.94,1.13),h21(id+3.7)),.75*fade); float gr=grain(q*.9+5.); base*=1.+(step(.60,gr)*.16-step(gr,.36)*.20)*fade;
        if(mt==0.){ float up_=smoothstep(.13,.06,1.-f.y)*step(.03,1.-f.y),dn=smoothstep(.16,.05,f.y); base*=1.+(up_*.34*step(.35,n)-dn*.26)*fade*(1.-line_); }
        float vv=vein(q*.8+(mt==1.?vInst*9.:0.))*fade; line_=max(line_,vv*.75); }
    } else if(mt==8.){
      vec2 q=vW.xz; float rr=length(q); vec2 b=q*vec2(1.15,.8); float row=floor(b.y); b.x+=.5*mod(row,2.)+.3*h11(row); vec2 id=floor(b),f=fract(b)-.5; float r=h21(id),fw=length(fwidth(q));
      vec2 c=abs(f)-vec2(.47,.46)+.10; float d=length(max(c,0.))-.10+(vn(q*7.)-.5)*.05; float n=fbm(q*.7),n2=fbm(q*3.1+4.);
      float fade=1.-smoothstep(12.,42.,length(vW-vCam)); line_=smoothstep(-.035,.0+fw,d)*.85*fade;
      base*=(.68+.5*r)*(.55+.85*n); base*=.85+.3*n2; ndlBias=(r-.5)*.18+(n2-.5)*.3;
      vec2 cv=vec2(0.); if(uFine>.5&&fade>.02){ cv=carve(q*.8)*fade; base*=mix(vec3(1.),mix(vec3(1.14,1.0,.82),vec3(.84,.93,1.12),h21(id+3.7)),.62*fade); float gr=grain(q*.7+5.); base*=1.+(step(.60,gr)*.13-step(gr,.37)*.17)*fade;
        vec2 ed=smoothstep(.36,.43,abs(f))*sign(f); base*=1.+dot(ed,uSunDir.xz)*.30*fade*(1.-line_); line_=max(line_,vein(q*.55)*.8*fade); base*=1.-.35*step(.80,vn(q*23.))*step(.55,vn(q*1.9+2.))*fade; }
      Ns=normalize(N+vec3(h11(r*91.)-.5,0.,h11(r*57.)-.5)*.16+vec3(n2-.5,0.,vn(q*4.)-.5)*.10*(1.-line_)+vec3(cv.x,0.,cv.y)*.42);
      wet=smoothstep(.42,.62,fbm(q*.33+9.)); base*=1.-.38*wet;
      vec3 R=reflect(-Vd,normalize(Ns-vec3(cv.x,0.,cv.y)*.40)); float fr=pow(1.-max(dot(Vd,Ns),0.),3.);
      float gate=smoothstep(.80,.985,dot(normalize(R.xz+1e-4),normalize(vec2(0.,-27.)-q)))*smoothstep(.7,.05,R.y);
      spec=(gate*(.25+fr)*mix(.18,.75,wet)+smoothstep(.9,.96,dot(R,uSunDir))*.5*wet)*(1.-line_); base*=1.+.14*(smoothstep(.50,.53,vn(q*vec2(.8,2.6)+n*3.))-.5);
      if(uCrack>0.){ vec2 cq=q*.28; vec2 ic=floor(cq),fc=fract(cq); float d1=9.,d2=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)); vec2 pp=o+h22(ic+o)*.9-fc; float dd=dot(pp,pp); if(dd<d1){d2=d1;d1=dd;}else d2=min(d2,dd);} float e=sqrt(d2)-sqrt(d1)+(n2-.5)*.10;
        float w=.055*uCrack*smoothstep(24.,4.,rr+n*10.-8.*uCrack); float g=w>.0005?smoothstep(w,w*.4,e):0.; emi=max(emi,g); emc=mix(uCrackA,uCrackB,smoothstep(w*.5,0.,e))*(.75+.25*sin(uTime*3.+rr)); base*=1.-.6*smoothstep(w*3.,w,e); }
      if(uDial>0.){ vec2 k=q-uDialPos; float dr=length(k),an=atan(k.x,k.y)+uDialRot; float a12=abs(fract(an/6.28318*12.+.5)-.5)/12.*6.28318*dr,a60=abs(fract(an/6.28318*60.+.5)-.5)/60.*6.28318*dr;
        float g=line(dr-11.6,.10)+line(dr-10.2,.05)+line(dr-4.,.06)+line(dr-4.3,.03); g+=step(a12,.09)*step(8.6,dr)*step(dr,10.2); g+=step(a60,.03)*step(9.7,dr)*step(dr,10.2); g+=line(dr-7.2,.03);
        vec2 o=vec2(sin(floor(an/6.28318*12.+.5)/12.*6.28318),cos(floor(an/6.28318*12.+.5)/12.*6.28318)); float ca=an; vec2 lp=vec2(sin(ca),cos(ca))*dr-o*10.9; g+=line(length(lp)-.32,.05);
        g=clamp(g,0.,1.)*smoothstep(uDial*14.,uDial*14.-1.,dr); emi=max(emi,g*uDial*.9); emc=mix(emc,vec3(2.6,.55,1.5),g); }
    } else if(mt==21.){
      vec2 q=vW.xz; float n=fbm(q*.42+3.),n2=fbm(q*2.1+n*2.),fl=step(abs(vW.y),.03)*step(.9,N.y),fw=length(fwidth(q)),far=1.-smoothstep(14.,46.,length(vW-vCam));
      float ex=smoothstep(.585,.60+fw,n+(n2-.5)*.16)*fl*(1.-uWild); vec2 b=q*vec2(1.15,.8); float row=floor(b.y); b.x+=.5*mod(row,2.)+.3*h11(row); vec2 id=floor(b),f=fract(b)-.5; float r=h21(id); vec2 c=abs(f)-vec2(.37,.36); float d=length(max(c,0.))-.10+(vn(q*7.)-.5)*.05;
      Ns=normalize(N+(vec3(vn(q*1.1+.35),0.,vn(q*1.1+vec2(0.,.35)))-vn(q*1.1))*.75*(1.-ex)); ndlBias=(n2-.5)*.55*(1.-ex)+(r-.5)*.2*ex; base*=.90+.16*smoothstep(.45,.55,n2); base=mix(base,vec3(.115,.135,.205)*(.75+.5*r),ex*(1.-.35*smoothstep(.45,.6,n2))); line_=smoothstep(-.035,fw,d)*.8*ex*far;
      vec2 g=floor(q*26.); float s=h21(g); spec=step(.972,s)*step(.90,fract(s*91.+dot(Vd,vec3(7.,3.,5.))))*(1.-ex)*far*.8;
    } else if(mt==9.){
      vec2 q=vW.xz; float n=fbm(q*.5),n2=fbm(q*2.1+7.),far_=1.-smoothstep(10.,34.,length(vW-vCam)); base*=.66+.24*smoothstep(.44,.46,n)+.22*smoothstep(.50,.52,n2*.6+n*.4); ndlBias=(n2-.5)*.5;
      vec2 c=q*2.3,i=floor(c),d=fract(c)-.5-(h22(i)-.5)*.5; float a=h21(i)*6.28,k=h21(i+9.); d=mat2(vec2(cos(a),-sin(a)),vec2(sin(a),cos(a)))*d; base=mix(base,base*vec3(1.75,1.45,1.15),step(length(d*vec2(1.,2.4)),.11+.10*k)*step(.45,k)*far_);
      if(uFine>.5&&far_>.02){ vec2 cv=carve(q*.7)*far_; Ns=normalize(N+vec3(cv.x,0.,cv.y)*.6); float gr=grain(q*.6+5.); base*=1.+(step(.61,gr)*.16-step(gr,.36)*.18)*far_; vec2 pc=q*3.7,pi_=floor(pc),pf=fract(pc)-.5-(h22(pi_+5.)-.5)*.6; float ps=.05+.13*h21(pi_+2.),pd=length(pf),on=step(.62,h21(pi_+8.))*far_; base=mix(base,base*(pf.y+pf.x*.5>0.?1.45:.62),step(pd,ps)*on); base*=1.-.35*step(pd,ps+.05)*step(ps,pd)*on; }
    } else if(mt==7.){ emi=1.; emc=base*3.*(uWild>.5?uLamp:1.); }
    base*=1.-.72*smoothstep(-1.6,-7.,vW.y)*step(.001,uShift);
    if(uPaint>0.&&mt!=7.&&(uReal<.5||(uWild<.5&&N.y>.8))){ float k=uPaint*.78; vec3 pq=vec3(vW.x,vW.y-uShift,vW.z); float big=vn(pq.xz*.19+pq.y*.23)*.7+vn(pq.xz*.47-pq.y*.31+7.)*.3,pw=fwidth(big)+.012;
      vec3 flat_=vC*(.86+.16*smoothstep(.46-pw,.46+pw,big)+.10*smoothstep(.62-pw,.62+pw,big)); base=mix(base,flat_,k); line_*=1.-.7*k; spec*=1.-k; Ns=normalize(mix(Ns,N,k)); ndlBias*=1.-k; }
  float nd=dot(Ns,uSunDir)+ndlBias*.55;
  float sh=SH_;
  sh=min(sh,SH_); sh=smoothstep(.35,.65,sh);
    if(uCloudS>.01)sh*=1.-uCloudS*smoothstep(.50,.66,vn(vW.xz*.0052+vec2(uTime*.011,uTime*.004))*.7+vn(vW.xz*.017+vec2(uTime*.016,0.))*.3);
  float aa=fwidth(nd)*.8+.006;
    const float EDGE=.10;
  float lit=smoothstep(EDGE-aa,EDGE+aa,nd)*sh; if(mt==15.)lit=1.;
  float deep=smoothstep(-.42-aa,-.42+aa,nd); lit*=1.-drawn;
  vec3 sun=uSunCol,shd=base*mix(uDeep,uShade,deep); float wetK=0.;
    if(uWet>.01&&mt!=7.&&mt!=21.&&mt!=23.){ float up=smoothstep(.55,.95,N.y); base*=1.-uWet*(.16+.24*up); shd*=1.-uWet*(.14+.22*up); wetK=uWet*(.18+.82*smoothstep(.965,.995,N.y)*smoothstep(.52,.62,vn(vW.xz*.34)*.6+vn(vW.xz*1.3)*.4)); }
    if(uWild>.5)shd+=base*uFogCol*.20*max(Ns.y,0.);
  vec3 col=mix(shd,base*sun,lit);
  if(wetK>0.){ vec3 V_=normalize(vCam-vW); float fr=pow(1.-max(dot(vec3(0.,1.,0.),V_),0.),3.); col=mix(col,uFogCol*1.05,wetK*(.12+.62*fr)*max(N.y,0.)); }
    col=mix(col,col*mix(uShade,vec3(1.),.12)*.62,line_); col+=spec*uSunCol*(.25+.75*lit)*mix(vec3(1.),base+.3,.4);
  float fr=1.-max(dot(Ns,Vd),0.);
    col+=smoothstep(.72,.8,fr)*uRimCol*base*.22*sh*step(.4,mt+1.)*(mt==8.?0.:1.)*(1.-uReal);
    if(uReal>.5&&mt!=7.&&mt!=15.){
      float soft=min(SH_,SH_);
      float ndl=dot(Ns,uSunDir),dif=clamp(ndl,0.,1.); vec3 sky=mix(uDeep,uShade,clamp(Ns.y*.5+.5,0.,1.))*1.25+uFogCol*.22*max(Ns.y,0.)+vec3(.05,.035,.02)*max(-Ns.y,0.);
        if(vUv.x>=0.){ dif=clamp(ndl*.55+.45,0.,1.); dif+=pow(clamp(dot(-Vd,uSunDir),0.,1.),3.)*.6; sky*=1.15; soft=mix(.25,1.,soft); }
      col=base*(sky+uSunCol*dif*soft*1.25); col=mix(col,col*mix(uShade,vec3(1.),.12)*.62,line_);
      col+=spec*uSunCol*soft*.6;
    }
    if(uScene>.5&&mt!=7.&&mt!=15.){
      bool ink=uScene>1.5; float soft=min(SH_,SH_);
      float t=dot(Ns,uSunDir),w=fwidth(t)*.8+(ink?.008:.07),card=0.;
        if(vUv.x>=0.){ t=t*.55+.45; soft=mix(.25,1.,soft); card=1.; }
      float l=smoothstep(.14-w,.14+w,t)*smoothstep(.40,.60,soft),far_=smoothstep(-.45-w,-.45+w,t);
      vec3 low=base*(mix(uDeep,uShade,max(far_,l))*(ink?1.05:1.30)+uFogCol*.14*max(Ns.y,0.)),top=base*uSunCol*(ink?1.18:1.08);
      col=mix(low,top,l);
      col+=(top*.22)*smoothstep(.80-w,.80+w,t)*l*(1.-card)*step(N.y,.8);
      col=mix(col,base*uDeep*(ink?.30:.75),line_*(ink?1.:.8)*(1.-.6*step(.7,N.y)));
    }
  for(int i=0;i<4;i++){ vec3 L=uPLp[i].xyz-vW; float d=length(L); float at=max(0.,1.-d/uPLp[i].w); float q=at*at*(.45+.55*smoothstep(-.05,.05,dot(Ns,L/max(d,.01)))); q=q*.6+.4*floor(q*4.+.5)/4.;
      col+=uPLc[i]*q*(base*.85+.05)*(mt==21.?.5:1.);
  }
  col=mix(col,emc,clamp(emi,0.,1.)); col=mix(col,uFlashCol*(.35+col*.8+smoothstep(.45,.6,fr)*.9),min(uFlash*.4,.24));
  return vec4(fogIt(col),1.);

}
void vertex(){
  vec3 position=VERTEX; vec3 normal=NORMAL;
  vec3 aSN=CUSTOM0.xyz;
  float aMat=CUSTOM0.w;
  vec3 aColor=CUSTOM1.xyz;
  vec2 uv=UV;
  vCam=CAMERA_POSITION_WORLD; vCamF=-vec3(VIEW_MATRIX[0][2],VIEW_MATRIX[1][2],VIEW_MATRIX[2][2]);

  vec3 p=position,n=normal,sn=aSN; vR=position; vRN=normal;
  vC=aColor; vMat=aMat; vInst=0.;
    vUv=uv;
  mat4 m=MODEL_MATRIX;
  vec4 w=m*vec4(p,1.); vN=normalize(mat3(m)*n); vec3 wsn=normalize(mat3(m)*sn);
  vW=w.xyz; VERTEX=(VIEW_MATRIX*w).xyz;

  vInst=uInst>.5?fract(MODEL_MATRIX[3].x*3.17+MODEL_MATRIX[3].z*7.31+MODEL_MATRIX[3].y*1.7):0.;
  NORMAL=normalize(mat3(VIEW_MATRIX)*vN);
}
void fragment(){
  { vec3 r=vW-vCam,f=vCamF; float a=dot(r,f),k=max(smoothstep(8.5,5.5,a)*smoothstep(3.2,1.8,length(r-f*a)),smoothstep(3.6,2.4,length(r))); if(k>0.&&fract(52.9829189*fract(dot(floor(FRAGCOORD.xy),vec2(.06711056,.00583715))))<k)discard; }
  if(vUv.x>=0.){ vec4 ph=texture(uCards,vUv); vec2 tp=fwidth(vUv)*vec2(1024.,1536.); float lod=max(0.,log2(max(tp.x,tp.y))); if(ph.a*(1.+lod*.22)<.45||uTexOn<.5) discard; }
  vFront=FRONT_FACING?1.:0.;
  ALBEDO=vec3(1.);
}
void light(){ if(LIGHT_IS_DIRECTIONAL){ vec4 o=cel_main(vFront>.5,FRAGCOORD.xy,ATTENUATION); DIFFUSE_LIGHT=finish(o); } }
