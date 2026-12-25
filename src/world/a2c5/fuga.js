// A fuga pelo corpo da Jörmungandr: uma estrada (walk.js) que é o lombo da serpente, saindo do templo e subindo e descendo sobre o mar,
// com os anéis do corpo em volta e a cabeça erguida ao lado. Corre em -z, de START a END; só o caminho, a luta é de quem montar a batalha.
import { THREE, mergeGeometries, Stage, LOOK, motes, box, bit, cyl, cone, bar, prep, G, NOISE, V, rng, TAU, sky, ridge, viga, por } from './comum.js'; import { portao } from './templo.js';
import { walk, START, END } from '../walk.js'; import { Jormungandr, HIDE, coils } from '../../characters/l2b/jormungandr.js'; import { smooth } from '../../core/math.js';

const MAR = -13;
const meio = z => 3.2 * Math.sin(z * .065) + 1.1 * Math.sin(z * .17);
/** três corcovas, nunca abaixo de 0 */
const alto = z => 3.4 * smooth(42, 26, z) * smooth(2, 20, z) + 4.6 * smooth(12, -8, z) * smooth(-32, -14, z) + 2.2 * smooth(-30, -46, z);
const largo = z => 3.0 + .5 * Math.sin(z * .11);

/** o mar de chumbo, muito abaixo */
function mar(scene) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(220, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uFogCol: G.uFogCol },
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 uFogCol;${NOISE}void main(){vec2 p=w.xz*.09;float a=fbm(p+vec2(uTime*.05,uTime*.03)),b=fbm(p*3.-vec2(uTime*.09,0.)+a*2.);vec3 c=mix(vec3(.025,.055,.065),vec3(.09,.14,.15),smoothstep(.38,.72,a*.6+b*.4));c+=vec3(.3,.35,.36)*smoothstep(.70,.78,b);c=mix(c,uFogCol,smoothstep(25.,150.,distance(w,cameraPosition))*.85);gl_FragColor=vec4(c,1.);}` }));
  m.position.y = MAR; m.frustumCulled = false; scene.add(m); return m;
}

class Fundo extends Stage {
  get looks() { return [LOOK([.82, .86, .92], [.30, .35, .46], [.16, .19, .28], [1.1, 1.15, 1.25], [.32, .39, .44])]; }
  get dust() { return '#8a948e'; }
  sky() {
    this.movers = []; const scene = this.scene;
    sky(scene, { top: [.18, .23, .32], low: [.42, .48, .53], cloud: [.55, .59, .63], shade: [.17, .21, .29], cover: .9, speed: 1.6 });
    mar(scene);
  }
}

export class FugaJormungandr extends walk(Fundo) {
  get seed() { return 311; }
  trail() { return { mid: meio, half: largo, rise: alto }; }
  lay(add, R, T) {
    const g = [], far = [], c = HIDE, A = START + 8, B = END - 6, path = t => { const z = A + (B - A) * t; return [T.mid(z), T.rise(z), z]; };
    // o corpo: o lombo plano por cima, a barriga mergulhando
    g.push(...viga(path, t => largo(A + (B - A) * t) + .7, t => 5.6 + Math.sin(t * 17) * .4, { n: 190, top: c.hide2, side: c.hide, mtTop: 5, mtSide: 5, k: 9, bulge: 1.3 }));
    // escamas largas no lombo, rentes ao chão, em fiadas
    const escama = (w, l, col) => { const q = new THREE.ConeGeometry(1, 1, 9).toNonIndexed(); q.scale(w, .06, l); return prep(q, col, 5); };
    for (let z = A - 1, row = 0; z > B + 1; z -= .85, row++) for (let i = -2; i <= 2; i++) { const x = T.mid(z) + i * 1.25 + (row % 2) * .62, y = T.rise(z), pit = Math.atan2(T.rise(z + .6) - T.rise(z - .6), 1.2); const q = escama(.72, .8, (i + row) % 3 ? '#40604f' : '#486a58'); q.rotateX(-pit).translate(x, y + .012, z); q.attributes.aSN.copyArray(q.attributes.normal.array); g.push(q); }
    // flancos: fiadas de escamas, ventre claro e a crista dos dois lados do caminho
    for (let z = A - 1, i = 0; z > B + 1; z -= 1.15, i++) { const y = T.rise(z), m = T.mid(z), w = largo(z) + .7;
      for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) g.push(bit(new THREE.SphereGeometry(.62, 8, 6), (i + k) % 2 ? c.dark : c.hide2, 5, m + s * (w * (1.04 + k * .07) + (k === 3 ? -.15 : 0)), y - .55 - k * 1.05, z + (k % 2) * .55, 0, 0, s * .35, .38, 1, 1.05));
        g.push(bit(new THREE.SphereGeometry(.9, 8, 6), i % 2 ? c.belly : c.belly2, 5, m + s * w * .8, y - 5.0, z, 0, 0, 0, 1, .7, .9));
        if (i % 2 === 0) { const h = .5 + R() * .7; g.push(bar(V(m + s * (w + .02), y - .25, z), V(m + s * (w + .55), y + h, z + .7), .2, .01, c.horn, 5, 6)); } } }
    // o começo: a beirada quebrada do templo; o fim: um cais de pedra
    { const z = A + 2, m = T.mid(A); for (let i = 0; i < 26; i++) far.push(box(2 + R() * 4, 2 + R() * 9, 2 + R() * 3, m + (R() - .5) * 18, -5 - R() * 5, z + 2 + R() * 9, i % 3 ? '#66646a' : '#56545a', 1, R(), (R() - .5) * .4));
      for (const s of [-1, 1]) far.push(cyl(1.2, 1, 14, m + s * 7, -6, z + 4, '#6c6a68', 1, 8), cyl(1.5, 1.5, .5, m + s * 7, 8, z + 4, '#8a723e', 4, 8), box(9, 24, 3, m + s * 13, -2, z + 10, '#58565a', 1)); far.push(box(20, 12, 4, m, -6.2, z + 12, '#58565a', 1), ...por(portao(R), m, -.2, z + 12, Math.PI)); }
    { const z = B - 8, m = T.mid(B), y = T.rise(B); g.push(box(16, 16, 16, m, y - 8.1, z, '#5c5a60', 1)); for (const s of [-1, 1]) g.push(cyl(.8, .6, 5, m + s * 4.5, y, z + 6, '#6c6a68', 1, 8), cyl(1, 1, .4, m + s * 4.5, y + 5, z + 6, '#8a723e', 4, 8)); }
    for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, x = s * (20 + R() * 40), z = 60 - R() * 120, r = 1.5 + R() * 5; far.push(bit(new THREE.DodecahedronGeometry(r, 0), '#3c4248', 24, x, MAR + r * .3, z, R() * 6, R() * .5, R() * .5, 1, 1.8, 1)); }
    far.push(ridge({ a0: 0, a1: TAU, r: 110, w: 30, base: MAR - 2, h: 34, seed: 83, mat: 25, color: (u, ny) => u > .7 && ny > .4 ? '#8c94a4' : '#414a54' }));
    add(g); add(far, false);
    // os anéis do resto do corpo, saindo do mar e voltando
    for (const o of [{ radius: 34, humps: 4, r: 3.4, h: 11, seed: 3, from: -2.6, to: -.5 }, { radius: 46, humps: 5, r: 4.2, h: 14, seed: 5, from: .4, to: 3.0 }]) { const m = coils(o); m.position.y = MAR; m.layers.disableAll(); m.layers.enable(0); this.scene.add(m); }
    // a cabeça, ao lado, acompanhando quem corre
    const s = this.serpente = new Jormungandr(1.15); s.rig.pos.set(-26, MAR + 6, 20); this.scene.add(s.group);
    motes(this.scene, { n: 500, box: [30, 16, 30], color: '#c4d0d8', size: .03, vel: [1.6, -5, .6], sway: .2, add: false, alpha: .5 });
  }
  /** rise é medido no mundo; o resto desce e sobe junto */
  live(dt) {
    const s = this.serpente, z = this.track?.was ?? START, b = this.bote;
    // bote: a batalha leva a cabeça até onde ela ataca ({ x, y, z, yaw }); sem ele, ela acompanha de lado
    const x = b ? b.x : this.track.mid(z) - 24, y = b ? b.y : MAR + 4, w = b ? b.z : z - 24, yaw = b ? b.yaw : .85, k = this.placed ? 1 - Math.exp(-(b ? 9 : 3) * dt) : 1; this.placed = 1;
    const p = s.rig.pos; p.set(p.x + (x - p.x) * k, p.y + (y - p.y) * k, p.z + (w - p.z) * k); s.rig.yaw += Math.atan2(Math.sin(yaw - s.rig.yaw), Math.cos(yaw - s.rig.yaw)) * k; s.update(dt); s.group.position.y = p.y;
  }
  fresh() { if (this.serpente) this.serpente.state = 'idle'; this.bote = null; this.placed = 0; }
}
