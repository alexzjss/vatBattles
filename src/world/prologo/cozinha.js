// A cozinha de Caim: velha, apertada, com o fogão antigo branco, as facas no bloco, madeira escura, cadeiras e a mesa marcada com um X. Para luta.
// Fases: 0 a cozinha; 1 o gás (gas()); 2 a casa explode (explode()) e sobra o chão aberto, com a floresta de cogumelos em volta. A parede do lado da câmera some.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, cyl, ball, cone, bar, turn, pools } from '../kit.js'; import { tongues } from '../parlor.js'; import { prep, lights, G, NOISE } from '../../render/cel.js'; import { V, rng, damp, clamp, TAU } from '../../core/math.js';
import { Stage, LOOK, seaSky, darkSky, motes, floor } from './stage.js'; import { shroom, tree } from './floresta.js';

/** meia largura da cozinha e altura */
export const HALF = 6.6, TALL = 3.8;
const WALL = ['#8f9480', '#868b78'], WOOD = '#4a3028', WOOD2 = '#5e3d30', PLANK = ['#5a3c30', '#66453a', '#4e342b'], WHITE = '#d9d8d0', STEEL = '#8a8e98', BLACK = '#1c1a20', PAPER = '#c9bfa4', BOTTLE = '#4a2a14', LABEL = '#d8d0c0', CLOTH = '#8a4a40';

/** cadeira de madeira, o encosto em -z */
const chair = () => [box(.55, .07, .55, 0, .48, 0, WOOD2, 2), ...[[-.23, -.23], [.23, -.23], [.23, .23], [-.23, .23]].map(([x, z]) => box(.06, .48, .06, x, .24, z, WOOD, 2)), ...[-.23, .23].map(x => box(.06, .7, .06, x, .85, -.24, WOOD, 2)), box(.52, .12, .04, 0, 1.12, -.24, WOOD2, 2), box(.52, .07, .04, 0, .85, -.24, WOOD2, 2)];
/** garrafa de cerveja */
const bottle = (x, y, z) => [cyl(.065, .065, .24, x, y, z, BOTTLE, 2, 9), cyl(.065, .025, .09, x, y + .24, z, BOTTLE, 2, 9), cyl(.026, .026, .08, x, y + .33, z, BOTTLE, 2, 7), cyl(.068, .068, .09, x, y + .07, z, LABEL, 2, 9)];
const table = () => [box(2.0, .1, 1.3, 0, .86, 0, WOOD2, 2), box(1.8, .12, 1.1, 0, .77, 0, WOOD, 2), ...[[-.85, -.5], [.85, -.5], [.85, .5], [-.85, .5]].map(([x, z]) => box(.11, .82, .11, x, .41, z, WOOD, 2)), box(.5, .006, .07, 0, .914, 0, '#b8302c', 2, Math.PI / 4), box(.5, .007, .07, 0, .915, 0, '#b8302c', 2, -Math.PI / 4), box(.8, .004, .62, 0, .911, 0, PAPER, 2, .12), ...bottle(.68, .91, -.3), ...bottle(-.7, .91, .34)];
/** o fogão antigo: branco, pés curtos, quatro bocas em espiral e o painel atrás */
const stove = () => { const g = [box(1.7, .82, .85, 0, .55, 0, WHITE, 2), box(1.74, .06, .9, 0, .98, 0, WHITE, 2), box(1.7, .55, .1, 0, 1.28, -.4, WHITE, 2), box(1.5, .06, .14, 0, 1.56, -.38, STEEL, 4), box(.95, .5, .05, -.25, .52, .44, '#c4c3bc', 2), box(.7, .05, .07, -.25, .76, .49, STEEL, 4), box(.45, .7, .05, .55, .52, .44, '#c4c3bc', 2)]; for (const x of [-.72, .72]) for (const z of [-.3, .3]) g.push(box(.09, .16, .09, x, .08, z, BLACK, 2)); for (const [x, z, r] of [[-.45, .18, .24], [.45, .18, .2], [-.45, -.2, .18], [.45, -.2, .22]]) for (let k = 1; k <= 3; k++) g.push(bit(new THREE.TorusGeometry(r * k / 3, .016, 5, 22).rotateX(Math.PI / 2), BLACK, 2, x, 1.025, z)); for (let i = 0; i < 4; i++) g.push(ball(.045, -.5 + i * .33, 1.32, -.33, BLACK, 2, 8)); g.push(cyl(.27, .3, .42, .45, 1.04, .18, STEEL, 4, 18), cyl(.31, .31, .03, .45, 1.46, .18, STEEL, 4, 18), bar(V(.75, 1.36, .18), V(1.05, 1.4, .18), .03, .03, BLACK, 2, 6)); return g; };
/** balcão com tampo de madeira e portas; w: largura */
const counter = w => { const g = [box(w, .86, .75, 0, .43, 0, WOOD, 2), box(w + .08, .08, .82, 0, .9, 0, WOOD2, 2)]; for (let x = -w / 2 + .42; x < w / 2; x += .8) g.push(box(.68, .6, .03, x, .42, .385, WOOD2, 2), box(.04, .16, .05, x + .24, .5, .41, STEEL, 4)); return g; };
/** o bloco de madeira com as facas */
const knives = (x, y, z) => { const g = [box(.34, .34, .24, x, y + .17, z, '#9a6e44', 2, 0, -.22)]; for (let i = 0; i < 5; i++) { const a = V(x + .02 + i * .045 - .08, y + .34 + (i % 2) * .03, z - .07 + (i % 3) * .07), b = a.clone().add(V(.08, .2, 0)); g.push(bar(a, b, .022, .026, BLACK, 2, 6)); } return g; };
/** uma parede no plano z = 0 virada para +z, de largura w, com o que vai nela */
function wall(R, w, extra = []) {
  const g = [box(w, TALL, .2, 0, TALL / 2, -.1, WALL[0], 2)]; for (let x = -w / 2 + .3; x < w / 2; x += .6) g.push(box(.26, TALL - 1.25, .01, x, 1.2 + (TALL - 1.25) / 2, .006, WALL[1], 2)); // papel de parede em listras
  g.push(box(w, 1.15, .06, 0, .57, .02, WOOD, 2), box(w, .1, .1, 0, 1.18, .04, WOOD2, 2), box(w, .16, .14, 0, TALL - .08, .04, WOOD, 2), box(w, .14, .1, 0, .07, .05, BLACK, 2)); for (let x = -w / 2 + .5; x < w / 2; x += .9) g.push(box(.05, 1.05, .02, x, .57, .06, WOOD2, 2));
  for (let i = 0; i < 3; i++) g.push(box(.2 + R() * .5, .1 + R() * .4, .012, (R() - .5) * (w - 1), 1.5 + R() * 2, .012, '#6e6a58', 2, 0, R() - .5));
  return [...g, ...extra];
}
const win = x => [box(1.7, 1.5, .08, x, 2.25, .02, WOOD2, 2), box(1.45, 1.26, .09, x, 2.25, .03, '#12223a', 2), box(.07, 1.26, .12, x, 2.25, .04, WOOD2, 2), box(1.45, .07, .12, x, 2.25, .04, WOOD2, 2), box(1.9, .1, .24, x, 1.45, .1, WOOD, 2), box(.5, 1.5, .05, x - .86, 2.28, .13, CLOTH, 2, 0, .04), box(.5, 1.5, .05, x + .86, 2.28, .13, CLOTH, 2, 0, -.05)];
const shelf = (x, y, R) => { const g = [box(2.0, .07, .36, x, y, .2, WOOD2, 2), box(.06, .22, .3, x - .8, y - .14, .17, WOOD, 2), box(.06, .22, .3, x + .8, y - .14, .17, WOOD, 2)]; for (let i = 0; i < 9; i++) if (R() < .8) g.push(...bottle(x - .85 + i * .21, y + .03, .2)); return g; };

export class CaimKitchen extends Stage {
  get looks() { return [LOOK([.98, .80, .58], [.34, .24, .30], [.15, .10, .17], [1.4, 1.0, .6], [.07, .045, .05]), LOOK([.72, .92, .46], [.24, .34, .20], [.10, .17, .11], [1.1, 1.6, .6], [.14, .24, .09]), LOOK([1.2, .76, .50], [.38, .20, .24], [.17, .09, .15], [2.1, 1.0, .4], [.18, .10, .12])]; }
  get dust() { return '#8a7a6a'; }
  build(scene) {
    this.begin(scene, 5.4); this.far = 6.2; const add = this.add, R = rng(71), H = HALF;
    // o assoalho
    { const g = [], n = 30, w = H * 2 / n; for (let i = 0; i < n; i++) { let a = -H; while (a < H - .05) { const l = Math.min(H - a, 1.6 + R() * 3); g.push(box(w - .02, .1, l - .02, -H + (i + .5) * w, -.05, a + l / 2, PLANK[R() * 3 | 0], 2)); a += l; } } g.push(prep(floor(60, 0, 0, -.12), '#141016', 2)); add(g); }
    const fr = [...win(-2.6), ...shelf(3.2, 2.5, R), ...turn(counter(2.2), 3.4, .46), ...knives(2.7, .94, .42), ...bottle(4.1, .94, .5), ...bottle(4.3, .94, .35), ...turn(stove(), .4, .5), box(.5, .65, .05, -.9, 2.2, .06, PAPER, 2, 0, .06)];
    // cada parede: o que vai nela, onde fica e para onde olha
    const sides = [
      [fr, 0, -H, 0],
      [[...shelf(-3, 2.4, R), ...win(1.6), ...turn(counter(3.4), 1.6, .46), ...[-.9, -.5, -.1].flatMap((x, i) => [cyl(.14, .14, .2 + i * .05, 1.6 + x, .94, .46, i % 2 ? STEEL : '#7a5a40', 2, 12)])], -H, 0, Math.PI / 2],
      [[...shelf(2.6, 2.1, R), ...shelf(2.6, 2.9, R), box(1.2, 2.5, .08, -2.2, 1.25, .05, WOOD2, 2), box(1.45, .14, .12, -2.2, 2.55, .07, WOOD, 2), ball(.06, -1.75, 1.2, .12, STEEL, 4, 8)], H, 0, -Math.PI / 2],
      [[...win(3), box(1.5, 2.7, .08, -1.5, 1.35, .05, WOOD2, 2), box(1.75, .15, .12, -1.5, 2.78, .07, WOOD, 2), ...[-1.85, -1.15].flatMap(x => [box(.5, 1.0, .03, x, 1.9, .1, WOOD, 2), box(.5, 1.0, .03, x, .65, .1, WOOD, 2)])], 0, H, Math.PI],
    ];
    this.walls = sides.map(([extra, x, z, ry]) => { const m = add(new THREE.Mesh(mergeGeometries(turn(wall(R, H * 2 + .4, extra), x, z, ry)), this.mat), false); m.userData = { n: V(-Math.sin(ry), 0, -Math.cos(ry)), spin: V(Math.cos(ry), 0, -Math.sin(ry)) }; return m; });
    // a mesa, as cadeiras e o caixote de garrafas, fora do ringue
    const loose = [turn(table(), 0, 0), turn(chair(), 0, 0), turn(chair(), 0, 0), turn([box(.8, .5, .55, 0, .25, 0, '#7a5a3a', 2), ...[-.27, -.09, .09, .27].flatMap(x => bottle(x, .3, -.1))], 0, 0)];
    this.loose = [[5.6, -2.4, Math.PI / 2], [5.6, -4.15, 0], [5.9, -.8, Math.PI], [-5.7, 4.6, .4]].map(([x, z, ry], i) => { const m = add(new THREE.Mesh(mergeGeometries(loose[i]), this.mat)); m.position.set(x, 0, z); m.rotation.y = ry; m.userData = { x, z, ry, v: V(x, 0, z).normalize() }; return m; });
    // o teto com as vigas e a lâmpada
    { const g = [prep(new THREE.PlaneGeometry(H * 2, H * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, TALL + .02, 0), '#4a4038', 2)]; for (let i = -2; i <= 2; i++) g.push(box(H * 2, .2, .22, 0, TALL - .1, i * 2.6, WOOD, 2)); this.roof = add(new THREE.Mesh(mergeGeometries(g), this.mat), false); }
    this.lamp = add([bar(V(0, TALL, 0), V(0, 3.25, 0), .015, .015, BLACK, 2, 5), cyl(.42, .1, .26, 0, 3.02, 0, '#3f5a4a', 2, 18), ball(.11, 0, 3.02, 0, '#ffe8a8', 7, 10)], false);
    this.pool = add(pools([[0, 0, 3.6, [.20, .13, .05]]]), false);
    // o gás: lençóis de fumaça rente ao chão
    this.gasU = { uTime: G.uTime, k: { value: 0 } };
    const gas = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.gasU, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float uTime,k;${NOISE}void main(){float n=fbm(w.xz*.55+vec2(uTime*.12,-uTime*.08)+w.y*3.);float a=smoothstep(.44,.60,n)*k*(.24-w.y*.09);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.30,.50,.12),vec3(.62,.82,.28),smoothstep(.55,.66,n)),a);}` });
    this.gasM = [.12, .45, .85, 1.35].map(y => { const m = new THREE.Mesh(new THREE.PlaneGeometry(H * 2, H * 2).rotateX(-Math.PI / 2).translate(0, y, 0), gas); m.renderOrder = 4; scene.add(m); return m; });
    // depois da explosão: o fogo nos cantos, brasas e o mar lá em cima
    const spots = []; for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 6 + R() * 3; spots.push([Math.sin(a) * d, -.05, Math.cos(a) * d, a, .3 + R() * .6, .8 + R() * 2.4, R() * .5]); }
    this.fire = tongues(spots); this.fire.frustumCulled = false; scene.add(this.fire); this.embers_ = motes(scene, { n: 260, box: [20, 10, 20], color: '#ffae4a', size: .06, vel: [.2, 1.3, 0], alpha: 0 });
    this.night = darkSky(scene, '#0a0709'); this.open_ = seaSky(scene, { top: [.20, .40, .58], deep: [.03, .045, .11] }); this.night.renderOrder = -9;
    { const g = []; for (let i = 0; i < 150; i++) { const a = R() * TAU, d = 7.5 + R() * 9; g.push(box(.1 + R() * .3, .06 + R() * .14, .4 + R() * 1.6, Math.sin(a) * d, R() * .25, Math.cos(a) * d, [WOOD, WOOD2, WALL[0], '#3a2a24'][R() * 4 | 0], 2, R() * 6, R() - .5, R() - .5)); } this.rubble = add(g); }
    // em volta da casa, a floresta de cogumelos: só aparece quando as paredes se vão
    { const g = [], far = []; for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 16 + R() * 14, h = .8 + R() * R() * 4; g.push(...shroom(Math.sin(a) * d, Math.cos(a) * d, h, .4 + h * .34, R)); } for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 20 + R() * 28; far.push(...tree(Math.sin(a) * d, Math.cos(a) * d, R)); } this.woods = [add(g, false), add(far, false)]; }
    this.boom = 0; this.movers = [dt => this.live_(dt)]; this.live_(0);
  }
  live_(dt) {
    const gas = this.target === 1 ? 1 : 0, gone = this.target === 2; this.gasU.k.value = damp(this.gasU.k.value, gas, 1.4, dt); for (const m of this.gasM) m.visible = this.gasU.k.value > .02;
    const b = this.boom = gone ? Math.min(1, this.boom + dt / 1.6) : 0, e = this.eye;
    for (const w of this.walls) {
      const { n, spin } = w.userData; w.position.copy(n).multiplyScalar(-9 * b); w.position.y = Math.sin(b * Math.PI) * 3 - b * b * 7; w.quaternion.setFromAxisAngle(spin, b * 1.5); // voam para fora e caem
      w.visible = b ? b < 1 : !(e && e.x * n.x + e.z * n.z < -(HALF - .25)); // a parede entre a câmera e a sala
    }
    this.roof.visible = b ? b < 1 : !(e && e.y > TALL - .15); this.roof.position.y = b * b * 30; this.lamp.visible = !gone; this.pool.visible = !gone;
    for (const m of this.loose) { const u = m.userData; m.position.set(u.x + u.v.x * b * 2.6, Math.sin(b * Math.PI) * 1.6, u.z + u.v.z * b * 2.6); m.rotation.set(b * 1.7, u.ry, b * .9); }
    this.night.visible = !gone; this.rubble.visible = gone; for (const m of this.woods) m.visible = gone; this.fire.visible = gone; this.fire.material.uniforms.k.value = b; this.embers_.k.value = b;
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 16; L.pos.set(0, 2.8, 0); if (gone) L.col.setRGB(1.3, .5, .15).multiplyScalar(.8 + .2 * Math.sin(this.t * 13) * Math.sin(this.t * 5)); else L.col.setRGB(.55, .38, .18).multiplyScalar((1 - .5 * this.gasU.k.value) * (.96 + .04 * Math.sin(this.t * 17)));
  }
  entered(n, instant) { if (instant) { this.boom = n === 2 ? 1 : 0; this.gasU.k.value = n === 1 ? 1 : 0; this.live_(0); } this.shadowDirty = true; }
  /** o gás enche a cozinha */
  gas(instant = false) { this.setPhase(1, instant); }
  /** a casa vai pelos ares */
  explode(instant = false) { this.setPhase(2, instant); }
}
