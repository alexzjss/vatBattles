// The ink a voice is underlined with, shared by the scenes (scene.js) and by the lines said in the middle of a fight (ui/hud.js).
import { brush } from '../ui/ink.js'; import { HEROES } from '../combat/tuning.js';
const TINT = { shinkai: '#d98b3a', thomas: '#7fa85c', mikhail: '#6f9fd0', azazel: '#a8362c', mamon: '#a8362c', azrael: '#d9d2c2', alfa: '#d9d2c2', trovao: '#d8c27a', duque: '#b9a4cf', kaizerluz: '#e2a83c', orion: '#9a6cff' };
/** by id or by the name shown */
export const tintOf = q => TINT[q] || TINT[Object.keys(HEROES).find(k => HEROES[k].name === q)] || TINT[{ 'Azazel': 'azazel', 'Mamon': 'mamon', 'Azrael': 'azrael', 'Duque': 'duque' }[q]] || '#cdbfa8';
/** a dry brush across the canvas, the game's own stroke */
export function stroke(cv, color, width, y, seed, alpha) {
  const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height; if (!w || !h) return; if (cv.width !== Math.round(w * d)) { cv.width = w * d; cv.height = h * d; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  brush(c, u => [4 + u * (w - 8), h * y + Math.sin(u * 3.1 + seed) * 1.5, 0, 1], 0, 1, width, color, seed, alpha, width > 30 ? 60 : 12);
}
const made = new Map();
/** the stroke under a name, as a picture a stylesheet can lay */
export function underline(who) {
  const color = tintOf(who); if (!made.has(color)) { const cv = document.createElement('canvas'); cv.width = 420; cv.height = 14; const c = cv.getContext('2d'); brush(c, u => [4 + u * 412, 7 + Math.sin(u * 3.1) * 1.5, 0, 1], 0, 1, 7, color, 5, .95, 12); made.set(color, `url(${cv.toDataURL()})`); }
  return made.get(color);
}
