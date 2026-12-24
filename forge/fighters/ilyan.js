import { THREE, Builder, prof, lerp, DEG, smooth, T, avatar, ADULT, min, max, abs, skull, hairFit, cap, HC } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { lay } from '../kit/hair.js';
// Ilyan, the marksman once he is free (marksman.js with his own eyes, bareheaded and with nothing in his hands). Only seen at the end of Appel-Kai.
export default () => {
  const A = avatar({ ...ADULT, build: .62, headK: .92, neckK: 1.1, wide: .040, armL: 1.17, hand: 1.12 }), { ny, sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#d8b9a4', hair = '#1d1a20', scarf = '#8a3c30', cloth = '#2c2e3a';
  skull(b, A, hair, skin);
  const C = { ...blacks('#4a5066', .026), lining: '#262430', trim: '#59607a', belt: '#3a2a22', crest: '#59607a' };
  const coat = hunter(b, A, C, skin, { seed: 17, sleeve: 'long', open: null, collar: 'turned', gap: 30, mantle: .165, belt: .99, piping: 0, skirt: { front: 4, lap: 10, back: 172, len: .62, flare: .14, tail: () => 0, rag: .02 } });
  { const n = 30, pts = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return new THREE.Vector3(Math.sin(a) * .112, ny + .012 - .020 * Math.max(0, Math.cos(a)), Math.cos(a) * .096 + .008); }); b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, .030, 8, true), 'chest', scarf, 0); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.742); lay(b, hair, '#3a323c', [[92, 14, 44, .034, .34, .004], [112, 12, 38, .034, .34, .002], [68, 12, 48, .038, .34, .010]], { seed: 9, k: 1.08, brow: .52, side: -.4 });
  });
  return { id: 'ilyan', A, b, scale: 1.05, lift: .07, sho: sx + .01, weapon: null, face: { skin, blush: '#b89490', lash: '#0c0a10', brow: hair, eye: { col: '#8a6a44', dark: '#3a2a1c', light: '#d8b078' }, iris: .95 }, cloth: coat.cloth, folds: coat.folds };
};
