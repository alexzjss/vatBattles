// The Little Village, the Trickster's home: a tenement courtyard at midday. Painted walls, brown doors, an iron-railed stair, a stone washbasin, a barrel, flower pots and a forgotten ball.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4 } from './arena.js'; import { celEnv, prep, G, NOISE } from '../render/cel.js'; import { rng, lerp, clamp, damp, TAU } from '../core/math.js';
const MAROON = '#94443d', YELLOW = '#e2b257', CREAM = '#eadbb4', ROSE = '#c9786a', BLUE = '#6f93a6', TRIM = '#f1e6c8', DOOR = '#7a4a2a', DARKDOOR = '#53301c', IRON = '#26242a', STONE = '#b7ab99', STEP = '#a89584', TILE = '#b9573a', GLASS = '#5d86a8', WOOD = '#a06c3a', LEAF = '#4f8a45', POT = '#b75f3c';
const D = 18; // from the middle of the yard to each wall

export class Village extends Arena {
  build(scene) {
    this.R = 13; this.camR = 16.6; this.bare = 1; this.dust = '#d9c8a8';
    const mat = this.mat = celEnv(), R = rng(58), parts = [];
    let base = new THREE.Matrix4(); // every piece is placed in the frame of the wall it belongs to
    const put = (geo, color, m, k = 0) => parts.push(prep((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(m).applyMatrix4(base), color, k));
    const box = (w, h, d, x, y, z, c, ry = 0, rz = 0, rx = 0, k = 0) => put(new THREE.BoxGeometry(w, h, d), c, M4(x, y, z, ry, rx, rz), k);
    const cyl = (r0, r1, h, x, y, z, c, n = 12, k = 0, rx = 0, rz = 0) => put(new THREE.CylinderGeometry(r0, r1, h, n), c, M4(x, y, z, 0, rx, rz), k);
    const ball = (r, x, y, z, c, sy = 1, n = 10) => put(new THREE.SphereGeometry(r, n, Math.max(6, n - 2)), c, M4(x, y, z, 0, 0, 0, 1, sy, 1));
    const side = a => base = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, -D)); // local: x along the wall, z towards the yard

    const door = (x, y, c = DOOR) => { box(1.75, 2.95, .14, x, y + 1.47, .07, TRIM); box(1.5, 2.8, .14, x, y + 1.4, .13, c); for (const [dx, dy, h] of [[-.36, .65, .85], [.36, .65, .85], [-.36, 1.95, 1.2], [.36, 1.95, 1.2]]) box(.52, h, .06, x + dx, y + dy, .22, DARKDOOR); ball(.07, x + .55, y + 1.3, .28, '#e0b54a'); box(2.0, .14, .5, x, y + .07, .25, STONE); };
    const win = (x, y, w = 1.6, h = 1.4, shut) => { box(w + .24, h + .24, .12, x, y, .06, TRIM); box(w, h, .1, x, y, .12, shut || GLASS); if (shut) for (let i = -3; i <= 3; i++) box(w * .9, .06, .04, x, y + i * h / 8, .19, DARKDOOR); else { box(.08, h, .06, x, y, .2, DARKDOOR); box(w, .08, .06, x, y, .2, DARKDOOR); box(w * .18, h * .7, .02, x - w * .27, y + h * .08, .18, '#a8c8dc', 0, .5); } box(w + .5, .12, .34, x, y - h / 2 - .14, .17, STONE); };
    const roof = (x, y, w) => { box(w + .3, .2, .9, x, y, .2, TRIM); for (let i = 0, n = Math.round(w / .42); i < n; i++) cyl(.19, .19, 1.15, x - w / 2 + (i + .5) * w / n, y + .34, .08, i % 3 ? TILE : '#a84c33', 8, 0, 1.15); box(w + .2, .16, .2, x, y + .56, -.4, '#8f3c2a'); };
    const house = (x, w, h, c, dado = MAROON) => { box(w, h, .8, x, h / 2, -.4, c); box(w, 1.15, .1, x, .575, .02, dado); box(w, .14, .2, x, 1.18, .04, TRIM); roof(x, h, w); for (let i = 0; i < 7; i++) box(.3 + R() * .5, .14 + R() * .12, .02, x + (R() - .5) * (w - 1), 1.6 + R() * (h - 2.4), .02, '#c9a266', 0, (R() - .5) * .1); };
    const pot = (x, z, s = 1, y = 0, bloom = '#e2404e') => { cyl(.34 * s, .22 * s, .5 * s, x, y + .25 * s, z, POT); cyl(.39 * s, .39 * s, .09 * s, x, y + .5 * s, z, '#c97048'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .24 * s * Math.sqrt(i / 9); ball((.19 + R() * .07) * s, x + Math.cos(a) * r, y + (.68 + R() * .3) * s, z + Math.sin(a) * r, i % 3 ? LEAF : '#3f7438', .9, 7); } for (let i = 0; i < 5; i++) { const a = i * 2.4 + 1; ball(.07 * s, x + Math.cos(a) * .24 * s, y + (.92 + R() * .2) * s, z + Math.sin(a) * .24 * s, i % 2 ? bloom : '#f6d24a', 1, 7); } };
    const tank = (x, z, c = '#8fa2a8') => { cyl(.36, .36, 1.05, x, .58, z, c, 16, 4); put(new THREE.SphereGeometry(.36, 16, 8, 0, TAU, 0, Math.PI / 2), c, M4(x, 1.1, z, 0, 0, 0, 1, .6, 1), 4); cyl(.27, .27, .1, x, .05, z, IRON, 14, 4); cyl(.19, .19, .2, x, 1.38, z, c, 12, 4); cyl(.05, .05, .16, x, 1.46, z, '#c9a24e', 8, 4); box(.2, .05, .05, x, 1.54, z, '#c2372f'); };
    const crate = (x, y, z, s, ry) => { box(s, s, s, x, y + s / 2, z, WOOD, ry); for (const q of [-.5, .5]) { box(s * 1.04, s * .12, s * 1.04, x, y + s / 2 + q * s * .86, z, '#7b4f28', ry); } box(s * 1.45, s * .1, .04, x + Math.sin(ry) * s * .52, y + s / 2, z + Math.cos(ry) * s * .52, '#7b4f28', ry, .75); };
    const barrel = (x, z, s = 1) => { const prof = [[0, 0], [.55, 0], [.66, .35], [.72, .75], [.66, 1.15], [.55, 1.5], [.50, 1.5], [.47, 1.40], [0, 1.40]].map(([r, y]) => new THREE.Vector2(r * s, y * s)); put(new THREE.LatheGeometry(prof, 20), WOOD, M4(x, 0, z)); for (const [y, r] of [[.14, .60], [.45, .69], [1.05, .69], [1.36, .60]]) put(new THREE.TorusGeometry(r * s, .035 * s, 6, 24), IRON, M4(x, y * s, z, 0, Math.PI / 2), 4); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; box(.025, 1.3 * s, .04, x + Math.sin(a) * .69 * s, .75 * s, z + Math.cos(a) * .69 * s, '#74481f', a); } };

    // ---- the far wall: two homes, door after door
    side(0);
    house(-11.5, 13, 7.4, YELLOW); house(1.0, 12, 8.4, ROSE); house(12.5, 11, 6.8, CREAM, '#8a5a3a');
    door(-13.5, 0); win(-10.6, 2.2); door(-7.6, 0, '#6a7a45'); win(-13.5, 5.2); win(-7.6, 5.2, 1.6, 1.4, '#6e8a5a');
    door(-1.6, 0); win(1.4, 2.2, 1.8); door(4.6, 0, '#8a3a2e'); win(-1.6, 5.6); win(1.8, 5.6, 1.6, 1.4, DOOR); win(5.0, 5.6);
    win(9.6, 2.2); door(13.0, 0, '#4d6d80'); win(10.0, 4.9, 1.3, 1.2); win(14.6, 4.9, 1.3, 1.2);
    for (const x of [-12.0, -9.2, -3.3, 3.0, 11.3, 14.8]) pot(x, .9, .85 + R() * .3, 0, R() < .5 ? '#e2404e' : '#e46ab0');
    for (const x of [-10.6, 1.4, 9.6]) for (const dx of [-.4, .4]) pot(x + dx, .34, .42, 1.42);
    cyl(.09, .09, 8.2, 7.0, 4.1, .1, '#6c6a70', 8, 4); // drain pipe
    // ---- the left wall: the stair with the black iron rail, up to the flat upstairs
    side(Math.PI / 2);
    house(-9, 18, 6.2, CREAM); house(9, 18, 7.6, MAROON, '#6e322e');
    { const n = 16, x0 = -5.5, run = .52, rise = .24; for (let i = 0; i < n; i++) { const x = x0 + i * run, h = (i + 1) * rise; box(run + .02, h, 2.3, x, h / 2, 1.15, STEP); box(run + .1, .07, 2.4, x, h, 1.18, STONE); cyl(.028, .028, 1.0, x, h + .5, 2.28, IRON, 6, 4); if (i % 3 === 1) put(new THREE.TorusGeometry(.14, .022, 6, 14), IRON, M4(x + run / 2, h + .55, 2.28), 4); }
      const xt = x0 + n * run, ht = n * rise, len = Math.hypot(n * run, n * rise), ang = Math.atan2(rise, run); box(len, .09, .11, (x0 + xt - run) / 2, (rise + ht) / 2 + 1.02, 2.28, IRON, 0, ang, 0, 4); cyl(.07, .07, 1.3, x0 - .28, .65, 2.28, IRON, 8, 4); ball(.11, x0 - .28, 1.36, 2.28, IRON);
      box(4.4, .24, 2.4, xt + 2.0, ht - .12, 1.2, STONE); box(.5, ht - .2, .5, xt + 3.9, (ht - .2) / 2, 2.0, ROSE); box(4.4, .09, .11, xt + 2.0, ht + 1.02, 2.3, IRON, 0, 0, 0, 4); for (let i = 0; i <= 11; i++) cyl(.028, .028, 1.0, xt - .15 + i * .39, ht + .5, 2.3, IRON, 6, 4);
      door(xt + 1.7, ht, '#4d6d80'); pot(xt + 3.6, .7, .8, ht); }
    win(-12, 2.3); door(-8.6, 0); win(8.0, 2.2, 1.8, 1.4, '#6e8a5a'); door(12, 0, '#6a7a45'); win(-11, 4.6, 1.2, 1.1);
    pot(-7.0, 1.0, 1.1); pot(-6.2, .7, .7, 0, '#f08a3c'); tank(9.8, .8); tank(10.7, 1.0, '#b8c2b0');
    // ---- the right wall: washbasin, barrel, gas and the laundry
    side(-Math.PI / 2);
    house(-9, 18, 6.6, ROSE); house(9, 18, 7.2, YELLOW);
    door(-11.5, 0); win(-7.8, 2.3); door(3.0, 0, DARKDOOR); win(7.2, 2.3); win(-9.5, 4.8, 1.4, 1.2, DOOR); win(5.2, 5.0); win(11.5, 2.3);
    { const x = -2.6, z = 1.5; box(2.8, .22, 1.7, x, .92, z, STONE); for (const [w, d, dx, dz] of [[2.8, .2, 0, -.75], [2.8, .2, 0, .75], [.2, 1.3, -1.3, 0], [.2, 1.3, 1.3, 0], [.14, 1.3, .25, 0]]) box(w, .45, d, x + dx, 1.25, z + dz, STONE); box(1.4, .05, 1.3, x - .55, 1.32, z, '#7fc4e0'); for (let i = 0; i < 7; i++) box(.09, .07, 1.2, x + .45 + i * .11, 1.1, z, '#9d917f'); for (const dx of [-1.0, 1.0]) box(.4, .85, 1.4, x + dx, .42, z, '#9d917f'); cyl(.05, .05, .7, x - .55, 1.75, .22, '#8b8f99', 8, 4); cyl(.04, .04, .4, x - .55, 2.08, .4, '#8b8f99', 8, 4, Math.PI / 2); ball(.08, x - .55, 2.13, .2, '#c2372f'); box(.45, .2, .28, x + 1.0, 1.58, z - .75, '#e7d34a'); }
    barrel(.6, 1.4, 1.05); tank(5.6, .8); crate(-6.2, 0, 1.1, 1.0, .2); crate(-6.0, 1.0, 1.1, .7, -.3); crate(-4.9, 0, .9, .75, .5);
    cyl(.03, .03, 1.9, 1.9, 1.05, .45, '#c9a05a', 8, 0, -.22); cyl(.07, .25, .5, 1.9, .28, .66, '#e0c05a', 10, 0, -.22); put(new THREE.TorusGeometry(.13, .025, 5, 14), '#b2402e', M4(1.9, .46, .62, 0, Math.PI / 2), 0);
    for (const x of [1.6, 4.6, 8.8]) pot(x, x === 1.6 ? 2.0 : 1.0, .8 + R() * .3);
    // laundry line between two hooks, sagging
    { const y = 4.0, x0 = 6, x1 = 15; for (let i = 0; i < 18; i++) { const t = (i + .5) / 18; box((x1 - x0) / 18 + .02, .025, .025, lerp(x0, x1, t), y - Math.sin(t * Math.PI) * .35, 1.5, '#e9e2d0', 0, -Math.cos(t * Math.PI) * .12); } for (const x of [x0, x1]) { box(.08, .08, 1.5, x, y, .75, IRON); }
      for (const [t, w, h, c] of [[.14, 1.0, 1.25, '#f3eee0'], [.33, .8, .9, '#d8434a'], [.52, 1.2, 1.5, '#7fa8d8'], [.71, .6, .7, '#f0c23c'], [.86, .85, 1.1, '#8cc08a']]) { const x = lerp(x0, x1, t), top = y - Math.sin(t * Math.PI) * .35; box(w, h, .05, x, top - h / 2, 1.5, c, (R() - .5) * .2); for (const dx of [-w * .35, w * .35]) box(.07, .16, .09, x + dx, top + .02, 1.5, WOOD); } }
    // ---- behind you: the gate to the street
    side(Math.PI);
    house(-10.5, 15, 6.4, CREAM); house(10.5, 15, 6.4, YELLOW); box(6.4, 1.6, .8, 0, 5.6, -.4, MAROON); roof(0, 6.4, 6.4);
    for (const x of [-2.9, 2.9]) { box(.7, 4.9, 1.0, x, 2.45, -.3, STONE); ball(.3, x, 5.05, -.1, STONE); }
    for (let i = 0; i < 17; i++) { const x = -2.4 + i * .3; cyl(.03, .03, 3.6, x, 1.8, -.35, IRON, 6, 4); ball(.06, x, 3.66, -.35, IRON); } for (const y of [.5, 3.2]) box(5.2, .08, .08, 0, y, -.35, IRON);
    box(5.6, 4.6, .2, 0, 2.3, -2.4, '#8fa6b4'); // the street beyond the bars
    door(-9, 0); win(-5.6, 2.3); door(9, 0, DOOR); win(5.6, 2.3); win(-9, 4.7); win(9, 4.7); for (const x of [-4, 4, -12, 12]) pot(x, 1.0, .9);
    // ---- what was left lying about (world frame)
    base = new THREE.Matrix4();
    crate(14.4, 0, 9.5, .9, .7); barrel(-13.6, 11.2, .85); pot(13.8, -10.6, 1.3); pot(-12.6, -12.2, 1.2, 0, '#f08a3c');
    { const x = 11.4, z = -9.2, r = .42; ball(r, x, r, z, '#d8343c', 1, 20); put(new THREE.TorusGeometry(r * 1.005, .055, 6, 30), '#f4f0e4', M4(x, r, z, .6, 1.2)); put(new THREE.TorusGeometry(r * 1.006, .03, 6, 30), '#f2c230', M4(x, r, z, -.9, .3)); }
    // roofs and crowns of trees over the walls
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .2, d = 27 + R() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (i % 2) { const h = 8 + R() * 6, w = 5 + R() * 4; box(w, h, 5, x, h / 2, z, [CREAM, ROSE, YELLOW, BLUE][i % 4], a); put(new THREE.ConeGeometry(w * .78, 2.6, 4), TILE, M4(x, h + 1.3, z, a + Math.PI / 4)); for (const dx of [-.22, .22]) box(.9, 1.1, .1, x - Math.sin(a) * 2.55 + Math.cos(a) * dx * w, h - 1.6, z - Math.cos(a) * 2.55 - Math.sin(a) * dx * w, GLASS, a); } else { cyl(.4, .5, 8, x, 4, z, '#6e4a30', 8); for (let k = 0; k < 6; k++) ball(1.6 + R(), x + (R() - .5) * 3.4, 8.6 + R() * 2.4, z + (R() - .5) * 3.4, k % 2 ? LEAF : '#639c4c', .8, 9); } }
    // ---- the flagstones: a jittered lattice, so no two are alike
    put(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), '#6f6458', M4(0, -.012, 0));
    { const S = 1.55, n = 13, V_ = []; for (let j = 0; j <= 2 * n; j++) for (let i = 0; i <= 2 * n; i++) V_.push([(i - n) * S + (j % 2) * S * .3 + (R() - .5) * S * .5, (j - n) * S + (R() - .5) * S * .42]);
      const at = (i, j) => V_[j * (2 * n + 1) + i], cols = ['#c3b39b', '#b4a48e', '#cdbda2', '#a99a87', '#bfa88e'], P = [], C = [], col = new THREE.Color();
      for (let j = 0; j < 2 * n; j++) for (let i = 0; i < 2 * n; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2; if (Math.max(Math.abs(cx), Math.abs(cz)) > D + .4) continue; const k = q.map(([x, z]) => [lerp(x, cx, .07), lerp(z, cz, .07)]); col.set(cols[R() * cols.length | 0]); for (const t of [0, 2, 1, 0, 3, 2]) { P.push(k[t][0], .004, k[t][1]); C.push(col.r, col.g, col.b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); prep(g, '#ffffff', 0); g.setAttribute('aColor', new THREE.Float32BufferAttribute(C, 3)); parts.push(g); }
    const yard = new THREE.Mesh(mergeGeometries(parts), mat); yard.frustumCulled = false; yard.layers.enable(1); scene.add(yard);
    this.sky(); this.phase = this.target = 0; this.t = 0;
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase;${NOISE}
      void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec2 q=n.xz/(y+.35); float m=fbm(q*2.1+vec2(uTime*.015,0.))*.7+fbm(q*5.+vec2(uTime*.02,3.))*.3; float p=clamp(uPhase*.5,0.,1.);
        vec3 top=mix(vec3(.12,.40,.86),vec3(.34,.12,.42),p), low=mix(vec3(.62,.82,.98),vec3(1.2,.52,.30),p); vec3 col=mix(low,top,smoothstep(0.,.55,y)); float c=smoothstep(.52,.54,m), c2=smoothstep(.60,.62,m); col=mix(col,mix(vec3(.86,.90,1.0),vec3(1.0,.62,.55),p),c); col=mix(col,mix(vec3(1.12,1.10,1.04),vec3(1.3,.85,.6),p),c2); gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  resetTower() { }
  setPhase(n, instant) { this.phase = this.target = n; this.shadowDirty = true; if (instant) { G.uPhase.value = n; G.uCrack.value = 0; } }
  update(dt) { // midday, warming into evening as he loses
    this.t += dt; const k = G.uPhase.value = damp(G.uPhase.value, this.target ?? 0, 1.3, dt), p = clamp(k * .5); G.uCrack.value = 0;
    const L = (u, a, b) => u.value.setRGB(lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p));
    L(G.uSunCol, [1.08, 1.02, .90], [1.14, .80, .62]); L(G.uShade, [.54, .50, .66], [.46, .30, .48]); L(G.uDeep, [.32, .28, .44], [.24, .13, .28]); L(G.uRimCol, [1.2, 1.1, .9], [1.7, .8, .5]); L(G.uFogCol, [.62, .76, .92], [.62, .30, .30]); G.uFog.value.set(34, 150, .45);
  }
}
