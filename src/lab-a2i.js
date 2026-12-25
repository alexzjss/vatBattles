// Dev-only viewer of the items of Act II. lab-a2i.html?item=colt&who=thomas&t=seconds&yaw=&d=&y=&cx=&pitch=&turn=&state=&bg=
// who: a fighter holds it (without it the thing stands alone). state: open, absorb, closed, sign, on, sheathed (per item). item=mao is the whole event.
import * as THREE from 'three';
import * as A2 from './characters/ato2/index.js'; import { loadFighter, Fighter } from './characters/fighter.js'; import { stanceOf } from './anim/playerClips.js'; import { NEUTRAL } from './anim/pose.js';
import { celEnv, prep, aimKey, G } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight, num = (k, d = 0) => +(q.get(k) ?? d); const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#6d6258'); const cam = new THREE.PerspectiveCamera(num('fov', 30), W / H, .02, 200);
const item = q.get('item'), who = q.get('who'), state = q.get('state') || '', T = num('t', 1.5), DT = 1 / 60;
if (!q.get('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
let f, pose;
if (who) { f = new Fighter(await loadFighter(who)); f.rig.yaw = num('yaw') * Math.PI / 180; sc.add(f.group); pose = stanceOf(who, 'katana'); // pose=show: a hand held out in front with something on it (mao= which)
if (q.get('pose') === 'show') { const h = q.get('mao') || 'L', o = h === 'L' ? 'R' : 'L', k = h === 'L' ? 1 : -1; pose = { ...NEUTRAL, two: 0, arm: 0, h: [0, .94, 0], RF: [-.16, 0, 0, -10, 0], LF: [.16, 0, 0, 10, 0], [h]: [k * .17, 1.12, .34], [h + 'g']: [-k, .1, .15], [o]: [-k * .27, .85, .05] }; }
// pose=aim: the right arm out, for what is gripped
if (q.get('pose') === 'aim') pose = { ...NEUTRAL, two: 0, arm: 1, h: [0, .94, 0], RF: [-.16, 0, -.1, -10, 0], LF: [.14, 0, .14, 10, 0], R: [-.18, 1.30, .48], Rg: [0, .05, 1], L: [.27, .85, .02] };
if (q.has('hang')) pose = { ...NEUTRAL, hang: 1, arm: 1, h: [0, .94, 0], RF: [-.14, 0, 0, -8, 0], LF: [.14, 0, 0, 8, 0] }; }
let p, ev; const all = [];
if (item === 'mao') { ev = new A2.MaoDoDestino(sc, { at: V(0, num('h', 1.4), 0) }); all.push(ev); }
else {
  p = A2[item](); sc.add(p.group); all.push(p);
  if (f) {
    if (item === 'colt' || item === 'katana' || item === 'caneta') p.segurar(f);
    else { f.steel(false); p.naPalma(f, q.get('mao') || 'L', { x: num('px'), y: num('py', item === 'livro' ? .06 : item === 'contrato' ? .02 : item === 'gema' ? .05 : item === 'amuleto' ? -.14 : .03), z: num('pz', item === 'livro' ? .14 : item === 'contrato' ? .10 : .03), rx: item === 'livro' ? -.5 : 0 }); }
    if (item === 'katana') { sc.add(p.bainha.group); p.bainha.cintura(f); all.push(p.bainha); if (state === 'sheathed') { p.embainhar(); f.steel(false); } }
  } else {
    p.group.position.set(0, num('h', 1), 0); p.group.rotation.set(num('pitch') * Math.PI / 180, num('turn') * Math.PI / 180, num('roll') * Math.PI / 180);
    if (item === 'katana') { sc.add(p.bainha.group); all.push(p.bainha); p.bainha.group.position.set(.14, num('h', 1), 0); p.bainha.group.rotation.copy(p.group.rotation); if (state === 'sheathed') { p.embainhar(); p.bainha.group.position.x = 0; } }
  }
  if (item === 'livro') { if (state === 'open') p.abrir(1); if (state === 'absorb') p.absorver(sc); }
  if (item === 'contrato') { if (state === 'open') p.abrir(1); if (state === 'sign') p.assinar(); }
  if (item === 'catalisador' && state === 'on') p.ativar(sc, f ? V(.0, 0, .0) : V(0, 0, 0));
}
for (let i = 0; i < Math.round(T * 60); i++) { G.uTime.value = i * DT; if (f) f.update(DT, pose); for (const x of all) x.update(DT); }
const D = num('d', 3), y = num('y', 1), cx = num('cx'); cam.position.set(cx, y + num('up', .15), D); cam.lookAt(cx, y, 0); if (q.has('at') && p) { sc.updateMatrixWorld(); const c = p.body.getWorldPosition(V()); c.y += num('ay'); cam.position.set(c.x, c.y + num('up', .05), c.z + D); cam.lookAt(c); }
const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H); post.render(sc, cam); window.info = 'ok'; window.ready = 1;
