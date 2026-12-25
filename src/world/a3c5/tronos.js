// C17, o salão dos três tronos em chamas: uma gruta alta de pedra azulada, pontas de rocha nas paredes e no teto, guardiões
// talhados em nichos e, ao norte, num estrado de três degraus, três tronos de pedra que queimam. Piso de lajes rachadas,
// escuro e calmo; o salão é largo para um chefe grande de três cabeças.
//   g.arena.tronos             onde fica cada trono: V3 x 3 (oeste, meio, leste)
//   g.arena.acender(i, forca)  o fogo do trono i: 1 normal, 0 apagado, 2 alto
import { THREE, Stage, LOOK, motes, darkSky, box, bit, cyl, ball, cone, turn, ground, prep, lights, pools, boulder, ponta, fogo, V, rng, smooth, TAU } from './comum.js';

const PEDRA = '#525a66', PEDRA2 = '#454c59', FUNDO = '#343a47', PISO = '#4a4f5a', TRONO = '#3a3c46', TALHE = '#646a74';
const R0 = 15;

/** um trono: espaldar em três lanças de pedra, braços grossos, assento. Olha para +z, pés em 0 */
function trono(R, alto) {
  const g = [box(2.3, .5, 1.9, 0, .25, 0, TRONO, 0), box(1.7, .8, 1.3, 0, .9, .1, TRONO, 0), box(1.9, .16, 1.5, 0, 1.38, .12, TALHE, 2), box(1.9, 3.1 * alto, .34, 0, 1.45 + 1.55 * alto, -.62, TRONO, 0)];
  for (const e of [-1, 1]) g.push(box(.36, .8, 1.5, e * 1.0, 1.82, .1, TRONO, 0), box(.46, .18, 1.6, e * 1.0, 2.28, .12, TALHE, 2), box(.3, 2.5 * alto, .3, e * 1.02, 1.45 + 1.25 * alto, -.62, TALHE, 2), bit(new THREE.ConeGeometry(.22, 1.0, 4), TALHE, 2, e * 1.02, 1.95 + 2.5 * alto, -.62), ball(.17, e * 1.0, 2.46, .86, TALHE, 2, 7));
  g.push(bit(new THREE.ConeGeometry(.42, 1.5, 4), TRONO, 2, 0, 1.45 + 3.1 * alto + .7, -.62), bit(new THREE.TorusGeometry(.46, .09, 5, 6), TALHE, 2, 0, 1.45 + 2.2 * alto, -.42));
  return g;
}
/** um guardião encapuzado, talhado, as mãos juntas. Olha para +z, pés em 0 */
function guardiao() {
  const c = '#59606c', g = [cyl(.85, .55, 2.6, 0, 0, 0, c, 2, 7), cyl(.56, .7, 1.0, 0, 2.6, 0, c, 2, 7), ball(.46, 0, 3.95, .02, c, 2, 8, 1, 1.12, 1), bit(new THREE.ConeGeometry(.62, 1.15, 7), PEDRA2, 2, 0, 4.42, -.1, 0, -.12), box(.42, .46, .1, 0, 3.88, .42, '#14161e', 2)];
  for (const e of [-1, 1]) g.push(box(.34, 1.5, .42, e * .62, 2.75, .18, c, 2, 0, e * .3, -.3), box(.26, .34, .9, e * .26, 2.15, .66, c, 2, -e * .55));
  g.push(box(.3, .34, .34, 0, 2.15, 1.0, PEDRA2, 2));
  return g;
}

export class SalaoTronos extends Stage {
  get looks() { return [LOOK([.96, .93, .98], [.40, .43, .60], [.21, .23, .40], [1.35, .80, .45], [.075, .09, .15])]; }
  get dust() { return '#8a8c98'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = 17; this.far = 31; const add = this.add, R = rng(411);
    darkSky(scene, '#090b14');
    // o piso: chão escuro e lajes grandes e tortas, com gretas
    add(new THREE.Mesh(ground(40, '#3c414c', 2, -.02, 72), mat), false);
    { const g = [];
      for (let x = -18; x <= 18; x += 2.6) for (let z = -18; z <= 18; z += 2.6) { const px = x + (R() - .5) * .5, pz = z + (R() - .5) * .5; if (Math.hypot(px, pz) > 19) continue; g.push(bit(new THREE.CircleGeometry(1.86, 6).rotateX(-Math.PI / 2), R() < .5 ? PISO : '#484d58', 2, px, -.012 + R() * .008, pz, (R() - .5) * .5, 0, 0, .98, 1, .98)); }
      for (let i = 0; i < 30; i++) { let x = (R() - .5) * 24, z = (R() - .5) * 24, a = R() * TAU; for (let k = 0; k < 5; k++) { a += (R() - .5) * 1.3; const l = .35 + R() * .9; g.push(box(.01 + (4 - k) * .007, .004, l, x + Math.sin(a) * l / 2, .001, z + Math.cos(a) * l / 2, '#181a22', 2, a)); x += Math.sin(a) * l; z += Math.cos(a) * l; } }
      add(g, false); }
    // as paredes: rocha em ponta, em duas fileiras, e o maciço escuro atrás
    { const perto = [], longe = [];
      for (let i = 0; i < 52; i++) { const a = i / 52 * TAU + R() * .05, d = R0 + 6.6 + R() * 1.6, s = Math.sin(a), c = Math.cos(a), inc = -(.04 + R() * .12);
        perto.push(ponta(R, s * d, -.4, c * d, 1.2 + R() * .9, 6 + R() * 7, R() < .5 ? PEDRA : PEDRA2, c * inc, -s * inc));
        if (i % 2) perto.push(ponta(R, Math.sin(a + .06) * (d - 1.7), -.3, Math.cos(a + .06) * (d - 1.7), .5 + R() * .5, 1.4 + R() * 2.6, PEDRA, c * inc * 2.4, -s * inc * 2.4)); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + R() * .08, d = R0 + 11 + R() * 2; longe.push(boulder(4100 + i, Math.sin(a) * d, 5, Math.cos(a) * d, 3 + R(), 10 + R() * 5, 2.6, FUNDO, 24)); }
      this.ring(perto, 20); add(longe, false); }
    // o teto: pontas que pendem, só em volta, e um anel de rocha
    { const g = []; for (let i = 0; i < 80; i++) { const a = R() * TAU, d = R0 + 1 + R() * 8; g.push(ponta(R, Math.sin(a) * d, 13.5 + R() * 2, Math.cos(a) * d, .3 + R() * .7, 1.6 + R() * R() * 5, R() < .5 ? PEDRA2 : FUNDO, Math.PI)); }
      for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = R0 + 6; g.push(boulder(4200 + i, Math.sin(a) * d, 14.5 + R(), Math.cos(a) * d, 3.4, 1.6, 3.4, FUNDO, 24)); } add(g, false); }
    // os guardiões nos nichos
    { const g = []; [-2.5, -1.85, -1.2, 1.2, 1.85, 2.5].forEach(a => { const d = R0 + 3.6, x = Math.sin(a) * d, z = Math.cos(a) * d, p = [cyl(1.25, 1.05, .7, 0, 0, 0, PEDRA2, 0, 8), ...turn(guardiao(), 0, 0, 0, .7, 1.1)];
        for (const e of [-1, 1]) p.push(box(.7, 6.4, 1.0, e * 1.55, 3.2, -.5, PEDRA2, 0), ponta(R, e * 1.55, 6.2, -.5, .5, 2.2, PEDRA));
        p.push(bit(new THREE.TorusGeometry(1.55, .34, 5, 9, Math.PI), PEDRA2, 2, 0, 6.3, -.5), box(3.4, 6.8, .3, 0, 3.4, -1.0, '#1c202c', 2));
        g.push(...turn(p, x, z, a + Math.PI)); });
      this.ring(g, 20); }
    // o estrado de três degraus e os três tronos, ao norte
    { const g = [], Z = -(R0 + 2.2);
      for (let i = 0; i < 3; i++) g.push(box(15.6 - i * 1.4, .3, 5.6 - i * 1.0, 0, .15 + i * .3, Z + .2 - i * .5, i % 2 ? PEDRA : PEDRA2, 0));
      this.tronos = [V(-4.8, .9, Z - .3), V(0, .9, Z - .9), V(4.8, .9, Z - .3)];
      this.tronos.forEach((p, i) => g.push(...turn(trono(R, i === 1 ? 1.18 : 1), p.x, p.z, -p.x * .045, p.y, i === 1 ? 1.45 : 1.28)));
      for (const e of [-1, 1]) g.push(ponta(R, e * 7.6, -.3, Z + .4, 1.1, 6.5, PEDRA, 0, -e * .14), ponta(R, e * 6.6, -.2, Z + 2.2, .6, 2.4, PEDRA2, 0, -e * .3));
      add(g); }
    // o fogo: nas costas do espaldar, no assento e em duas piras diante de cada trono
    this.chamas = this.tronos.map((p, i) => {
      const m = i === 1 ? 1.25 : 1, lista = [[p.x, p.y + 1.2, p.z - 1.1, 4.4 * m, 8.6 * m], [p.x - .7, p.y + 2, p.z - 1.0, 1.8, 5.2 * m], [p.x + .7, p.y + 2, p.z - 1.0, 1.8, 5.2 * m], [p.x, p.y + 1.8, p.z + .2, 1.6, 2.1]];
      for (const e of [-1, 1]) { const x = p.x + e * 2.05, z = p.z + 1.7; this.add([cyl(.34, .2, .2, x, p.y, z, TRONO, 2, 7), cyl(.09, .11, .9, x, p.y + .2, z, TRONO, 4, 6), cyl(.18, .36, .26, x, p.y + 1.1, z, TRONO, 4, 8)]); lista.push([x, p.y + 1.3, z, .62, 1.15]); }
      return fogo(scene, lista, { k: .9 });
    });
    scene.add(pools(this.tronos.map(p => [p.x * .95, p.z + 4.4, 2.8, [.032, .013, .004]])));
    // brasas soltas e poeira fria
    motes(scene, { n: 160, box: [16, 9, 5], color: '#ff8a34', size: .035, vel: [0, .7, 0], sway: .5, alpha: .75, at: [0, -(R0 + 2.2)], seed: 41 });
    motes(scene, { n: 220, box: [32, 12, 32], color: '#8fa4c8', size: .028, vel: [.04, -.08, .02], sway: .5, alpha: .4, seed: 9 });
    this.forca = [1, 1, 1];
    this.movers.push(dt => this.viver(dt));
  }
  viver(dt) {
    this.chamas.forEach((c, i) => { const v = this.forca[i], k = c.k.value / .9 + Math.sign(v - c.k.value / .9) * Math.min(Math.abs(v - c.k.value / .9), dt * 1.5); c.k.value = k * .9; });
    const L = lights.pool[3], t = this.t, f = (this.forca[0] + this.forca[1] + this.forca[2]) / 3; L.life = L.max = 1; L.r = 15; L.pos.set(0, 3.4, -(R0 - .6)); L.col.setRGB(.85, .34, .08).multiplyScalar(f * (.86 + .09 * Math.sin(t * 11) * Math.sin(t * 6.7) + .05 * Math.sin(t * 23)));
  }
  /** o raio de sempre, e ninguém sobe no estrado */
  clampIn(p, m = .7) { const r = Math.hypot(p.x, p.z), L = R0 - m; if (r > L) { p.x *= L / r; p.z *= L / r; } p.z = Math.max(p.z, -13.7); return p; }
  fit(A) { this.clampIn(A.pos, .5); }
  acender(i, forca = 1) { if (this.forca[i] !== undefined) this.forca[i] = forca; }
  resetTower() { super.resetTower(); this.forca?.fill(1); }
}
