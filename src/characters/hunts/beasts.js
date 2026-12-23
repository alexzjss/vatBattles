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

/** the Squonk: warts, skin two sizes too big and eyes that never stop. It wants to be left alone */
export class Squonk extends Creature {
  constructor() {
    super({ out: .010 }); this.body.scale.setScalar(1.3); const c = '#8d8a78', d = '#6a6458', p = '#a9a08a'; const B = this.tor = this.joint(this.body, 0, .5, 0);
    this.part([S.ball(c, .46, 0, 0, 0, 1.05, .85, 1.15, 1), S.ball(p, .34, 0, -.12, .2, 1, .8, 1, 1), ...[0, 1, 2, 3].map(i => S.ball(i % 2 ? d : c, .30 - i * .02, 0, .12 - i * .13, -.12 - i * .1, 1.7 - i * .12, .26, 1.3, 1)), ...Array.from({ length: 22 }, (_, i) => S.ball(i % 3 ? d : '#59523f', .03 + (i % 4) * .012, Math.sin(i * 2.4) * .4 * (.6 + (i % 5) * .1), Math.cos(i * 1.7) * .3 + .05, -Math.abs(Math.cos(i * 2.4)) * .42 - .05, 1, 1, 1, 1, 6))], B);
    const H = this.head = this.joint(B, 0, .2, .42); this.part([S.ball(c, .25, 0, 0, 0, 1.15, .9, .95, 1), S.ball(d, .12, 0, -.08, .2, 1.2, .8, .9, 1), ...[-1, 1].flatMap(s => [S.ball('#e8f2ff', .085, s * .11, .05, .19, 1, 1.15, .8, 8), S.ball('#24384c', .05, s * .11, .03, .25, 1, 1.2, .5, 7), S.ball(d, .1, s * .11, .13, .19, 1.15, .42, .9, 1), S.ball(p, .09, s * .25, -.02, -.02, .35, 1.5, 1, 1), S.ball('#8fd0ff', .02, s * .12, -.09, .25, 1, 2.6, 1, 7)])], H);
    this.legs = [[.24, .2], [-.24, .2], [.24, -.24], [-.24, -.24]].map(([x, z]) => { const L = this.joint(this.body, x, .26, z); this.part([S.rod(d, [0, 0, 0], [0, -.2, .02], .09, .06, 1), S.ball(d, .08, 0, -.22, .05, 1, .5, 1.4, 1)], L); return L; });
    this.point('head', H); this.point('chest', B); this.walk = 0;
  }
  animate() { const t = this.t, w = this.walk; this.tor.position.y = .5 + Math.sin(t * 3.2) * .02 + Math.abs(Math.sin(t * 11)) * .09 * w; this.tor.scale.y = 1 + Math.sin(t * 3.2) * .03; this.head.rotation.x = .25 + Math.sin(t * 1.6) * .08 - w * .2; this.legs.forEach((L, i) => L.rotation.x = Math.sin(t * 13 + (i % 3 ? 3.14 : 0)) * .7 * w); }
}

/** a tadpole grown on blood: a black head with a mouth, and a tail that never stops */
export class Tadpole extends Creature {
  constructor() {
    super({ out: .008 }); const c = '#20242a', B = this.tor = this.joint(this.body, 0, .42, 0); this.part([S.ball(c, .24, 0, 0, .05, 1, .92, 1.2, 1), S.ball('#6e1a20', .15, 0, -.08, .14, 1.1, .7, 1.1, 1), S.ball('#e8d84a', .055, .13, .09, .24, 1, 1, 1, 7), S.ball('#e8d84a', .055, -.13, .09, .24, 1, 1, 1, 7), S.rod(c, [.16, -.14, .02], [.3, -.42, .14], .05, .03, 1), S.rod(c, [-.16, -.14, .02], [-.3, -.42, .14], .05, .03, 1)], B);
    this.tail = []; let par = B; for (let i = 0; i < 3; i++) { const o = this.joint(par, 0, 0, -.22); this.part([S.rod('#2a3038', [0, 0, 0], [0, 0, -.22], .09 - i * .025, .065 - i * .025, 1), S.box('#3a4650', .015, .2 - i * .04, .22, 0, 0, -.11)], o); this.tail.push(o); par = o; }
    this.point('head', B, 0, 0, .25); this.point('chest', B);
  }
  animate() { const t = this.t * 13; this.tail.forEach((o, i) => o.rotation.y = Math.sin(t - i * 1.2) * .5); this.tor.position.y = .42 + Math.abs(Math.sin(t * .5)) * .1; }
}

export class Bison extends Creature {
  constructor() {
    super(); const c = '#4a3226', d = '#241712', B = this.tor = this.joint(this.body, 0, 1.05, 0);
    this.part([S.ball(c, .5, 0, 0, -.45, .95, .95, 1.3, 1), S.ball(d, .68, 0, .22, .32, .95, 1.05, 1.05, 3), S.ball(d, .4, 0, .58, .18, .9, .8, 1.2, 3), S.rod(c, [0, -.02, -1.0], [0, -.34, -1.22], .06, .02)], B);
    const H = this.head = this.joint(B, 0, -.02, .98); this.part([S.ball(d, .36, 0, 0, .1, .95, 1.0, 1.05, 3), S.ball(c, .22, 0, -.16, .34, 1.05, .8, 1, 1), S.ball(d, .2, 0, -.34, .24, .8, 1.3, .7, 3), ...[-1, 1].flatMap(s => [S.rod('#d8ccb0', [s * .26, .16, .12], [s * .5, .24, .14], .07, .05), S.cone('#d8ccb0', [s * .5, .24, .14], [s * .52, .48, .2], .05), S.ball('#ff6a2a', .035, s * .2, .02, .4, 1, 1, 1, 7)])], H);
    this.legs = [[.34, .36], [-.34, .36], [.28, -.72], [-.28, -.72]].map(([x, z]) => { const L = this.joint(B, x, -.3, z); this.part([S.rod(c, [0, .1, 0], [0, -.42, 0], .16, .09), S.rod(d, [0, -.4, 0], [0, -.74, .02], .08, .065), S.ball('#141010', .09, 0, -.74, .04, 1, .7, 1.2)], L); return L; });
    this.point('head', H); this.point('chest', B); this.gallop = 1; this.seed = Math.random() * 6;
  }
  animate() { const t = this.t * 12 + this.seed; this.legs.forEach((L, i) => L.rotation.x = Math.sin(t + (i < 2 ? 0 : 2.4) + (i % 2) * .6) * .7 * this.gallop); this.tor.position.y = 1.05 + Math.abs(Math.sin(t * .5)) * .14 * this.gallop; this.tor.rotation.x = Math.sin(t + 1) * .08 * this.gallop; this.head.rotation.x = .25 + Math.sin(t) * .1; }
}
/** a rider of the Shogun's troop: lacquer, a horned helmet, a long blade held out, and nothing at all behind the mask */
export class Rider extends Horse {
  constructor() {
    super('#2a2028', '#100c10', '#ff2a2a'); const R = this.man = this.joint(this.tor, 0, .42, -.02), red = '#7a141c', k = '#16141a', g = '#c9a24e', st = '#c9ced8';
    this.part([S.box(red, .46, .52, .3, 0, .34, 0), ...[0, 1, 2].map(i => S.box(k, .5, .05, .34, 0, .2 + i * .13, 0)), ...[-1, 1].flatMap(s => [S.box(red, .24, .3, .1, s * .34, .46, 0, 0, 0, s * .5), S.rod(k, [s * .24, .5, 0], [s * .34, .18, .16], .07, .05), S.rod(k, [s * .18, .06, 0], [s * .42, -.3, .22], .11, .08), S.rod(k, [s * .42, -.3, .22], [s * .44, -.64, .1], .08, .06)]), S.ball('#0a080c', .14, 0, .76, .02), S.ball(k, .19, 0, .84, 0, 1, .7, 1.05), S.box(k, .46, .05, .42, 0, .76, -.06, -.25), S.rod(g, [.04, .9, .16], [.24, 1.16, .2], .03, .006), S.rod(g, [-.04, .9, .16], [-.24, 1.16, .2], .03, .006), S.ball('#ff2a2a', .025, .05, .78, .14, 1, 1, 1, 7), S.ball('#ff2a2a', .025, -.05, .78, .14, 1, 1, 1, 7), S.rod(k, [-.34, .18, .16], [-.55, .24, .4], .03, .03), S.rod(st, [-.55, .24, .4], [-1.0, .42, 1.3], .035, .008, 4), S.rod(k, [.1, .5, -.18], [.1, 1.5, -.3], .02, .02), S.box(red, .02, .46, .3, .1, 1.3, -.42)], R);
  }
}
