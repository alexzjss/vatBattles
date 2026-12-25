// The insides of the places of the story, gone into by a door: the stages of the chapters themselves (world/arenas.js), empty and quiet, as zones of the open world. Change the stage and the room changes with it.
//   ROOMS[id]   stage, what it is called, where one comes in (start) and goes out (out), the door in the world (door), what holds one in (r: a circle, or x, z: a box), what can be read there (read) and other doors (to)
import * as THREE from 'three'; import { aside, STAGES } from './relive.js'; import { STORY } from './story.js'; import { V, clamp } from '../../core/math.js';
const { sin, cos, hypot, PI } = Math, of = (cod, x, z) => { const [a, b] = STORY[cod].at; return V(a + x, 0, b + z); };
export const ROOMS = {
  'in-bar': { stage: 'barVelas', name: 'O bar de Oren e Barone', sub: 'Cidade do Norte', enter: 'Entrar no bar', leave: 'Sair para a rua', door: of('N-28', sin(.62) * 14.6, -cos(.62) * 14.6), back: 0, start: V(0, 0, 4.6), yaw: PI, out: V(0, 0, 9.4), r: 9.6, block: [[0, -8.9, 2.9, .6]], top: 5.2, bed: V(-5.4, 0, -6.6),
    read: [[V(0, 0, -7.6), 'O balcão', 'Quatro canecos virados, um de cada cor. Ninguém bebe do caneco do vizinho.'], [V(6.6, 0, -5.6), 'Uma mesa', 'Cera de vela sobre cera de vela. Dá para contar os invernos como nos anéis de um tronco.'], [V(-8.6, 0, 2.6), 'O chão junto da estante', 'As lajes têm um arco riscado, gasto de tanto arrastar.']], to: [[V(-9.2, 0, 0), 'Empurrar a estante', 'in-gym']] },
  'in-gym': { stage: 'academia', name: 'A academia escondida', sub: 'Atrás das garrafas', door: null, leave: 'Voltar ao bar', up: ['in-bar', V(-5, 0, 0), PI / 2], start: V(4.6, 0, 0), yaw: -PI / 2, out: V(8.9, 0, 0), r: 9.4, top: 5.4,
    read: [[V(0, 0, 0), 'A lona', 'Remendada com quatro panos de cores diferentes. Aqui embaixo as gangues treinam juntas.'], [V(-5.5, 0, -5.5), 'Um nome na parede', '"Barone, 41 a 0." Embaixo, com outra letra: "Quem conta é o Barone."']] },
  'in-mansao': { stage: 'bibliotecaYae', name: 'A biblioteca da mansão', sub: 'Mansão da Yae', enter: 'Subir até a porta', leave: 'Sair para a neve', door: of('N-34', -15.4, -14.6), back: 0, start: V(0, 0, 3.6), yaw: PI, out: V(0, 0, 7.6), x: 8.4, z: 7.9, block: [[0, -7.9, 2.5, .8], [-3.5, -6.1, .55, .45], [-7.3, 1.5, .6, 1.35], [5.6, -7.4, .5, .7], [-8, -3.35, .7, .4]], top: 5.6,
    read: [[V(-6.2, 0, 1.5), 'As estantes', 'Metade dos livros está de cabeça para baixo. É sempre a mesma metade.'], [V(0, 0, -6.4), 'A lareira', 'Cinza fina, morna. Entre a cinza, um canto de página: "...e a que ficou acordada fui eu."']] },
  'in-templo': { stage: 'temploEnigmas', name: 'O templo dos enigmas', sub: 'San Venganza', enter: 'Entrar no templo', leave: 'Sair para o campo', door: of('N-32', 0, 20 - 14.2), back: 0, start: V(0, 0, 4.8), yaw: PI, out: V(0, 0, 9.4), x: 9.8, z: 9.8, block: [[0, -10, 1.6, .9]], top: 6.6,
    read: [[V(0, 0, -8.2), 'A estátua', 'Um rei de pedra, de coroa dourada. O ouro das mãos foi raspado. O da coroa, ninguém teve coragem.'], [V(-7.4, 0, 0), 'A parede', '"Pergunta-se três vezes. A quarta resposta é de quem perguntou."']] },
};
/** a room as a zone of the open world (wild.js, need) */
export function room(id) {
  const D = ROOMS[id], g = new THREE.Group(), S = aside(() => STAGES.make(D.stage, g)), L = S.looks[0], dim = c => c.map(v => v * .8);
  S.resetTower?.(); const Z = { group: g, height: () => 0, turn: dt => S.update(dt), fires: [], fogV: [18, 95, .8], mood: D.stage, pal: { ...L, top: dim(L.fog), hor: L.fog, ca: L.fog, cb: L.fog, out: 1 }, stage: S,
    hold(p, r = .4) { if (D.r) { const d = hypot(p.x, p.z), w = D.r - r + .4; if (d > w) { p.x *= w / d; p.z *= w / d; } } else { p.x = clamp(p.x, -D.x, D.x); p.z = clamp(p.z, -D.z, D.z); } for (const [x, z, hw, hd] of D.block || []) { const a = p.x - x, b = p.z - z, u = hw + r - Math.abs(a), v = hd + r - Math.abs(b); if (u > 0 && v > 0) { if (u < v) p.x += a < 0 ? -u : u; else p.z += b < 0 ? -v : v; } } },
    cam(p) { if (D.r) { const d = hypot(p.x, p.z), w = D.r + .2; if (d > w) { p.x *= w / d; p.z *= w / d; } } else { p.x = clamp(p.x, -D.x - .2, D.x + .2); p.z = clamp(p.z, -D.z - .2, D.z + .2); } p.y = Math.min(p.y, D.top - 1.4); } };
  return Z;
}
