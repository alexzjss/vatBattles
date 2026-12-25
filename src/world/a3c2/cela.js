// C06, a cela do 7º subsolo: pedra úmida, porta de ferro dupla, uma única lâmpada, a grade que dá para o corredor
// e três correntes presas aos pés (uma por herói).
//   g.arena.grilhoes          onde cada preso está (o grilhão aberto no chão): V3 x 3
//   g.arena.soltar(i, instant)  a corrente i se parte no grilhão
//   g.arena.porta(sim, instant) a porta de ferro dupla abre ou fecha
//   g.arena.grade(sim, instant) o portão da grade sobe ou desce
//   g.arena.lampada(k)        força da lâmpada, 0 a 1 (ela balança e treme sozinha)
import { THREE, mergeGeometries, Room, LOOK, motes, darkSky, box, bit, cyl, ball, cone, bar, prep, lights, V, rng, clamp, smooth, chain, beam } from './comum.js';

const PEDRA = '#5a5a58', PEDRA2 = '#4c4d4c', JUNTA = '#353636', FERRO = '#33323a', FERRO2 = '#48464e', FERRUGEM = '#5a3c2e', PISO = '#4a4b4a';
const H = 5.2;
/** um bloco de pedra da parede, em fiadas desencontradas, com um vão opcional [meia largura, altura] */
function alvenaria(R, w, vao = null) {
  const g = [box(w, H, .3, 0, H / 2, -.3, JUNTA, 2)];
  if (vao) g.length = 0, g.push(box(w / 2 - vao[0], H, .3, -(w / 2 + vao[0]) / 2, H / 2, -.3, JUNTA, 2), box(w / 2 - vao[0], H, .3, (w / 2 + vao[0]) / 2, H / 2, -.3, JUNTA, 2), box(vao[0] * 2, H - vao[1], .3, 0, (H + vao[1]) / 2, -.3, JUNTA, 2));
  for (let j = 0; j < 9; j++) { const y = j * .58 + .29; let x = -w / 2 - (j % 2) * .6; while (x < w / 2) { const l = .9 + R() * .8, a = Math.max(x, -w / 2), b = Math.min(x + l, w / 2); x += l; if (b - a < .25) continue; const partes = vao && y - .29 < vao[1] ? [[a, Math.min(b, -vao[0])], [Math.max(a, vao[0]), b]] : [[a, b]]; for (const [p, q] of partes) if (q - p > .2) g.push(box(q - p - .045, .535, .22 + R() * .07, (p + q) / 2, y, -.12, R() < .3 ? PEDRA2 : PEDRA, 0)); } }
  return g;
}
/** as manchas de água que escorrem */
const escorridos = (R, w, n) => Array.from({ length: n }, (_, i) => { const x = (R() - .5) * (w - .8), h = .6 + R() * 2.6; return box(.04 + R() * .16, h, .012, x, H - h / 2 - R() * .5, .03 + i * 1e-3, R() < .7 ? '#2f3534' : '#34402c', 4); });
/** uma argola chumbada na parede */
const argola = (x, y) => [box(.34, .34, .08, x, y, .08, FERRO2, 4), bit(new THREE.TorusGeometry(.16, .035, 6, 14), FERRO, 4, x, y - .12, .18, 0, .35)];

export class Cela extends Room {
  get looks() { return [LOOK([.98, .86, .66], [.34, .37, .44], [.16, .18, .25], [1.15, 1.0, .75], [.07, .08, .10])]; }
  get dust() { return '#6e6c66'; }
  get size() { return { x: 6.5, z: 6, h: H }; }
  build(scene) {
    const mat = this.begin(scene, 6); this.camR = 9; this.far = 22; const add = this.add, R = rng(223), { x: X, z: Z } = this.size;
    darkSky(scene, '#040406');
    // o piso de lajes molhadas
    { const g = [box(2 * X + 4, .1, 2 * Z + 8, 0, -.09, -1.5, JUNTA, 2)]; for (let j = -5; j < 5; j++) { let x = -X - (j & 1) * .5; while (x < X) { const l = 1.1 + R() * .7, a = Math.max(x, -X), b = Math.min(x + l, X); x += l; if (b - a > .3) g.push(box(b - a - .035, .08, 1.165, (a + b) / 2, -.042, j * 1.2 + .6, R() < .35 ? '#434544' : PISO, 2)); } } add(g, false); }
    // as poças e o ralo
    { const g = []; for (const [x, z, r, s] of [[-4.6, 2.8, .9, .6], [3.9, 3.9, 1.1, .5], [5.0, -1.6, .6, .7], [-2.2, -4.6, .8, .5], [1.0, 2.2, .45, .8]]) g.push(bit(new THREE.CircleGeometry(r, 14).rotateX(-Math.PI / 2), '#404a4c', 4, x, .002 + R() * .001, z, R() * 6, 0, 0, 1, 1, s));
      g.push(bit(new THREE.CircleGeometry(.42, 16).rotateX(-Math.PI / 2), '#141416', 2, 2.4, .003, 1.2), bit(new THREE.TorusGeometry(.42, .03, 5, 20), FERRO2, 4, 2.4, .008, 1.2, 0, Math.PI / 2)); for (let i = -3; i <= 3; i++) g.push(box(.035, .02, Math.sqrt(1 - (i / 3.6) ** 2) * .8, 2.4 + i * .11, .006, 1.2, FERRO, 4)); add(g, false); }
    // o teto com duas vigas de pedra
    this.lid = new THREE.Group(); { const g = [box(2 * X + .8, .3, 2 * Z + .8, 0, H + .16, 0, '#3a3b3c', 0)]; for (const z of [-2.6, 2.6]) g.push(box(2 * X, .42, .6, 0, H - .18, z, PEDRA2, 0)); this.lid.add(new THREE.Mesh(mergeGeometries(g), mat)); scene.add(this.lid); }
    this.walls((side, w) => {
      const g = [];
      if (side === 0) { // norte: a porta de ferro dupla, sob um arco
        g.push(...alvenaria(R, w, [1.55, 3.5]), ...escorridos(R, w, 14).filter(q => { q.computeBoundingBox(); return Math.abs((q.boundingBox.min.x + q.boundingBox.max.x) / 2) > 2.1; }));
        for (const e of [-1, 1]) g.push(box(.36, 3.5, .52, e * 1.73, 1.75, -.04, '#66645f', 0));
        for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; g.push(box(.62, .42, .52, Math.cos(a) * 1.75, 3.5 + Math.sin(a) * .62, -.04, i % 2 ? '#66645f' : '#5c5a56', 0, 0, Math.atan2(Math.cos(a) * .62, -Math.sin(a) * 1.75))); }
        g.push(box(3.4, .14, .7, 0, .03, -.1, '#57554f', 2), box(3.2, H - 3.5, .05, 0, (H + 3.5) / 2, -.34, PEDRA2, 0));
        for (const e of [-1, 1]) g.push(...argola(e * 3.6, 1.25), ...argola(e * 5.2, 2.4));
        // o que se vê com a porta aberta: o patamar e a parede do outro lado
        g.push(box(3.6, .08, 2.6, 0, -.05, -1.7, '#55564f', 2), box(4.4, H, .2, 0, H / 2, -3.0, '#5c5d60', 0));
        for (const e of [-1, 1]) g.push(box(.2, H, 2.6, e * 2.0, H / 2, -1.7, '#4c4d50', 0));
        for (let i = 0; i < 5; i++) g.push(box(2.4, .22, .34, 0, .11 + i * .22, -1.8 - i * .25, '#6a6b66', 2));
      } else if (side === 1) { // sul: a grade de cela, o corredor atrás
        g.push(box(.6, H, .5, -w / 2 + .3, H / 2, -.2, PEDRA, 0), box(.6, H, .5, w / 2 - .3, H / 2, -.2, PEDRA, 0), box(w, .9, .5, 0, H - .45, -.2, PEDRA2, 0), box(w, .14, .42, 0, .05, -.15, FERRO2, 4));
        for (let x = -w / 2 + .85; x <= w / 2 - .8; x += .36) if (Math.abs(x) > 1.05) g.push(cyl(.045, .045, H - .9, x, 0, -.15, FERRO, 4, 7));
        for (const y of [1.15, 2.9]) for (const e of [-1, 1]) g.push(box(w / 2 - 1.6, .11, .12, e * (w / 4 + .5), y, -.15, FERRO2, 4));
        for (const e of [-1, 1]) g.push(box(.14, H - .9, .18, e * 1.08, (H - .9) / 2, -.15, FERRO2, 4));
        // o corredor: chão, parede do outro lado com outra grade escura, uma tocha apagada
        g.push(box(w + 2, .08, 3, 0, -.05, -1.9, '#55564f', 2), box(w + 2, H, .2, 0, H / 2, -3.4, '#66676a', 0), box(1.6, 2.6, .06, -2.6, 1.3, -3.28, '#0b0b0e', 2), box(1.6, 2.6, .06, 3.1, 1.3, -3.28, '#0b0b0e', 2));
        for (const c of [-2.6, 3.1]) for (let i = -3; i <= 3; i++) g.push(cyl(.03, .03, 2.6, c + i * .22, 0, -3.2, FERRO, 4, 6));
      } else { // as paredes de lado: argolas, correntes soltas, um estrado de pedra
        g.push(...alvenaria(R, w), ...escorridos(R, w, 18));
        for (const x of [-3.6, 0, 3.4]) g.push(...argola(x, 2.3 + R() * .4));
        for (const x of [-3.6, 3.4]) g.push(...chain(V(x, 2.2, .22), V(x + (R() - .5) * .3, .9 + R() * .3, .2), .07, FERRO), bit(new THREE.TorusGeometry(.11, .03, 6, 14), FERRUGEM, 4, x, .8, .22));
        if (side === 2) g.push(box(2.8, .24, .85, 0, .42, .45, PEDRA2, 0), box(.3, .34, .7, -1.1, .17, .42, JUNTA, 2), box(.3, .34, .7, 1.1, .17, .42, JUNTA, 2));
      }
      return [g];
    });
    // as folhas da porta, em dobradiças nas ombreiras
    this.folhas = [-1, 1].map(e => { const g = [], cx = -e * .77; g.push(box(1.5, 3.45, .16, cx, 1.74, 0, FERRO, 4)); for (const y of [.35, 1.2, 2.25, 3.1]) g.push(box(1.5, .16, .06, cx, y, .1, FERRO2, 4)); for (let i = 0; i < 5; i++) for (const y of [.35, 1.2, 2.25, 3.1]) g.push(ball(.035, cx - .6 + i * .3, y, .14, '#605c62', 4, 6)); g.push(bit(new THREE.TorusGeometry(.13, .028, 6, 16), '#66605a', 4, -e * 1.3, 1.65, .14)); if (e > 0) g.push(box(.42, .24, .04, cx, 2.68, .1, '#08080a', 2), box(.04, .24, .05, cx - .07, 2.68, .11, FERRO2, 4), box(.04, .24, .05, cx + .07, 2.68, .11, FERRO2, 4));
      for (let i = 0; i < 9; i++) g.push(box(.05 + R() * .1, .1 + R() * .5, .006, cx + (R() - .5) * 1.3, .3 + R() * 2.8, .085 + i * 4e-4, FERRUGEM, 2));
      const m = new THREE.Mesh(mergeGeometries(g), mat); m.position.set(e * 1.54, 0, -Z + .02); m.layers.enable(1); scene.add(m); return { m, e }; });
    // o portão da grade, que corre para cima
    { const g = []; for (let x = -.9; x <= .9; x += .36) g.push(cyl(.045, .045, H - 1.0, x, .06, 0, FERRO, 4, 7)); for (const y of [.12, 1.15, 2.9, H - 1.05]) g.push(box(2.0, .1, .1, 0, y, 0, FERRO2, 4)); g.push(box(.3, .42, .14, .72, 1.55, .04, '#5a5048', 4), box(.07, .12, .02, .72, 1.52, .12, '#0a0a0c', 2));
      this.gradeM = new THREE.Mesh(mergeGeometries(g), mat); this.gradeM.position.set(0, 0, Z + .15); this.gradeM.layers.enable(1); scene.add(this.gradeM); }
    // as três correntes presas aos pés
    this.grilhoes = [V(-2.2, 0, -2.6), V(0, 0, -3.1), V(2.2, 0, -2.6)];
    this.correntes = this.grilhoes.map((p, i) => {
      const fim = V((i - 1) * 3.6, 0, -Z + .45), meio = p.clone().lerp(fim, .5).add(V((R() - .5) * .9, 0, (R() - .5) * .4));
      const preso = [bit(new THREE.TorusGeometry(.14, .04, 6, 16), FERRUGEM, 4, p.x, .05, p.z, 0, Math.PI / 2), box(.14, .09, .1, p.x, .06, p.z - .16, FERRO2, 4)];
      const solto = [bit(new THREE.TorusGeometry(.14, .04, 6, 16, Math.PI * 1.35), FERRUGEM, 4, p.x + .35, .045, p.z + .2, R() * 6, Math.PI / 2)];
      const m = l => { const q = new THREE.Mesh(mergeGeometries(l), mat); q.layers.enable(1); q.frustumCulled = false; scene.add(q); return q; };
      // os elos do grilhão até o meio se soltam; do meio à parede ficam
      m([...chain(V(meio.x, .06, meio.z), V(fim.x, .06, fim.z), .075, FERRO), box(.3, .12, .3, fim.x, .04, fim.z, FERRO2, 4)]);
      const a = m([...chain(V(p.x, .06, p.z - .2), V(meio.x, .06, meio.z), .075, FERRO), ...preso]);
      const b = m([...chain(V(p.x + (meio.x - p.x) * .55 + .25, .06, p.z + (meio.z - p.z) * .55), V(meio.x, .06, meio.z), .075, FERRO), ...solto]); b.visible = false;
      return { a, b };
    });
    // a única lâmpada: pende do meio do teto
    { const g = [], L = H - 3.55; for (let i = 0; i < 9; i++) g.push(bit(new THREE.TorusGeometry(.05, .013, 5, 10), FERRO, 4, 0, -i * L / 9 - .08, 0, i % 2 * Math.PI / 2));
      g.push(cone(.34, .24, 0, -L - .2, 0, '#2a2a30', 4, 10), cyl(.05, .05, .1, 0, -L, 0, FERRO2, 4, 6), ball(.11, 0, -L - .28, 0, '#c89a54', 7, 10, 1, 1.25, 1));
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.push(bar(V(Math.cos(a) * .2, -L - .2, Math.sin(a) * .2), V(Math.cos(a) * .09, -L - .5, Math.sin(a) * .09), .012, .012, FERRO, 4, 4)); }
      const pend = this.pend = new THREE.Group(); pend.add(new THREE.Mesh(mergeGeometries(g), mat)); pend.position.set(0, H - .05, -.6); scene.add(pend);
      const c = beam(V(0, -L - .3, 0), V(0, -H + .15, 0), .12, 2.3, [.055, .04, .018]); pend.add(c); this.cone_ = c.material.uniforms.k; }
    motes(scene, { n: 90, box: [12, 5, 11], color: '#b8c4c8', size: .025, vel: [0, -1.6, 0], sway: .02, add: false, alpha: .5 });
    this.brilho = 1; this.porta_ = 0; this.portaTo = 0; this.grade_ = 0; this.gradeTo = 0;
    this.movers.push(dt => this.viver(dt));
  }
  viver(dt) {
    const anda = (k, to, s) => clamp(k + Math.sign(to - k) * Math.min(Math.abs(to - k), dt / s));
    const p = anda(this.porta_, this.portaTo, 2.2), g = anda(this.grade_, this.gradeTo, 1.8); if (p !== this.porta_ || g !== this.grade_) this.shadowDirty = true; this.porta_ = p; this.grade_ = g;
    for (const { m, e } of this.folhas) m.rotation.y = -e * smooth(0, 1, p) * 1.75;
    this.gradeM.position.y = smooth(0, 1, g) * (H - 1.3);
    const s = Math.sin(this.t * 1.15) * .05; this.pend.rotation.set(Math.sin(this.t * .83) * .02, 0, s);
    const f = Math.sin(this.t * 13.7) * Math.sin(this.t * 3.1), k = this.brilho * (f > .86 ? .55 : 1); this.cone_.value = k;
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 11; L.pos.set(Math.sin(s) * 1.6, 3.0, -.6); L.col.setRGB(.78, .53, .22).multiplyScalar(k);
  }
  soltar(i, instant) { const c = this.correntes[i]; if (!c) return; c.a.visible = false; c.b.visible = true; this.shadowDirty = true; }
  prender() { for (const c of this.correntes) { c.a.visible = true; c.b.visible = false; } this.shadowDirty = true; }
  porta(sim = true, instant) { this.portaTo = +sim; if (instant) this.porta_ = +sim; this.shadowDirty = true; }
  grade(sim = true, instant) { this.gradeTo = +sim; if (instant) this.grade_ = +sim; this.shadowDirty = true; }
  lampada(k) { this.brilho = clamp(k); }
  resetTower() { super.resetTower(); this.prender(); this.porta(false, true); this.grade(false, true); this.brilho = 1; }
}
