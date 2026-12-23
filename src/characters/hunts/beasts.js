// Four-legged and small things: the horse of the Horseman, the Squonk, the buffalo of Minnesota.
import { Creature, S } from './creature.js'; import { V, clamp, lerp, damp, smooth, TAU } from '../../core/math.js';
export class Horse extends Creature {
  constructor(coat = '#1c1a22', mane = '#0c0a10', eye = '#ff5a1a') {
    super(); const B = this.tor = this.joint(this.body, 0, 1.18, 0);
    this.part([S.ball(coat, .42, 0, 0, -.42, .95, 1, 1.15), S.ball(coat, .40, 0, .02, .36, .9, 1.05, 1.1), S.rod(coat, [0, 0, -.45], [0, .02, .4], .36, .35, 5, 12), S.rod(coat, [0, .08, .5], [0, .62, .92], .22, .13, 5, 10), S.ball('#2a1c16', .26, 0, .34, -.02, 1, .35, 1.25), S.box('#6e1420', .72, .04, .62, 0, .3, -.02), ...[0, 1, 2, 3, 4, 5, 6].map(i => S.cone(mane, [0, .2 + i * .085, .55 + i * .06], [0, .34 + i * .07, .28 + i * .06], .07, 5, 5))], B);
    const H = this.head = this.joint(B, 0, .66, .96); this.part([S.rod(coat, [0, .02, -.04], [0, -.2, .42], .15, .085, 5, 10), S.ball(coat, .1, 0, -.21, .42, 1, .9, 1.1), S.cone(coat, [.08, .1, -.05], [.11, .28, -.1], .05), S.cone(coat, [-.08, .1, -.05], [-.11, .28, -.1], .05), S.ball(eye, .032, .12, -.02, .1, 1, 1, 1, 7), S.ball(eye, .032, -.12, -.02, .1, 1, 1, 1, 7), S.rod(mane, [0, .12, -.02], [0, -.02, .2], .05, .01)], H);
    this.tail = this.joint(B, 0, .12, -.86); this.part([S.rod(mane, [0, 0, 0], [0, -.18, -.34], .08, .1), S.rod(mane, [0, -.18, -.34], [0, -.72, -.46], .1, .01)], this.tail);
    this.legs = [[.24, .5], [-.24, .5], [.24, -.55], [-.24, -.55]].map(([x, z]) => { const L = this.joint(B, x, -.12, z); this.part([S.rod(coat, [0, 0, 0], [0, -.5, 0], .14, .065)], L); const K = this.joint(L, 0, -.5, 0); this.part([S.rod(coat, [0, 0, 0], [0, -.46, 0], .065, .05), S.rod('#0c0a10', [0, -.44, 0], [0, -.56, .03], .07, .09)], K); return { L, K }; });
    this.point('seat', B, 0, .42, -.02); this.point('head', H); this.point('chest', B); this.gallop = 0;
  }
  animate() { const t = this.t * 13.5, g = this.gallop; this.legs.forEach(({ L, K }, i) => { const front = i < 2, a = t + (front ? 0 : 2.6) + (i % 2) * .7; L.rotation.x = Math.sin(a) * .85 * g; K.rotation.x = Math.max(0, front ? Math.sin(a + 1.9) : -Math.sin(a + 1.2)) * (front ? 1.4 : -1.2) * g; }); this.tor.position.y = 1.18 + Math.abs(Math.sin(t * .5 + .6)) * .14 * g; this.tor.rotation.x = Math.sin(t + 1) * .07 * g; this.head.rotation.x = Math.sin(t) * .12 * g; this.tail.rotation.x = .2 + Math.sin(t) * .18 * g; }
}
