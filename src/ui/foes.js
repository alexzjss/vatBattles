// The bars over the heads of common enemies: the members of a squad (combat/squad.js, combat/wild/foes.js). A task with `elite` set (the gate's two keepers) keeps the boss bar instead.
import * as THREE from 'three';
const P = new THREE.Vector3(), FAR = 18, HOLD = .5;
const make = box => { const e = document.createElement('div'); e.hidden = true; e.innerHTML = '<b></b><div class="f"><u></u><i></i></div>'; box.append(e); return e; };
export function foes(g, box, boss) {
  const T = g.task, list = T && !T.elite && (T.sq?.all || T.pack?.all) || null, mob = !!list?.includes(g.boss); boss.classList.toggle('mob', mob); boss.classList.toggle('bare', !!T?.pack); /* the open world has no objective to write up there */
  const els = box.children, show = list && g.state === 'fight' && !g.cine && !g.over; let n = 0;
  if (show) for (const B of list) {
    if (B.out || B.dead) continue; const k = Math.max(0, B.hp / B.maxHp), aim = B === g.boss, far = B.pos.distanceTo(g.player.pos);
    if (k >= 1 && !(aim && B.st !== 'hunt') && (B.st === 'hunt' || far > FAR)) continue;
    B.rig.world('head', P); P.y += .62; const d = P.distanceTo(g.cam.position); P.project(g.cam); if (P.z > 1 || Math.abs(P.x) > 1.05 || Math.abs(P.y) > 1.05) continue;
    const e = els[n++] || make(box), [name, bar] = e.children, [ghost, life] = bar.children; e.hidden = false;
    if (e._b !== B) { e._b = B; e._g = k; e._k = k; e._hit = 0; name.textContent = B.C.name; }
    // the pale part waits a moment after a blow, then follows
    if (k < e._k) e._hit = g.time; e._k = k; const dt = Math.min(.1, Math.max(0, g.time - (e._t ?? g.time))); e._t = g.time; e._g = k > e._g ? k : g.time - e._hit > HOLD ? Math.max(k, e._g - dt * .8) : e._g;
    life.style.transform = `scaleX(${k.toFixed(4)})`; ghost.style.transform = `scaleX(${e._g.toFixed(4)})`;
    e.className = (aim ? 'aim ' : '') + (B.K?.great ? 'great ' : '') + (B.shield ? 'shield' : '');
    const s = Math.min(1, Math.max(.65, 9 / d)); e.style.transform = `translate(${((P.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - P.y) / 2 * innerHeight).toFixed(1)}px) scale(${s.toFixed(3)})`;
  }
  for (; n < els.length; n++) els[n].hidden = true;
}
