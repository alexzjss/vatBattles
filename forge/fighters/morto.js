import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, YOUNG, ADULT, min, max, abs, waist, skinPart, boots, hairFit, trousers, near, DEG } from '../kit/tailor.js';
import { strandlock } from '../kit/hair.js';
import { skirt } from '../kit/ato1.js';
import { surf, boneAt } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { grime, tear } from '../kit/l2a.js';
// The living dead (201), first of the three: a townsman of the last century. Dry grey skin, sunken eyes, a torn shirt and an open
// waistcoat with one brace hanging, trousers ripped at one knee, one shoe lost. The other two are mortoa.js (a woman) and mortob.js (much older).
export const dead = (o = {}) => avatar({ ...(o.adult ? ADULT : YOUNG), build: .1, headK: .98, wide: o.wide ?? .014, neckK: .86, armL: 1.20, hand: 1.14, footK: 1.02, slant: .08, lid: .62, eye: [1.06, .86], jaw: [.014, .84], browS: .02,
  arm: prof([0, .98], [.3, .82], [.5, .80], [.7, .88], [1, .74]), leg: prof([0, .96], [.3, .84], [.5, .80], [.66, .86], [1, .72]), X: prof([1.0, .86], [1.15, .80], [1.32, 1.08], [1.5, 1.04]), Z: prof([1.0, .9], [1.2, .84], [1.4, 1.0]), ...o });
/** grey hide with dark rot and old bruises, in patches */
export const hide = (skin, rot, sore) => (x, y, z, c) => { const n = grime(x, y, z); return n > .34 ? c.set(rot) : n < -.50 ? c.set(sore) : c; };
/** sunken eyes and cracks on the face */
export const deadFace = (skin, blush, o = {}) => ({ skin, blush, lash: '#181214', brow: '#3a3430', sclera: '#b9b6a2', scleraShade: '#6e6a5e', eye: { col: '#c8ccb0', dark: '#6a6e58', light: '#eef0d8', line: '#26241c' }, iris: .46, bags: 1, hatch: 1, mouth: 'flat', inkCol: '#2e2628', ...o,
  marks: g => { g.save(); g.lineCap = 'round'; g.fillStyle = '#2e2630'; for (const s of [1, -1]) { g.globalAlpha = .5; g.beginPath(); g.ellipse(512 + s * 160, 560, 92, 74, 0, 0, 7); g.fill(); g.globalAlpha = .28; g.beginPath(); g.ellipse(512 + s * 188, 700, 44, 76, s * -.4, 0, 7); g.fill(); } g.strokeStyle = '#2a1e22'; g.globalAlpha = .7; for (const [w, p] of [[5, [[640, 300], [616, 380], [650, 430]]], [4, [[300, 660], [356, 700], [348, 756]]], [4, [[616, 380], [580, 396]]]]) { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } g.restore(); } });
export default () => {
  const A = dead(), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#7f857a', rot = '#666a5a', sore = '#77606a', shirt = '#8a8272', shirt2 = '#575044', vest = '#4a382c', vest2 = '#2a1f18', pants = '#3e3a40', pants2 = '#26232a', leather = '#3a2a20', hair = '#4a443c';
  b.mesh(body.clip((x, y) => y - .02)._relax(1), { color: skin, mat: 1, colorFn: hide(skin, rot, sore) });
  // the shirt: torn open at the neck, one sleeve gone above the elbow, holes
  b.mesh(body.clip((x, y, z) => min(y - .95 - tear(x, z, .02), ny - .010 - y, x > 0 ? ex + .02 + tear(y, z, .04) - x : wx - .11 + tear(y, z, .05) + x, z > 0 ? abs(x) - .012 - max(0, y - 1.24) * .5 : 1, -grime(x * .7, y * .7, z * .7) + .62))._relax(6).push((x, y) => .012 + .004 * Math.sin(x * 44 + y * 31)), { color: shirt, inner: shirt2, th: .005, colorFn: (x, y, z, c) => (grime(x * 1.6, y * 1.6, z) > .3 ? c.set(shirt2) : c) });
  b.mesh(body.clip((x, y, z) => min(y - 1.0 - tear(x, z, .025), 1.40 - y, sx + .005 - abs(x), ny - .03 - y, z > 0 ? abs(x) - .045 - max(0, y - 1.16) * .32 : 1))._relax(10).push(() => .024), { color: vest, inner: vest2, th: .007, mat: 5 });
  for (const y of [1.09, 1.135]) b.geo(new THREE.SphereGeometry(.007, 8, 6), 'spine', '#7a6a50', 4, T(-.052, y, surf(A, .052, y) + .030));
  // one brace still on the shoulder, the other hanging from the belt
  b.mesh(body.clip((x, y, z) => min(.011 - abs(x - .070), y - .98, ny - .02 - y)).push(() => .032), { color: leather, th: .004, mat: 5 });
  b.mesh(trousers(A, { top: .99, bot: .16, k: prof([.16, .014], [.3, .022], [.5, .016], [.62, .022], [.9, .014], [1.0, .008]) }).clip((x, y, z) => min(y - (x > 0 ? .17 : .40) - tear(x, z, .045), x < 0 ? max(abs(y - .50) - .035 - tear(y, x, .02), -z) : 1)), { color: pants, inner: pants2, th: .005, sim: { grow: (x, y) => .012 + .018 * near(y, .42, .2), pin: (x, y) => max(smooth(.90, .95, y), .2), drop: .15 } });
  b.mesh(waist(A, .945, .995, .030), { color: leather, th: .010, mat: 5 }); b.geo(new THREE.BoxGeometry(.050, .040, .012), 'hips', '#5a5048', 4, T(0, .97, surf(A, 0, .97) + .042));
  // one shoe, the other foot bare with its toes
  b.mesh(A.shoes.clip((x, y) => min(y - .012, x)).push(() => .006), { color: '#33241a', mat: 5 }); b.mesh(body.clip((x, y) => min(.20 - y, y - .06, x)).push(() => .014), { color: '#33241a', th: .006, mat: 5 });
  for (let i = -1; i <= 1; i++) b.geo(new THREE.ConeGeometry(.010, .040, 5), 'toR', '#40342c', 5, T(J.toR.x + i * .026, .018, J.toR.z + .050, 1.62));
  // thin dead hair: uneven wisps round a bare crown
  hairFit(b, A.fm.k, () => { for (let i = 0; i < 30; i++) { const q = i / 29, a = lerp(1.0, 5.28, q) + .09 * Math.sin(i * 7), S = Math.sin(a), C = Math.cos(a), e = 1.58 + .085 * ((i * 13) % 7) / 6, o = 1 + .10 * Math.sin(i * 3.7); strandlock(b, hair, '#6a6254', [V(S * .050, 1.793, C * .056), V(S * .118 * o, 1.760, C * .124 * o), V(S * .138 * o, 1.70, C * .136), V(S * .120 + .016 * Math.sin(i * 5), e, C * .118)], .0062 + .004 * ((i * 5) % 3) / 2, { th: .35, seg: 10 }); }
    for (const [x, x1, y] of [[-.052, -.086, 1.66], [-.018, -.034, 1.715], [.036, .070, 1.69], [.060, .100, 1.71]]) strandlock(b, hair, '#6a6254', [V(x * .4, 1.800, .010), V(x * .9, 1.792, .072), V(x, 1.768, .118), V(x1, y, .124)], .0055, { th: .35, seg: 10 }); });
  return { id: 'morto', A, b, scale: .985, lift: .03, sho: sx + .01, lod: 36000, weapon: null, legScale: 1.3, face: deadFace(skin, sore), cloth: [] };
};
