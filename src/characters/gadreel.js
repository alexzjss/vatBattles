// Gadreel's figure: the model of the forge (forge/fighters/gadreel.js) with the dagger Azazel gave him in his hand.
import { Fighter, loadFighter } from './fighter.js';
let live;
export async function gadreelFigure() { const D = await loadFighter('gadreel'); if (!live) { live = new Fighter(D); live.group.visible = false; live.arm('gadreelblade'); } return live; }
