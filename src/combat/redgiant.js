// The Red Giant (chapter `giant`): the entries of the battle, laid into BOSSES by bosses.js. So far only the way there (roads/redway.js, redroad.js): the chapter gets this foe in campaign.js once the battle is whole.
import { guardianClips, GS } from '../anim/guardianClips.js'; import { PAL } from '../vfx/vfx.js';
PAL.redgiant = { a: '#ff5a3a', b: '#6a0a10', hot: '#ffe0b0', style: 3 };
/** stands in for the fight in the coliseum until it is built: the walk ends on a card */
export class Coliseum {
  constructor(g) { this.g = g; this.solo = this.hush = true; }
  step() { const g = this.g; g.boss.gone = true; if (!g.over) { g.over = 'exit'; g.endT = 0; } }
  won() { } hit() { } frame() { return true; } next() { return null; }
  card() { return { title: 'End of stage 1', line: 'The giant waits in the coliseum. The fight comes next.' }; }
}
export const REDGIANT = {
  redgiant: {
    // fig: borrowed until the giant is forged
    battle: 1, part: 1, cold: 1, name: 'The Red Giant', fig: 'guardian', focus: [.46, .38], big: 1.7, task: Coliseum, attacks: {}, clips: guardianClips, stance: GS, style: { freq: .74, stride: .46, lean: 6 }, tune: {}, opener: [[]], aura: [0, 0, 0], warm: '#ff9a6a', eye: 3.3, wide: 2.8, arena: 'redcoliseum',
    title: 'The Red Giant', vs: '#6a120c', phases: [['A red world', 'The Coliseum']], win: ['', ''], lose: ['The sand takes you', ['']],
  },
};
