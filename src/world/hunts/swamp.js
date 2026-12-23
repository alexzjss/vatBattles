// The swamp of the Frogman: houses on stilts, dead cypresses, reeds, and four old decks standing out of black water. Electricity runs in that water; on the planks it cannot reach.
import { Wild, piece, cyl, ball, cone, bar, box, THREE, V, rng, TAU, ADD } from './wild.js'; import { water } from './hudson.js';
export const DECKS = [[0, 0, 3.1], [-7.4, -4.6, 2.7], [7.6, -3.8, 2.7], [-.6, 8.6, 2.6]];
export const dry = p => DECKS.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r);
export class Swamp extends Wild {
  make(scene) {
    this.R = 13.5; this.camR = 17; this.dust = '#4a5a48'; const R = rng(41), put = (...g) => this.put(...g), WOOD = '#6e5438', DARK = '#3e2e20';
    this.floor('#1c2a22', 2, 90, -.06); this.flush(); this.wet = water(scene, 0, 0, 56, 56, [.17, .30, .24], [.07, .14, .12], .12, .015);
    for (const [x, z, r] of DECKS) { put(cyl(DARK, r + .08, r + .08, .1, x, -.06, z, 0, 18)); for (let i = -Math.floor(r / .42); i <= Math.floor(r / .42); i++) { const u = i * .42, w = Math.sqrt(Math.max(0, r * r - u * u)) * 2; if (w > .6) put(box(.38, .05, w, x + u, .04, z, i % 2 ? WOOD : '#7a6040', 0)); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(cyl(DARK, .13, .11, .34, x + Math.sin(a) * (r - .02), -.1, z + Math.cos(a) * (r - .02), 0, 7)); } }
    // the stilt houses round about, their windows still lit
    for (const [x, z, a, w] of [[-13, -15, .5, 5], [1, -19, 0, 6.4], [14.5, -13, -.7, 4.6], [-19, 2, 1.45, 5.2], [19, 4, -1.5, 5.4], [-12, 17, 2.5, 4.4], [12, 18, -2.5, 5]]) { const c = Math.cos(a), s = Math.sin(a), at = (dx, y, dz) => [x + dx * c + dz * s, y, z - dx * s + dz * c]; for (const dx of [-w / 2 + .3, w / 2 - .3]) for (const dz of [-1.4, 1.4]) { const [px, , pz] = at(dx, 0, dz); put(cyl(DARK, .16, .13, 2.4, px, -.1, pz, 0, 7)); } const b = (bw, h, d, dx, y, dz, col, m = 0, rz = 0) => { const [px, py, pz] = at(dx, y, dz); put(box(bw, h, d, px, py, pz, col, m, a, rz)); }; b(w + .8, .18, 3.8, 0, 2.3, 0, DARK); b(w, 2.5, 3, 0, 3.65, 0, ['#5a4a3a', '#4a5250', '#5c5044'][Math.abs(x | 0) % 3]); b(w + .7, .16, 2.4, 0, 5.4, -.8, '#2a2422', 0); b(w + .7, .16, 2.4, 0, 5.4, .8, '#2a2422', 0); for (const dx of [-w * .28, w * .22]) b(.7, .9, .08, dx, 3.8, 1.52, R() < .7 ? '#ffc76e' : '#141418', R() < .7 ? 7 : 2); b(.8, 1.7, .08, w * .02, 3.2, 1.52, '#1a120c', 2); for (let i = 0; i < 8; i++) b(.5, .06, .1, -.3, i * .32, 1.75 + (8 - i) * .08, WOOD); }
    // cypresses with hanging moss, reeds, lily pads
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 15 + R() * 19, x = Math.sin(a) * d, z = Math.cos(a) * d, h = 6 + R() * 7; put(cyl('#4a4038', .8, .2, h, x, -.1, z, 0, 8)); for (let k = 0; k < 5; k++) { const b = R() * TAU, y = h * (.5 + R() * .45), ex = x + Math.sin(b) * (1.2 + R()), ez = z + Math.cos(b) * (1.2 + R()); put(bar('#4a4038', [x, y, z], [ex, y + .5, ez], .12, .03)); for (let j = 0; j < 3; j++) { const q = .4 + j * .25; put(piece(new THREE.ConeGeometry(.16, 1 + R(), 4), '#5a7052', 0, x + (ex - x) * q, y + .5 * q - .6, z + (ez - z) * q, 0, Math.PI, 0)); } } }
    for (let i = 0; i < 170; i++) { const a = R() * TAU, d = 12.5 + R() * 6, x = Math.sin(a) * d, z = Math.cos(a) * d; put(bar('#5c7040', [x, -.05, z], [x + R() - .5, .7 + R() * 1.1, z + R() - .5], .03, .008, 0, 4)); if (i % 6 === 0) put(cyl('#6e4a30', .07, .07, .3, x, 1.0 + R() * .4, z, 0, 6)); }
    for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 3.5 + R() * 13, x = Math.sin(a) * d, z = Math.cos(a) * d; if (DECKS.some(([X, Z, r]) => Math.hypot(x - X, z - Z) < r + .5)) continue; this.patch('#3e6038', x, z, .22 + R() * .3, .2 + R() * .3, 0, .022 + i * 1e-5, R() * 6, 7); }
    this.flush();
    // fireflies and a low moon
    put(ball('#dfe8c8', 3.2, -26, 17, -48, 7, 1, 1, 1, 20)); this.flush(this.scene, false);
    this.sky([{ sun: [.62, .80, .72], shade: [.24, .36, .40], deep: [.14, .24, .28], rim: [.8, 1.5, 1.0], fog: [.07, .16, .14], far: [14, 62, .82], top: [.02, .07, .08], low: [.12, .26, .20], cloud: [.10, .19, .17], cover: .5 }, { sun: [.80, .66, .86], shade: [.34, .24, .42], deep: [.20, .14, .30], rim: [1.0, .9, 1.9], fog: [.14, .09, .19], far: [14, 66, .82], top: [.06, .03, .10], low: [.24, .14, .32], cloud: [.18, .12, .24], cover: .6 }]);
    this.fall(110, [.8, 1.6, .5], -.12, .05, .035, [0, 0], [30, 3.4, 30]); this.clock = 0; this.every(dt => { this.clock += dt; this.wet.uTime.value = this.clock; });
  }
}
