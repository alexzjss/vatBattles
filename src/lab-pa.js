// Dev-only viewer of the creatures of Prologue A (they are not registered in the game).
// lab-pa.html?items=who:clip:t:yaw,...  who: nightslasher nsblade redfury nswolf voidwolf golem hatchling
// clip: idle, walk, a clip or attack id (see prologueClips.js and characters/prologue), die. t in seconds.
// &fx=shatter|chain|smoke|orbs|cloak|aura  &ft=seconds of the effect   &d= distance  &y= height  &cx= side  &sp= spacing
import * as THREE from 'three';
import { prologueFigure, PROLOGUE_FIGHTERS } from './characters/prologue/index.js';
import { nightslasherClips, nsbladeClips, redfuryClips, NF, NSB, RFS, STYLE } from './anim/prologueClips.js'; import { Animator, sample } from './anim/pose.js';
import { Shatter, FlameChain, Smoke, VoidOrbs, Cloak } from './vfx/prologueFx.js';
import { celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#8a7a68'); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 200);
const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl);
const OWN = { nightslasher: [nightslasherClips, NF], nsblade: [nsbladeClips, NSB], redfury: [redfuryClips, RFS] };
const items = q.get('items').split(',').map(s => { const [who, cl = 'idle', t, yaw] = s.split(':'); return { who, cl, t: +t || 0, yaw: (+yaw || 0) * Math.PI / 180 }; });
const sp = +(q.get('sp') || 1.8), extra = [], DT = 1 / 60;
for (const [i, it] of items.entries()) {
  const f = it.f = await prologueFigure(it.who); f.rig.pos.set((i - (items.length - 1) / 2) * sp, 0, 0); f.rig.yaw = it.yaw; sc.add(f.group);
  if (PROLOGUE_FIGHTERS.includes(it.who)) {
    const [clips, stance] = OWN[it.who]; let pose = stance;
    if (it.cl === 'walk') { const an = new Animator(stance, STYLE[it.who]); for (let k = 0; k < it.t * 60; k++) pose = an.update(DT, 0, 2.6, 3); }
    else if (it.cl === 'T') pose = { ...NF, R: [-.75, 1.42, 0], L: [.75, 1.42, 0] };
    else if (it.cl !== 'idle') pose = sample(clips[it.cl], it.t);
    for (let k = 0; k < 40; k++) f.update(DT, pose);
  } else {
    const boss = it.cl === 'idle' || it.cl === 'walk' ? null : it.cl === 'die' ? { st: 'dying', t: 0 } : { st: 'attack', aid: it.cl, at: 0, t: 0 }; f.boss = boss; if (it.cl === 'walk') f.walk = it.who === 'golem' ? .9 : it.who === 'hatchling' ? .5 : 2.2; if (it.cl === 'run') { f.walk = 7; f.boss = null; }
    const n = Math.max(1, Math.round((boss ? it.t : 1 + it.t) * 60)); for (let k = 0; k < n; k++) { if (boss) boss.at = boss.t = (k + 1) * DT; f.update(DT); }
  }
}
const fx = q.get('fx'), ft = +(q.get('ft') || .8), A = items[0].f;
if (fx === 'shatter') { sc.updateMatrixWorld(true); const s = new Shatter(A, sc, {}); for (let k = 0; k < ft * 60; k++) s.update(DT); window.shards = s.shards; }
if (fx === 'chain') { const c = new FlameChain(sc), from = A.rig.world('haL', V()), to = from.clone().add(V(Math.sin(A.rig.yaw) * 2.2, -.1, Math.cos(A.rig.yaw) * 2.2)); c.update(ft); c.set(from, to, 1); }
if (fx === 'smoke') { const s = new Smoke(sc); for (let k = 0; k < 120; k++) s.step(DT, A.rig.pos); A.power('#3a6cff', .5); }
if (fx === 'aura') A.power('#3a6cff', .5);
if (fx === 'orbs') { const o = new VoidOrbs(sc), from = A.muzzle(V()), to = from.clone().add(V(Math.sin(A.rig.yaw) * 4, -.6, Math.cos(A.rig.yaw) * 4)); o.fire(from, to); for (let k = 0; k < ft * 60; k++) o.update(DT, to); }
if (fx === 'cloak') { const c = new Cloak(A); c.set(true, ft); }
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + .3, D); cam.lookAt(cx, y, 0); const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H); post.render(sc, cam);
window.info = 'ok'; window.ready = 1;
