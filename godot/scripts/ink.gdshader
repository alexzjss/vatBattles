shader_type spatial;
render_mode unshaded, fog_disabled, depth_test_disabled, depth_draw_never, cull_disabled, skip_vertex_transform;
uniform sampler2D screen : hint_screen_texture, filter_linear, repeat_disable;
uniform sampler2D depth : hint_depth_texture, filter_nearest, repeat_disable;
uniform sampler2D rough : hint_normal_roughness_texture, filter_nearest, repeat_disable;
float grass(vec2 uv){ float r=texture(rough,uv).w; if(r>.5) r=1.-r; return step(r,.1); }
float iz(vec2 uv, mat4 inv){ float d=texture(depth,uv).r; vec4 v=inv*vec4(uv*2.-1.,d,1.); return -v.w/v.z; }
void vertex(){ POSITION=vec4(VERTEX.xy,1.,1.); }
void fragment(){
  vec2 u=SCREEN_UV, o=1./VIEWPORT_SIZE*max(1.,VIEWPORT_SIZE.y/1000.);
  vec3 c=texture(screen,u).rgb; vec3 s=pow(c,vec3(1./2.2));
  float z=iz(u,INV_PROJECTION_MATRIX);
  float z4=iz(u+vec2(o.x,0.),INV_PROJECTION_MATRIX)+iz(u-vec2(o.x,0.),INV_PROJECTION_MATRIX);
  float z5=iz(u+vec2(0.,o.y),INV_PROJECTION_MATRIX)+iz(u-vec2(0.,o.y),INV_PROJECTION_MATRIX);
  float e=max(abs(z4-2.*z),abs(z5-2.*z))/max(z,1e-5), dist=1./max(z,1e-5);
  float ink=smoothstep(.010,.03,e)*(1.-smoothstep(26.,72.,dist));
  ink*=1.-max(grass(u),max(max(grass(u+vec2(o.x,0.)),grass(u-vec2(o.x,0.))),max(grass(u+vec2(0.,o.y)),grass(u-vec2(0.,o.y)))));
  float lum=dot(s,vec3(.3,.6,.1)); ink*=1.-.6*smoothstep(.75,1.,lum);
  s=mix(s,vec3(.07,.05,.09),ink*mix(.75,.38,smoothstep(7.,11.,dist))); // no cenário o traço é mais leve
  vec2 q=(u-.5)*vec2(VIEWPORT_SIZE.x/VIEWPORT_SIZE.y*.75,1.);
  s*=1.-smoothstep(.35,1.05,length(q))*.12;
  ALBEDO=pow(s,vec3(2.2));
}
