// Where each chapter of the campaign is begun on foot. The ten from the Prologue to 2.3 have places built for them (story.js); the others begin
// beside the stone of their place in the atlas. Those told in other realms, or with no place of their own, are given one here.
import { PLACES, placeOf } from './globe.js';
import { CAPITULOS, playable } from '../../campaign.js';
export const ELSEWHERE = { vanagard: 'N-13', yggdrasil: 'N-06', babel: 'T-07', hades: 'M-10', cinzeiro: 'M-10', deuses: 'V-N10', estrela: 'V-N13', dragons: 'N-22', eclipse: 'M-06', cell: 'A-15', gadreel: 'A-11', giant: 'M-17', shadow: 'N-02' };
/** the two that are begun at the bunker, under the old land (combat/wild/task.js puts them there) */
const BUNKER = ['door', 'ouroboros'];
/** { id: { x, z, built } } for every chapter that can be fought */
export const CHAPTER_SPOTS = (() => {
  const out = {}, used = {};
  for (const c of CAPITULOS) {
    if (!playable(c) || c.tutorial || c.abre) continue;
    const built = PLACES.find(p => p.story?.chapter === c.id); if (built) { out[c.id] = { x: built.x + built.story.start[0], z: built.z + built.story.start[1], built: 1 }; continue; }
    const code = ELSEWHERE[c.id] || [].concat(c.local || [])[0], p = code && placeOf(code); if (!p) continue;
    const i = used[code] = (used[code] ?? -1) + 1, side = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 7; // chapters that share a place stand side by side
    out[c.id] = p.great ? { x: p.x + p.great.mark[0] + 5 + side, z: p.z + p.great.mark[1] } : { x: p.x + 5 + side, z: p.z + 14 };
  }
  return out;
})();
export const atBunker = id => BUNKER.includes(id);
