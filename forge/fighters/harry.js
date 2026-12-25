import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { reach, hoop } from '../kit/l2b.js';
// 213, Harry of the hunters' squad: rough auburn hair, the squad's black high-necked uniform, a short bottle-green cape off the left shoulder,
// wrapped shins, and on each wrist the reel that throws the threads (they run on blood: a small red vial). A katana.
WEAPONS.hunterkatana = () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.05, 1.02, .0185, .07, .07, .8), '#cfd8e6', 4], [new THREE.CylinderGeometry(.0165, .0155, .27, 8), '#17201c', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0166, .0035, 5, 8), '#8a2a26', 0, T(0, -.19 + i * .05, 0, Math.PI / 2 + .35)]),
  [new THREE.CylinderGeometry(.045, .045, .011, 20), '#3c3a3e', 4, T(0, .050, 0)], [new THREE.TorusGeometry(.045, .006, 6, 8), '#8a7a50', 4, T(0, .050, 0, Math.PI / 2)], [new THREE.CylinderGeometry(.02, .02, .02, 8), '#8a7a50', 4, T(0, -.225, 0)]]) });
export default () => {
  const A = avatar({ ...YOUNG, build: .9, wide: .022, slant: .05, browS: .14, eye: [1.12, 1.16], jaw: [.004, .95] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#eab894', hair = '#6e261c', sheen = '#b4523a', root = '#3c140e', uni = '#1d1e25', uni2 = '#121318', cape = '#1f3a2e', cape2 = '#14241e', wrap = '#cfc6b4', brass = '#a8905a', boot = '#1b1718';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .94, ny + .006 - y, wx - .055 - abs(x)))._relax(8).push(() => .014), { color: uni, inner: uni2, th: .006, mat: 5 });
  collar(b, 'neck', uni, t => { const a = (180 - 172 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .072, ny - .020, C * .068 + .005], [S * .072, ny + .052, C * .068 + .008]]; }, 30, .007, 0);
  const D = dress(b, A);
  D.studs(brass, { y0: 1.04, y1: 1.40, n: 6, r: .011, off: .024 });
  b.mesh(trousers(A, { top: .975, bot: .36, k: prof([.36, .020], [.48, .052], [.62, .040], [.85, .024], [1.0, .010]) }), { color: uni, th: .005, sim: { grow: (x, y) => .010 + .030 * near(y, .50, .13), pin: (x, y) => max(smooth(.89, .94, y), smooth(.40, .38, y), .14), drop: .24 } });
  b.mesh(body.clip((x, y) => min(.40 - y, y - .10))._relax(10).push((x, y) => .010 + .0025 * abs(Math.sin(y * 90 + abs(x) * 50))), { color: wrap, th: .004, mat: 0 });
  boots(b, A, { color: boot, sole: '#0b090b', top: .12, off: .013, low: 1 });
  b.mesh(waist(A, .955, 1.015, .040), { color: '#d8d0c0', th: .012, mat: 0 }); b.geo(new THREE.BoxGeometry(.066, .050, .012), 'hips', brass, 4, T(0, .985, reach(A, 0, .985) + .052));
  // the reels on the wrists and the vials that feed them
  both((s, n) => { const h = J['ha' + n], B = 'fo' + n;
    rolled(b, 'fw' + n, wx - .150, wx - .052, h, s, [[0, .030], [0, .046], [1, .040], [1, .026]], '#2a2224', 20, 5);
    b.geo(new THREE.CylinderGeometry(.026, .026, .030, 18), B, '#4a464c', 4, T(s * (wx - .085), h.y + .050, h.z)); for (const d of [-.016, .016]) b.geo(new THREE.TorusGeometry(.027, .004, 5, 18), B, brass, 4, T(s * (wx - .085), h.y + .050 + d * .9, h.z, Math.PI / 2));
    b.geo(new THREE.CylinderGeometry(.008, .008, .062, 10), B, '#b01c22', 5, T(s * (wx - .120), h.y + .046, h.z + .022, 0, 0, Math.PI / 2)); for (const d of [-.034, .034]) b.geo(new THREE.CylinderGeometry(.0095, .0095, .008, 10), B, brass, 4, T(s * (wx - .120) + d, h.y + .046, h.z + .022, 0, 0, Math.PI / 2));
    b.geo(new THREE.ConeGeometry(.007, .030, 6), B, '#c8ccd4', 4, T(s * (wx - .055), h.y + .044, h.z, 0, 0, -s * Math.PI / 2));
  });
  // the half cape: over the left shoulder, to the elbow behind
  sheet(b, (u, v) => { const a = lerp(.25, 3.55, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.082, sx + .125, Math.pow(v, .75)), rz = lerp(.090, .190, Math.pow(v, .7)); return [rx * S, ny + .03 - .12 * v - (.18 + .14 * smooth(.2, -.8, C)) * v * v, C * rz - .008]; }, 26, 9, { color: cape, inner: cape2, bone: x => { const k = smooth(sx - .03, sx + .09, x) * .6; return { chest: 1 - k, upL: k }; } });
  b.geo(new THREE.TorusGeometry(.020, .006, 8, 18), 'chest', brass, 4, T(.060, ny - .050, reach(A, .06, ny - .05) + .040));
  D.strap('#3a2c22', { dir: -1, y: 1.14, off: .028, buckle: brass }); D.pouch('#3a2c22', '#2a1e18', { x: -.15, off: .068 });
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.075 });
    flames(b, hair, sheen, [
      { el: -18, az: [105, 255], n: 7, L: .08, w: .040, rise: .35, dir: [0, -.8, -.3], curl: [0, .3, -.2] },
      { el: 14, az: [82, 278], n: 11, L: .10, w: .045, rise: .55, dir: [0, -.2, -.6], curl: [0, .4, 0] },
      { el: 45, az: [54, 306], n: 11, L: .12, w: .047, rise: .50, dir: [0, .2, -.6], curl: [0, .3, -.2] },
      { el: 72, az: [-160, 160], n: 11, L: .12, w: .044, rise: .50, dir: [.2, .3, -.3], curl: [0, -.3, -.3], fan: 1.0 },
    ], { seed: 23 });
    drape(b, hair, sheen, [[-60, 50, -.104, 1.642, .030, .030, -.01, -.012], [-30, 60, -.062, 1.676, .032, .036, .01, -.008], [-4, 62, -.014, 1.670, .032, .034, -.02, .012], [28, 60, .050, 1.686, .030, .030, .02, .012], [58, 50, .104, 1.650, .028, .028, .01, .012]]);
  });
  return { id: 'harry', A, b, scale: .972, lift: .035, sho: sx + .01, weapon: 'hunterkatana', face: { skin, blush: '#d4846e', lash: '#2a100c', brow: '#4a1a12', eye: { col: '#4a7a5a', dark: '#163020', light: '#b8e0c0' }, iris: .84, mouthW: 42, sheet: 1 }, cloth: [] };
};
