// What the items of Act III add to the kit of Act II: a thing worn on a forearm, which follows elbow and wrist.
// Worn space: origin at the wrist, +y towards the fingers, +z the back of the hand, x across it.
import * as THREE from 'three'; import { Peca } from '../ato2/kit.js'; import { BI } from '../rig.js'; import { V } from '../../core/math.js';
export { T, cyl, box, ball, torus, bar, plate, loft, build, solid, Peca, palm } from '../ato2/kit.js';

export class Vestido extends Peca {
  /** strap it on the forearm: s is 'R' or 'L'. A closed fist stays under it, the fighter's own weapon stays where it was */
  vestir(fig, s = 'R') { this.soltar(); this.hand = { fig, mode: 'arm', s }; return this; }
  update(dt) {
    const h = this.hand; if (!h || h.mode !== 'arm') return super.update(dt);
    this.t += dt; this.tick?.(dt); const { rig } = h.fig, ha = rig.p[BI['ha' + h.s]], Y = V().subVectors(ha, rig.p[BI['fo' + h.s]]).normalize(), Z = V(0, 1, 0).applyQuaternion(rig.q[BI['ha' + h.s]]);
    Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const m = this.group.matrix.makeBasis(V().crossVectors(Y, Z), Y, Z).setPosition(ha); m.premultiply(rig.root); this.group.matrixAutoUpdate = false; this.group.matrixWorldNeedsUpdate = true;
  }
}
