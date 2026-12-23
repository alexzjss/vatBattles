// The Hemlock mine: an open cut under a storm that turns on itself, the timber head of the shaft, rails, lamps, a shelf of rock with the empty nest and the mouth of an old gallery.
import { Wild, piece, cyl, ball, cone, bar, box, THREE, V, rng, TAU, ADD } from './wild.js'; import { water } from './hudson.js';
export const NEST = V(0, 0, -10.6), DEN = V(8.4, 0, 3.8), ADIT = V(13.4, 0, 7.6);
export class Mine extends Wild {
  make(scene) {
    this.R = 15; this.camR = 18; this.dust = '#6a6470'; const R = rng(33), put = (...g) => this.put(...g), WOOD = '#5a4436', IRON = '#4a4a54', ROCK = '#4a4652';
    this.floor('#3e3a42', 2); for (let i = 0; i < 90; i++) { const a = R() * TAU, d = R() * 17; this.patch(R() < .5 ? '#35323a' : '#4a444c', Math.sin(a) * d, Math.cos(a) * d, .4 + R() * 1.4, .3 + R(), 2, .005 + i * 1e-5, R() * 6, 9); }
    this.rocks(R, 240, ROCK, i => { const a = R() * TAU, d = 16.4 + R() * 6, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - ADIT.x, z - ADIT.z) < 3.4) return null; return [x, R() * 3.4, z, 1.2 + R() * 3, .8 + R()]; }); this.rocks(R, 80, '#3a3742', () => { const a = R() * TAU, d = 24 + R() * 9; return [Math.sin(a) * d, 3 + R() * 7, Math.cos(a) * d, 3 + R() * 5, 1.4]; }); this.rocks(R, 60, ROCK, () => { const a = R() * TAU, d = 14.8 + R() * 1.4; return [Math.sin(a) * d, .08, Math.cos(a) * d, .2 + R() * .4]; });
    // the head of the shaft
    { const x = -9.5, z = -5; for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) put(bar(WOOD, [x + dx, 0, z + dz], [x + dx * .3, 8.5, z + dz * .3], .18, .13)); for (const y of [2.6, 5.2, 7.6]) { const k = 1.5 * (1 - y / 8.5 * .7); for (const s of [-1, 1]) put(box(k * 2, .16, .16, x, y, z + s * k, WOOD, 0), box(.16, .16, k * 2, x + s * k, y, z, WOOD, 0)); } put(piece(new THREE.TorusGeometry(.8, .09, 6, 20), IRON, 4, x, 9, z), bar(IRON, [x, 9, z], [x, .2, z + .8], .03), box(3.2, .2, 3.2, x, 8.5, z, WOOD, 0), box(2.4, .5, 2.4, x, .25, z, '#14101a', 2)); }
    // rails from the gallery, two carts
    for (let i = 0; i < 26; i++) { const t = i / 25, x = ADIT.x + (-9.5 - ADIT.x) * t, z = ADIT.z + (-3.6 - ADIT.z) * t + Math.sin(t * 3) * 2; put(box(.22, .06, 1.3, x, .035, z, WOOD, 0, -Math.atan2(-11.2, 22.9) + .1)); for (const s of [-.45, .45]) put(box(1.05, .07, .07, x, .1, z + s, IRON, 4, .45)); }
    for (const [x, z, a] of [[-4.6, -.6, .4], [11.2, 5.9, .9]]) { put(box(1.5, .75, 1.0, x, .72, z, '#5a3a30', 4, a), box(1.35, .1, .85, x, 1.12, z, '#2a2230', 2, a)); for (let i = 0; i < 4; i++) put(piece(new THREE.CylinderGeometry(.24, .24, .09, 10), IRON, 4, x + (i < 2 ? -.5 : .5), .24, z + (i % 2 ? .52 : -.52), a, Math.PI / 2)); }
    // the gallery: a timber frame into the dark
    { const { x, z } = ADIT, a = Math.atan2(-x, -z), rt = [Math.cos(a), -Math.sin(a)]; for (const s of [-1.5, 1.5]) put(cyl(WOOD, .22, .2, 3.2, x + rt[0] * s, 0, z + rt[1] * s, 0, 8)); put(box(3.8, .34, .4, x, 3.3, z, WOOD, 0, a), piece(new THREE.PlaneGeometry(3, 3.1), '#0a080e', 2, x - Math.sin(a) * .5, 1.55, z - Math.cos(a) * .5, a)); }
    // the shelf and the nest of the Thunderbird
    { const { x, z } = NEST; this.rocks(R, 26, '#55505e', i => [x + (R() - .5) * 6, .1 + R() * .5, z - 1.8 - R() * 2, .7 + R() * 1.4]); put(cyl('#4e4858', 2.6, 2.1, .5, x, 0, z, 1, 14)); for (let i = 0; i < 110; i++) { const a = R() * TAU, d = .9 + R() * .8, b = a + 1.2 + R(); put(bar(i % 3 ? '#7a5a3a' : '#4a3626', [x + Math.sin(a) * d, .55 + R() * .5, z + Math.cos(a) * d], [x + Math.sin(b) * d * (.8 + R() * .5), .6 + R() * .5, z + Math.cos(b) * d * (.8 + R() * .5)], .06, .025, 0, 5)); } for (let i = 0; i < 9; i++) { const a = R() * TAU; put(piece(new THREE.ConeGeometry(.12, 1.1, 4), '#d9a02c', 0, x + Math.sin(a) * 1.9, .62, z + Math.cos(a) * 1.9, a, Math.PI / 2 - .2, 0, 1, 1, .2)); } }
    // lamps
    this.lamps = [[-7, 7], [5.5, 9], [10.5, -6], [-12, 1.5], [3.8, -5.8]].map(([x, z]) => { put(cyl(WOOD, .09, .07, 2.6, x, 0, z, 0, 6), box(.3, .34, .3, x, 2.75, z, '#ffcf6e', 7), cone(IRON, .3, .2, x, 2.92, z, 4, 4)); return V(x, 2.75, z); });
    this.flush(); this.tears = [];
    this.sky([{ sun: [.78, .80, .92], shade: [.34, .34, .50], deep: [.20, .18, .34], rim: [1.3, 1.2, .8], fog: [.14, .14, .22], far: [18, 76, .75], top: [.05, .05, .11], low: [.20, .20, .30], cloud: [.30, .30, .42], cover: .6 }, { sun: [.92, .80, .62], shade: [.40, .32, .40], deep: [.24, .18, .28], rim: [1.8, 1.3, .5], fog: [.26, .20, .18], far: [20, 85, .65], top: [.12, .10, .16], low: [.52, .38, .24], cloud: [.46, .34, .30], cover: .48 }]);
    this.skyU.swirl.value = 1; this.rain = this.fall(900, [.5, .58, .75], 17, .5, .012, [.12, .05]); this.clock = 0; this.every((dt, t) => { this.clock += dt; if ((this.zap ||= 2) < this.clock) { this.zap = this.clock + 2 + R() * 4; this.thunder(.6 + R() * .5); } });
  }
  calm(on) { this.rain.k.value = on ? .15 : 1; this.skyU.swirl.value = on ? .15 : 1; this.setPhase(on ? 2 : 0); }
}
