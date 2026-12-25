// The page behind tools/prologos-bc.mjs (dev only): any of the cast of Prologues B and C, lit and drawn as the game does it.
import * as THREE from 'three';
import { figure, ClawMarks } from '../src/characters/prologuebc/index.js'; import { standOf } from '../src/anim/prologoBStances.js';
import { celEnv, prep, aimKey, G } from '../src/render/cel.js'; import { Shadows } from '../src/render/shadows.js'; import { Post } from '../src/render/post.js'; import { V } from '../src/core/math.js';
const q = new URLSearchParams(location.search), ids = q.get('id').split(','), mode = q.get('mode') || 'sheet', W = innerWidth, H = innerHeight;
const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.has('bg') ? '#' + q.get('bg') : '#6c6660');
if (!q.has('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#7a726c', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const yaws = q.has('yaws') ? q.get('yaws').split(',').map(Number) : mode === 'splash' ? [-14] : mode === 'face' ? [-12] : mode === 'head' ? [0, 40, 90, 180] : [0, 90, 180];
const sp = +(q.get('sp') || (mode === 'head' ? .62 : 1.25)), list = [];
for (const [j, id] of ids.entries()) for (const [i, a] of yaws.entries()) {
  const f = await figure(id), n = j * yaws.length + i; f.rig.pos.set((n - (ids.length * yaws.length - 1) / 2) * sp, 0, 0); f.rig.yaw = a * Math.PI / 180; sc.add(f.group); list.push({ f, id });
}
/** set on creatures before the pictures: what=state,... e.g. reveal, fly, nap, caw, sever */
const act = (q.get('act') || '').split(',');
for (const { f } of list) { if (act.includes('fly')) f.fly = 1; if (act.includes('nap')) f.nap = true; if (act.includes('neck')) f.sever?.('neck'); if (act.includes('legL')) f.sever?.('legL'); }
const marks = new ClawMarks(sc);
if (act.includes('claws')) for (const { f } of list) marks.at(V(f.rig.pos.x + .1, 1.2, .9), V(0, 0, 1), -.9, .8);
const boss = q.get('atk') ? { st: 'attack', aid: q.get('atk'), at: +(q.get('at') || 1) } : null;
for (let k = 0; k < 171; k++) for (const { f, id } of list) { if (boss) f.boss = boss; if (act.includes('reveal')) f.reveal?.(1); if (act.includes('caw') && k === 156) f.caw?.(); f.update(1 / 60, standOf(id)); }
marks.step(.3);
let cam; const F = list[0].f, head = F.rig.world('head', new THREE.Vector3());
if (mode === 'face') { cam = new THREE.PerspectiveCamera(14, 1, .1, 200); cam.position.set(head.x, head.y + .10, 2.3); cam.lookAt(head.x, head.y + .055, 0); }
else if (mode === 'head') { cam = new THREE.PerspectiveCamera(16, W / H, .1, 200); cam.position.set(0, head.y + .06, 6.2); cam.lookAt(0, head.y + .03, 0); }
else if (mode === 'splash') { const top = head.y + .24 * F.rig.scale; cam = new THREE.PerspectiveCamera(20, W / H, .1, 200); const mid = (top + .05) / 2, d = (top + .42) / 2 / Math.tan(10 * Math.PI / 180); cam.position.set(0, mid + .2, d); cam.lookAt(0, mid, 0); }
else { const y = +(q.get('y') || .98), d = +(q.get('d') || 7.4); cam = new THREE.PerspectiveCamera(24, W / H, .1, 200); cam.position.set(0, y + .27, d); cam.lookAt(0, y, 0); }
cam.updateMatrixWorld(); cam.layers.enableAll(); const sh = new Shadows(r); sh.update(sc, new THREE.Vector3()); aimKey(cam, 9);
const post = new Post(r, W, H); post.render(sc, cam);
const e = head.clone(); e.y += .05; e.project(cam); window.info = { eye: [(e.x + 1) / 2, (1 - e.y) / 2] }; window.ready = 1;
