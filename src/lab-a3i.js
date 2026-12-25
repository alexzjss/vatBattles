// Dev-only viewer of the items of Act III. lab-a3i.html?item=garras&who=azrael&t=seconds&yaw=&pose=&state=&d=&y=&at&ay=&up=&cx=&turn=&pitch=&roll=&bg=
// who: a fighter holds or wears it (without it the thing stands alone). state: per item (chamas, jorro, sangue, disparo, abrir, tiro, gelo, tocar, apontar).
import * as THREE from 'three';
import * as A3 from './characters/ato3/index.js'; import { loadFighter, Fighter } from './characters/fighter.js'; import { stanceOf } from './anim/playerClips.js'; import { NEUTRAL } from './anim/pose.js';
import { celEnv, prep, aimKey, G, lights } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
import kazeIcon from './ui/items/kazerehai.js'; import { icon } from './ui/icons.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight, num = (k, d = 0) => +(q.get(k) ?? d); const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#6d6258'); const cam = new THREE.PerspectiveCamera(num('fov', 30), W / H, .02, 200);
const item = q.get('item'), who = q.get('who'), state = q.get('state') || '', T = num('t', 1.5), DT = 1 / 60, side = q.get('s') || 'R';
if (!q.get('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
let f, pose;
const base = { ...NEUTRAL, two: 0, arm: 1, h: [0, .94, 0], RF: [-.14, 0, -.04, -8, 0], LF: [.14, 0, .06, 8, 0] };
const POSES = {
  show: { ...base, arm: 0, L: [.17, 1.12, .34], Lg: [-1, .1, .15], R: [-.27, .85, .05] },
  two: { ...base, arm: 0, L: [.12, 1.14, .34], Lg: [-1, .1, .15], R: [-.12, 1.14, .34], Rg: [1, .1, .15] },
  aim: { ...base, R: [-.18, 1.30, .48], Rg: [0, .05, 1], L: [.27, .85, .02] },
  guard: { ...base, R: [-.30, 1.08, .30], Rg: [-.1, .2, 1], L: [.30, 1.08, .30], Lg: [.1, .2, 1] },
  sky: { ...base, R: [-.34, 1.78, .12], Rg: [-.1, 1, .1], L: [.34, 1.78, .12], Lg: [.1, 1, .1] },
  hang: { ...base, hang: 1 },
  flauta: { ...base, arm: 1, R: [-.30, 1.42, .19], Rg: [1, -.1, -.1], L: [-.05, 1.41, .25], Lg: [-1, .1, .1] },
};
if (who) { f = new Fighter(await loadFighter(who)); f.rig.yaw = num('yaw') * Math.PI / 180; sc.add(f.group); pose = POSES[q.get('pose')] || stanceOf(who, 'katana'); }
let p; const all = [];
const up = o => { sc.add(o.group); all.push(o); return o; };
if (item === 'icone') { document.body.innerHTML = `<div style="display:flex;gap:30px;align-items:center;background:#160e18;height:100vh;justify-content:center">${[200, 84, 32].map(s => `<div style="width:${s}px;height:${s}px">${icon.wrap ? icon.wrap(kazeIcon.kazerehai) : `<svg viewBox="0 0 96 96" width="${s}" height="${s}"><circle cx="48" cy="48" r="46" fill="#c6c9c3"/>${kazeIcon.kazerehai}</svg>`}</div>`).join('')}<div style="width:84px;height:84px">${icon('retalhadora')}</div></div>`; window.info = 'ok'; window.ready = 1; await new Promise(() => { }); }
p = up(A3[item](side));
if (f) {
  if (state === 'naBoca') { } else if (p.vestir) { p.vestir(f, side); if (q.has('par')) { const o = up(A3[item]()); o.vestir(f, side === 'R' ? 'L' : 'R'); o.irmao = true; }; f.steel(false); }
  else if (p.hold) p.segurar(f);
  else { f.steel(false); p.naPalma(f, q.get('mao') || 'L', { x: num('px'), y: num('py', .03), z: num('pz', .03), rx: num('prx'), ry: num('pry') }); }
} else { p.group.position.set(0, num('h', 1), 0); p.group.rotation.set(num('pitch') * Math.PI / 180, num('turn') * Math.PI / 180, num('roll') * Math.PI / 180); }
const start = () => { if (state === 'naBoca') p.naBoca(f); else if (state === 'apontar') p.apontar(V(num('ax', 3), num('az', 1.2), 0), sc); else if (state === 'disparar') for (const x of all) x.disparar?.(sc, V(num('ax', -1.6), num('az', 2.4), .6)); else if (state === 'tocar' || state === 'atirar' || state === 'gelar' || state === 'acordar') { p[state](sc, f); } else if (state) for (const x of all) x[state]?.(sc, f); if (item === 'nucleo' && !state) p.acordar(sc); if (q.has('blood')) p.sangue(sc); };
for (let i = 0; i < Math.round(T * 60); i++) { G.uTime.value = i * DT; if (i === 1) start(); if (f) f.update(DT, pose); for (const x of all) x.update(DT); lights.update(DT); }
sc.updateMatrixWorld();
const D = num('d', 3), y = num('y', 1), cx = num('cx'); cam.position.set(cx, y + num('up', .15), D); cam.lookAt(cx, y, 0);
if (q.has('at')) { const c = p.body.getWorldPosition(V()); c.y += num('ay'); const a = num('ca') * Math.PI / 180; cam.position.set(c.x + Math.sin(a) * D, c.y + num('up', .05), c.z + Math.cos(a) * D); cam.lookAt(c); }
const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H); post.render(sc, cam); window.info = 'ok'; window.ready = 1;
