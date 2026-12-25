// Dev-only stage of the strand animations. lab-a3f.html?who=harry|thomas&cena=shot|both|web|pull|zip|swing|land|velho
// window.go(t) advances to second t and draws (frames are asked in order). velho: the hook pose the game uses today, to compare.
import * as THREE from 'three';
import { lancadores, Fio } from './characters/ato3/index.js'; import { wireClips, zipPos, swingPos } from './anim/wireClips.js'; import { playerClips, stanceOf } from './anim/playerClips.js'; import { sample, clone, mix } from './anim/pose.js';
import { loadFighter, Fighter } from './characters/fighter.js'; import { celEnv, prep, aimKey, G, lights } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V, clamp } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#57524c'); const cam = new THREE.PerspectiveCamera(32, W / H, .05, 200), DT = 1 / 60;
const mesh = (geo, col, mt) => { const m = new THREE.Mesh(prep(geo, col, mt), celEnv()); m.layers.enable(1); sc.add(m); return m; };
mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), '#8d8078', 8);
const who = q.get('who') || 'harry', cena = q.get('cena') || 'shot', harry = who === 'harry';
const f = new Fighter(await loadFighter(who)); sc.add(f.group); f.steel(false);
const C = wireClips(), old = playerClips('katana', who).aimHook;
const gear = harry ? lancadores().addTo(sc).vestir(f) : null, web = harry ? null : { R: new Fio(sc, 'aura'), L: new Fio(sc, 'aura') };
const anchor = { R: V(), L: V() }, on = { R: 0, L: 0 }, taut = { R: 0, L: 0 };
/** a beam to bite, drawn where the strand goes */
const post = (p) => { const b = mesh(new THREE.BoxGeometry(.5, .16, .16), '#4a3a30', 0); b.position.copy(p); const x = p.x - (cena === 'swing' || cena === 'zip' ? 1.4 : 0), m = mesh(new THREE.CylinderGeometry(.06, .08, p.y, 8), '#3a2e28', 0); m.position.set(x, p.y / 2, p.z + .12); b.scale.x = 1 + Math.abs(p.x - x) * 2; b.position.x = (p.x + x) / 2; };
const fire = (s, p) => { anchor[s].copy(p); on[s] = 1; taut[s] = 0; gear?.disparar(sc, s, p); };
const tense = s => { taut[s] = 1; gear?.puxar(s); }, drop = s => { on[s] = 0; gear?.recolher(s); };
// each scene: seconds, camera [from, at], and what happens at time t: returns the pose
const P = clone(sample(C.wait, 0)), at = (c, t) => sample(c, clamp(t, 0, c.dur), {}), once = {}; const when = (k, t, t0, fn) => { if (t >= t0 && !once[k]) { once[k] = 1; fn(); } };
const smoothTo = (a, b, k) => mix(a, b, clamp(k), {});
const SCENES = {
  velho: { dur: 1.6, cam: [[3.6, 1.5, 2.6], [0, 1.2, 1.2]], beams: [[0, 2.2, 5]], run(t) { when('a', t, .5, () => { fire('R', V(0, 2.2, 5)); tense('R'); }); return at(old, t); } },
  shot: { dur: 2.4, cam: [[3.8, 1.6, 2.4], [0, 1.2, 1.1]], beams: [[-.9, 2.3, 5], [1.1, 2.0, 5]], run(t) {
    when('a', t, .42, () => fire('R', V(-.9, 2.3, 5))); when('b', t, 1.22, () => fire('L', V(1.1, 2.0, 5))); when('c', t, 1.9, () => { drop('R'); drop('L'); });
    return t < .25 ? at(C.wait, 0) : t < 1.05 ? at(C.shot.R, t - .25) : t < 1.95 ? smoothTo(at(C.shot.R, 9), at(C.shot.L, t - 1.05), (t - 1.05) / .09) : smoothTo(at(C.shot.L, 9), at(C.wait, 0), (t - 1.95) / .3); } },
  both: { dur: 1.6, cam: [[2.6, 1.7, -3.2], [0, 1.3, 1.6]], beams: [[-1.6, 2.6, 5], [1.6, 2.6, 5]], run(t) { when('a', t, .44, () => { fire('R', V(-1.6, 2.6, 5)); fire('L', V(1.6, 2.6, 5)); }); when('b', t, .9, () => { tense('R'); tense('L'); }); return t < .25 ? at(C.wait, 0) : at(C.both, t - .25); } },
  web: { dur: 1.6, cam: [[3.2, 1.6, 3.2], [0, 1.2, .8]], beams: [], run(t) { when('a', t, .48, () => { fire('R', V(-2.6, 1.4, 3.4)); fire('L', V(2.6, 1.4, 3.4)); }); when('b', t, 1.25, () => { drop('R'); drop('L'); }); return t < .25 ? at(C.wait, 0) : at(C.web, t - .25); } },
  pull: { dur: 1.9, cam: [[4.2, 1.5, .8], [0, 1.1, .7]], beams: [[0, 1.5, 4]], run(t) {
    when('a', t, .42, () => fire('R', V(0, 1.5, 4))); when('b', t, .95, () => tense('R')); when('c', t, 1.6, () => drop('R'));
    return t < .25 ? at(C.wait, 0) : t < .75 ? at(C.shot.R, t - .25) : smoothTo(at(C.shot.R, .5), at(C.pull.R, t - .75), (t - .75) / .12); } },
  zip: { dur: 2.6, cam: [[13, 2.2, 2.9], [0, 2.0, 3.0]], beams: [[0, 4.0, 6.4]], run(t) {
    const A = V(0, 4.0, 6.4), from = V(0, 0, 0), to = V(0, 1.6, 5.4);
    when('a', t, .32, () => fire('R', A)); when('b', t, .62, () => tense('R')); when('c', t, 1.45, () => drop('R'));
    const u = (t - .68) / .8; if (u > 0) zipPos(from, to, u, f.rig.pos); if (t > 1.48) { const k = clamp((t - 1.48) / .36); f.rig.pos.set(0, 1.6 * (1 - k * k), 5.4 + .7 * k); }
    return t < .15 ? at(C.wait, 0) : t < .62 ? at(C.shot.R, t - .15) : t < 1.5 ? smoothTo(at(C.shot.R, .45), at(C.zip.R, t - .62), (t - .62) / .1) : t < 1.82 ? smoothTo(at(C.zip.R, 9), at(C.land.R, 0), (t - 1.5) / .2) : at(C.land.R, t - 1.82); } },
  swing: { dur: 3.0, cam: [[11, 2.6, 0], [0, 2.4, 0]], beams: [[0, 6.2, 0]], run(t) {
    const A = V(0, 6.2, 0), dir = V(0, 0, 1), w = 2.3, a = -.85 * Math.cos(t * w);
    when('a', t, .001, () => { fire('R', A); tense('R'); });
    swingPos(A, dir, 3.4, a, f.rig.pos);
    // the body follows the arc: legs trail on the way down, come forward and up as it climbs
    const v = Math.sin(t * w), u = clamp(.5 + a * .55 + v * .12); return at(C.swing.R, u); } },
};
const S = SCENES[cena]; const near = +q.get('near') || 0; if (near) S.cam = [S.cam[0].map((v, i) => S.cam[1][i] + (v - S.cam[1][i]) * near), S.cam[1]]; for (const b of S.beams) post(V(...b)); if (cena === 'land') f.rig.pos.set(0, 0, 0);
let now = 0; const sh = new Shadows(r), post_ = new Post(r, W, H);
window.dur = S.dur; window.go = t => {
  while (now < t - 1e-6) { now += DT; G.uTime.value = now; const pose = S.run(now); f.update(DT, pose); if (gear) gear.update(DT); else for (const s of ['R', 'L']) web[s].update(DT, f.rig.world('ha' + s, V()), anchor[s], on[s], taut[s]); lights.update(DT); }
  sc.updateMatrixWorld(); const [cp, ct] = S.cam; cam.position.set(...cp); cam.lookAt(...ct); if (window.follow) { const c = f.rig.pos.clone().add(V(0, 1.1, 0)), d = V(...cp).sub(V(...ct)); cam.position.copy(c).add(d); cam.lookAt(c); } sh.update(sc, f.rig.pos.clone().setY(0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); post_.render(sc, cam);
};
window.go(DT); window.ready = 1;
