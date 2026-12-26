// The photographed surfaces of the scenery (world/tex, made by tools/textures.py). Until they arrive uTexOn is 0.
import * as THREE from 'three';
import { TUNE } from '../combat/tuning.js';
const PAINTED = ['grass', 'dirt', 'rock', 'bark', 'wood', 'blocks', 'tiles']; // world/tex/p, tools/textures_paint.py
export const TEX = { uTexOn: { value: 0 } };
/** the surfaces of what is solid, one sheet over the other in two stacks (colour, relief): one texture unit each, however many there are. The order is that of the numbers in cel.js (PHOTOS). From plaster on they are drawn: tools/textures_draw.py */
export const SHEETS = ['grass', 'dirt', 'rock', 'bark', 'wood', 'blocks', 'tiles', 'plaster', 'brick', 'cobble', 'thatch', 'strata', 'sand', 'shingle', 'moss'];
function stack(size, colour) { const t = new THREE.DataArrayTexture(new Uint8Array(size * size * 4 * SHEETS.length), size, size, SHEETS.length); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; }
const HAND = typeof document !== 'undefined', NONE = () => new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1); TEX.uTA = { value: NONE() }; TEX.uNA = { value: NONE() };
const FILES = { uTRock: 'rock', uTBark: 'bark', uCards: 'cards', uCloudT: 'clouds', uStarsT: 'stars', uMoonT: 'moon' };
let left = Object.keys(FILES).length + (HAND ? 1 : 0);
if (HAND) { // each picture is drawn on a small canvas and its bytes put in their place in the stack; both go up together when the last is in
  const A = stack(1024, true), N = stack(512, false), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let wait = SHEETS.length * 2;
  const lay = (t, s, i, im) => { cv.width = cv.height = s; cx.translate(0, s); cx.scale(1, -1); cx.drawImage(im, 0, 0, s, s); t.image.data.set(cx.getImageData(0, 0, s, s).data, i * s * s * 4); }; // turned over, as every other texture is
  SHEETS.forEach((f, i) => { for (const [t, s, e] of [[A, 1024, ''], [N, 512, '_n']]) { const im = new Image(); im.onload = im.onerror = ev => { if (ev.type === 'load') lay(t, s, i, im); if (--wait) return; for (const q of [A, N]) { q.needsUpdate = true; q.onUpdate = () => { q.image.data = null; q.onUpdate = null; }; } TEX.uTA.value = A; TEX.uNA.value = N; if (!--left) TEX.uTexOn.value = 1; }; im.src = `world/tex/${TUNE.look.scene || i >= PAINTED.length ? 'p/' : ''}${f}${e}.webp`; } });
}
for (const [u, f] of Object.entries(FILES)) {
  const t = typeof document === 'undefined' ? new THREE.Texture() : new THREE.TextureLoader().load(`world/tex/${TUNE.look.scene && PAINTED.includes(f.replace('_n', '')) ? 'p/' : ''}${f}.webp`, () => { if (!--left) TEX.uTexOn.value = 1; });
  if (!f.endsWith('_n') && f !== 'clouds') t.colorSpace = THREE.SRGBColorSpace;
  if (f !== 'cards' && f !== 'moon') t.wrapS = THREE.RepeatWrapping;
  if (!['cards', 'moon', 'clouds', 'stars'].includes(f)) t.wrapT = THREE.RepeatWrapping;
  if (f === 'clouds' || f === 'stars') { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  t.anisotropy = 8; TEX[u] = { value: t };
}
/** The surfaces of the fighters (tools/skins.py), fetched only once someone asks for them. Until they arrive uPOn is 0. */
for (const u of ['uPCloth', 'uPLeather', 'uPMetal', 'uPSkin', 'uPHair']) TEX[u] = { value: new THREE.Texture() };
TEX.uPOn = { value: 0 }; let asked = false;
export function loadSkins() {
  if (asked || typeof document === 'undefined') return; asked = true; let n = 5;
  for (const [u, f] of [['uPCloth', 'cloth'], ['uPLeather', 'leather'], ['uPMetal', 'metal'], ['uPSkin', 'skin'], ['uPHair', 'hair']]) {
    const t = new THREE.TextureLoader().load(`world/tex/c_${f}.webp`, () => { if (!--n) TEX.uPOn.value = 1; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEX[u].value = t;
  }
}
/** a region of the card sheet, in texture coordinates: [u0, v0, u1, v1] */
const at = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1536, (x + w) / 1024, 1 - y / 1536];
export const CARD = { pine: at(0, 0, 1024, 512), tuft: at(0, 512, 512, 512), gold: at(512, 512, 512, 512), green: at(0, 1024, 512, 512) };
