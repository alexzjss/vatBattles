// 307, Gadreel the ally: a version of the Gadreel already forged (the same boy, the same clothes). What changes: the long sword on his back, hilt over the
// right shoulder, and the broad strap that carries it. No halo: he fights on their side.
import gadreel from './gadreel.js'; import { dress } from '../kit/dress.js'; import { backSword } from '../kit/l3a.js';
export default () => {
  const F = gadreel(), { A, b } = F, D = dress(b, A);
  backSword(b, A, { side: -1, z: -.185, len: .95, w: .050 });
  D.strap('#6a2a22', { dir: -1, y: 1.23, w: .028, off: .056, buckle: '#c9a04a' });
  return { ...F, id: 'gadreelaliado', weapon: null };
};
