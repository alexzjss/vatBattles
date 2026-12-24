// Domino City: a cidade da Nação do Oceano dentro da cúpula de vidro. Movimentada no fim do expediente; quando o sino toca, vazia e quase sem cor.
// DominoStreet é o caminho (a rua), DominoSquare é a praça, para luta. Nas duas, silence(true) toca o sino.
import * as THREE from 'three';
import { walk, along, deck, START, END } from '../walk.js'; import { box, bit, cyl, ball, cone, bar, turn, pools, falls, person, lamp, arch } from '../kit.js'; import { prep } from '../../render/cel.js'; import { V, rng, damp, TAU } from '../../core/math.js';
import { Stage, LOOK, seaSky, motes, fish, ripples, greyer, floor } from './stage.js';

const WALLS = ['#cfc3ad', '#b9c4c2', '#c7ab98', '#a9b7c4', '#d8cdb8'], ROOFS = ['#3f7a80', '#9a5f56', '#4b6690', '#6a5b86'], TRIM = '#e6ddc8', DARK = '#3c3a48', WOOD = '#6e5244', STONE = '#8f97a6', LIT = '#d9a85c', GLASS = '#2b3b52';
const LOOKS = [LOOK([.82, .80, .80], [.30, .40, .58], [.14, .20, .36], [.6, 1.0, 1.15], [.10, .30, .40]), LOOK([.78, .78, .80], [.40, .40, .42], [.20, .20, .22], [1.0, 1.0, 1.05], [.22, .23, .25])];

/** uma casa de w por d e h, a porta para +z. lit: as janelas acesas vão para esta lista */
function house(g, lit, R, w, h, d) {
  const L = [], c = WALLS[R() * WALLS.length | 0], roof = ROOFS[R() * ROOFS.length | 0], B = (...a) => L.push(box(...a));
  B(w, h, d, 0, h / 2, 0, c, 0); B(w + .24, .22, d + .24, 0, h, 0, TRIM, 2); B(w + .12, .4, d + .12, 0, .2, 0, STONE, 2);
  const top = R(); if (top < .4) L.push(ball(Math.min(w, d) * .46, 0, h, 0, roof, 2, 14, 1, .8, 1), cyl(.05, .02, .9, 0, h + Math.min(w, d) * .34, 0, TRIM, 2, 5), ball(.12, 0, h + Math.min(w, d) * .34 + 1, 0, TRIM, 2, 6)); else if (top < .7) { for (const s of [-1, 1]) B(w + .5, .16, d * .62, 0, h + d * .17, s * d * .25, roof, 2, 0, 0, s * .55); B(w - .1, d * .3, d * .5, 0, h + d * .12, 0, c, 2); } else { B(w * .5, h * .25, d * .6, -w * .18, h + h * .12, 0, c, 0); B(w * .56, .18, d * .66, -w * .18, h * 1.25, 0, roof, 2); }
  B(.85, 1.6, .1, -w * .22, .8, d / 2 + .02, WOOD, 2); L.push(arch(.85, 1.6, .16, -w * .22, 0, d / 2 + .04, 0, TRIM, 2, .14));
  if (R() < .55) { B(w * .5, .08, .9, w * .2, 1.95, d / 2 + .4, roof, 2, 0, 0, .35); B(w * .46, 1.0, .06, w * .2, 1.0, d / 2 + .02, GLASS, 2); }
  for (let y = 2.75; y < h - .5; y += 1.45) for (let x = -w / 2 + .8; x < w / 2 - .5; x += 1.35) { L.push(box(.72, .95, .08, x, y, d / 2 + .01, TRIM, 2)); if (R() < .35) lit.push(box(.56, .78, .06, x, y, d / 2 + .06, LIT, 7)); else L.push(box(.56, .78, .06, x, y, d / 2 + .06, GLASS, 2)); }
  return L;
}
/** põe uma casa; as janelas acesas seguem a mesma conta */
function place(g, lit, R, x, z, ry, w, h, d) { const l = []; turn(house(g, l, R, w, h, d), x, z, ry).forEach(q => g.push(q)); turn(l, x, z, ry).forEach(q => lit.push(q)); }
/** o poço-portal: pedra em volta e água que brilha no fundo */
export function well(x, z) {
  const g = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; for (let k = 0; k < 3; k++) g.push(box(.52, .24, .34, x + Math.sin(a + k * .2) * 1.25, .13 + k * .25, z + Math.cos(a + k * .2) * 1.25, k === 2 ? TRIM : STONE, 0, a + k * .2)); }
  g.push(prep(new THREE.TorusGeometry(1.25, .1, 6, 32).rotateX(Math.PI / 2).toNonIndexed().translate(x, .82, z), TRIM, 2), prep(floor(1.15, 0, 0, .5, 32).translate(x, 0, z), '#1fa6c8', 7), prep(new THREE.RingGeometry(.45, .55, 32).rotateX(-Math.PI / 2).toNonIndexed().translate(x, .52, z), '#bff6ff', 7));
  for (const s of [-1, 1]) g.push(box(.22, 2.6, .22, x + s * 1.3, 1.3, z, WOOD, 2)); g.push(box(3.0, .2, .26, x, 2.6, z, WOOD, 2), cone(1.9, .8, x, 2.65, z, '#3f7a80', 2, 4)); return g;
}
/** um arco da armação de vidro por cima da cidade */
const rib = (r, ry, x = 0, z = 0, c = '#8fc3c9') => prep(new THREE.TorusGeometry(r, .22, 5, 64, Math.PI).toNonIndexed().rotateY(ry).translate(x, -4, z), c, 2);
/** gente de passagem: silhuetas, sem ninguém da história entre elas */
function crowd(R, spots) { const C = ['#8b6f7c', '#5f7e93', '#a0886a', '#6d8a72', '#786a9c']; return spots.flatMap(([x, z, ry]) => person(x, 0, z, ry, { c: C[R() * 5 | 0], skin: '#c9a48e', coat: C[R() * 5 | 0], run: R() < .5 ? .35 : 0, s: .88 + R() * .14 })); }

/** o que a rua e a praça têm em comum. people, lit: malhas que somem no silêncio */
const City = Base => class extends Base {
  get looks() { return LOOKS; }
  get dust() { return '#aab4c0'; }
  /** céu, peixes, motes de água e a passagem para o silêncio. solids: as malhas que perdem a cor */
  air(scene, solids, people, lamps, water) {
    this.skyU = seaSky(scene); this.swim = fish(this, scene, { y: [12, 34], r: [34, 48], color: '#2a4652' }); this.specks = motes(scene, { n: 260, box: [34, 12, 34], color: '#7fd6e8', size: .03, vel: [.05, .06, .02], alpha: .55 });
    Object.assign(this, { people, lamps, grey: greyer(solids), dim: 0, dimTo: 0 }); this.movers ||= []; const flows = [water.material.uniforms.a.value, water.material.uniforms.b.value].map(c => ({ c, was: c.clone(), l: new THREE.Color().setScalar(c.r * .3 + c.g * .55 + c.b * .15) }));
    this.movers.push(dt => { this.swim(); const k = this.dim = damp(this.dim, this.dimTo, 2.2, dt); if (Math.abs(k - (this.painted ?? 0)) > .004 || (k !== this.painted && Math.abs(k - this.dimTo) < .004)) { this.grey(this.painted = k); this.skyU.grey.value = k; for (const f of flows) f.c.lerpColors(f.was, f.l, k); } this.people.visible = k < .5; this.lamps.visible = k < .5; if (this.wave) this.wave.k.value = 1 - .75 * k; this.specks.k.value = .55 * (1 - k); });
  }
  /** o sino toca: as ruas se esvaziam e a cor vai embora. false desfaz */
  silence(on = true, instant = false) { this.dimTo = on ? 1 : 0; this.target = on ? 1 : 0; if (instant) { this.dim = this.dimTo; this.k = this.target; } }
  entered(n, instant) { this.silence(n > 0, instant); }
};

/** a rua, do bairro alto até a saída da cidade */
export class DominoStreet extends City(walk(Stage)) {
  get seed() { return 17; }
  trail() { return { mid: z => 2.4 * Math.sin(z * .055), half: () => 3.3 }; }
  things() { this.accent = '#8fe8ff'; this.view = V(0, 6, -40); return []; }
  lay(add, R, T) {
    const g = [], lit = [], far = [], L = [], M = this.mat;
    g.push(prep(floor(120, 0, 0, -.02), '#6f7688', 8)); g.push(...deck(T, { c: z => (Math.floor(z * 1.3) % 2 ? '#9aa2b4' : '#8d96aa'), over: .5, h: .08, m: 8 }).map(q => (q.translate(0, .06, 0), q)));
    // a sarjeta de água do mar de um lado e do outro
    for (const s of [-1, 1]) along(T, s, .75, 2, (x, z, ry, l) => { g.push(box(.5, .06, l + .1, x, .04, z, '#2a7390', 2, ry - s * Math.PI / 2)); g.push(box(.16, .2, l + .1, x + s * .32, .1, z, STONE, 0, ry - s * Math.PI / 2)); });
    for (const s of [-1, 1]) { let z = START + 10; while (z > END - 8) { const w = 3.4 + R() * 2.6, h = 3.6 + R() * 3.6, d = 3 + R(), c = z - w / 2; place(g, lit, R, T.edge(c, s, 2.0 + d / 2), c, -s * Math.PI / 2 + (T.yaw(c) - Math.PI), w, h, d); z -= w + .5 + R() * .5; } }
    for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, z = START + 14 - R() * 130; place(far, lit, R, T.mid(z) + s * (12 + R() * 22), z, R() * TAU, 3 + R() * 4, 4 + R() * 9, 3 + R() * 3); }
    for (let z = START - 4, i = 0; z > END; z -= 11, i++) { const s = i % 2 ? 1 : -1, x = T.edge(z, s, .2); L.push([x, z]); g.push(...lamp(x, z, 3.6, DARK, '#bdeeff')); }
    // bancas na calçada
    for (const [z, s] of [[38, 1], [30, -1], [6, 1], [-18, -1], [-30, 1]]) { const x = T.edge(z, s, -.55); const q = [box(1.6, .1, .8, 0, .85, 0, WOOD), ...[-.7, .7].flatMap(a => [box(.09, 2.0, .09, a, 1.0, -.3, WOOD), box(.09, .85, .09, a, .42, .3, WOOD)]), box(1.8, .08, 1.1, 0, 2.05, -.05, ROOFS[z & 3], 2, 0, 0, .18), ...[-.5, -.15, .2, .55].map((a, i) => ball(.14, a, 1.02, .1, ['#e0a45a', '#7fb6a0', '#d47a70', '#c9b46a'][i], 2, 7))]; g.push(...turn(q, x, z, -s * Math.PI / 2)); }
    // o poço-portal num largo à esquerda, a armação da cúpula e o portão da saída
    g.push(...well(T.edge(-6, -1, -.2) - 1.0, -6)); for (let z = 50; z > -70; z -= 24) far.push(rib(27, 0, 0, z)); for (const x of [-18, 0, 18]) far.push(rib(62, Math.PI / 2, x, 0));
    g.push(arch(6.4, 4.6, 1.2, T.mid(END - 2), 0, END - 2, T.yaw(END - 2) + Math.PI, TRIM, 0, 1.0));
    const solids = [add(g), add(far, false), add(lit, false)];
    // a cachoeira de água do mar que entra pela cúpula, ao longe
    const water = add(falls([[-20, 34, -62, 4.5, 34], [-18.5, 33, -61, 2.4, 33, .3]], [.55, .85, .9], [.10, .40, .52], .7), false);
    const P = []; for (let z = 50; z > -44; z -= 4.4) for (let i = 0; i < 2; i++) { const s = R() < .5 ? -1 : 1; P.push([T.mid(z) + s * (T.half(z) - .25 - R() * .5), z + R() * 3, s > 0 ? (R() < .5 ? 0 : Math.PI) : (R() < .5 ? Math.PI : 0)]); }
    const people = add(crowd(R, P)), lamps = add(pools(L.map(([x, z]) => [x, z, 2.4, [.10, .22, .28]])), false);
    this.wave = ripples(this.scene, new THREE.PlaneGeometry(26, 130).rotateX(-Math.PI / 2).translate(0, .11, 0));
    this.air(this.scene, solids, people, lamps, water);
  }
}

/** a praça do poço, para luta: casas em volta, o poço ao fundo e a cachoeira além dele */
export class DominoSquare extends City(Stage) {
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(33), g = [], lit = [], far = [], near = [];
    g.push(prep(floor(110, 0, 0, -.02), '#6f7688', 8), prep(floor(13, 0, 0, .0), '#939bae', 8));
    for (const [r, c] of [[12.4, '#2f8fae'], [6, '#7e879c'], [2, '#7e879c']]) g.push(prep(new THREE.RingGeometry(r, r + .45, 72).rotateX(-Math.PI / 2).toNonIndexed().translate(0, .012, 0), c, r > 10 ? 2 : 8));
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + .13, d = 19 + R() * 2.5; if (Math.cos(a) < -.9) continue; place(g, lit, R, Math.sin(a) * d, Math.cos(a) * d, a + Math.PI, 3.6 + R() * 1.6, 3.6 + R() * 3.6, 3 + R()); }
    for (let i = 0; i < 80; i++) { const a = R() * TAU, d = 27 + R() * 28; place(far, lit, R, Math.sin(a) * d, Math.cos(a) * d, a + Math.PI, 3 + R() * 4, 4 + R() * 9, 3 + R() * 3); }
    g.push(...well(0, -15)); const L = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, x = Math.sin(a) * 13.8, z = Math.cos(a) * 13.8; L.push([x, z]); near.push(...lamp(x, z, 3.6, DARK, '#bdeeff')); }
    for (const [x, z, ry] of [[-14.6, -6, 1.2], [14.6, -4, -1.2], [13, 8.5, -2.2]]) near.push(...turn([box(1.8, .1, .9, 0, .85, 0, WOOD), box(.1, 2, .1, -.8, 1, -.35, WOOD), box(.1, 2, .1, .8, 1, -.35, WOOD), box(2.0, .08, 1.2, 0, 2.05, -.05, ROOFS[1], 2, 0, 0, .18)], x, z, ry));
    for (const [r, ry, z] of [[34, 0, -26], [40, 0, 8], [44, Math.PI / 2, 0]]) far.push(rib(r, ry, 0, z));
    const stalls = this.ring(near), solids = [...stalls.userData.meshes, add(g), add(far, false), add(lit, false)];
    const water = add(falls([[-14, 36, -44, 4.5, 36], [-12.4, 35, -43, 2.4, 35, .3]], [.55, .85, .9], [.10, .40, .52], .7), false);
    const P = []; for (let i = 0; i < 34; i++) { const a = R() * TAU, d = 14.6 + R() * 2.6; if (Math.abs(Math.sin(a) * d) < 2.5 && Math.cos(a) < 0) continue; P.push([Math.sin(a) * d, Math.cos(a) * d, a + (R() < .5 ? 1.57 : -1.57)]); }
    const people = this.ring(crowd(R, P)), lamps = add(pools(L.map(([x, z]) => [x, z, 2.8, [.10, .22, .28]])), false);
    this.wave = ripples(scene, floor(30, 0, 0, .03));
    this.air(scene, [...solids, ...people.userData.meshes], people, lamps, water);
  }
}
