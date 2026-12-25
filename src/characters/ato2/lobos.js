// Os lobos espectrais do sanatório (2.6): o corpo do Lobo do Void feito de energia verde translúcida, sem contorno e sem sombra.
// `solid` (0..1) é o quanto há de corpo ali: quase só a borda no escuro, denso e claro sob o luar.
import * as THREE from 'three'; import { VoidWolf } from '../prologue/wolves.js'; import { G, LIT_ADD } from '../../render/cel.js';
import { clamp, damp, smooth } from '../../core/math.js';

const VS = 'attribute vec3 aColor;varying vec3 n,e,c,w;void main(){c=aColor;w=(modelMatrix*vec4(position,1.)).xyz;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}';
const FS = `uniform float uTime,solid,uFlash,uDissolve;uniform vec3 uFlashCol;varying vec3 n,e,c,w;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  float f=abs(dot(normalize(n),normalize(e))),rim=pow(1.-f,1.8);
  vec3 q=w*3.4-vec3(0.,uTime*1.3,0.);float m=n3(q)*.65+n3(q*2.6)*.35;
  float wisp=smoothstep(.50,.82,m),eye=smoothstep(.35,.8,c.g-c.r);
  vec3 green=vec3(.10,.95,.42),pale=vec3(.62,1.,.80);
  vec3 col=green*(rim*(.55+.55*solid)+.07+.20*solid+wisp*(.16+.14*solid))+pale*(pow(rim,3.)*(.25+.75*solid)+eye*1.1);
  col+=uFlashCol*uFlash*.6;
  float k=1.-smoothstep(uDissolve-.08,uDissolve+.08,m);
  if(uDissolve<=0.)k=1.;
  gl_FragColor=vec4(col*k,1.);
}`;

export class SpectralWolf extends VoidWolf {
  constructor() {
    super();
    this.solid = .2; this.moon = 0;
    const uniforms = { uTime: G.uTime, solid: { value: .2 }, uFlash: this.u.uFlash, uFlashCol: this.u.uFlashCol, uDissolve: this.u.uDissolve };
    this.ghostU = uniforms;
    const skin = new THREE.ShaderMaterial({ ...LIT_ADD, uniforms, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false });
    // a silhueta primeiro, só na profundidade: sem ela as peças do corpo apareceriam umas por dentro das outras
    const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, depthWrite: true });
    const meshes = []; this.group.traverse(o => { if (o.isMesh) meshes.push(o); });
    for (const o of meshes) {
      if (o.material !== this.mat) { o.visible = false; continue; } // o contorno de tinta
      o.material = skin; o.renderOrder = 11; o.layers.set(0);
      const d = new THREE.Mesh(o.geometry, depth); d.renderOrder = 10; d.frustumCulled = false; o.add(d);
    }
    this.orbJ.visible = false;
  }
  animate(dt, B) {
    super.animate(dt, B);
    this.solid = damp(this.solid, this.moon, 7, dt); this.ghostU.solid.value = this.solid;
    if (B?.st !== 'attack') return;
    const t = B.at;
    if (B.aid === 'bite') { // arma a cabeça, e o bote dos dentes no instante do golpe
      const w = smooth(.1, .45, t) * (1 - smooth(.5, .6, t)), x = smooth(.5, .62, t) * (1 - smooth(.7, 1.05, t));
      this.neck.rotation.x += -w * .45 + x * .55; this.jaw.rotation.x = clamp(w * .6 + (t < .62 ? x : 0) * .7, 0, .9); this.chestJ.position.z += x * .28 - w * .10;
    } else if (B.aid === 'pounce') {
      const w = smooth(.1, .5, t) * (1 - smooth(.55, .66, t)), air = smooth(.6, .82, t) * (1 - smooth(.95, 1.15, t));
      this.body.position.y = -w * .20 + air * .25; this.body.rotation.x = w * .10 - air * .30; this.jaw.rotation.x = .15 + air * .6; return;
    }
    this.body.position.y = 0; this.body.rotation.x = 0;
  }
}
