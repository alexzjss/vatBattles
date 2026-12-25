// C10, a floresta: duas arenas.
//   pocoAssombrado    clareira branca de névoa, a neve começando a cobrir, o poço de pedra, a cerca de ferro quebrada em volta
//                     g.arena.assombrar(k)  0..1: o fundo do poço acende em vermelho
//   florestaObscura   a mata torta sob a lua vermelha, a árvore grande ao norte (g.arena.arvore: o pé dela)
import { THREE, Stage, LOOK, motes, sky, encoberto, box, bit, cyl, cone, bar, tube, turn, prep, celTree, V, rng, clamp, TAU, bareS, boulder, ground, snowfall, veu, bruma, halo } from './comum.js';

const FERRO = '#26262c', PEDRA = '#6e6c70', CUNHA = '#848288';

/** a mata seca em volta: três moldes repetidos, entre r0 e r1; livre(x, z) reserva lugares */
function mata(A, scene, R, { r0, r1, n, cor, escala = [.9, 1.7], livre = () => false }) {
  const moldes = [0, 1, 2].map(i => { const g = bareS(31 + i * 7), c = g.attributes.aColor, q = new THREE.Color(cor); for (let k = 0; k < c.count; k++) c.setXYZ(k, q.r, q.g, q.b); return g; });
  const mat = celTree(true), M = [[], [], []], e = new THREE.Euler(), pos = [];
  for (let i = 0, t = 0; i < n && t < n * 8; t++) { const a = R() * TAU, r = r0 + Math.pow(R(), .8) * (r1 - r0), x = Math.sin(a) * r, z = Math.cos(a) * r; if (livre(x, z) || pos.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.9)) continue; pos.push([x, z]);
    const s = escala[0] + R() * (escala[1] - escala[0]); M[i % 3].push(new THREE.Matrix4().compose(V(x, -.1, z), new THREE.Quaternion().setFromEuler(e.set((R() - .5) * .16, R() * TAU, (R() - .5) * .16)), V(s, s * (.9 + R() * .5), s))); i++; }
  M.forEach((list, k) => { const m = new THREE.InstancedMesh(moldes[k], mat, list.length); list.forEach((q, i) => m.setMatrixAt(i, q)); m.layers.enable(1); m.frustumCulled = false; scene.add(m); });
}

/** um trecho de cerca de ferro em roda, de ângulo em ângulo: barras com ponta, duas travessas, buracos e peças caídas */
function cerca(R, r, { h = 1.55, passo = .26, falha = a => 0, cx = 0, cz = 0 }) {
  const g = [], n = Math.round(TAU * r / passo);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, q = falha(a), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, poste = i % 9 === 0;
    if (q > .9) continue; const tombo = q > .3 ? (R() - .3) * 1.1 : (R() - .5) * .06, hh = (poste ? h + .25 : h) * (q > .3 && R() < .5 ? .45 + R() * .4 : 1);
    const pe = V(x, -.05, z), topo = V(x + Math.sin(a) * Math.sin(tombo) * hh, Math.cos(tombo) * hh, z + Math.cos(a) * Math.sin(tombo) * hh);
    g.push(bar(pe, topo, poste ? .06 : .028, poste ? .05 : .025, FERRO, 4, poste ? 6 : 4)); g.push(cone(poste ? .1 : .055, poste ? .24 : .18, topo.x, topo.y - .02, topo.z, FERRO, 4, 4));
    if (q < .3) for (const y of [.32, h - .24]) g.push(box(TAU * r / n + .02, .05, .04, cx + Math.sin(a + Math.PI / n) * r, y, cz + Math.cos(a + Math.PI / n) * r, FERRO, 4, a + Math.PI / n)); }
  return g;
}

export class PocoAssombrado extends Stage {
  get looks() { return [LOOK([.94, .98, 1.04], [.48, .54, .66], [.28, .32, .44], [1.1, 1.2, 1.35], [.44, .48, .52])]; }
  get dust() { return '#c6ced6'; }
  build(scene) {
    const mat = this.begin(scene, 12.4); this.camR = 16; this.far = 30; const add = this.add, R = rng(317);
    this.skyM = encoberto(sky(scene, { top: [.24, .28, .33], low: [.60, .64, .68], cloud: [.72, .75, .78], shade: [.34, .38, .43], cover: .85, speed: .5 }));
    add(new THREE.Mesh(ground(110, '#46443e', 9, -.004, 72), mat), false);
    // a neve que começa a cobrir: manchas baixas, poucas no meio e mais cheias para fora
    { const g = []; const mancha = (x, z, rx, rz, y) => { const n = 24, s = R() * 9, P = []; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, k = a => 1 + .2 * Math.sin(a * 3 + s) + .1 * Math.sin(a * 5 + s * 2); P.push(x, y, z, x + Math.sin(a0) * rx * k(a0), y, z + Math.cos(a0) * rz * k(a0), x + Math.sin(a1) * rx * k(a1), y, z + Math.cos(a1) * rz * k(a1)); }
        const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return prep(q, R() < .5 ? '#b4bcc8' : '#a2aab8', 2); };
      for (let i = 0; i < 260; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 34, dentro = r < 11, s = dentro ? .12 + R() * .45 : .5 + R() * 1.6; g.push(mancha(Math.sin(a) * r, Math.cos(a) * r, s, s * (.5 + R() * .5), .004 + R() * .012)); }
      add(g, false); }
    // capim queimado de geada, ralo dentro e farto fora
    { const g = []; for (let i = 0; i < 620; i++) { const a = R() * TAU, dentro = i < 40, r = dentro ? 3.5 + R() * 8.5 : 12.6 + Math.pow(R(), 1.4) * 15, x = Math.sin(a) * r, z = Math.cos(a) * r, h = dentro ? .07 + R() * .07 : .2 + R() * .3, c = R() < .4 ? '#86887e' : '#514e42';
        for (let k = 0; k < (dentro ? 4 : 6); k++) { const t = k * 2.4 + R(), d = h * .5 * R(); g.push(bar(V(x + Math.sin(t) * d * .4, -.02, z + Math.cos(t) * d * .4), V(x + Math.sin(t) * (d + h * .35), h * (.6 + R() * .5), z + Math.cos(t) * (d + h * .35)), .016, .002, c, 2, 3)); } }
      add(g, false); }
    // o poço, logo além do limite da luta, ao norte
    const Z = -14.6; this.poco = V(0, 0, Z);
    { const g = []; const fiada = (y, r, k) => { for (let i = 0; i < 16; i++) { const a = (i + k * .5) / 16 * TAU; g.push(box(TAU * r / 16 - .03, .27, .42, Math.sin(a) * r, y, Z + Math.cos(a) * r, R() < .3 ? CUNHA : PEDRA, 0, a)); } };
      for (let k = 0; k < 4; k++) fiada(.14 + k * .27, 1.36, k);
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; if (i === 3 || i === 4) continue; g.push(box(.6, .16, .58, Math.sin(a) * 1.38, 1.16, Z + Math.cos(a) * 1.38, CUNHA, 2, a)); }
      // o que sobrou do telhadinho: um poste em pé, o outro partido e a trave caída
      g.push(box(.18, 2.7, .18, -1.45, 1.35, Z, '#3c332c', 22), box(.18, 1.35, .18, 1.45, .68, Z, '#3c332c', 22), bar(V(-1.45, 2.5, Z), V(1.5, 1.3, Z + .3), .08, .08, '#3c332c', 22, 6), bar(V(.1, 1.9, Z + .15), V(.12, 1.05, Z + .15), .015, .015, '#7a6a52', 2, 4));
      g.push(bit(new THREE.CircleGeometry(1.15, 24).rotateX(-Math.PI / 2), '#030304', 2, 0, .9, Z));
      for (let i = 0; i < 9; i++) g.push(boulder(1.8 + R() * 1.4, .05, Z + 1 + (R() - .5) * 2, .22 + R() * .2, .16 + R() * .14, .2 + R() * .2, 61 + i, PEDRA, 2));
      add(g); }
    const [m, k] = halo(new THREE.CircleGeometry(1.1, 24).rotateX(-Math.PI / 2), '#7a0c10', 0); m.position.set(0, .93, Z); scene.add(m); this.brasa = k;
    const [m2, k2] = halo(new THREE.CylinderGeometry(1.0, 1.1, 2.4, 24, 1, true), '#2c0406', 0, THREE.DoubleSide); m2.position.set(0, 2.2, Z); scene.add(m2); this.brasa2 = k2;
    // a cerca: a do poço, torta, e a grande em roda da clareira
    add(cerca(R, 2.9, { h: 1.05, passo: .24, cz: Z, falha: a => Math.abs(Math.atan2(Math.sin(a - .5), Math.cos(a - .5))) < .7 ? 1 : Math.sin(a * 3 + 1) > .5 ? .6 : 0 }));
    { const rr = 18.6; this.ring(cerca(R, rr, { falha: a => Math.sin(a * 2.3 + .6) + Math.sin(a * 5.1) > 1.25 ? 1 : Math.sin(a * 7 + 2) > .86 ? .6 : 0 }), 20); }
    mata(this, scene, R, { r0: 21, r1: 55, n: 300, cor: '#4a4648', livre: (x, z) => z < -13 && Math.abs(x) < 3 && z > -24 });
    mata(this, scene, rng(319), { r0: 13.8, r1: 18, n: 14, cor: '#3a3638', escala: [.7, 1.1], livre: (x, z) => z < -9 && Math.abs(x) < 7 });
    veu(scene, { r: 19.5, h: 5.5, color: [.62, .66, .70], alpha: .42 }); veu(scene, { r: 31, h: 11, color: [.58, .62, .66], alpha: .7 }); veu(scene, { r: 48, h: 20, color: [.54, .58, .63], alpha: .85 });
    bruma(scene, { y: .3, r0: 9, r1: 36, color: [.66, .70, .74], alpha: .4 });
    snowfall(scene, { n: 800, wind: .3, alpha: .7 });
    this.movers.push(() => { const k = this.assom || 0; this.brasa.value = k; this.brasa2.value = k * (.6 + .4 * Math.sin(this.t * 3)); m.visible = m2.visible = k > 0; }); // apagado, nem é desenhado
  }
  assombrar(k = 1) { this.assom = clamp(k); }
  resetTower() { super.resetTower(); this.assom = 0; }
}

export class FlorestaObscura extends Stage {
  get looks() { return [LOOK([1.12, .76, .70], [.42, .22, .28], [.22, .09, .14], [1.6, .46, .38], [.20, .020, .024])]; }
  get dust() { return '#4a2a2c'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 16.5; this.far = 31; const add = this.add, R = rng(331);
    this.skyM = encoberto(sky(scene, { top: [.028, .004, .008], low: [.30, .030, .034], cloud: [.22, .022, .030], shade: [.050, .006, .014], cover: .55, speed: .4, moon: { dir: [-.36, .27, -.89], size: .075, col: [.78, .22, .18], halo: [.20, .020, .016] } }));
    add(new THREE.Mesh(ground(110, '#4a393a', 9, -.004, 72), mat), false);
    // folhas mortas, raízes rente ao chão e pedra preta nas beiras
    { const g = []; for (let i = 0; i < 320; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 24; g.push(box(.10 + R() * .1, .008, .07 + R() * .08, Math.sin(a) * r, .006, Math.cos(a) * r, ['#5a2c2c', '#241418', '#6a3830'][i % 3], 2, R() * 6)); } add(g, false); }
    { const g = []; for (let i = 0; i < 120; i++) { const a = R() * TAU, r = 14.5 + R() * 11, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -16 && Math.abs(x) < 5) continue; const s = .5 + R() * R() * 2.2; g.push(boulder(x, 0, z, s * (.9 + R() * .6), s * .55, s, 71 + i, '#221a1e', 24)); } this.ring(g, 18); }
    // a árvore grande: o tronco torcido de vários troncos, a copa seca aberta e as raízes entrando na clareira
    const Z = -18; this.arvore = V(0, 0, Z);
    { const g = [], casca = '#4a3238';
      for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU, p = t => V(Math.sin(a0 + t * 2.6) * (2.0 - t * 1.2 + Math.max(0, t - .7) * 7), t * 12.5, Z + Math.cos(a0 + t * 2.6) * (2.0 - t * 1.2 + Math.max(0, t - .7) * 7));
        g.push(tube([p(0), p(.2), p(.4), p(.6), p(.78), p(1)], t => 1.0 - t * .66, casca, 22, 40, 8));
        let q = p(.86); for (let j = 0; j < 2; j++) { const dir = a0 + 2.3 + (j - .5) * 1.1, e = V(q.x + Math.sin(dir) * (2.6 + R() * 2), q.y + 1.2 + R() * 2.6, q.z + Math.cos(dir) * (2 + R() * 1.6));
          g.push(tube([q, q.clone().lerp(e, .5).add(V(0, .9, 0)), e], t => .34 - t * .27, casca, 22, 14, 5)); const f = e.clone().add(V((R() - .5) * 2.4, .5 + R() * 1.6, (R() - .5) * 2)); g.push(tube([q.clone().lerp(e, .7), e.clone().lerp(f, .5), f], t => .09 - t * .075, casca, 22, 8, 4)); } }
      for (let i = 0; i < 8; i++) { const a = -2.2 + i * .63 + R() * .2, l = 4 + R() * 3.5; g.push(tube([V(Math.sin(a) * .9, 1.0, Z + Math.cos(a) * .9), V(Math.sin(a) * l * .45, .35, Z + Math.cos(a) * l * .45), V(Math.sin(a + .25) * l * .75, .02, Z + Math.cos(a + .25) * l * .75), V(Math.sin(a + .1) * l, -.25, Z + Math.cos(a + .1) * l)], t => .42 - t * .36, casca, 22, 24, 6)); }
      g.push(bit(new THREE.SphereGeometry(.62, 12, 10), '#070406', 2, 0, 2.2, Z + 1.25, 0, 0, 0, .8, 1.5, .4)); // o oco
      add(g); }
    mata(this, scene, R, { r0: 17, r1: 52, n: 340, cor: '#26161a', escala: [1.0, 2.0], livre: (x, z) => { if (z > -10) return false; if (z > -34 && Math.abs(x) < 10) return true; const a = Math.atan2(x, -z); return Math.abs(a + .38) < .17; } /* a clareira da árvore e a brecha da lua */ });
    veu(scene, { r: 25, h: 8, color: [.34, .030, .034], alpha: .7 }); veu(scene, { r: 44, h: 13, color: [.28, .024, .028], alpha: .85 });
    bruma(scene, { y: .42, r0: 10, r1: 34, color: [.34, .030, .032], alpha: .5 });
    motes(scene, { n: 160, box: [34, 7, 34], color: '#7a2a24', size: .035, vel: [.08, .1, .04], sway: .8, alpha: .5, seed: 13 });
  }
}
