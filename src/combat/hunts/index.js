// The Hunts: one battle with a camp in the middle and six cases round it. This file is what the rest of the game sees: the entries of BOSSES (bosses.js), their colours, and where each sheet of the mural leads.
import { PAL } from '../../vfx/vfx.js'; import { TUNE } from '../tuning.js'; import { Hunt } from './base.js'; import { Camp } from './camp.js'; import { creature, stills, BODY } from './kit.js'; import { bossClips } from '../../anim/bossClips.js';
import { HudsonWoods, WENDIGO_ATTACKS, SERPENT_ATTACKS } from './hudson.js'; import { Serpent } from '../../characters/hunts/serpent.js';
Object.assign(PAL, {
  hunts: { a: '#ffd27a', b: '#6a4a1a', hot: '#fff4d8', style: 2 }, wendigo: { a: '#ff5a3a', b: '#3a140c', hot: '#ffd8c0', style: 1 }, serpent: { a: '#6fe0c8', b: '#0c3a44', hot: '#eafffa', style: 2 }, horseman: { a: '#ff7a2a', b: '#4a1204', hot: '#ffe0b0', style: 1 }, wendling: { a: '#ff5a3a', b: '#3a140c', hot: '#ffd8c0', style: 1 },
});
/** where each case starts: the leg handed to Game.shift() */
export const ROUTES = { hudson: { boss: 'wendigo', arena: 'hudson', task: HudsonWoods } };
Camp.prototype.routes = ROUTES; Hunt.prototype.campTask = Camp;
export const HUNTS = {
  hunts: { ...creature({ name: 'The Hunts', attacks: {}, arena: 'camp', title: 'The Hunts' }), spared: 0, fig: 'dummy', task: Camp, then: ['wendigo', 'wendling', 'serpent', 'horseman'], legs: ['hudson'] },
  wendigo: creature({ name: 'Wendigo', attacks: WENDIGO_ATTACKS, clips: { ...bossClips, yield: bossClips.die, rake: bossClips.jab3, pierce: bossClips.lunge, howl: bossClips.dial || bossClips.slam }, fallback: 'pierce', special: 'howl', big: 0, arena: 'hudson', eye: 2.2, wide: 1.4, aura: [.5, .12, .06], lose: ['It eats tonight', ['The strike for the ribs cannot be parried. Dodge it, with a dead tree behind you.', 'Cut its young down quickly: they come in while it has you busy.', 'Demons hate salt, and the seal 封 holds them.']] }, { hp: TUNE.hunts.wendigo.hp }),
  serpent: creature({ name: 'Serpent of the Hudson', attacks: SERPENT_ATTACKS, clips: stills({ bite: 1.8, twin: 2.4, wave: 2.3, coil: 2.6, spit: 2.6, dive: 2.6 }), figure: () => new Serpent(), own: BODY, focus: [.5, .35], fallback: 'bite', special: 'dive', spared: 0, arena: 'hudson', eye: 2.1, wide: 1.6, lose: ['The river keeps you', ['Parry the bite when it glints. Roll through the wave as it reaches you.', 'When the red circle closes round you, get out: it is coiling.', 'You do not have to kill it. Break the three posts of the mill.']] }, { hp: TUNE.hunts.serpent.hp }),
};
