// The photographed surfaces of the scenery (world/tex, made by tools/textures.py). Until they arrive uTexOn is 0.
import * as THREE from 'three';
import { TUNE } from '../combat/tuning.js';
const PAINTED = ['grass', 'dirt', 'rock', 'bark', 'wood', 'blocks', 'tiles']; // world/tex/p, tools/textures_paint.py
export const TEX = { uTexOn: { value: 0 } };
const FILES = { uTGrass: 'grass', uNGrass: 'grass_n', uTDirt: 'dirt', uNDirt: 'dirt_n', uTRock: 'rock', uNRock: 'rock_n', uTBark: 'bark', uNBark: 'bark_n', uTWood: 'wood', uNWood: 'wood_n', uTBlocks: 'blocks', uNBlocks: 'blocks_n', uTTiles: 'tiles', uNTiles: 'tiles_n', uCards: 'cards', uCloudT: 'clouds', uStarsT: 'stars', uMoonT: 'moon' };
let left = Object.keys(FILES).length;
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
