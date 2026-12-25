import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { shell, lay, fall, strandlock } from '../kit/hair.js';
import { panel, surf, strip } from '../kit/prologobc.js';
// The man in the black cloak (Prologue B), who carries the hurt boy off humming: brown hair swept to one side, a calm face, a heavy black cloak to the calves thrown back off a dark waistcoat.
export default () => {
  const A = avatar({ ...ADULT, build: .45, arm: prof([0, 1.14], [.3, 1.10], [.6, .98], [1, .98]), headK: .94, wide: .040, neckK: 1.10, jaw: [.010, .98], browS: .04, browH: 1.6, eye: [1.06, .98], lid: .80 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#dcae90', hair = '#5a3720', tip = '#8c5c34', deep = '#32200f', cloak = '#17161b', lining = '#24202a', vest = '#232129', shirt = '#4a4852', legs = '#1b1a20', leather = '#2a201a', metal = '#6a675e';
  skull(b, A, deep, skin, .082); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .012 - y, wx - .045 - abs(x))).push(() => .007), { color: shirt, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .94, ny - .030 - y, sx + .005 - abs(x), z > 0 && y > 1.24 ? abs(x) - (y - 1.24) * .30 : 1))._relax(6).push(() => .016), { color: vest, th: .006, mat: 0 });
  for (const y of [1.20, 1.13, 1.06]) b.geo(new THREE.SphereGeometry(.008, 8, 6), y > 1.08 ? 'mid' : 'spine', metal, 4, T(.006, y, surf(A, .006, y) + .024));
  both((s, n) => rolled(b, 'fw' + n, wx - .10, wx - .048, J['ha' + n], s, [[0, .036], [0, .046], [1, .043], [1, .032]], '#1d1b22'));
  b.mesh(trousers(A, { top: 1.0, bot: .12, k: prof([.12, .014], [.3, .022], [.55, .018], [.9, .016], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .010 + .015 * near(y, .18, .08), pin: (x, y) => max(smooth(.90, .95, y), .22), drop: .15 } });
  b.mesh(waist(A, .962, 1.000, .034), { color: leather, th: .009, mat: 5 });
  boots(b, A, { color: '#1a1614', sole: '#0c0a09', top: .36, off: .018, cuff: '#2a221e' });
  // the cloak: shoulders and sleeves as one heavy mass, open in front, a standing collar fallen wide; the fall of it is free cloth behind and at the sides
  const open = prof([1.0, .150], [1.2, .120], [1.34, .098], [1.46, .082]);
  b.mesh(body.clip((x, y, z) => min(y - 1.02, wx - .085 - abs(x), abs(x) < .15 ? ny + .002 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(12).loop().push((x, y) => .022 + .014 * smooth(ex, ex + .18, abs(x))), { color: cloak, inner: lining, th: .011 });
  collar(b, 'chest', cloak, t => { const a = (180 - 140 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .100, ny + .002 - .040 * f ** 3, C * .095 + .006], [S * .126, ny + .026 - .080 * f ** 2, C * .118 + .014]]; }, 36, .009, 0);
  // the cloak itself over the shoulders: one fall of heavy cloth from the collar to the elbows, open in front
  { const rows = []; for (let j = 0; j <= 9; j++) { const v = j / 9; rows.push(Array.from({ length: 45 }, (_, i) => { const a = lerp(34, 326, i / 44) * DEG, S = Math.sin(a), C = Math.cos(a), side = abs(S), fold = .012 * v * Math.sin(a * 11), rx = lerp(.100, sx + .150, Math.pow(v, .42)) + fold, rz = lerp(.096, C > 0 ? .180 : .172, Math.pow(v, .5)) + fold; return [S * rx, ny + .022 - .085 * Math.min(1, v * 2.2) * side - (.36 - .04 * side * side + .08 * max(0, -C)) * Math.pow(v, 1.2), C * rz]; })); }
    strip(b, rows, (x, y) => { const k = smooth(sx - .05, sx + .07, abs(x)) * smooth(ny - .02, ny - .18, y); return { chest: 1 - .18 * k, [x > 0 ? 'upL' : 'upR']: .18 * k }; }, '#201e26', { inner: lining, th: .009 }); }
  // a chain across the chest holds it
  b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.082, 1.385, .166), V(0, 1.340, .172), V(-.082, 1.385, .166)]), 20, .005, 6), 'chest', metal, 4);
  for (const s of [1, -1]) b.geo(new THREE.CylinderGeometry(.019, .019, .010, 16), 'chest', metal, 4, T(s * .084, 1.387, .168, Math.PI / 2));
  const drop = (name, a, w, r, len) => panel(name, a, { w, r, len, y: 1.09, color: cloak, inner: lining, spread: .085, cols: 6, rows: 12, grav: 9, wind: .8, legScale: 1.6 });
  { const D = dress(b, A); D.pouch(leather, '#1c140f', { x: .14, w: .055, h: .085, off: .06 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, deep, { k: 1.07, brow: .62, side: -.02, nape: -.66 });
    lay(b, hair, tip, [[10, 9, 70, .048, .30, .02], [30, 11, 74, .048, .28, .012], [56, 13, 76, .046, .22, 0], [82, 14, 68, .044, .22, -.004], [106, 14, 54, .040, .26, .006]], { seed: 14, tilt: 6, swirl: 34, k: 1.13, brow: .66, side: -.22, nape: -.70 });
    fall(b, hair, tip, [[-46, -.108, 1.648, .032, .022, -.012], [-18, -.066, 1.686, .036, .03, -.022], [6, -.026, 1.702, .040, .034, -.040], [30, .048, 1.716, .036, .03, .030], [52, .106, 1.660, .030, .02, .012]]);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .098, 1.722, .048), V(s * .122, 1.660, .046), V(s * .112, 1.596, .036), V(s * .122, 1.548, .030)], .022, { th: .3, seg: 14 });
  });
  return { id: 'manto', A, b, scale: 1.045, lift: .055, sho: sx + .01, weapon: null, legScale: 1.5, face: { skin, blush: '#c08066', lash: '#22140c', brow: '#45290f', eye: { col: '#7a4a22', dark: '#32190a', light: '#c89058' }, iris: .74 },
    cloth: [drop('c1', 180, .24, .165, .72), drop('c2', 137, .17, .180, .70), drop('c3', -137, .17, .180, .70), drop('c4', 96, .15, .200, .66), drop('c5', -96, .15, .200, .66), drop('c6', 62, .08, .200, .60), drop('c7', -62, .08, .200, .60)] };
};
