// What every sky of the game has on top of its own colours: clouds cut from a photograph and lit with the colours of that sky,
// thin streaks, and on dark skies the stars and the milky way (tools/skytex.py).
import * as THREE from 'three'; import { TEX } from './tex.js';
/** GLSL, for any sky shader. n: the direction looked at; drift: how far the clouds have moved (turns of the horizon) */
export const SKY = /* glsl */`uniform sampler2D uCloudT,uStarsT,uMoonT; uniform float uTexOn;
// the face of a moon of radius R (radians) at e, to be multiplied by its colour
float moonFace(vec3 n,vec3 e,float R){ if(uTexOn<.5)return 1.; vec3 x=normalize(cross(e,vec3(0.,1.,0.))),y=cross(x,e); return .30+textureLod(uMoonT,vec2(dot(n,x),dot(n,y))/R*.43+.5,0.).r*1.02; }
vec2 skyAt(vec3 n,float turn){ return vec2(atan(n.x,-n.z)/6.2831853*2.+.5+turn, 1.-.86*exp(-asin(clamp(n.y,0.,1.))*1.25)); } // twice round, above the haze of the photograph
vec4 cloudAt(vec3 n,float turn){ vec3 c=textureLod(uCloudT,skyAt(n,turn),0.).rgb; return vec4(smoothstep(.28,1.,c.r),c.gb, smoothstep(.02,.14,n.y)); }
vec3 starsAt(vec3 n,float turn){ return textureLod(uStarsT,vec2(atan(n.x,-n.z)/6.2831853+.5+turn,min(asin(clamp(n.y,0.,1.))/1.5707963,.9)),0.).rgb*smoothstep(.02,.22,n.y); }
vec3 skyDetail(vec3 col,vec3 n,float t){ if(uTexOn<.5)return col; float l=dot(col,vec3(.3,.55,.15)); vec4 c=cloudAt(n,t*.0011); float k=c.r*c.a*(1.-smoothstep(.36,.62,l)); // never over a moon or a sun
  vec3 dark=col*.60, lit=col*1.62+l*.34+.008; col=mix(col,mix(dark,lit,c.g*c.g),k*.92);
  col+=cloudAt(n,.37-t*.0006).b*c.a*(l*.32+.004)*(1.-k);
  col+=starsAt(n,t*.00012)*(1.-smoothstep(.02,.11,l))*(1.-k)*.85; return col; }
`;
const BLOTCH = /\(\.\d+\+\.\d+\*step\(\.5,fbm\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\)\)/g;
// the last thing a shader writes, when it writes something solid: gl_FragColor=vec4(X,1.);}
const END = /gl_FragColor\s*=\s*vec4\(\s*([^;]+?)\s*,\s*1\.0?\s*\)\s*;\s*}\s*$/;
/** photographed grain for surfaces that paint themselves (water, lava, seas of cloud): a factor round 1. p: metres on the ground */
const GRAIN = `uniform sampler2D uTRock,uCloudT; uniform float uTexOn;
float grainAt(vec2 p){ if(uTexOn<.5)return 1.; vec3 m=max(textureLod(uTRock,vec2(.5),12.).rgb,vec3(.01)); float a=dot(texture2D(uTRock,p*.07).rgb/m,vec3(.33)),b=dot(texture2D(uTRock,p*.017+.37).rgb/m,vec3(.33)); return mix(1.,a*b,.34); }
float billowAt(vec2 p){ if(uTexOn<.5)return 1.; vec2 q=vec2(p.x*.0021,abs(fract(p.y*.0016)*2.-1.)*.6+.3); vec3 c=texture2D(uCloudT,q).rgb; return .86+.30*c.r*c.g; }
`;
/** Puts the photographs on everything of a stage that paints itself: the sky domes (big spheres seen from inside, drawn by
 *  direction) and the large solid surfaces with shaders of their own. What is made with celEnv() has them already.
 *  A material with userData.interior (a dome that is not a sky) or userData.photo (does it by itself) is left alone. */
export function enrich(root) {
  root.traverse(o => { const m = o.material, g = o.geometry; if (!o.isMesh || !m?.isShaderMaterial || !g?.parameters && !g?.attributes.position || m.userData.interior || m.userData.photo || m.userData.done || m.uniforms?.uTexOn) return;
    let f = m.fragmentShader; if (!END.test(f) || /cloudAt|grainAt/.test(f)) return;
    if (!g.boundingSphere) g.computeBoundingSphere(); const r = g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z);
    if (m.side === THREE.BackSide && r >= 45) {
      if (!/varying vec3 d;/.test(f)) return; for (const u of ['uCloudT', 'uStarsT', 'uMoonT', 'uTexOn']) m.uniforms[u] = TEX[u];
      const R = f.match(/smoothstep\((\.\d+),\.\d+,r\)/); if (R && /vec3 e=normalize\(/.test(f)) f = f.replace(BLOTCH, `moonFace(n,e,${R[1]})`);
      const time = /uniform float[^;]*\buTime\b/.test(f) ? 'uTime' : '0.';
      m.fragmentShader = f.replace('void main', SKY + 'void main').replace(END, (_, x) => `gl_FragColor=vec4(skyDetail(${x},normalize(d),${time}),1.);}`);
    } else {
      const v = f.match(/varying vec3 (w|p)\b/)?.[1]; if (!v || m.transparent || m.blending !== THREE.NormalBlending || r < 4) return;
      for (const u of ['uTRock', 'uCloudT', 'uTexOn']) m.uniforms[u] = TEX[u];
      const sea = r > 100 && o.position.y + g.boundingSphere.center.y < -8; // far below the floor: cloud, mist
      m.fragmentShader = f.replace('void main', GRAIN + 'void main').replace(END, (_, x) => `gl_FragColor=vec4((${x})*${sea ? 'billowAt' : 'grainAt'}(${v}.xz),1.);}`);
    }
    m.userData.done = 1; m.needsUpdate = true; });
}
