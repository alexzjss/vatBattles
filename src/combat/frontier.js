// The Frontier (chapter `frontier`): the bridge of the judge (rhadamanthus.js), then the castle of the wind. Entries in the format of bosses.js, which lays them into BOSSES.
import { NEUTRAL } from '../anim/pose.js'; import { PAL } from '../vfx/vfx.js'; import { TUNE } from './tuning.js'; import { JUDGE, JUDGE_ATTACKS, Judgement } from './rhadamanthus.js'; import { judgeFigure } from '../characters/judge.js'; import { Gate, ROYAL_ATTACKS, HEADSMAN_ATTACKS } from './court.js'; import { trentClips, TR } from '../anim/trentClips.js'; import { SIRIUS, SIRIUS_ATTACKS, siriusClips, SS, Audience } from './sirius.js';
PAL.rhadamanthus = PAL.judge = { a: '#a45cff', b: '#2a1060', hot: '#eee0ff', style: 3 }; PAL.royal = { a: '#5ac8ff', b: '#103a8a', hot: '#e8f8ff', style: 0 }; PAL.headsman = { a: '#ff3a32', b: '#5a0a10', hot: '#ffd0c0', style: 2 }; PAL.sirius = { a: '#ffc23e', b: '#8a1830', hot: '#fff4d0', style: 3 };
/** the dummy stance of a body that has no clips */
const DS = { ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] };
/** sabre clips for a man with a straight sword, and for one with an axe; lie: how they stay when they fall */
const HELD = { ...trentClips, lie: trentClips.die };
export const FRONTIER = {
  rhadamanthus: {
    battle: 1, part: 1, name: 'Rhadamanthus', focus: [.5, .3], figure: judgeFigure, own: JUDGE, big: 3, then: ['cronos', 'omega', 'trovao', 'shinkai', 'thomas', 'mikhail', 'royal', 'headsman', 'sirius', 'siriusfree'], legs: ['gate', 'throne'], task: Judgement, goal: 'Passar', attacks: JUDGE_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.judge, opener: [[], ['echoes', 'slam'], ['bird', 'verdict']], special: 'echoes', fallback: 'slam', aura: [1.0, .3, 1.6], warm: '#cbb0ff', eye: 9, arena: 'pass',
    title: 'A Fronteira', vs: '#2a1060', phases: [['Ele julga nos portões', 'Rhadamanthus'], ['A ponte está condenada', 'Os Mortos que Ele Guarda'], ['Sentença final', 'O Pássaro-Trovão Negro']], win: ['', ''], lose: ['Sentenciado', ['Golpeie o que ele deixa sobre a pedra: uma mão, e a cabeça quando a guarda quebrar.', 'O dourado pode ser aparado, inclusive os espíritos. Círculos e linhas vermelhas não.', 'Lajes tremendo estão prestes a cair. O pássaro cruza em linha: saia dela, ou apare quando ele mergulhar em você.']],
  },
  royal: {
    battle: 1, part: 1, name: 'Guarda Real', focus: [.5, .15], then: ['headsman', 'sirius', 'siriusfree', 'shinkai', 'thomas', 'mikhail'], legs: ['throne'], task: Gate, rush: 'lunge', blade: 1, attacks: ROYAL_ATTACKS, clips: HELD, stance: TR, style: { freq: 1.25, stride: .4, lean: 7 }, tune: TUNE.court, opener: [[]], special: 'combo', fallback: 'lunge', aura: [.4, .9, 1.6], warm: '#cfe8ff', eye: 1.65, arena: 'gate',
    title: 'A Fronteira', vs: '#143a8a', phases: [['No portão do castelo', 'Guarda Real']], win: ['', ''], lose: ['O portão continua fechado', ['Só um deles ataca por vez: encare quem brilhar. Apare o dourado e saia do círculo vermelho do machado.']],
  },
  headsman: {
    battle: 1, part: 1, name: 'Carrasco', focus: [.5, .15], rush: 'held', blade: 1, attacks: HEADSMAN_ATTACKS, clips: HELD, stance: TR, style: { freq: .9, stride: .42, lean: 4 }, tune: TUNE.headsman, opener: [[]], special: 'surge', fallback: 'held', aura: [1.6, .2, .1], warm: '#ffb0a0', eye: 1.9, arena: 'gate',
    title: 'A Fronteira', vs: '#5a0a10', phases: [['No portão do castelo', 'Carrasco']], win: ['', ''], lose: ['O portão continua fechado', ['']],
  },
  sirius: {
    battle: 1, part: 1, name: 'Sirius', focus: [.5, .14], then: ['siriusfree', 'shinkai', 'thomas', 'mikhail'], task: Audience, own: SIRIUS, attacks: SIRIUS_ATTACKS, clips: siriusClips, stance: SS, style: { freq: 1.2, stride: .38, lean: 6 }, tune: TUNE.sirius, opener: [['jab3'], ['sweep', 'grab'], ['cross', 'grab']], special: 'cross', fallback: 'lunge', counter: ['nova', 'grab', 'hammer'], aura: [1.4, .8, .15], warm: '#ffe0a0', eye: 1.8, arena: 'throne',
    title: 'A Fronteira', vs: '#1d3a8a', phases: [['O filho dourado', 'Sirius'], ['Os olhos dele ficam vermelhos', 'O Herói Perfeito'], ['Ninguém pode deixá-lo', 'Estrela do Cão']], win: ['Uma lágrima negra', 'O filho dourado perdeu, e viveu.'], lose: ['Ele sorri para a multidão', ['Golpes dourados e os raios que ele mira podem ser aparados: o raio volta para ele. Círculos e linhas vermelhas não.', 'Quando o anel fechar em você, esquive, ou sai pela janela.', 'Quando as linhas no chão se cruzarem, fique entre elas. Esquive através da linha que ele arrasta pela sala.']],
  },
};
