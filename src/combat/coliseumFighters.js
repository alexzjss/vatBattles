// The six after Ray Dux, and Azrael (battle 20): how each one fights. The task they share, and the hold two of them use, are in coliseum.js.
// Hit times (clip seconds) lie on the strike poses of anim/coliseumClips.js. kind 'p' can be parried, 'r' only dodged. grab: instead of hurting, it takes hold.
import { kungClips, KUS, boxClips, BXS, brawlClips, BRW, danceClips, DCS, heavyClips, HVS, jiuClips, GRS, azraelClips, AZS } from '../anim/coliseumClips.js';

const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a }), round = r => ({ type: 'circle', r });
const p = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = (t, dmg, o = {}) => p(t, dmg, { fin: 1, heavy: 1, ...o });
const red = (t, dmg, s, o = {}) => ({ t, kind: 'r', dmg, s, heavy: 1, ...o });
/** he closes on the hero during [from, to], stopping `stop` metres short */
const go = (from, to, stop = 1.75, max = 9) => [from, to, stop, max];
const wind = (turn = 1) => ({ style: { freq: 1.6, stride: .38, lean: 8 }, turn });

export const FIGHTERS = {
  colkung: {
    name: 'Kung Lee', title: 'Kung fu', clips: kungClips, stance: KUS, ring: 1, hp: 3200, rate: 1.05, pal: { a: '#ff6a4a', b: '#7a1014', hot: '#ffe6d8', style: 0 }, vs: '#5a1418', ...wind(), illusion: 1,
    attacks: {
      palms: { hits: [p(.50, 7, { hand: 'L' }), p(.82, 7), p(1.12, 7, { hand: 'L' }), fin(1.78, 15, { s: arc(3.3, 90) })], moves: [go(.2, .5), go(.62, .82), go(.9, 1.12), go(1.35, 1.78)], range: [0, 6], w: [3] },
      tiger: { hits: [fin(.84, 16, { s: arc(3.2, 60) })], moves: [go(.68, .84, 1.8, 50)], range: [4.5, 30], w: [2.6], dash: 1 },
      sweep: { hits: [red(.80, 16, round(2.9), { foot: 1 })], moves: [go(.45, .72, 2.0, 10)], range: [0, 6], w: [1.8], tellAt: .2 },
      crane: { hits: [fin(.92, 18, { foot: 1, s: arc(3.4, 80) })], leap: [.45, .92], range: [2.5, 14], w: [2] },
    },
    special: 'palms', fallback: 'tiger', win: 'os sapatos brancos ficam onde estão',
    mind: { keep: [2.6, 4.4], pace: 2.6, riposte: ['palms', 'sweep'], slips: .5, charge: ['tiger', 'crane'], whiff: ['palms', 'tiger'], cast: ['tiger', 'crane'], far: ['tiger', 'crane'], wind: ['sweep', 'tiger'], corner: ['crane', 'sweep'], wary: ['sweep', 'crane'], kill: ['tiger', 'palms'], follow: { palms: ['sweep'], crane: ['palms'] }, link: .3 },
    lose: 'Kung Lee persegue o que vê. Esquive através de um golpe e ele continua lutando com o lugar onde você estava: ataque aí.',
  },
  colallan: {
    name: 'Allan Vance', title: 'Boxe', clips: boxClips, stance: BXS, ring: 2, hp: 3300, rate: 1.06, pal: { a: '#4aa6ff', b: '#10367a', hot: '#eaf6ff', style: 0 }, vs: '#12305e', style: { freq: 2.2, stride: .3, lean: 9 },
    attacks: {
      onetwo: { hits: [p(.40, 6, { hand: 'L' }), p(.66, 6, { hand: 'L' }), fin(1.10, 13)], moves: [go(.12, .40, 1.7), go(.46, .66, 1.7), go(.82, 1.10, 1.7)], range: [0, 6], w: [3] },
      hookup: { hits: [p(.66, 11, { hand: 'L', s: arc(2.9, 90) }), fin(1.22, 17, { s: arc(2.9, 70) })], moves: [go(.25, .66, 1.6), go(.85, 1.22, 1.6)], range: [0, 5], w: [2.4] },
      dempsey: { hits: [p(.60, 7, { hand: 'L' }), p(.86, 7), p(1.12, 7, { hand: 'L' }), p(1.38, 8), fin(2.04, 18)], moves: [go(.2, .6, 1.6), go(.66, .86, 1.6), go(.92, 1.12, 1.6), go(1.18, 1.38, 1.6), go(1.62, 2.04, 1.7)], range: [0, 6], w: [1.6] },
      straight: { hits: [fin(.82, 16, { s: arc(3.2, 55) })], moves: [go(.66, .82, 1.7, 55)], range: [4, 30], w: [3], dash: 1 },
      body: { hits: [red(.92, 18, arc(2.8, 70))], moves: [go(.6, .92, 1.6, 14)], range: [0, 5], w: [1.6], tellAt: .3 },
    },
    special: 'dempsey', fallback: 'straight',
    mind: { keep: [2.0, 3.4], pace: 3.4, riposte: ['onetwo', 'hookup'], slips: .9, charge: ['straight', 'dempsey'], whiff: ['straight', 'onetwo'], cast: ['straight'], far: ['straight'], wind: ['straight', 'body'], corner: ['dempsey', 'straight'], wary: ['body', 'hookup'], kill: ['dempsey', 'straight'], follow: { onetwo: ['body', 'hookup'], straight: ['onetwo'] }, link: .5 },
    lose: 'Ele é rápido e gosta de vir em duplas. O golpe vermelho no corpo não se apara: saia da frente.',
  },
  colconnor: {
    name: 'Connor', title: 'Só uma regra', clips: brawlClips, stance: BRW, ring: 3, hp: 3600, rate: 1.0, pal: { a: '#a6e04a', b: '#2c5a10', hot: '#f4ffdc', style: 0 }, vs: '#2a4418', style: { freq: 1.45, stride: .4, lean: 12 },
    attacks: {
      haymaker: { hits: [fin(1.00, 22, { s: arc(3.2, 100) })], moves: [go(.5, 1.0, 1.7, 10)], range: [0, 6], w: [2.4] },
      rough: { hits: [p(.52, 9, { hand: 'L' }), p(.92, 11, { foot: 1 }), fin(1.62, 17, { s: arc(3.2, 100) })], moves: [go(.2, .52, 1.5), go(.66, .92, 1.4), go(1.2, 1.62, 1.7)], range: [0, 6], w: [2.6] },
      butt: { hits: [red(.78, 19, arc(2.4, 60))], moves: [go(.55, .78, 1.3, 16)], range: [0, 4.5], w: [1.8], tellAt: .25 },
      tackle: { hits: [red(.90, 20, arc(2.6, 60), { hand: 'L' })], moves: [go(.72, .96, 1.0, 40)], range: [4, 30], w: [2.6], dash: 1, tellAt: .25 },
    },
    special: 'haymaker', fallback: 'tackle',
    mind: { keep: [2.2, 4.0], pace: 2.9, riposte: ['rough', 'butt'], slips: .25, charge: ['tackle', 'haymaker'], whiff: ['haymaker', 'rough'], cast: ['tackle'], far: ['tackle'], wind: ['butt', 'tackle'], corner: ['tackle', 'rough'], wary: ['butt', 'haymaker'], kill: ['tackle', 'haymaker'], follow: { rough: ['butt'], tackle: ['haymaker'] }, link: .4 },
    lose: 'O golpe largo é lento e se apara. A cabeçada e o carrinho são vermelhos: saia.',
  },
  colbowie: {
    name: 'Bowie Wick', title: 'A dança', clips: danceClips, stance: DCS, ring: 4, hp: 3200, rate: 1.04, pal: { a: '#ffc23a', b: '#6a2a9a', hot: '#fff6d8', style: 2 }, vs: '#43226a', style: { freq: 1.9, stride: .52, lean: 6 },
    attacks: {
      moons: { hits: [p(.72, 12, { foot: 1, s: arc(3.3, 120) }), fin(1.30, 15, { foot: 1, hand: 'L', s: arc(3.3, 100) })], moves: [go(.25, .72, 2.0, 9), go(.92, 1.30, 2.0, 9)], range: [0, 6], w: [3] },
      martelo: { hits: [fin(.82, 16, { foot: 1, s: arc(3.4, 90) })], moves: [go(.5, .82, 2.0, 14)], range: [0, 8], w: [2.2] },
      low: { hits: [red(.80, 16, round(3.0), { foot: 1 })], moves: [go(.45, .72, 2.1, 10)], range: [0, 6], w: [2], tellAt: .2 },
      wheel: { hits: [red(1.10, 20, round(2.9), { foot: 1 })], leap: [.36, 1.10], range: [3, 30], w: [2.4], tellAt: .3 },
    },
    special: 'moons', fallback: 'wheel',
    mind: { keep: [2.8, 5.0], pace: 3.3, riposte: ['martelo', 'low'], slips: .75, charge: ['wheel', 'martelo'], whiff: ['moons', 'wheel'], cast: ['wheel'], far: ['wheel', 'martelo'], wind: ['low', 'wheel'], corner: ['wheel'], wary: ['low', 'wheel'], kill: ['wheel', 'moons'], follow: { moons: ['low'], low: ['martelo'], wheel: ['moons'] }, link: .45 },
    lose: 'Olhe as pernas, não o gingado. Círculos vermelhos são a rasteira e a estrela; os chutes que brilham em dourado se aparam.',
  },
  colclint: {
    name: 'Clint', title: 'O grandalhão', clips: heavyClips, stance: HVS, ring: 0, hp: 4200, rate: .96, pal: { a: '#e8b46a', b: '#6a3a14', hot: '#fff0d8', style: 0 }, vs: '#4a2c12', style: { freq: 1.05, stride: .46, lean: 7 }, poise: .34, girth: .2,
    attacks: {
      lariat: { hits: [fin(1.08, 22, { s: arc(3.4, 120) })], moves: [go(.62, 1.08, 1.8, 10)], range: [0, 7], w: [2.6] },
      boot: { hits: [fin(.96, 19, { foot: 1, s: arc(3.6, 50) })], moves: [go(.6, .96, 2.1, 8)], range: [0, 7], w: [2.2] },
      slam: { hits: [red(1.18, 24, round(3.4))], rings: [{ t: 1.2, v: 9, max: 15 }], range: [0, 7], w: [1.8], tellAt: .25 },
      charge: { hits: [red(1.06, 21, arc(2.8, 60))], moves: [go(.9, 1.25, .9, 32)], range: [4.5, 30], w: [2.8], dash: 1, tellAt: .3 },
      hug: { hits: [red(.96, 0, arc(2.5, 70), { grab: 'hug' })], moves: [go(.66, .96, 1.3, 12)], range: [0, 5], w: [1.6], tellAt: .25 },
    },
    special: 'slam', fallback: 'charge',
    mind: { keep: [2.4, 4.2], pace: 1.9, riposte: ['lariat', 'hug'], slips: .05, charge: ['charge', 'boot'], whiff: ['lariat', 'slam'], cast: ['charge'], far: ['charge'], wind: ['boot', 'charge'], corner: ['slam', 'charge'], wary: ['slam', 'hug'], kill: ['hug', 'charge'], follow: { boot: ['lariat'] }, link: .25 },
    lose: 'Ele é lento e bate como um muro. Quando abrir os braços, esquive; se pegar você, aperte qualquer ataque sem parar para se soltar.',
  },
  colgracie: {
    name: 'Gracie', title: 'Jiu-jitsu', clips: jiuClips, stance: GRS, ring: 1, hp: 3400, rate: 1.04, pal: { a: '#bfe2ff', b: '#24489a', hot: '#ffffff', style: 0 }, vs: '#1e3060', style: { freq: 1.6, stride: .36, lean: 10 },
    attacks: {
      hands: { hits: [p(.46, 7, { hand: 'L' }), p(.84, 9), fin(1.46, 14)], moves: [go(.16, .46, 1.6), go(.58, .84, 1.5), go(1.05, 1.46, 1.5)], range: [0, 6], w: [3] },
      palm: { hits: [fin(.78, 14)], moves: [go(.5, .78, 1.6, 14)], range: [0, 6], w: [1.8] },
      trip: { hits: [red(.80, 15, round(2.7), { foot: 1 })], moves: [go(.45, .72, 1.9, 10)], range: [0, 5], w: [1.6], tellAt: .2 },
      shoot: { hits: [red(.86, 0, arc(2.6, 70), { grab: 'arm' })], moves: [go(.72, .92, 1.0, 38)], range: [2.5, 14], w: [2.8], dash: 1, tellAt: .22 },
    },
    special: 'shoot', fallback: 'shoot',
    mind: { keep: [2.4, 4.0], pace: 2.7, riposte: ['shoot', 'hands'], slips: .55, charge: ['shoot'], whiff: ['shoot', 'hands'], cast: ['shoot'], far: ['shoot'], wind: ['trip', 'shoot'], corner: ['shoot'], wary: ['trip', 'shoot'], kill: ['shoot'], follow: { hands: ['shoot', 'trip'], trip: ['shoot'] }, link: .4 },
    lose: 'Não deixe que ela agarre: o mergulho é vermelho, então esquive. Se for pego, aperte qualquer ataque antes que o braço ceda.',
  },
  // the last one is not on the list. Three parts in one bar: his hands, then the red lightning, then the water.
  // tear: a blow of his that lands wrenches a ligament (coliseum.js). w: weight in each part
  colazrael: {
    name: 'Azrael', title: 'Fora da lista', clips: azraelClips, stance: AZS, ring: 2, hp: 8200, pal: { a: '#ff2a3c', b: '#4a0008', hot: '#ffd8d4', style: 3 }, vs: '#3a0208', style: { freq: 1.3, stride: .42, lean: 9 }, poise: .42,
    attacks: {
      chain: { hits: [p(.50, 8, { hand: 'L' }), p(.90, 11, { foot: 1 }), fin(1.66, 18, { foot: 1, s: arc(3.4, 110) })], moves: [go(.18, .50), go(.64, .90, 1.5), go(1.2, 1.66, 1.8)], range: [0, 6], w: [3, 2.4, 2] },
      lock: { hits: [red(.80, 14, arc(2.7, 60))], moves: [go(.62, .80, 1.3, 18)], range: [0, 5.5], w: [1.6, 1.6, 1.6], tear: 'arm', tellAt: .25 },
      shin: { hits: [p(.74, 12, { foot: 1, s: arc(2.9, 70), heavy: 1 })], moves: [go(.5, .74, 1.6, 14)], range: [0, 5], w: [1.8, 1.6, 1.4], tear: 'leg' },
      rush: { hits: [fin(.86, 18, { s: arc(3.0, 60) })], moves: [go(.72, .86, 1.7, 60)], range: [4.5, 30], w: [3, 2, 1.6], dash: 1 },
      spark: { hits: [], proj: [{ t: .86, hand: 'R' }], v: 17, range: [4, 30], w: [0, 2.6, 2] },
      skyfall: { hits: [], cues: [[.6, B => B.g.task.bolt(.95)], [1.0, B => B.g.task.bolt(.95)], [1.4, B => B.g.task.bolt(.95)]], range: [0, 30], w: [0, 1.8, 1.2] },
      nova: { hits: [red(1.12, 23, round(4.0))], rings: [{ t: 1.14, v: 10, max: 16 }], range: [0, 7], w: [0, 1.6, 1.4], tellAt: .2 },
      current: { hits: [], cues: [[.72, B => B.g.task.shock(1.25)]], range: [0, 30], w: [0, 0, 3.2] },
    },
    special: 'current', fallback: 'rush', opener: [[], ['spark', 'skyfall'], ['current']], specials: ['lock', 'shin', 'nova'],
    mind: { keep: [2.6, 4.6], pace: 2.6, riposte: ['lock', 'chain'], slips: .65, charge: ['rush', 'shin'], whiff: ['chain', 'lock'], cast: ['rush', 'spark'], far: ['rush', 'spark'], wind: ['shin', 'rush'], corner: ['chain', 'nova'], wary: ['nova', 'lock'], kill: ['lock', 'rush'], follow: { chain: ['lock'], shin: ['chain'], spark: ['rush'] }, link: .4 },
    lose: 'O agarrão vermelho e o chute baixo rompem o que tocam: não deixe pegar. Círculos vermelhos são raios, e quando a água brilhar, fique na pedra seca.',
  },
};
