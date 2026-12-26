// The places of the story in the Nation of Nature: where each one lies, how its ground is shaped and which of the stages of the chapters stand on it.
// Only numbers here: globe.js levels the ground and runs the roads, relive.js sets the stages themselves down on it, the task (combat/wild/task.js) begins the chapters.
// The Golden Cemetery and the old land lie in the middle; the story goes round them, 4 to 6 minutes at a run from one place to the next (author's choice).
//   at      metres, as in land.js (x east, z south)            flat    how far the ground is level round the middle; edge: where the wild land takes over again
//   doors   where the roads come in, round the middle           cold    how far the snow reaches
//   stages  [arena, x, z, turn, reach, o]: a stage of world/arenas.js, how much of it is kept round its own middle. o.lift: metres over the level ground; o.trees 0: without the trees that only closed the stage in; o.small: up to what size a piece is only drawn from near by
//   skin    the earth inside: how much grass, what colour, how far
//   chapter id of story/chapters.js begun there; start: where, round the middle    camp: the fire, round the middle, and which way one looks
import { smooth, lerp } from '../../core/math.js'; const SEA = 12.6; // as in globe.js
const { hypot, abs, max } = Math;
/** what is read at the stone of a place once its chapter is over */
export const AFTER = {
  'N-28': 'As quatro cores dividem a mesma praça. Alguém pendurou um pano de cada lado da rua, e ninguém arrancou nenhum.',
  'N-25': 'A neve já cobriu as marcas do terraço. No último degrau, uma xícara de chá virada para baixo.',
  'N-26': 'Amanheceu. Metade das cruzes caiu, e debaixo delas não há cova nenhuma.',
  'N-29': 'As portas estão abertas e não há ninguém. Na neve, só as pegadas de vocês.',
  'N-30': 'A serra parou no meio de uma tábua. Os corvos voltaram para os telhados.',
  'N-32': 'O portão ficou aberto. Do contrato, sobrou um canto queimado preso na grade.',
};
export const STORY = {
  // under the sea: only the way in is on land. The tunnel and the dome come later
  'N-27': { at: [1830, -2120], flat: 34, edge: 100, doors: [[0, 34]], stages: [], camp: [-12, 24, Math.PI], skin: [0, '#6c665f', 30], chapter: 'pro-shinkai', start: [0, 6] },
  'N-28': { at: [-115, -3550], flat: 70, edge: 190, doors: [[0, 64], [64, 0], [-64, 0]], stages: [['cidadeNorte', 0, 0, 0, 215]], camp: [13, 70, Math.PI], skin: [0, '#6e675e', 60], chapter: 'norte', start: [0, 8] },
  'N-25': { at: [-2515, -3265], flat: 44, edge: 330, h: 64, doors: [[0, 34]], stages: [['temploAr', 0, 0, 0, 62]], cold: 520, camp: [-9, 40, Math.PI], skin: [0, '#8d8a86', 40], chapter: 'sol', start: [0, 6] },
  'N-26': {
    at: [-2860, -635], flat: 74, edge: 150, doors: [[0, 74], [74, 0]], stages: [['pentagrama', 0, 34, 0, 34, { trees: 0 }], ['cemiterioFalso', 0, -40, 0, 46]], camp: [16, 80, Math.PI], skin: [.5, '#6a6f42', 74], chapter: 'vale', start: [0, 40],
    // cliffs all round it: only the roads get through
    shape: (x, z, h) => { const d = hypot(x, z); return h + 46 * smooth(105, 190, d) * smooth(330, 215, d); },
  },
  'N-29': { at: [-1300, 2560], flat: 62, edge: 170, doors: [[0, 44]], stages: [['distritoPecado', 0, 0, 0, 58, { small: 2.6 }]], cold: 420, camp: [11, 52, Math.PI], skin: [0, '#8d929a', 44], chapter: 'pecado', start: [0, 12], shape: (x, z, h) => abs(x) < 40 && z < -38 && z > -90 ? h + (-z - 38) * .25 * smooth(40, 26, abs(x)) * smooth(-90, -66, z) : h },
  'N-34': { at: [-1700, 960], flat: 46, edge: 200, h: 46, doors: [[0, 40]], stages: [['mansaoYae', 0, 0, 0, 50]], cold: 420, skin: [0, '#8d929a', 40], camp: [-14, 44, Math.PI] },
  'N-30': { at: [-1145, 4510], flat: 62, edge: 150, doors: [[0, 60], [60, 0], [0, -60]], stages: [['vilaFantasma', 0, 0, 0, 46]], camp: [16, 58, Math.PI], skin: [.25, '#6b5c49', 48], chapter: 'serraria', start: [0, 14] },
  'N-31': {
    at: [970, 3940], flat: 30, edge: 90, h: 12.9, doors: [[0, 32], [0, -48]], stages: [['travessiaRio', 0, 0, 0, 44, { trees: 0 }]], skin: [.6, '#5b6a3c', 30], camp: [14, 38, Math.PI],
    // the river: it comes out of the wood on one side and goes back into it on the other
    shape: (x, z, h) => lerp(h, SEA - 3.2, smooth(3, 0, max(z - 15.5, -31 - z)) * smooth(420, 330, abs(x))), reach: 430,
    decks: [{ k: 'disc', x: 0, z: 0, r: 11.5, h: 12.9 }, { k: 'box', x: 0, z: 14.6, hw: 1.5, hd: 3.8, c: 1, s: 0, h: 12.95 }, { k: 'box', x: 0, z: -22, hw: 1.5, hd: 11.6, c: 1, s: 0, h: 12.95 }],
  },
  'N-32': { at: [1950, 2200], flat: 74, edge: 170, doors: [[0, 74]], stages: [['sanVenganza', 0, 20, 0, 48, { trees: 0 }], ['cemiterioVenganza', 0, -46, 0, 34, { trees: 0 }]], camp: [15, 72, Math.PI], skin: [.05, '#7d6a50', 74], chapter: 'venganza', start: [0, 28] },
  'N-33': { at: [2900, 600], flat: 34, edge: 110, doors: [[0, 32], [-32, 0]], stages: [['florestaGunnyrld', 0, 0, 0, 46]], skin: [1, '#5f7040', 34], camp: [-13, 32, Math.PI] },
};
/** what is met halfway along each road and seen from far off: [name, where, which way it faces, how far the ground is level, what is read there] */
export const SIGHTS = {
  'S-aqueduto': { name: 'O Aqueduto Partido', at: [-452, -1432], yaw: 1.3, flat: 30, say: ['Nove arcos de pé, seis no chão. A água nunca chegou à cidade: pararam a obra quando acabou a guerra que ela ia abastecer.', 'Riscado na base do quarto arco: "Dois dias de caminhada até as quatro cores."'] },
  'S-cerejeira': { name: 'A Cerejeira Mãe', at: [262, -2470], yaw: 0, flat: 26, say: ['Fitas de pano em todos os galhos baixos. Cada uma tem um nome, e quase todos estão apagados.', 'Uma fita é nova. O nome nela é de alguém que ainda não morreu.'] },
  'S-farol': { name: 'O Farol sem Luz', at: [985, -3322], yaw: 0, flat: 24, say: ['O faroleiro deixou a conta do óleo aberta e a cama feita.', 'No livro de bordo, a última linha: "Hoje a luz veio de baixo da água."'] },
  'S-rei': { name: 'O Rei Sentado', at: [-1290, -3130], yaw: 0, flat: 28, say: ['Um rei de pedra do tamanho de uma torre. A neve encheu as mãos dele e ninguém lembra de que reino era.', 'No degrau: "Suba com frio. Desça com fome. O mestre não abre para quem chega inteiro."'] },
  'S-arco': { name: 'O Arco do Vento', at: [-3080, -1910], yaw: 1.5, flat: 26, say: ['O vento passa pelo arco e faz uma nota só. Quem dorme aqui sonha com ela.', 'Pegadas de muita gente entrando no vale. Nenhuma saindo.'] },
  'S-ossada': { name: 'A Ossada', at: [-2665, 292], yaw: .7, flat: 32, say: ['Costelas mais altas que uma casa. As marcas de corte são de uma lâmina só.', 'Alguém fez fogueira dentro do crânio e contou nos dentes quantas noites passou.'] },
  'S-termas': { name: 'As Termas Altas', at: [-880, 1768], yaw: -1.4, flat: 26, say: ['Sete tanques, um caindo no outro. A água do primeiro queima, a do último só aquece.', 'Uma placa: "Depois daqui, não aceite convite de lanterna vermelha."'] },
  'S-roda': { name: 'A Roda Parada', at: [-572, 3470], yaw: -1.57, flat: 24, say: ['O moinho moía para uma vila inteira. O último saco está cheio até a metade.', 'A roda não quebrou: foi travada por dentro, com pressa.'] },
  'S-barco': { name: 'O Barco na Lama', at: [30, 4730], yaw: 2.1, flat: 26, say: ['Um navio, a uma légua do mar. Ou o mar já foi maior, ou alguém tentou navegar o brejo.', 'Na cabine, um mapa do rio com doze pedras marcadas.'] },
  'S-palafitas': { name: 'As Palafitas', at: [1868, 3190], yaw: -1.2, flat: 28, say: ['Casas de pé na lama, com redes ainda penduradas. A maré decide quem visita quem.', 'Uma criança desenhou na porta uma cidade com muro dos dois lados.'] },
  'S-gnomon': { name: 'O Relógio de Sal', at: [3125, 1580], yaw: -1.57, flat: 34, say: ['A sombra da agulha passa por doze pedras. Falta uma, e a sombra para onde ela estava.', 'Em toda volta o chão é tão branco que o céu parece continuar embaixo.'] },
  'S-oca': { name: 'A Árvore Oca', at: [1905, 332], yaw: 3.1, flat: 24, say: ['Cabem trinta pessoas de pé dentro do tronco. Pelo que há no chão, já couberam.', 'Dois nomes entalhados lado a lado, e uma data só.'] },
  'S-moinhos': { name: 'Os Moinhos do Cais', at: [1880, -838], yaw: -1.57, flat: 34, say: ['Três moinhos. O do meio gira ao contrário dos outros e ninguém conserta: dá sorte.', 'Pintado na porta: "Trocamos farinha por notícia do fundo do mar."'] },
  'S-cupula': { name: 'O Observatório', at: [-1230, -722], yaw: 0, flat: 24, say: ['A luneta aponta para o lago, não para o céu. Quem olhava queria ver o reflexo.', 'Anotado mil vezes na parede: a mesma estrela, a mesma hora, um segundo a menos.'] },
  'S-petrea': { name: 'O Carvalho de Pedra', at: [-78, 2965], yaw: -1.57, flat: 26, say: ['Folhas de pedra, ninho de pedra, e no ninho um passarinho de pedra de bico aberto.', 'O que aconteceu com esta mata aconteceu de uma vez só.'] },
  'S-fim': { name: 'O Último Farol', at: [-2250, 7350], yaw: 0, flat: 30, camp: [12, 10, Math.PI], say: ['Aqui a terra acaba. O farol continua aceso, e não há escada, porta nem faroleiro.', 'Mil riscos na pedra, um por viajante. Cabe mais um.'] },
};
for (const k in SIGHTS) SIGHTS[k].cod = k;
/** the roads of the story, in its order: from, to, and the bends it takes on the way. A gate is a way out of the old land */
export const CHAIN = [
  ['gate:2', 'N-28', [[-380, -1450], [200, -2500]]], ['N-28', 'N-27', [[950, -3250]]], ['N-28', 'N-25', [[-1300, -3050]]], ['N-25', 'N-26', [[-3150, -1950]]], ['N-26', 'N-34', [[-2600, 250]]], ['N-34', 'N-29', [[-950, 1750]]], ['N-29', 'N-30', [[-650, 3500]]], ['N-30', 'N-31', [[0, 4650]]],
  ['N-31', 'N-32', [[1800, 3150]]], ['N-32', 'N-33', [[3050, 1550]]], ['N-33', 'gate:1', [[1900, 250]]], ['N-27', 'gate:1', [[1800, -850]]], ['gate:0', 'N-26', [[-1250, -650], [-2050, -350]]], ['gate:3', 'N-30', [[-150, 2950]]], ['N-30', 'S-fim', [[-1750, 5950]]],
];
const OUT = [[-560, 96], [560, 52], [6, -560], [52, 1440]], mid = k => k.startsWith('gate:') ? OUT[+k.slice(5)] : (STORY[k] || SIGHTS[k]).at;
/** each road as straight stretches, before it winds: the mountains leave it room */
export const SPINES = CHAIN.map(([a, b, via = []]) => [mid(a), ...via, mid(b)]);
/** the rivers, from the hills to the sea: [x, z, half its width] */
export const RIVERS = [
  [[-1500, -2150, 5], [-900, -2080, 8], [-250, -1960, 10], [500, -1780, 12], [1200, -1560, 13], [1800, -1560, 14], [2300, -1720, 17], [2950, -2150, 24]],
  [[-1150, 620, 5], [-620, 1150, 7], [-480, 1900, 9], [-560, 2500, 10], [-420, 3060, 12], [100, 3560, 13], [540, 3932, 16], [970, 3932, 22], [1400, 3932, 18], [2000, 4060, 26]],
  [[1000, 760, 5], [1600, 860, 8], [2300, 1130, 10], [2900, 1120, 12], [3450, 900, 14], [4400, 700, 24]],
  [[-1650, -1700, 5], [-2050, -950, 8], [-2420, -420, 10], [-2720, -140, 11], [-3050, 120, 13], [-3600, 60, 22]],
];
/** the bunker of the hunters lies under the old tree of the hunters' wood: it was there before */
export const BUNKER = 'N-35';
