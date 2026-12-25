// As raízes da Yggdrasil: uma raiz da largura de uma estrada sobre o vazio, outras cruzando em volta, o emaranhado gigante ao fundo,
// a engrenagem e a placa de pressão. A luta corre em z. Luz verde-dourada que desce do alto.
import { THREE, Stage, LOOK, motes, box, bit, cyl, ball, bar, tube, pools, beam, prep, V, rng, clamp, TAU, G, NOISE, viga, aro, por } from './comum.js';

export const PISTA = { x: 4.6, z: 15, meio: 6.6 };
const BARK = '#726652', PALE = '#8f8470', DEEP = '#4a4238', TOP = '#6e6456', GRAIN = '#554c40', STONE = '#6a685e', IRON = '#4a463c', MOSS = '#48563a';
/** o vazio em volta: não é céu, é o dourado que desce de cima e a névoa verde que se adensa e some embaixo */
function vazio(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ userData: { interior: 1 }, side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime;${NOISE}void main(){vec3 n=normalize(d);float y=n.y,a=atan(n.x,n.z);
      vec3 c=mix(vec3(.012,.022,.020),vec3(.070,.105,.080),smoothstep(-.6,.05,y));c=mix(c,vec3(.20,.21,.11),smoothstep(.05,.55,y));c=mix(c,vec3(.62,.50,.24),smoothstep(.6,1.,y));
      float f=fbm(vec2(a*2.2+uTime*.008,y*5.));c+=vec3(.05,.07,.045)*smoothstep(.45,.75,f)*smoothstep(.7,.0,abs(y));
      c+=vec3(.10,.09,.04)*smoothstep(.55,.8,vn(vec2(a*13.,uTime*.05)))*smoothstep(.0,.35,y)*smoothstep(.9,.4,y);
      gl_FragColor=vec4(c,1.);}` }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
}
/** meia largura livre em z: a estrada, mais larga no nó do meio */
const larg = z => PISTA.x + (PISTA.meio - PISTA.x) * Math.max(0, 1 - (z / 8) ** 2);
/** a platar da engrenagem: a placa de pressão afundada no chão */
export const PLACA = [2.4, -9];

export class RaizesYggdrasil extends Stage {
  get looks() { return [LOOK([.98, .90, .66], [.28, .34, .36], [.12, .17, .20], [1.2, 1.15, .75], [.17, .24, .22])]; }
  get dust() { return '#9a9478'; }
  inside(p, m = .5) { return Math.abs(p.z) < PISTA.z - m && Math.abs(p.x) < larg(p.z) - m; }
  clampIn(p, m = .3) { p.z = clamp(p.z, -PISTA.z + m, PISTA.z - m); const w = larg(p.z) - m; p.x = clamp(p.x, -w, w); return p; }
  fit(A) { this.clampIn(A.pos, .5); }
  camIn(p) { p.x = clamp(p.x, -9, 9); p.z = clamp(p.z, -PISTA.z - 6, PISTA.z + 6); }
  build(scene) {
    this.begin(scene, 15); this.far = 24; const add = this.add, R = rng(271), g = [], far = [];
    // a raiz-estrada
    g.push(...viga(t => [Math.sin(t * 9) * .12, 0, 34 - t * 68], t => larg(34 - t * 68) + .25 + Math.sin(t * 31) * .14, t => 2.6 + Math.sin(t * 13) * .5 + larg(34 - t * 68) * .2, { n: 110, top: TOP, side: BARK }));
    // os veios no chão: finos e baixos, para o piso ficar calmo
    for (let i = 0; i < 46; i++) { const x0 = (R() - .5) * 8.4, z0 = -30 + R() * 58, l = 2 + R() * 5, pts = [0, 1, 2, 3].map(k => V(x0 + Math.sin(k * 1.7 + i) * .3, -.012, z0 + k * l / 3)); g.push(tube(pts, t => .045 * Math.sin(Math.PI * (t * .9 + .05)), GRAIN, 9, 14, 5)); }
    // fibras compridas, em dois tons, acompanhando a raiz
    for (let i = 0; i < 70; i++) { const u = R() * 2 - 1, z0 = -32 + R() * 58, l = 4 + R() * 8, pts = [0, 1, 2, 3, 4].map(k => { const z = z0 + k * l / 4; return V(u * (larg(z) - .35) + Math.sin(z * .5 + i) * .14, -.024, z); }); g.push(tube(pts, t => .055 * Math.sin(Math.PI * (t * .9 + .05)), i % 2 ? '#7d715c' : '#5e5444', 9, 18, 5)); }
    // as beiradas: nervuras grossas que seguram a vista do abismo
    for (const s of [-1, 1]) { for (let j = 0; j < 2; j++) { const pts = Array.from({ length: 14 }, (_, i) => { const z = 32 - i * 5; return V(s * (larg(z) + .5 + j * .5 + Math.sin(i * 1.9 + j * 2 + s) * .3), -.15 - j * .8 + Math.sin(i * 1.3 + j) * .2, z); }); g.push(tube(pts, t => .34 + .12 * Math.sin(t * 40 + j), j ? DEEP : BARK, 22, 90, 8)); }
      for (let z = -13; z < 15; z += 4.6) { const w = larg(z) + .55, h = .5 + R() * .7; g.push(tube([V(s * w, -.6, z), V(s * (w + .5), h * .6, z + .3), V(s * (w + .15), h, z + .8), V(s * (w - .1), h * .7, z + 1.0)], t => .2 * (1 - t * .85), PALE, 22, 16, 6)); } }
    // musgo nas quinas
    for (let i = 0; i < 90; i++) { const s = R() < .5 ? -1 : 1, z = (R() - .5) * 40; g.push(bit(new THREE.SphereGeometry(.2 + R() * .3, 7, 5), MOSS, 9, s * (larg(z) + .15 + R() * .4), -.1, z, R() * 6, 0, 0, 1, .3, 1.7)); }
    // a engrenagem de pedra e ferro, de pé ao lado da estrada, e a placa de pressão
    { const roda = [bit(new THREE.TorusGeometry(2.3, .34, 6, 32), IRON, 4), bit(new THREE.TorusGeometry(.8, .24, 6, 20), IRON, 4), bit(new THREE.CylinderGeometry(.34, .34, 1.1, 10).rotateX(Math.PI / 2), STONE, 1)];
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; roda.push(box(.56, .62, .6, Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0, IRON, 4, 0, a - Math.PI / 2)); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; roda.push(bar(V(Math.cos(a) * .8, Math.sin(a) * .8, 0), V(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0), .18, .13, STONE, 1, 6)); }
      por(roda, -7.4, .9, -9, Math.PI / 2); g.push(...roda, bar(V(-7.4, .9, -9), V(-5.2, -1.6, -9), .34, .5, DEEP, 22, 8));
      const [px, pz] = PLACA; for (const q of [bit(new THREE.CylinderGeometry(1.25, 1.3, .03, 8), STONE, 1, 0, 0, 0), aro(.62, .74, .02, IRON, 4, 8), aro(1.05, 1.12, .02, DEEP, 2, 8)]) g.push(...por([q], px, -.006, pz, .39)); }
    // raízes que cruzam por baixo e pelos lados, sumindo no vazio
    const root = (pts, r, c = BARK, n = 70) => far.push(tube(pts.map(p => V(...p)), t => r * (1 - .45 * t) * (1 + .12 * Math.sin(t * 23)), c, 22, n, 9));
    root([[-3, -2.6, 4], [-10, -5, 2], [-18, -4, -8], [-26, -10, -14], [-34, -24, -20]], 1.5); root([[3, -2.6, -6], [11, -4, -4], [17, -1, 4], [24, -6, 12], [30, -22, 16]], 1.6);
    root([[2, -3, 12], [6, -8, 20], [2, -14, 30], [-8, -26, 36]], 1.2, DEEP); root([[-2, -3, -16], [-7, -9, -24], [-4, -20, -30], [4, -40, -34]], 1.3, DEEP);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -34 + i * 15 + R() * 6, x = s * (16 + R() * 16); root([[s * (9 + R() * 22), 34, z + 8], [x, 12 + R() * 8, z], [x + s * 4, -4, z - 6 + R() * 12], [x - s * 6, -34, z]], .7 + R() * 1.1, i % 2 ? DEEP : BARK, 50); }
    // o emaranhado do fundo: troncos que sobem trançados, com braços para os lados
    for (let i = 0; i < 11; i++) { const x = (i - 5) * 2.6, k = R() * 6; root([[x * 2.4, -38, -42], [x + Math.sin(k) * 4, -6, -36 - R() * 4], [-x * .6 + Math.sin(k * 2) * 3, 10, -38 - R() * 3], [x * .8 + Math.sin(k * 3) * 5, 24, -41], [-x * 1.5, 46, -44]], 1.4 + R() * 1.1, i % 3 ? DEEP : BARK, 60); }
    for (let i = 0; i < 26; i++) { const x = (R() - .5) * 26, y = -2 + R() * 30, s = R() < .5 ? -1 : 1; root([[x, y, -38], [x + s * (3 + R() * 4), y + (R() - .3) * 6, -35 - R() * 3], [x + s * (6 + R() * 7), y + (R() - .5) * 9, -38]], .3 + R() * .5, R() < .4 ? PALE : DEEP, 24); }
    // os galhos brancos lá no alto
    for (let i = 0; i < 16; i++) { const a = R() * TAU, d = 30 + R() * 14, x = Math.sin(a) * d, z = Math.cos(a) * d; root([[x * 1.5, 44, z * 1.5], [x, 28 + R() * 6, z], [x * .5 + (R() - .5) * 12, 24 + R() * 8, z * .5 + (R() - .5) * 12]], .35 + R() * .5, '#aaa48e', 24); }
    // pedaços de chão soltos, parados no vazio
    for (let i = 0; i < 22; i++) { const s = R() < .5 ? -1 : 1, x = s * (12 + R() * 24), y = -18 + R() * 14, z = (R() - .5) * 70, r = .6 + R() * 2.2; far.push(bit(new THREE.DodecahedronGeometry(r, 0), STONE, 24, x, y, z, R() * 6, R(), R(), 1, .55, 1), bit(new THREE.SphereGeometry(r * .8, 8, 5), MOSS, 9, x, y + r * .4, z, 0, 0, 0, 1, .18, 1)); }
    add(g); add(far, false);
    add(pools([[-.6, -3, 4.2, [.05, .045, .022]], [1.4, 8, 3, [.035, .032, .016]]], .012), false);
    for (const [x, z, w] of [[-9, -14, 2.6], [11, 6, 3.2], [-14, 12, 2.2]]) scene.add(beam(V(x * .5, 30, z - 8), V(x, -6, z), w * .5, w * 1.5, [.030, .034, .020]));
    vazio(scene);
    motes(scene, { n: 320, box: [30, 16, 34], color: '#d8d49a', size: .03, vel: [.05, -.08, .02], sway: .9, alpha: .55 });
    motes(scene, { n: 70, box: [50, 8, 60], y: -16, color: '#7fa08e', size: .7, vel: [.25, .02, 0], sway: 1.4, alpha: .09, seed: 9 });
  }
}
