// The Frontier (chapter `frontier`): the bridge of the judge (rhadamanthus.js), then the castle of the wind. Entries in the format of bosses.js, which lays them into BOSSES.
import { NEUTRAL } from '../anim/pose.js'; import { PAL } from '../vfx/vfx.js'; import { TUNE } from './tuning.js'; import { JUDGE, JUDGE_ATTACKS, Judgement } from './rhadamanthus.js'; import { judgeFigure } from '../characters/judge.js';
PAL.rhadamanthus = PAL.judge = { a: '#a45cff', b: '#2a1060', hot: '#eee0ff', style: 3 };
/** the dummy stance of a body that has no clips */
const DS = { ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] };
export const FRONTIER = {
  rhadamanthus: {
    battle: 1, part: 1, name: 'Rhadamanthus', focus: [.5, .3], figure: judgeFigure, own: JUDGE, big: 3, then: ['cronos', 'omega', 'trovao', 'shinkai', 'thomas', 'mikhail'], task: Judgement, goal: 'Be let through', attacks: JUDGE_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.judge, opener: [[], ['echoes', 'slam'], ['bird', 'verdict']], special: 'echoes', fallback: 'slam', aura: [1.0, .3, 1.6], warm: '#cbb0ff', eye: 9, arena: 'pass',
    title: 'The Frontier', vs: '#2a1060', phases: [['He judges at the gates', 'Rhadamanthus'], ['The bridge is condemned', 'The Dead He Keeps'], ['Final sentence', 'The Black Thunderbird']], win: ['', ''], lose: ['Sentenced', ['Strike what he leaves on the stone: a hand, and his head when his guard breaks.', 'Gold can be parried, spirits included. Red circles and red lines cannot.', 'Shaking slabs are about to fall. The bird crosses in a line: step out of it, or parry it when it dives at you.']],
  },
};
