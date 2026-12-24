// The way to the Buried Prison: down into the old temple, on a stair that winds round its shaft. Daylight falls from above and is left behind; a chain as thick as a house hangs down the middle.
import * as THREE from 'three';
import { Arena } from '../arena.js'; import { wedge } from '../descent.js'; import { walk, SpiralTrail, START, END } from '../walk.js'; import { box, bit, cyl, ball, cone, bar, turn, stones, pools, beam } from '../kit.js'; import { G } from '../../render/cel.js'; import { V, rng, lerp, clamp, TAU } from '../../core/math.js';
const S = '#9c9078', D = '#6e6458', L = '#bfb094', DK = '#453d3c', LEAF = ['#3f6438', '#557a3c', '#2f5034'], BARK = '#5a4636', IRON = '#36343c', WOOD = '#6d5038', FIRE = '#ffae44';
/** R: the middle of the stair. DROP: metres down to the door */
const R = 9, DROP = 13, PITCH = DROP * TAU * R / (START - END), DZ = .75;
export class Temple extends walk(Arena) {
  get seed() { return 91; }
  road(o) { return new SpiralTrail(this, o); }
  trail() { return { R, drop: DROP, half: () => 2.3, nooks: [[35, 1, 2.6, 8], [11, 1, 2.6, 8], [-10, 1, 2.8, 9], [-28, 1, 2.6, 8]] }; }
  /** where a find stands, a little in from the wall */
  spot(T, z, off = 1.1) { const p = T.point(z, T.radius(z, 1, -off)); return { at: [p.x, p.z], y: T.rise(z) }; }
  things(T) { this.accent = '#ffd27a'; this.view = V(0, -5, 0); return [
    { ...this.spot(T, 35, 1.4), h: 1.7, name: 'O acampamento dos que vieram antes', text: 'Sacos de dormir, dois caixotes e uma fileira de tochas nunca acesas. Alguém se preparou para a luz do dia e desceu mesmo assim.', hint: 'Ele foge do fogo. Acenda uma tocha, corra até a próxima e apare quando os olhos brilharem dourado.' },
    { ...this.spot(T, 11), h: 2.0, name: 'Talhado numa coluna', text: 'Um sol, uma lua e um olho, cada um com seus traços ao lado. A cópia mais recente foi riscada com a unha.', hint: 'Leia as paredes das celas antes de tocar nas alavancas. Quando dois olhos brilharem dourado, apare.' },
    { ...this.spot(T, -10, 1.5), h: 1.6, name: 'Uma corrente da grossura de um homem', text: 'Um elo foi aberto como pão quente. A outra ponta passa pela beirada e desce para a escuridão.', hint: 'Ele corre em linha reta. Posicione-se para que uma corrente fique no caminho: a linha fica dourada.' },
    { ...this.spot(T, -28, 1.2), h: 2.4, name: 'O guardião caído', text: 'Um rosto de pedra da sua altura, tombado de lado. Em volta do pescoço, as marcas de uma mão muito maior do que uma mão deveria ser.', hint: 'Quando o anel fechar em você, esquive. Se ele pegar seu pescoço, aperte sem parar antes que ele abra a mão.' }]; }
  lay(add, Rn, T) {
    const g = [], far = [], up = z => T.rise(z), A = z => T.angle(z), DA = DZ / R;
    /** a list built round the origin, set down at z, radius r, its +z looking at the shaft */
    const set = (list, z, r, spin = 0) => { const p = T.point(z, r); g.push(...turn(list, p.x, p.z, A(z) + Math.PI + spin, up(z))); };
    // the stair and the wall behind it, one turn after another; above the first and below the door they go on by themselves
    for (let z = START + 8, i = 0; z > END - 7; z -= DZ, i++) {
      const c = z - DZ / 2, y = up(clamp(c, END, START)), a = A(z) - .002, b = A(z - DZ) + .002, out = T.radius(c, 1), top = (START - c) / R < TAU ? DROP + 9 : y + PITCH - .5;
      g.push(wedge(a, b, T.radius(c, -1, .35), out + .5, y, .55, i % 5 ? '#a89a7e' : '#948a72'));
      far.push(wedge(a, b, out + .45, out + 3.6, top, top - y + .5, i % 9 < 2 ? D : S, 0));
      far.push(wedge(a, b, out + .2, out + .6, y + 4.6, .35, D, 0));
      if (i % 9 === 0) { far.push(wedge(a, b + DA * .4, out + .05, out + .6, top, top - y, L, 0)); }
      if (i % 2 === 0) { const p = T.point(c, T.radius(c, -1, .25)); g.push(box(.28, .75, .28, p.x, y + .36, p.z, D, 0, a)); g.push(wedge(a, b + DA, T.radius(c, -1, .38), T.radius(c, -1, .12), y + .9, .16, L, 0)); }
    }
    // further down, the turns nobody walks today, fading into the dark
    for (let k = 1; k <= 3; k++) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, y = -k * PITCH + i / 40 * -PITCH + 2; far.push(wedge(a, a + TAU / 40 + .002, R - 2.2, R + 2.6, y, .6, k > 1 ? DK : D, 0), wedge(a, a + TAU / 40 + .002, R + 2.6, R + 3.8, y + PITCH, PITCH, k > 1 ? DK : D, 0)); }
    // the drum of the shaft, behind everything: the only sky is the one straight above
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; far.push(wedge(a, a + TAU / 40 + .002, 16, 17, DROP + 9, DROP + 9 + 4 * PITCH + 4, i % 5 ? DK : D, 0)); }
    far.push(cyl(17, 17, .5, 0, -4 * PITCH - 3, 0, '#0b0910', 2, 32));
    // roots that came through the wall, moss and fallen blocks
    for (let i = 0; i < 46; i++) { const z = START - Rn() * 100, p = T.point(z, T.radius(z, 1, .25)), y = up(z), q = T.point(z - 1 + Rn() * 2, T.radius(z, 1, .15)); const h = y + 3.2 + Rn() * 2; g.push(bar(V(p.x, h, p.z), V(q.x, y + .4 + Rn() * 2, q.z), .07, .015, BARK, 2, 5)); if (i % 2) for (let k = 0; k < 3; k++) g.push(bit(new THREE.IcosahedronGeometry(.16 + Rn() * .2, 0), LEAF[(i + k) % 3], 2, p.x + (Rn() - .5) * .5, h - k * .28, p.z + (Rn() - .5) * .5, Rn() * 6, Rn(), Rn(), 1, .7, 1)); }
    // torches on the wall
    const lit = []; for (const [z, s] of [[50, 1], [42, 1], [26, 1], [19, 1], [2, 1], [-19, 1], [-37, 1], [-44, 1]]) { const p = T.point(z, T.radius(z, s, .15)), y = up(z); g.push(box(.14, .7, .14, p.x, y + 2.0, p.z, IRON, 2), cyl(.12, .24, .24, p.x, y + 2.3, p.z, IRON, 4, 8), cone(.22, .65, p.x, y + 2.5, p.z, FIRE, 7, 6), cone(.11, .42, p.x, y + 2.5, p.z, '#ffe4a0', 7, 6)); const q = T.point(z, T.radius(z, s, -1)); lit.push([q.x, q.z, y]); }
    for (const [x, z, y] of lit) add(pools([[x, z, 2.2, [.34, .18, .05]]], y + .04), false);
    // the camp
    set([box(.6, .14, 1.3, -.9, .07, 0, '#5a3a34', 2, .3), box(.6, .14, 1.3, -.1, .07, .1, '#34506a', 2, -.2), box(.8, .8, .8, 1.1, .4, -.2, WOOD, 2, .4), box(.6, .6, .6, 1.15, 1.1, -.15, WOOD, 2, -.3), box(1.6, .07, .45, .1, .5, -.9, WOOD, 2), box(.1, .5, .4, -.55, .25, -.9, WOOD, 2), box(.1, .5, .4, .75, .25, -.9, WOOD, 2), ...[0, 1, 2, 3, 4].flatMap(i => [cyl(.035, .03, .55, -.5 + i * .28, .53, -.9, BARK, 2, 5), ball(.07, -.5 + i * .28, 1.1, -.9, '#3c3228', 2, 6)]), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => bit(new THREE.IcosahedronGeometry(.13, 0), D, 1, Math.sin(i * .79) * .38, .07, 1.0 + Math.cos(i * .79) * .38))], 35, T.radius(35, 1, -1.2));
    // the column with the three signs
    { const G_ = '#ffd27a', q = [box(1.8, .5, 1.3, 0, .2, 0, D), box(1.5, 3.4, .7, 0, 2.0, 0, L), box(1.8, .4, .95, 0, 3.85, 0, D), bit(new THREE.TorusGeometry(.19, .045, 6, 14), G_, 7, -.2, 2.9, .37), bit(new THREE.TorusGeometry(.19, .05, 6, 10, Math.PI * 1.25), G_, 7, -.2, 2.1, .37, 0, 0, .9), bit(new THREE.TorusGeometry(.18, .04, 6, 14), G_, 7, -.2, 1.3, .37, 0, 0, 0, 1.4, .7, 1), ball(.06, -.2, 1.3, .37, G_, 7, 6)]; for (const [h, n] of [[2.9, 1], [2.1, 2], [1.3, 3]]) for (let i = 0; i < n; i++) q.push(box(.05, .3, .03, .2 + i * .14, h, .37, G_, 7)); set(q, 11, T.radius(11, 1, -.4)); }
    // the chain lying across the stair's edge
    { const q = []; for (let i = 0; i < 8; i++) q.push(bit(new THREE.TorusGeometry(.4, .11, 6, 12, i === 0 ? 4.4 : TAU).scale(1.35, 1, 1), IRON, 4, -2.2 + i * .72, .16, Math.sin(i * .6) * .3, Math.cos(i * .6) * .3, i % 2 ? Math.PI / 2 : .5)); set(q, -10, T.radius(-10, 1, -1.5)); }
    // the head
    { const q = [ball(1.0, 0, 0, 0, S, 0, 14, .9, 1.15, .95), box(.45, .85, .45, 0, -.05, .95, L), box(1.4, .26, .36, 0, .44, .82, D), box(.3, .15, .1, -.36, .22, .93, '#1c1a16', 2), box(.3, .15, .1, .36, .22, .93, '#1c1a16', 2), box(.72, .13, .18, 0, -.62, .83, D), cyl(.56, .64, .62, 0, -1.6, 0, S, 0, 12)]; for (const p of q) { p.applyMatrix4(new THREE.Matrix4().makeRotationZ(-1.25)); p.translate(0, .85, 0); } set(q, -28, T.radius(-28, 1, -1.0)); }
    // the door at the foot of the stair, and the dark behind it
    { const z = END - 3, q = [box(1.0, 5, 1.4, -2.9, 2.5, 0, L), box(1.0, 5, 1.4, 2.9, 2.5, 0, L), box(7.4, 1.1, 1.6, 0, 5.4, 0, D), box(4.9, 5, .2, 0, 2.5, -.8, '#0b0910', 2), ...[-1.3, 0, 1.3].map(x => bit(new THREE.TorusGeometry(.3, .06, 6, 16), '#ffd27a', 7, x, 5.4, .84))]; const p = T.point(z), y = up(END); g.push(...turn(q, p.x, p.z, T.yaw(z) + Math.PI, y)); }
    add(g); add(far, false);
    // the middle of the shaft: the great chain, the light from above and the guardian asleep far below
    { const q = []; for (let i = 0; i < 46; i++) q.push(bit(new THREE.TorusGeometry(.85, .24, 6, 14).scale(1, 1.45, 1), IRON, 4, 0, DROP + 14 - i * 2.05, 0, i % 2 ? Math.PI / 2 : 0));
      const y = -2.6 * PITCH; q.push(ball(3.4, 0, y, 0, '#7e7462', 0, 16, 1, 1.15, 1), box(1.3, 2.4, 1.3, 0, y - .2, 3.2, L), box(4.4, .8, 1.2, 0, y + 1.3, 2.8, D), ...[-1.1, 1.1].map(x => box(.9, .3, .3, x, y + .6, 3.35, FIRE, 7)), box(2.2, .4, .5, 0, y - 2.0, 2.9, D)); add(q, false); }
    { const rim = DROP + 9, q = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; q.push(wedge(a, a + TAU / 40 + .002, 7.6, 15, rim + .9, .9, i % 2 ? S : D, 0)); if (i % 4 === 0) q.push(bar(V(Math.sin(a) * 7.8, rim, Math.cos(a) * 7.8), V(Math.sin(a + .1) * 7.2, rim - 2 - Rn() * 5, Math.cos(a + .1) * 7.2), .07, .02, LEAF[i % 3], 2, 5)); } add(q, false); }
    this.shaft = beam(V(5, DROP + 22, -6), V(-1.5, -10, 1.5), 3.2, 5.5, [.10, .075, .035]); this.scene.add(this.shaft);
    for (const m of stones(Rn, 120, S, this.mat, i => { const z = START - Rn() * 102, p = T.point(z, T.radius(z, i % 2 ? 1 : -1, -.2 - Rn() * .5)); return [p.x, up(z) + .07, p.z, .06 + Rn() * Rn() * .3]; })) add(m);
  }
  /** round the axis the shadows stay put; the height is all that changes */
  lift(z) { const y = this.track.rise(z); this.scene.position.y = -y; G.uShift.value = -y; if (Math.abs(y - (this.at_ ?? 99)) > .3) { this.at_ = y; this.shadowDirty = true; } this.shade.z = 0; }
  fresh() { this.deep = 0; this.drip = 2; }
  /** water, and every so often a chain far below */
  pass(P, g, dt) { this.deep = this.track.a; if ((this.drip -= dt) < 0) { this.drip = 1.6 + Math.random() * 4; const f = 900 + Math.random() * 800; g.audio.tone(f, f * 1.5, .06, .05, 'sine', { wet: 1 }); if (Math.random() < .3 * this.deep) { g.audio.noise(.5, .12, 2200, 900, { Q: 9, a: .02, wet: .9 }); g.audio.tone(96, 70, .7, .12, 'sawtooth', { a: .1, wet: .9 }); } } }
  /** indoors: the warm light of the torches, and darker the further down */
  update(dt) {
    super.update(dt); const k = this.deep || 0, C = (u, a, b) => u.value.setRGB(...a.map((v, i) => lerp(v, b[i], k))); G.uCrack.value = 0;
    C(G.uSunCol, [1.02, .86, .62], [.70, .62, .60]); C(G.uShade, [.34, .29, .40], [.22, .20, .34]); C(G.uDeep, [.17, .14, .25], [.10, .09, .20]); C(G.uRimCol, [1.5, 1.05, .62], [1.4, .85, .55]); C(G.uFogCol, [.22, .15, .14], [.07, .06, .10]);
  }
}
