// The way into Appel-Kai: the avenue on the morning of the parade, before the crowd. Stalls being set up, the car waiting at the end, and four things that say who is coming for it.
import * as THREE from 'three'; import { Kai, hall, banner } from '../kai.js'; import { flats } from '../city.js'; import { walk, along, START, END } from '../walk.js'; import { box, bit, cyl, turn, person, lamp } from '../kit.js'; import { V, TAU } from '../../core/math.js';
const PALE = '#e6dcc4', DARK = '#8d8070', IRON = '#2c2e38', TEAL = '#1f7a80', IVORY = '#efe6cf', GOLD = '#d3a84c', WOOD = '#6b4434', RED = '#a8444c';
export class Festival extends walk(Kai) {
  get seed() { return 41; }
  trail() { return { mid: z => 1.4 * Math.sin((z - 10) * .055), half: () => 3.0, nooks: [[38, 1, 2.6, 7], [16, -1, 2.8, 7], [-10, 1, 2.8, 7], [-30, -1, 2.6, 7]], solids: [] }; }
  things(T) { this.accent = '#ffd27a'; return [
    { at: [T.edge(38, 1) - 1.0, 38], h: 2.2, name: 'O trajeto, num quadro', text: 'O carro vai a passo de gente da ponte velha até a prefeitura. Alguém circulou cada telhado que dá vista para ele.', hint: 'Fique no anel dourado entre o atirador e o carro, e apare quando ele fechar.' },
    { at: [T.edge(16, -1) + 1.1, 16], h: 2.0, name: 'Um prêmio de tiro', text: '"Primeiro rifle de Velmara, pelo terceiro ano seguido: Ilyan, zelador do relógio da prefeitura." Os olhos do retrato foram riscados.', hint: 'Ele não erra. Um tiro dourado aparado volta para ele; um golpe pesado enquanto mira estraga o tiro.' },
    { at: [T.edge(-10, 1) - 1.2, -10], h: 1.7, name: 'Um homem com dor de cabeça', text: '"Meu próprio irmão veio para cima de mim com os olhos pretos. Derrubei ele. Quando acordou, perguntou que dia era."', hint: 'Os possuídos são nocauteados, não mortos. Quem vai para o carro é detido por qualquer golpe.' },
    { at: [T.edge(-30, -1) + 1.2, -30], h: 1.3, name: 'Um desenho de giz', text: 'Uma criança desenhou um homem num telhado. Atrás dele há outro mais alto, todo preto, segurando o braço que segura a arma.', hint: 'Aquilo segura a mão dele, não o coração. Quando ele não puder mais lutar, agarre aquilo.' }]; }
  lay(add, R, T) {
    this.ground(add, '#958d80'); const g = [], C = ['#d9a86a', '#c98d74', '#e2cfa2', '#a9bda8', '#c7b4c0', '#b9c4cf', '#d8bf98'];
    for (const s of [-1, 1]) { let z = START + 12, i = 0; while (z > END + 6) { const w = 7 + R() * 4, c = z - w / 2, h = 8 + R() * 4; let x = 0; for (let q = z; q > z - w; q -= .5) x = Math.max(x, s * T.edge(q, s, 1.4)); g.push(...turn(flats(w - .15, h, 7, R, { c: C[(i * 2 + (s > 0 ? 1 : 0)) % 7], floors: Math.round(h / 3.2), lit: 0 }), s * x, c, -s * Math.PI / 2)); if (i % 2 === 0) g.push(...banner(1.3, 3.4, s * (x - .25), h - 1.2, c, -s * Math.PI / 2)); /* the city's own colours */ z -= w; i++; } }
    for (const s of [-1, 1]) along(T, s, .7, 2, (x, z, r, l) => g.push(box(l + .1, .16, 1.4, x, .05, z, PALE, 0, r)));
    for (const [z, s] of [[50, 1], [30, -1], [8, 1], [-18, -1], [-40, 1]]) g.push(...lamp(T.edge(z, s, .4), z, 4.3, IRON, '#3a3a44'));
    // bunting going up
    for (let j = 0; j < 9; j++) { const z = 48 - j * 11, a = T.edge(z, -1, 1.3), b = T.edge(z, 1, 1.3), n = 16; for (let i = 0; i <= n; i++) { const t = i / n, y = 4.9 - Math.sin(t * Math.PI) * .7; g.push(bit(new THREE.ConeGeometry(.2, .42, 3).rotateX(Math.PI).scale(1, 1, .08), i % 3 === 0 ? GOLD : i % 2 ? TEAL : IVORY, 5, a + (b - a) * t, y - .2, z)); } }
    // stalls and the people setting them up
    for (const [z, s, c] of [[46, -1, RED], [27, 1, TEAL], [2, -1, GOLD], [-21, 1, RED], [-42, -1, TEAL]]) { const x = T.edge(z, s, .3); g.push(box(.9, .9, 2.4, x, .45, z, WOOD), box(1.0, .08, 2.5, x, .95, z, PALE)); for (const q of [-1.2, 1.2]) g.push(cyl(.04, .04, 2.4, x - s * .5, 0, z + q, IRON, 4, 6)); for (let i = 0; i < 6; i++) g.push(box(1.3, .06, .42, x - s * .1, 2.45, z - 1.05 + i * .42, i % 2 ? IVORY : c, 5, 0, -s * .2)); for (let i = 0; i < 7; i++) g.push(bit(new THREE.SphereGeometry(.11, 8, 6), ['#c8462f', '#d9a441', '#7a9a48'][i % 3], 2, x + (R() - .5) * .5, 1.1, z + (R() - .5) * 2)); g.push(...person(x + s * .8, 0, z, -s * Math.PI / 2, { c: '#3c3844', coat: ['#7a5a4a', '#4e6272', '#8d7d62'][R() * 3 | 0], skin: '#e2b594' })); }
    // the finds
    { const x = T.edge(38, 1) - .1, z = 38; g.push(box(.14, 2.2, .14, x, 1.1, z - 1.1, WOOD), box(.14, 2.2, .14, x, 1.1, z + 1.1, WOOD), box(.12, 1.4, 2.4, x, 1.6, z, IVORY, 5), box(.14, .08, 1.9, x - .02, 1.5, z, '#3e7c84', 5, 0, 0, .08)); for (let i = 0; i < 7; i++) g.push(bit(new THREE.TorusGeometry(.13, .02, 4, 14).rotateY(Math.PI / 2), RED, 2, x - .09, 1.75 + (i % 2) * .2, z - .9 + i * .3)); }
    { const x = T.edge(16, -1), z = 16; g.push(box(.4, 3.0, 3.2, x - .2, 1.5, z, '#8a5a4c', 0), box(.06, 1.5, 1.15, x + .04, 1.8, z, GOLD, 4), box(.08, 1.34, 1.0, x + .05, 1.8, z, IVORY, 5), bit(new THREE.CircleGeometry(.24, 18).rotateY(Math.PI / 2), '#c99a80', 5, x + .10, 2.05, z), box(.02, .05, .34, x + .12, 2.08, z, '#14101c', 2), box(.02, .4, .6, x + .10, 1.5, z, '#3c4458', 5)); }
    { const x = T.edge(-10, 1) - .5, z = -10; g.push(box(.9, .5, 1.4, x, .25, z, WOOD), ...person(x - .1, .1, z, -1.6, { c: '#4a4652', coat: '#7a5a4a', skin: '#e2b594', down: 1 }), box(.34, .1, .34, x - .3, 1.55, z, IVORY, 5)); }
    { const x = T.edge(-30, -1) + .5, z = -30, chalk = (w, h, a, b, c = IVORY) => g.push(box(w, .012, h, x + a, .02, z + b, c, 7)); chalk(1.8, .06, .2, -1); chalk(.08, .7, 0, -.2); chalk(.5, .07, .1, -.35); chalk(.3, .3, 0, -.75); chalk(.16, 1.5, -.55, -.1, '#8a7ab0'); chalk(.5, .4, -.55, -1.0, '#8a7ab0'); chalk(.6, .08, -.3, -.3, '#8a7ab0'); }
    add(g); { const m = add(new THREE.Mesh(hall(), this.mat)); m.position.set(T.mid(END), 0, END - 9); }
  }
  fit() { } clampIn() { }
}
