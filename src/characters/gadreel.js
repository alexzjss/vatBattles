// PROVISIONAL body of Gadreel until his own model is forged: the blond swordsman's mesh, on its own instance and smaller, with the dagger Azazel gave him. To be replaced by forge/fighters/gadreel.js.
import { Fighter, loadFighter } from './fighter.js';
/** he is a head shorter than anybody who fights him */
const X_SMALL = .86;
let live;
export async function gadreelFigure() { const D = await loadFighter('bruce'); if (!live) { live = new Fighter({ ...D, x: { ...D.x, scale: D.x.scale * X_SMALL } }); live.group.visible = false; live.arm('gadreelblade'); } return live; }
