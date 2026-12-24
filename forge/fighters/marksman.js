import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, lerp, DEG, smooth, T, avatar, ADULT, min, max, abs, skull, hairFit, cap, HC } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js';
// The Marksman of Appel-Kai: a long closed coat in slate, a shoulder cape, a soft cap pulled low, a scarf of rust. Somebody else looks out of his eyes: they are black from lid to lid.
export default () => {
  const A = avatar({ ...ADULT, build: .62, headK: .92, neckK: 1.1, wide: .040, armL: 1.17, hand: 1.12 }), { ny, sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#d8b9a4', hair = '#1d1a20', scarf = '#8a3c30', cloth = '#2c2e3a';
  skull(b, A, hair, skin);
  const C = { ...blacks('#4a5066', .026), lining: '#262430', trim: '#59607a', belt: '#3a2a22', crest: '#59607a' };
  const coat = hunter(b, A, C, skin, { seed: 17, sleeve: 'long', open: null, collar: 'turned', gap: 30, mantle: .165, belt: .99, piping: 0, skirt: { front: 4, lap: 10, back: 172, len: .62, flare: .14, tail: () => 0, rag: .02 } });
  { const n = 30, pts = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return new THREE.Vector3(Math.sin(a) * .112, ny + .012 - .020 * Math.max(0, Math.cos(a)), Math.cos(a) * .096 + .008); }); b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, .030, 8, true), 'chest', scarf, 0); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.730);
    const g = new THREE.SphereGeometry(1, 34, 14, 0, 6.2832, 0, 1.55); g.scale(.160, .080, .176); b.geo(g, 'head', cloth, 5, T(0, 1.742, -.006, .10)); const v = new THREE.CylinderGeometry(1, 1, .08, 26, 1, false, -1.05, 2.1); v.scale(.134, .12, .104); b.geo(v, 'head', '#15151b', 5, T(0, 1.730, .094, .30));
  });
  // cartridges on a bandolier over the long coat, a case at the back
  { const D = dress(b, A); D.strap('#4a3022', { dir: 1, y: 1.18, off: .046, buckle: '#8d8a86' }); for (let i = -3; i <= 3; i++) { const x = i * .03, y = 1.18 + x * 1.12; b.geo(new THREE.CylinderGeometry(.008, .008, .040, 8), 'mid', '#c9a24a', 4, T(x, y, D.surf(x, y) + .062, 0, 0, -.84)); } D.pouch('#3a2c26', '#241a16', { x: -.17, off: .085 }); }
  return { id: 'marksman', A, b, scale: 1.05, lift: .07, sho: sx + .01, weapon: 'baton', face: { skin, blush: '#b89490', lash: '#0c0a10', brow: hair, sclera: '#0a090d', scleraShade: '#050406', eye: { col: '#141019', dark: '#050406', light: '#3a2430' }, iris: .9, inkCol: '#1a1620' }, cloth: coat.cloth, folds: coat.folds };
};
