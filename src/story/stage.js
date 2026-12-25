// The stage the scenes are played on: the scenery of the mission, and on it, in 3D, whoever speaks and whoever is with him.
// It borrows the arena the game built (and gives it back), has figures and a camera of its own, and never touches the fight.
import * as THREE from 'three';
import { G, aimKey } from '../render/cel.js'; import { loadFighter, Fighter } from '../characters/fighter.js'; import { dress, body } from '../characters/roster.js';
import { BOSSES } from '../combat/bosses.js'; import { HEROES } from '../combat/tuning.js'; import { NEUTRAL, Animator } from '../anim/pose.js'; import { CALM } from '../ui/palco.js';
import { ARENAS } from '../world/arenas.js'; import { moodOf } from '../world/moods.js'; import { V, clamp, damp, dampAngle } from '../core/math.js';

/** where they stand: the heroes come in from the left, everybody else from the right. x, z, and how far they are turned from the camera (radians) */
const LEFT = [[-1.05, .05, .62], [-1.95, -.35, .5], [-2.8, -.75, .42]], RIGHT = [[1.2, 0, -.62], [2.15, -.45, -.5], [3.0, -.9, -.4]];
/** people alone on their side of nothing: around the middle */
const MIDDLE = [[0, 0, 0], [-1.05, -.3, .3], [1.05, -.3, -.3], [-2.0, -.7, .4], [2.0, -.7, -.4]];
/** a stage whose middle is no place to stand (a pit, a pillar, a table): where to put the group instead, and which way it faces */
const SPOTS = { kai: [0, 0, 9] };
/** standing at ease for those who are not one of the three */
const PLAIN = { h: [0, .93, 0], hr: [0, 0, 0], s: [1, 0, 0], hd: [0, 0, 0], RF: [-.12, 0, 0, -10, 0], LF: [.13, 0, .02, 11, 0] };
const FOV = 34, TAN = Math.tan(FOV * Math.PI / 360);
/** the distance the front row is usually seen from, and the height nothing should look taller than from there */
const NEAR = 4.6, TALL = 2.5;
export const hasBody = id => !!(HEROES[id] || BOSSES[id] || SHEETS[`../../fighters/${id}/fighter.json`]);
const SHEETS = import.meta.glob('../../fighters/*/fighter.json');

export class Stage {
  constructor(g) { this.g = g; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.cam = new THREE.PerspectiveCamera(FOV, 1, .1, 260); this.cam.layers.enableAll(); this.actors = {}; this.on = []; this.speaker = null; this.ready = false; this.clock = 0; this.look = V(0, 1.2, 0); this.dist = 4.5; this.snap = true; }
  /** a figure of its own for id: forged like the fighter's, or built by the battle that has a body of its own */
  async actor(id) {
    if (this.actors[id]) return this.actors[id];
    const B = BOSSES[id], f = B?.figure ? await B.figure() : new Fighter(await loadFighter(body(id))); if (!B?.figure) await dress(f, HEROES[id] ? id : body(id));
    if (B?.prop) f.arm(B.prop);
    const hero = !!HEROES[id], creature = !!(B?.figure || B?.big > 1.4), stance = hero ? CALM[id] : creature ? B.stance : PLAIN;
    f.group.visible = false; this.scene.add(f.group);
    return this.actors[id] = { id, f, hero, creature, big: Math.max(1, B?.big || 1), stance, an: creature && B.stance ? new Animator(B.stance, B.style || {}) : null, yaw: 0, head: 1.75, at: V(), turn: 0 };
  }
  /** the arena under them: the game's own, moved over for as long as the scene lasts */
  async set(name) {
    if (this.name === name) return; this.giveBack(); const g = this.g, n = ARENAS[name] ? name : 'courtyard', A = g.build(n);
    this.name = name; this.n = n; this.arena = A; this.was = { parent: A.scene.parent, visible: A.scene.visible, y: A.scene.position.y, eye: A.eye };
    this.scene.add(A.scene); A.scene.visible = true; A.scene.position.y = 0; if ('eye' in A) A.eye = this.cam.position; A.setPhase?.(0, true); A.shadowDirty = true; g.shadows.dirty = true;
    if (!g.headless) { await g.compile(A.scene, this.scene, this.cam); }
  }
  giveBack() {
    const A = this.arena; if (!A) return; const g = this.g, w = this.was; w.parent.add(A.scene); A.scene.visible = this.n === g.shown; A.scene.position.y = w.y; if ('eye' in A) A.eye = w.eye; if (this.n === g.shown) A.setPhase?.(g.boss?.stage || 0, true); A.shadowDirty = true; this.arena = null; this.name = '';
  }
  async prepare(arena, ids) {
    await this.set(arena); for (const id of ids) { try { const a = await this.actor(id); if (!this.g.headless) await this.g.compile(a.f.group, this.scene, this.cam); } catch (e) { console.warn('scene: no figure for ' + id, e); } }
  }
  /** who stands on each side. A change of company is a cut, not a walk */
  cast(left, right) {
    const list = [...left, ...right].filter(id => this.actors[id]), key = left.join() + '|' + right.join(); if (key === this.key) return false; this.key = key;
    for (const a of Object.values(this.actors)) a.f.group.visible = false;
    const L = left.filter(id => this.actors[id]), R = right.filter(id => this.actors[id]), one = !L.length || !R.length;
    this.on = list.map(id => {
      const a = this.actors[id], side = L.includes(id) ? L : R, i = side.indexOf(id), slot = one ? MIDDLE[i % 5] : (side === L ? LEFT : RIGHT)[i % 3];
      a.at.set(slot[0], 0, slot[1]); a.yaw = a.turn = slot[2]; a.f.group.visible = true; for (const c of a.f.cloths) c.ready = false;
      return a;
    });
    for (const a of this.on) for (let k = 0; k < 45; k++) this.pose(a, 1 / 60);
    /* a giant stands as far back as it takes to be seen over the others, not to crowd them out of the picture */
    for (const a of this.on) {
      a.head = clamp(a.f.rig.world('head', V()).y + .22 * a.big, 1.2, 12); if (a.head < TALL + .2) continue;
      const back = clamp(NEAR * ((a.head - 1) / (TALL - 1) - 1), 0, 16), k = 1 + back / NEAR; a.at.x = a.at.x * k * (1 + (a.big - 1) * .12); a.at.z -= back; this.pose(a, 1 / 60);
    }
    this.snap = true; this.g.shadows.dirty = true; return true;
  }
  /** for the chapter's icon (tools/chapters.mjs): one opponent alone, a little right of the middle, on the ground he is fought on */
  /** near: under 1 brings the camera closer, for a body that reads too small or with something in the way */
  poster(id, near = 1, side = 0) {
    this.cast([], [id]); const a = this.on[0]; if (!a) return; a.at.set(0, 0, 0); a.yaw = a.turn = -.3; for (let i = 0; i < 40; i++) this.pose(a, 1 / 60);
    a.f.rig.apply?.(); this.scene.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(a.f.group, true); this.shown_ = { a, top: b.max.y, wide: b.max.x - b.min.x, mid: (b.min.x + b.max.x) / 2, near, side };
  }
  speak(id) { this.speaker = this.on.find(a => a.id === id) || null; this.said = this.clock; }
  /** breathing; the one who speaks moves his head with his words, the others turn to hear him */
  pose(a, dt) {
    const t = this.clock + a.at.x * 1.7, br = Math.sin(t * 1.5), S = this.speaker, talking = S === a, fresh = talking ? clamp(1 - (this.clock - this.said) / 3.2, 0, 1) : 0;
    let look = 0, yaw = a.yaw;
    if (S && S !== a) { const to = Math.atan2(S.at.x - a.at.x, S.at.z - a.at.z + .9); look = clamp((to - a.yaw) * 180 / Math.PI, -38, 38); yaw = a.yaw + (to - a.yaw) * .18; }
    else if (talking && this.on.length > 1) { const o = this.on.find(b => b !== a), to = Math.atan2(o.at.x - a.at.x, o.at.z - a.at.z + .9); look = clamp((to - a.yaw) * 180 / Math.PI, -22, 22); }
    a.turn = this.snap ? yaw : dampAngle(a.turn, yaw, 4, dt); a.look = this.snap ? look : damp(a.look || 0, look, 5, dt);
    let P;
    if (a.an) P = a.an.update(dt);
    else {
      const C = a.stance, nod = Math.sin(this.clock * 7.3) * 2.6 * fresh;
      P = { ...NEUTRAL, ...C, two: 0, hang: 1, h: [C.h[0], C.h[1] - br * .003, C.h[2]], s: [C.s[0] + br * 1.3 + fresh * 2.5, C.s[1] + a.look * .18, C.s[2]], hd: [C.hd[0] + nod, a.look * .82, C.hd[2]] };
    }
    a.f.rig.pos.copy(a.at); a.f.rig.yaw = a.turn; a.f.rdt = dt; a.f.update(dt, P);
  }
  /** the frame: everybody in, from the knees up, leaning towards whoever speaks */
  aim(dt) {
    const c = this.cam, asp = innerWidth / innerHeight;
    if (this.shown_) {
      /* a man from the thighs up, filling the height; anything that is not one, whole */
      const q = this.shown_, big = q.a.creature, top = big ? q.top : q.a.head + .06, low = big ? -.1 * q.top : .72, seen = Math.max((top - low) * 1.08, big ? q.wide / asp * 1.02 : 0), dist = q.near * seen / (2 * TAN), y = low + (top - low) / 2, x = q.mid - seen * asp * .09;
      c.aspect = asp; c.position.set(x + (q.side - .16) * dist, y - .1 * seen, dist * .99); c.lookAt(x, y, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.dist = dist; this.look.set(x, y, 0); return 0;
    }
    let lo = 0, hi = 0, top = 1.95, depth = 0, sx = 0;
    /* measured as they appear on the plane of the front row: what stands behind looks smaller */
    if (this.on.length) { lo = Infinity; hi = -Infinity; for (const a of this.on) { const s = NEAR / (NEAR - Math.min(0, a.at.z)), w = .48 * a.big * s, x = a.at.x * s; lo = Math.min(lo, x - w); hi = Math.max(hi, x + w); top = Math.max(top, 1 + (a.head - 1) * s + .14); if (a.head < TALL + .2) depth = Math.min(depth, a.at.z); if (a === this.speaker) sx = x; } } else { lo = -1.6; hi = 1.6; }
    top = Math.min(top, TALL + .1); /* past that the giant runs off the top, and the people stay where they are */
    let mid = (lo + hi) / 2; if (this.speaker) mid += (sx - mid) * .18;
    const high = top - .55 /* the legs go under the words */, dist = Math.max(high / (2 * TAN), (2 * Math.max(hi - mid, mid - lo) + .25) / (2 * TAN * asp), 3.1);
    const seen = 2 * TAN * dist, y = top + .1 - seen / 2;
    const k = this.snap ? 1 : 1 - Math.exp(-2.6 * dt); this.look.x += (mid - this.look.x) * k; this.look.y += (y - this.look.y) * k; this.dist += (dist - this.dist) * k;
    const sway = Math.sin(this.clock * .17) * .07, drift = this.on.length ? 0 : Math.sin(this.clock * .09) * .5;
    c.aspect = asp; c.position.set(this.look.x + sway + drift, Math.max(.6, this.look.y + .06), this.dist); c.lookAt(this.look.x, this.look.y, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    return -depth;
  }
  draw(dt) {
    if (!this.ready || !this.arena) return false; const g = this.g, P = g.post, A = this.arena; this.clock += dt;
    const S = SPOTS[this.n]; A.scene.visible = true;
    // the arenas write their own light every frame: the game's is written again by itself once the scene is over
    G.uFog.value.set(18, 95, .85); G.uShift.value = 0; G.uWild.value = A.wild || 0; G.uDial.value = 0; G.uCrack.value = 0; G.uPLp.value.forEach(v => v.set(0, -50, 0, 1));
    A.update(dt); if (S) { A.scene.position.set(-S[0], -(S[1] || 0), -S[2]); }
    const M = moodOf(this.n), was = { ...P.fx }, held = [G.uGloss.value, G.uRimK.value, G.uLineK.value, P.comp.uniforms.glow.value, P.reach];
    P.mood(M); P.comp.uniforms.glow.value = M.glow; G.uGloss.value = M.gloss; G.uRimK.value = M.rim; G.uLineK.value = M.line;
    for (const a of this.on) this.pose(a, dt);
    const depth = this.aim(dt); this.snap = false;
    for (const n in P.fx) P.fx[n] = 0; P.fx.vign = .34; P.reach = this.dist + 3;
    // the scenery goes soft behind them, so that nothing of it competes with the faces
    const c = P.comp.uniforms; c.dofA.value = this.dist + depth + 1.6; c.dofB.value = this.dist + depth + 9; c.dofR.value = 2.1;
    this.scene.updateMatrixWorld(); aimKey(this.cam, dt || 1); g.shadows.update(this.scene, V(this.look.x, .8, -.3), A.shade); P.render(this.scene, this.cam);
    c.dofA.value = 11; c.dofB.value = 32; c.dofR.value = 1; Object.assign(P.fx, was); [G.uGloss.value, G.uRimK.value, G.uLineK.value, P.comp.uniforms.glow.value, P.reach] = held;
    return true;
  }
  close() {
    const g = this.g; this.ready = false; this.giveBack(); for (const a of Object.values(this.actors)) this.scene.remove(a.f.group); this.actors = {}; this.on = []; g.look(); g.shadows.dirty = true; g.seenKey = '';
  }
}
