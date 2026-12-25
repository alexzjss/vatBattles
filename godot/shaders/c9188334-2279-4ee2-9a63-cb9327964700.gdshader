shader_type spatial;
render_mode skip_vertex_transform, cull_disabled, fog_disabled, unshaded;
// GERADO por tools/shaders.py a partir do sombreador do jogo; não editar à mão
uniform vec2 at;
uniform vec3 me;
uniform vec3 base;
uniform float uTime;
uniform float wind;
uniform sampler2D H : repeat_disable, filter_nearest;
uniform sampler2D D : repeat_disable, filter_nearest;
uniform vec2 O;
uniform vec2 M;
uniform vec3 uSunCol;
uniform vec3 uShade;
uniform vec3 uFogCol;
uniform vec3 uFog;
varying float vY;
varying float vD;
varying float vR;
varying float vG;
varying vec3 vC;
varying vec3 vCam;
varying vec3 vCamF;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
  
  float hh(vec2 p){vec2 u=clamp((p-O)/4.,vec2(0.),M-.001);ivec2 i=ivec2(floor(u));vec2 f=fract(u);float a=texelFetch(H,i,0).r,b=texelFetch(H,i+ivec2(1,0),0).r,c=texelFetch(H,i+ivec2(0,1),0).r,d=texelFetch(H,i+ivec2(1,1),0).r;return f.x+f.y<=1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}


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
  float y=CUSTOM0.x;
  vec2 w=CUSTOM0.yz;
  vec4 r=INSTANCE_CUSTOM;
  vCam=CAMERA_POSITION_WORLD; vCamF=-vec3(VIEW_MATRIX[0][2],VIEW_MATRIX[1][2],VIEW_MATRIX[2][2]);
 float S=30.0; vec2 c=mod(r.xy*S-at,S)-S*.5+at; float h=0.,k=1.; vC=base;
    vec4 q=texture(D,(c-O+2.)/((M+1.)*4.)); k=q.r; vC=q.gba; h=hh(c);
    float dc=length(c-at); k*=smoothstep(S*.5,S*.36,dc); float on=step(r.z*.92,k); float s=(.55+.75*r.w)*0.42*on*(.5+.5*k); float a=r.w*40.; vec3 p=position; p.xz+=w*clamp(length((MODEL_MATRIX*vec4(c.x,h,c.y,1.)).xyz-vCam)/9.,1.,3.6); p.xz=mat2(vec2(cos(a),-sin(a)),vec2(sin(a),cos(a)))*p.xz; p*=s; float gust=vn(c*.10+vec2(uTime*.9,0.))-.35; vG=smoothstep(.55,.85,vn(c*.055+vec2(uTime*.55,uTime*.21))); p.xz+=vec2(.55,.22)*gust*y*s*wind; vec2 e=c-me.xy; float l=length(e); p.xz+=e/max(l,.05)*smoothstep(1.1,.2,l)*y*.5*s; p.y*=1.-.5*smoothstep(1.,.2,l);
    vec4 o=MODEL_MATRIX*vec4(c.x+p.x,h+p.y,c.y+p.z,1.); vY=y; vR=r.w; vD=length(o.xyz-vCam); VERTEX=(VIEW_MATRIX*o).xyz; 
}
void fragment(){
 vec3 b=mix(vC,vC*vec3(1.45,1.2,.6),step(.83,vR)*vY)*(.85+.45*vR);
    vec3 c=b*(uShade*(.45+.55*vY)+uSunCol*(.15+1.05*smoothstep(0.,.95,vY)))+uSunCol*b*(vG*vY*.35+smoothstep(.75,1.,vY)*.25); ALBEDO=finish(vec4((vec4(mix(c,uFogCol,smoothstep(uFog.x,uFog.y,vD)*uFog.z),1.)).rgb,1.));
  ROUGHNESS=0.; // o contorno de nanquim pula o capim (ink.gdshader)
}
