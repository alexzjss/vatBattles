// Ato III, interlúdio solo 3.2a, "Nuvem" (Mikhail): o capítulo inteiro. Kenjiro em preto e branco (characters/l3/montanha.js, código 336) no espaço branco (a3c5).
// A luta é o duelo de espada de tutorial.js (ATTACKS, com a animação de omegaClips), sem tarefa própria: a Aura vale, e vencer dá a Kazerehai (gear.js).
// Os nomes de golpe, Kumoze, são da arma, não de outra arma. Entradas de BOSSES: bosses.js pega NUVEM.
import { OMEGA_ATTACKS } from '../omega.js'; import { omegaClips, OS } from '../../anim/omegaClips.js'; import { l3eFighter } from '../../characters/l3/montanha.js'; import { PAL } from '../../vfx/vfx.js';
// o Kenjiro sem cor: a paleta dos traços é de cinza, como o modelo
Object.assign(PAL, { kenjiropb: { a: '#d8dce6', b: '#22242c', hot: '#ffffff', style: 2 } });
// as seis técnicas que o modelo de omegaClips tem (as mesmas que o tutorial usa), com um pouco menos de dano
const soft = (A, k = .55) => ({ ...A, hits: A.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k) })) });
const ATTACKS = Object.fromEntries(['combo', 'dash', 'waves', 'rifts', 'flurry', 'step'].map(k => [k, soft(OMEGA_ATTACKS[k])]));

export const NUVEM = {
  kenjiropb: {
    battle: 1, solo: 1, name: 'Kenjiro', fig: 'kenjiropb', art: 'kenjiro', figure: () => l3eFighter('kenjiropb'), attacks: ATTACKS, clips: omegaClips, stance: OS,
    style: { freq: 1.5, stride: .42, lean: 12 }, blade: 1, tune: { phaseHp: [3400], rate: [1.25], gap: [[.4, .7]], postureDecay: 3, brokenFor: 3, tell: .3, rift: { r: 2.1, delay: .7, dmg: 8 }, lane: { w: 1.4, delay: .8, dmg: 8 } },
    opener: [[]], special: 'step', fallback: 'dash', counter: ['step', 'combo', 'step'], aura: [.35, .12, 1.0], warm: '#d8c4ff', eye: 1.7, arena: 'espacoBranco',
    title: 'O espaço branco', vs: '#2a1450', phases: [['Sem cor nenhuma', 'Kenjiro']],
    win: ['A cor se foi', 'Kenjiro cai no branco. A lâmina de Mikhail ficou preto-esverdeada.'],
    lose: ['O branco não perdoa', ['Ele some entre dois passos: não fique parado onde ele sumiu.', 'O arremesso não se apara: saia do alcance dele.', 'Depois de uma sequência ele fica aberto.']],
  },
};
