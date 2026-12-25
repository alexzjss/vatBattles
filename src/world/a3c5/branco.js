// C19, o espaço branco (Mikhail): chão e céu do mesmo branco gasto, sem horizonte, e poucas árvores geadas sumindo na
// névoa. A porta por onde se entra fica sozinha, ao sul. O cenário é só cinza; quem luta guarda as próprias cores (o clima
// tira a cor só do cenário). O branco é contido para os golpes e os poderes aparecerem por cima.
//   g.arena.porta       onde fica a porta: V3
//   g.arena.fechar(sim) a folha da porta fecha (ou abre)
import { THREE, mergeGeometries, G, Stage, LOOK, motes, darkSky, box, bit, cyl, bar, turn, ground, prep, V, rng, clamp, TAU } from './comum.js';

const NEVOA = [.80, .81, .82], CHAO = '#c2c4c6', TRONCO = '#5e6062', GALHO = '#76787a', GEADA = '#d4d6d8';
const R0 = 14;

/** uma árvore geada: tronco que se abre muitas vezes, com tufos de geada nas pontas */
function arvore(R, h) {
  const g = [], tufos = [];
  const grow = (a, d, l, r, n) => { const b = a.clone().addScaledVector(d, l); g.push(bar(a, b, r, r * .62, n > 2 ? TRONCO : GALHO, 22, n > 2 ? 7 : 3)); if (!n) { tufos.push(b); return; } const k = n > 1 ? 3 : 4; for (let i = 0; i < k; i++) { const e = d.clone().add(V(R() - .5, R() * .55 - .16, R() - .5).multiplyScalar(1.7)).normalize(); grow(a.clone().lerp(b, i ? .5 + R() * .45 : 1), e, l * (.62 + R() * .2), r * (i ? .4 : .58), n - 1); } };
  grow(V(0, -.2, 0), V((R() - .5) * .2, 1, (R() - .5) * .2).normalize(), h * .36, h * .038, 4);
  // a geada: lascas finas e claras em volta das pontas
  for (const p of tufos) for (let i = 0; i < 3; i++) g.push(bit(new THREE.TetrahedronGeometry(h * (.012 + R() * .016)), GEADA, 21, p.x + (R() - .5) * h * .08, p.y + (R() - .5) * h * .06, p.z + (R() - .5) * h * .08, R() * 6, R() * 6, R() * 6, 1, .45, 1));
  return mergeGeometries(g);
}
/** um tufo de capim seco e branco */
const capim = (R, x, z) => Array.from({ length: 7 }, () => bar(V(x + (R() - .5) * .3, 0, z + (R() - .5) * .3), V(x + (R() - .5) * .9, .22 + R() * .45, z + (R() - .5) * .9), .012, .002, R() < .5 ? GEADA : '#9a9c9e', 21, 3));

export class EspacoBranco extends Stage {
  get looks() { return [LOOK([1.0, 1.0, 1.0], [.66, .67, .70], [.50, .51, .55], [1.0, 1.0, 1.02], NEVOA)]; }
  get dust() { return '#c8cacc'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = 18; this.far = 30; const add = this.add, R = rng(461);
    // o céu é a mesma cor da névoa em que o chão some: não há horizonte
    this.ceu = darkSky(scene, '#000000'); this.ceu.material.uniforms.c.value.setRGB(...NEVOA);
    add(new THREE.Mesh(ground(120, CHAO, 21, -.012, 96), mat), false);
    // as árvores: três feitios, poucas, em duas fileiras que se abrem para o norte, como um caminho
    { const feitios = [arvore(R, 8), arvore(R, 7), arvore(R, 9)], lugares = [];
      for (const e of [-1, 1]) for (let i = 0; i < 7; i++) lugares.push([e * (16 + i * .9 + R() * 5), 14 - i * 9 - R() * 4, .8 + R() * .5]);
      for (const [x, z] of [[-9, -44], [12, -52], [-24, 8], [27, -6], [20, 26], [-18, 30]]) lugares.push([x, z, .7 + R() * .4]);
      const sets = feitios.map(() => []); lugares.forEach((l, i) => sets[i % 3].push(l));
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
      sets.forEach((s, k) => { const m = new THREE.InstancedMesh(feitios[k], mat, s.length); s.forEach(([x, z, t], i) => m.setMatrixAt(i, M.compose(V(x, 0, z), Q.setFromEuler(E.set(0, R() * TAU, 0)), V(t, t, t)))); add(m); }); }
    // o capim e os montículos de neve, só fora do ringue
    { const g = []; for (let i = 0; i < 150; i++) { const a = R() * TAU, d = R0 + 1.5 + R() * 16; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 5 && z < 0) continue; g.push(...capim(R, x, z)); } this.ring(g, 16); }
    { const g = []; for (let i = 0; i < 60; i++) { const a = R() * TAU, d = R0 + 2 + R() * 24; g.push(bit(new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2), '#c8cacd', 21, Math.sin(a) * d, -.06, Math.cos(a) * d, R() * 6, 0, 0, .8 + R() * 2.2, .1 + R() * .22, .8 + R() * 1.6)); } add(g, false); }
    // a porta, sozinha: batente escuro e a folha aberta para o lado de cá
    this.porta = V(0, 0, R0 - 1.6);
    { const Z = this.porta.z, g = [box(.22, 3.1, .3, -.92, 1.55, Z, '#3a3b3e', 0), box(.22, 3.1, .3, .92, 1.55, Z, '#3a3b3e', 0), box(2.3, .26, .36, 0, 3.2, Z, '#3a3b3e', 0), box(2.2, .08, .5, 0, .04, Z, '#4a4b4e', 0)];
      add(g);
      // do outro lado do batente, visto daqui de dentro, o escuro de onde se veio
      const p = [box(1.62, 3.0, .1, .81, 1.5, 0, '#55565a', 0)]; for (const y of [.55, 1.5, 2.45]) p.push(box(1.2, .72, .04, .81, y, -.07, '#494a4e', 0)); p.push(cyl(.05, .05, .1, 1.45, 1.4, -.1, '#8a8c90', 4, 8));
      const folha = this.folha = new THREE.Mesh(mergeGeometries(p), mat); folha.position.set(-.81, 0, Z); folha.layers.enable(1); scene.add(folha);
      this.vao = add([box(1.62, 3.0, .04, 0, 1.5, Z + .2, '#101114', 2)], false); }
    // poucos flocos, quase parados
    motes(scene, { n: 260, box: [30, 10, 30], color: '#8e9094', size: .022, vel: [.06, -.1, .02], sway: .5, add: false, alpha: .5 });
    this.a_ = 1.15; this.to_ = 1.15;
    this.movers.push(dt => this.viver(dt));
  }
  viver(dt) {
    // a névoa daqui começa longe e engole tudo na mesma cor do céu
    G.uFog.value.set(14, 62, 1);
    const d = this.to_ - this.a_; if (d) { this.a_ += Math.sign(d) * Math.min(Math.abs(d), dt * 2.6); this.shadowDirty = true; } this.folha.rotation.y = this.a_; this.vao.visible = this.a_ > .05;
  }
  leave() { G.uFog.value.set(18, 95, .85); }
  fechar(sim = true, instant) { this.to_ = sim ? 0 : 1.15; if (instant) this.a_ = this.to_; }
  resetTower() { super.resetTower(); if (this.folha) this.fechar(false, true); }
}
