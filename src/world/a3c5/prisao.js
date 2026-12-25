// C20, a prisão mental (Shinkai): um disco de pedra solto num escuro esverdeado, cruzado por fios, onde o tempo não passa.
// Cinco correntes saem de marcos na beira, em estrela, e se juntam no centro: é ali que ele está preso (mãos, pés e
// pescoço). Solto, as correntes caem e o meio fica livre para lutar.
//   g.arena.presa               onde fica o corpo preso (a altura do peito): V3
//   g.arena.pontas              onde cada corrente pega: V3 x 5 (cabeça, mão, pé, pé, mão)
//   g.arena.setPhase(0)         preso: as correntes esticadas
//   g.arena.setPhase(1)         solto: as correntes caídas
//   g.arena.soltar(instant)     o mesmo que setPhase(1, instant)
import { THREE, mergeGeometries, G, LIT_ADD, NOISE, Stage, LOOK, motes, box, bit, cyl, ball, turn, ground, band, prep, lights, chain, boulder, ponta, halo, clarao, V, rng, clamp, smooth, TAU } from './comum.js';

const PISO = '#3c4038', PEDRA = '#4a4e44', FERRO = '#5c5e66';
const R0 = 13, PRESA = V(0, 2.3, 0);

/** o nada em volta: manchas lentas de um verde sujo, quase preto */
function vazio(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ userData: { interior: 1 }, side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime;${NOISE}
    void main(){vec3 n=normalize(d);vec2 q=vec2(atan(n.x,n.z)*2.2,n.y*5.);float a=fbm(q+vec2(uTime*.02,0.)),b=fbm(q*2.3-vec2(0.,uTime*.03)+a);
      vec3 col=mix(vec3(.004,.005,.004),vec3(.028,.038,.016),smoothstep(.42,.8,b));col*=1.-.7*smoothstep(.2,.9,abs(n.y));gl_FragColor=vec4(col,1.);}` }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
}
/** os fios: riscos finos esticados no escuro, longe */
function fios(scene, R) {
  const g = [];
  for (let i = 0; i < 110; i++) {
    const a = R() * TAU, b = a + .5 + R() * 1.6, d = 20 + R() * 12, p = V(Math.sin(a) * d, -10 + R() * 30, Math.cos(a) * d), q = V(Math.sin(b) * d, -10 + R() * 30, Math.cos(b) * d), v = q.clone().sub(p), l = v.length();
    const c = new THREE.CylinderGeometry(.018, .018, l, 3, 1, true); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize())); c.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); g.push(c);
  }
  const [m] = halo(mergeGeometries(g), '#0c1206', 1); scene.add(m);
}

export class PrisaoMental extends Stage {
  get looks() {
    const l = LOOK([.78, .84, .66], [.28, .32, .28], [.13, .15, .14], [1.1, 1.25, .75], [.012, .016, .008]);
    return [l, l];
  }
  get dust() { return '#6a7058'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = 15; this.far = 26; const add = this.add, R = rng(471);
    vazio(scene); fios(scene, R);
    // o disco de pedra, rachado, e o que o sustenta: nada
    add(new THREE.Mesh(ground(R0 + 2.4, PISO, 2, -.012, 72), mat), false);
    { const g = [];
      for (const [r0, r1, n] of [[0, 2.4, 1], [2.5, 6, 10], [6.1, 10, 16], [10.1, 15, 22]]) for (let i = 0; i < n; i++) { const s = new THREE.RingGeometry(r0, r1, n === 1 ? 40 : 4, 1, i / n * TAU + .006, TAU / n - .012).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.004, 0); g.push(prep(s, R() < .5 ? '#40443c' : '#383c34', 2)); }
      g.push(band(14.9, 15.35, PEDRA, 0, .006, 96));
      for (let i = 0; i < 22; i++) { let x = (R() - .5) * 22, z = (R() - .5) * 22, a = R() * TAU; for (let k = 0; k < 5; k++) { a += (R() - .5) * 1.3; const l = .3 + R() * .8; g.push(box(.01 + (4 - k) * .006, .004, l, x + Math.sin(a) * l / 2, .001, z + Math.cos(a) * l / 2, '#14160f', 2, a)); x += Math.sin(a) * l; z += Math.cos(a) * l; } }
      add(g, false); }
    { const g = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, d = R0 + 1.6 + R(); g.push(ponta(R, Math.sin(a) * d, -.4, Math.cos(a) * d, 1 + R(), 3 + R() * 6, '#2c3028', Math.PI)); g.push(boulder(4800 + i, Math.sin(a) * (d + .5), -.7, Math.cos(a) * (d + .5), 1.2, .8, 1.2, '#33372e', 24)); } add(g, false); }
    // pedaços do chão que se soltaram, parados no ar
    { const g = []; for (let i = 0; i < 34; i++) { const a = R() * TAU, d = R0 + 6 + R() * 12, t = .4 + R() * 1.4; g.push(boulder(4900 + i, Math.sin(a) * d, -5 + R() * 16, Math.cos(a) * d, t, t * .6, t, '#3a3e34', 24)); } add(g, false); }
    // os cinco marcos de ferro, em estrela
    this.presa = PRESA.clone();
    const marcos = Array.from({ length: 5 }, (_, i) => { const a = Math.PI + i * TAU / 5; return V(Math.sin(a) * 10.6, i === 0 ? 5.6 : i === 1 || i === 4 ? 4.6 : 3.4, Math.cos(a) * 10.6); });
    { const g = []; marcos.forEach(p => { const a = Math.atan2(p.x, p.z), o = [cyl(.9, .75, .4, 0, 0, 0, PEDRA, 0, 8), box(.72, p.y + .5, .72, 0, (p.y + .5) / 2, .2, PEDRA, 0), box(1.0, .3, 1.0, 0, p.y + .5, .2, PEDRA, 0), bit(new THREE.ConeGeometry(.42, .9, 4), PEDRA, 2, 0, p.y + 1.05, .2), bit(new THREE.TorusGeometry(.3, .08, 6, 14), FERRO, 4, 0, p.y, -.2), box(.82, .14, .82, 0, p.y - .5, .2, FERRO, 4)]; g.push(...turn(o, p.x, p.z, a)); }); this.ring(g, 10); }
    // as pontas presas no corpo e as duas posições de cada corrente
    const d = [[0, .34, 0], [.72, .46, 0], [.34, -1.05, 0], [-.34, -1.05, 0], [-.72, .46, 0]];
    this.pontas = d.map(([x, y, z]) => V(PRESA.x + x, PRESA.y + y, PRESA.z + z));
    // cada ponta vai para o marco do seu lado, na mesma volta: cabeça ao norte
    const lado = [marcos[0], marcos[4], marcos[3], marcos[2], marcos[1]];
    this.tensas = this.add(this.pontas.flatMap((p, i) => [...chain(lado[i], p, .11, FERRO), bit(new THREE.TorusGeometry(i ? .13 : .2, .05, 6, 16), FERRO, 4, p.x, p.y, p.z, 0, i ? 0 : Math.PI / 2, i && i !== 2 && i !== 3 ? Math.PI / 2 : 0)]));
    this.caidas = this.add(marcos.flatMap(p => { const a = Math.atan2(p.x, p.z), pe = V(p.x - Math.sin(a) * .5, .12, p.z - Math.cos(a) * .5), fim = V(p.x - Math.sin(a) * (3 + R() * 2) + (R() - .5) * 2, .1, p.z - Math.cos(a) * (3 + R() * 2) + (R() - .5) * 2); return [...chain(p, pe, .11, FERRO), ...chain(pe, fim, .11, FERRO), bit(new THREE.TorusGeometry(.15, .05, 6, 16), FERRO, 4, fim.x, .07, fim.z, R() * TAU, Math.PI / 2)]; }));
    this.caidas.visible = false;
    // a única claridade: de cima, sobre o centro
    this.poca = clarao(scene, 0, 0, 6.5, '#2c3816');
    motes(scene, { n: 240, box: [30, 12, 30], color: '#a8b878', size: .024, vel: [0, .04, 0], sway: .35, alpha: .4 });
    this.movers.push(() => { const L = lights.pool[3]; L.life = L.max = 1; L.r = 12; L.pos.set(0, 6.5, 2); L.col.setRGB(.24, .30, .14); });
  }
  entered(n, instant) {
    const solto = n > 0; this.shadowDirty = true; this.tensas.visible = !solto; this.caidas.visible = solto;
  }
  soltar(instant) { this.setPhase(1, instant); }
  resetTower() { this.setPhase(0, true); }
}
