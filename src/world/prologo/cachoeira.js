// A cachoeira de água do mar: a água entra por um rombo lá no alto da cúpula e desce até virar uma correnteza. FallsBank é a margem, para luta.
import * as THREE from 'three';
import { box, bit, cyl, ball, bar, falls, pools } from '../kit.js'; import { rock } from '../arena.js'; import { prep, G, NOISE } from '../../render/cel.js'; import { V, rng, TAU } from '../../core/math.js';
import { Stage, LOOK, seaSky, motes, fish, ripples, floor } from './stage.js'; import { shroom } from './floresta.js'; import { tuft } from './ponte.js';

const ROCK = ['#5c6470', '#4a5262', '#6e7480', '#3e4656'], MOSS = ['#3f6a58', '#4c7a4e', '#2f5550'], SAND = '#5f7078', LEAF = ['#2f6a5c', '#3f8468', '#274a58', '#5c9a6a'], GLASS = '#a8dce4';
/** onde a água bate, e a altura do rombo */
const FOOT = V(0, 0, -27), HIGH = 42;

/** a água deitada: a correnteza corre no sentido de x */
function stream(scene) {
  const g = new THREE.PlaneGeometry(120, 13, 1, 1).rotateX(-Math.PI / 2).translate(0, .02, -21);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uFogCol: G.uFogCol }, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 p=viewMatrix*q;d=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 w;varying float d;uniform float uTime;uniform vec3 uFogCol;${NOISE}void main(){vec2 p=w.xz;float n=vn(vec2(p.x*.35-uTime*1.8,p.y*1.1)),m=vn(vec2(p.x*.8-uTime*2.9,p.y*2.3+7.));vec3 c=mix(vec3(.02,.16,.24),vec3(.05,.34,.44),step(.5,n*.6+m*.4));c=mix(c,vec3(.55,.85,.88),smoothstep(.74,.76,m)*.8);
      float foot=length((p-vec2(0.,-26.))*vec2(1.,1.6));c=mix(c,vec3(.85,.97,1.),step(foot+vn(p*1.6+uTime*2.)*3.,9.));c=mix(c,vec3(.7,.95,.95),step(abs(p.y+14.8),.28*vn(vec2(p.x*2.-uTime*3.,0.))));
      gl_FragColor=vec4(mix(c,uFogCol,smoothstep(30.,110.,d)*.7),1.);}` }));
  scene.add(m);
}

export class FallsBank extends Stage {
  get looks() { return [LOOK([.88, .96, 1.02], [.28, .40, .55], [.13, .20, .35], [.8, 1.4, 1.6], [.12, .28, .38])]; }
  get dust() { return '#aab4c0'; }
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(63), g = [], far = [], near = [];
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(110, 60, Math.PI, Math.PI).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.01, -14.6), SAND, 9), this.mat));
    add([prep(new THREE.PlaneGeometry(220, 90).rotateX(-Math.PI / 2).toNonIndexed().translate(0, -.015, -72), SAND, 9)], false);
    const rocks = [rock(5), rock(6), rock(7)], put = (list, x, y, z, s, sy = s, c = ROCK[R() * 4 | 0]) => { const q = rocks[R() * 3 | 0].clone().applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * .4, R() * 6, R() * .4)), V(s * (.8 + R() * .5), sy, s * (.8 + R() * .4)))); const k = new THREE.Color(c), a = q.attributes.aColor; for (let i = 0; i < a.count; i++) a.setXYZ(i, k.r, k.g, k.b); list.push(q); };
    // pedras nas duas margens
    for (let i = 0; i < 90; i++) { const x = (R() - .5) * 52, s = .3 + R() * R() * 1.3; put(g, x, s * .15, -14.5 - R() * .8 + (i % 2 ? -13.2 - R() : 0), s); }
    for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 13.2 + R() * 7, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < -12) continue; const s = .5 + R() * R() * 2.2; put(near, x, s * .2, z, s); if (R() < .4) put(near, x, s * .55, z, s * .8, s * .25, MOSS[R() * 3 | 0]); }
    // o paredão de rocha por trás da queda, aos degraus
    for (let i = 0; i < 260; i++) { const x = (R() - .5) * 76, ax = Math.abs(x), h = Math.max(1, (ax - 5) * .85) * (.4 + R() * .7), s = 2 + R() * 3; if (ax < 4.5) continue; const z = -30 - R() * 7; put(far, x, R() * Math.min(h, 18), z, s, s * (1 + R())); if (R() < .3) { put(far, x, Math.min(h, 18) + s * .5, z, s, s * .3, MOSS[R() * 3 | 0]); if (R() < .6) g.push(...tuft(x, Math.min(h, 18) + s, z + 1, 1.2 + R(), R, LEAF)); } }
    // cipós e algas penduradas
    for (let i = 0; i < 40; i++) { const x = (R() < .5 ? -1 : 1) * (6 + R() * 18), y = 4 + R() * 10; far.push(bar(V(x, y, -28.5), V(x + (R() - .5), y - 2 - R() * 4, -28), .09, .03, MOSS[i % 3], 2, 5)); }
    // cogumelos da floresta que chega até a margem
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 15 + R() * 12, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < -11) continue; const h = .6 + R() * R() * 4; near.push(...shroom(x, z, h, .3 + h * .34, R)); }
    // o rombo na cúpula: o aro da armação e o vidro estilhaçado
    { const q = [prep(new THREE.TorusGeometry(6.5, .45, 6, 40).rotateX(Math.PI / 2).toNonIndexed().translate(0, HIGH, FOOT.z), '#6f9aa4', 2)]; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + R() * .15, l = .8 + R() * 2.6; q.push(bit(new THREE.ConeGeometry(.55 + R() * .5, l, 3), GLASS, 2, Math.sin(a) * (6.4 - l * .4), HIGH + (R() - .5), FOOT.z + Math.cos(a) * (6.4 - l * .4), 0, -Math.cos(a) * 1.57, Math.sin(a) * 1.57, 1, 1, .15)); } for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.push(bar(V(Math.sin(a) * 6.8, HIGH, FOOT.z + Math.cos(a) * 6.8), V(Math.sin(a) * 30, HIGH + 7, FOOT.z + Math.cos(a) * 30), .25, .25, '#6f9aa4', 2, 6)); } add(q, false); }
    add(g); add(far, false); this.ring(near);
    add(falls([[0, HIGH, FOOT.z, 6.5, HIGH], [-2, HIGH, FOOT.z + .5, 3, HIGH, .35], [2.4, HIGH - 1, FOOT.z + .4, 2.4, HIGH - 1, -.3]], [.66, .92, .94], [.08, .36, .50], 1.1), false);
    add(falls([[-17, 11, -28, 2, 11], [19, 14, -28.4, 2.6, 14]], [.55, .85, .9], [.08, .32, .44], .8), false);
    stream(scene);
    this.wave = ripples(scene, floor(20, 0, 0, .04), [.04, .09, .11]);
    seaSky(scene, { top: [.34, .72, .82], deep: [.02, .10, .20] }); const swim = fish(this, scene, { y: [20, 44], r: [34, 48] }); this.movers.push(swim);
    for (const [x, sx, seed] of [[0, 14, 2], [0, 7, 8]]) motes(scene, { n: 220, box: [sx, 5, 8], color: '#e8fcff', size: .13, vel: [.3, 1.1, 0], sway: .8, alpha: .5, seed, at: [0, FOOT.z + 1.5] }); // a névoa de gotas
    motes(scene, { n: 200, box: [30, 12, 30], color: '#a8ecf4', size: .035, vel: [.1, -.3, .5], alpha: .6 });
  }
}
