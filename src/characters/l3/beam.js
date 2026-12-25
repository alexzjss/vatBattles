// A beam of energy: a white-blue core, a ragged halo, sparks running along it. Semi-realistic, no outline, no distortion.
//   const b = new Beam(); parent.add(b.group); b.set(from, dir, length, width, k) every frame (world); b.dispose()
import * as THREE from 'three';
import { V } from '../../core/math.js'; import { G, LIT_ADD } from '../../render/cel.js';
const VERT = 'varying vec2 v;varying vec3 vN,vW;void main(){v=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const FRAG = `varying vec2 v;varying vec3 vN,vW;uniform float uTime,k,soft,len;uniform vec3 uA,uB;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float face=abs(dot(normalize(cameraPosition-vW),vN));float y=v.y*len;
float a=n(vec2(v.x*14.,y*1.3-uTime*16.))*.6+n(vec2(v.x*31.,y*3.1-uTime*29.))*.4;
float f=mix(smoothstep(.0,.5,face),pow(face,1.6)*smoothstep(.28,.75,a+face*.35),soft);f*=smoothstep(0.,.02,v.y)*(1.-smoothstep(.86,1.,v.y+(a-.5)*.12));
vec3 c=mix(uB,uA,smoothstep(.45,.95,face*(.7+a*.5)));gl_FragColor=vec4(c,f*k*mix(1.,.6,soft));}`;
export class Beam {
  constructor({ core = [1.3, 1.6, 1.8], halo = [.04, .32, 1.1] } = {}) {
    this.group = new THREE.Group(); this.group.visible = false;
    const geo = new THREE.CylinderGeometry(1, 1, 1, 28, 24, true).translate(0, .5, 0).rotateX(Math.PI / 2);
    this.mats = [[0, 1], [1, 2.3]].map(([soft, r]) => { const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.FrontSide, ...LIT_ADD, uniforms: { uTime: G.uTime, k: { value: 0 }, soft: { value: soft }, len: { value: 1 }, uA: { value: V(...core) }, uB: { value: V(...halo) } } }); const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 4; o.scale.set(r, r, 1); this.group.add(o); return m; });
  }
  set(from, dir, length, width, k) {
    const g = this.group; g.visible = k > .01; if (!g.visible) return; g.position.copy(from); g.quaternion.setFromUnitVectors(V(0, 0, 1), dir); g.scale.set(width, width, length);
    for (const m of this.mats) { m.uniforms.k.value = k; m.uniforms.len.value = length / width / 4; }
  }
  dispose() { this.group.removeFromParent(); this.group.children[0].geometry.dispose(); for (const m of this.mats) m.dispose(); }
}
