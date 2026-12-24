import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { strandlock, shell } from '../kit/hair.js';
// The old man of the hut (chapter 8.5): a woodcutter of about seventy, thin white beard, a patched hide coat, hands crusted with salt. No weapon: none was described.
export default () => {
  const A = avatar({ ...ADULT, build: .30, headK: .97, wide: .030, neckK: 1.0, jaw: [.006, .94], browS: -.06, browY: -.006, browH: 2.6, slant: -.04, eye: [1.04, .84], lid: .7, nose: [.008, .004], arm: prof([0, 1.20], [.3, 1.18], [.6, 1.04], [.8, 1.08], [1, 1.0]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(85);
  const skin = '#bd9484', hair = '#d8d6d2', hairT = '#f4f2ee', hide = '#6b4a32', hide2 = '#533825', patch = '#8a6a48', patch2 = '#4f4a3e', fur = '#b0a08a', fur2 = '#8a7a66', shirt = '#7a3b34', legs = '#44403c', leather = '#38291f', salt = '#eef1f2';
  const S = new THREE.Color(salt), crust = (x, y, z, c) => { const n = Math.sin(x * 690 + z * 370) * Math.sin(y * 610 - x * 310) * Math.sin(z * 540 + y * 190); return n > .02 ? c.lerp(S, .9) : c.lerp(S, .38); };
  skull(b, A, '#c9b8ac', skin, .085);
  // hands: bare, big, crusted with salt
  b.mesh(skinPart(A, armF(wx - .050)), { color: skin, mat: 1, colorFn: crust });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .006 - y, wx - .055 - abs(x)))._relax(5).push(() => .012), { color: shirt, inner: '#3a1c18', th: .005 });
  // the hide coat: open in front, to the knee, sewn from mismatched pieces
  const open = (x, y, z) => z < 0 ? 1 : abs(x) - .030 - .030 * smooth(1.42, 1.0, y);
  const seam = (x, y, z, c) => { if (abs(x - .105) < .06 && abs(y - 1.14) < .06 && z > 0) return c.set(patch); if (abs(x + .02) < .08 && abs(y - 1.26) < .07 && z < 0) return c.set(patch2); if (abs(abs(x) - sx - .20) < .045 && x < 0) return c.set(patch); return c; };
  b.mesh(body.clip((x, y, z) => min(y - .975, ny - .004 - y + (abs(x) > sx ? .2 : 0), wx - .062 - abs(x), open(x, y, z)))._relax(10).push((x, y) => .030 + .008 * smooth(sx, sx + .12, abs(x))), { color: hide, inner: fur2, th: .010, colorFn: seam });
  { const w = (x, y) => { const k = smooth(.98, .60, y) * .86, s = smooth(-.08, .08, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; }, r = 10, n = 44; for (const f of [0, 1]) { const Q = [], I = []; for (let j = 0; j <= r; j++) { const v = j / r; for (let i = 0; i <= n; i++) { const a = lerp(.22, 6.283 - .22, i / n), rr = lerp(.170, .290, Math.pow(v, .7)) - f * .010, rag = j === r ? (i % 3 === 0 ? -.035 : i % 3 === 1 ? .012 : -.006) : 0; Q.push(Math.sin(a) * rr * 1.10, lerp(1.0, .55, v) + rag, Math.cos(a) * rr * .96 - .004); } } for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, w, f ? fur2 : hide, f ? 0 : 0); } }
  // patches on the skirt, with big stitches
  for (const [a, y, w, h, c] of [[.9, .76, .090, .085, patch], [-1.5, .66, .080, .070, patch2], [2.7, .80, .100, .080, patch]]) { const v = (1.0 - y) / .45, rr = lerp(.170, .290, Math.pow(v, .7)) + .005, x = Math.sin(a) * rr * 1.10, z = Math.cos(a) * rr * .96 - .004, bone = { hips: .5, [x > 0 ? 'thL' : 'thR']: .5 }; b.geo(new THREE.BoxGeometry(w, h, .007), bone, c, 0, T(x, y, z, 0, a)); for (let i = 0; i < 5; i++) for (const s of [1, -1]) b.geo(new THREE.BoxGeometry(.004, .018, .010), bone, '#d8c8a8', 0, T(x + Math.cos(a) * (i - 2) * w / 5, y + s * h / 2, z - Math.sin(a) * (i - 2) * w / 5 * .96, 0, a, .3)); }
  both((s, n) => { rolled(b, 'fw' + n, wx - .105, wx - .052, J['ha' + n], s, [[0, .046], [.2, .060], [.85, .060], [1, .042]], fur, 22, 3); });
  b.mesh(waist(A, .975, 1.015, .040), { color: leather, th: .010, mat: 5 }); b.geo(new THREE.TorusGeometry(.024, .006, 6, 14), 'hips', '#8d8478', 4, T(.02, .995, .190));
  for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { const a = (i + k * .5) / 24 * 6.283, S_ = Math.sin(a), C = Math.cos(a), r = .086 + k * .028, y = ny + .012 - k * .032; if (C > .86) continue; b.lock({ path: [V(S_ * r, y, C * r * .95), V(S_ * (r + .040), y + .014, C * (r + .038)), V(S_ * (r + .062), y - .032, C * (r + .056))], w: .032, color: (i + k) % 2 ? fur : fur2, tip: '#d8ccb6', mat: 3, bone: 'chest', c: [0, y - .1, 0], th: .5, seg: 7, belly: .5, root: .6, puff: .2 }); }
  b.mesh(trousers(A, { top: 1.0, bot: .26, k: prof([.26, .014], [.45, .028], [.9, .018], [1.0, .010]) }), { color: legs, th: .005 });
  boots(b, A, { color: leather, sole: '#140e0a', top: .38, off: .020, cuff: fur2 });
  hairFit(b, A.fm.k, () => {
    // bald crown, a ring of white hair round the sides and back
    for (let i = 0; i < 30; i++) { const a = (80 + i / 29 * 200) * DEG, Sa = Math.sin(a), C = Math.cos(a), y = 1.712 + (R() - .5) * .020; strandlock(b, hair, hairT, [V(Sa * .100, y, C * .108), V(Sa * .130, y - .020, C * .138), V(Sa * .130, y - .085, C * .136), V(Sa * .118 + (R() - .5) * .02, y - .135 - R() * .03, C * .128)], .022, { th: .28, seg: 12 }); }
    // the beard: thin, ragged, to the breastbone; moustache over it
    for (let i = 0; i < 19; i++) { const t = i / 18 * 2 - 1, x = t * .078, y = 1.548 + t * t * .052, z = .112 - t * t * .050, l = (.115 - abs(t) * .065) * (.8 + R() * .4); strandlock(b, hair, hairT, [V(x, y, z), V(x * 1.06, y - l * .3, z + .020), V(x * .9 + (R() - .5) * .02, y - l * .7, z + .018), V(x * .7 + (R() - .5) * .024, y - l, z + .006)], .015 - abs(t) * .004, { th: .34, seg: 12 }); }
    for (const s of [1, -1]) strandlock(b, hair, hairT, [V(s * .006, 1.582, .134), V(s * .032, 1.580, .136), V(s * .054, 1.562, .124), V(s * .066, 1.530, .112)], .012, { th: .4, seg: 12 });
    for (const s of [1, -1]) strandlock(b, hair, hairT, [V(s * .104, 1.660, .048), V(s * .118, 1.615, .052), V(s * .098, 1.562, .070), V(s * .076, 1.540, .092)], .018, { th: .28, seg: 12 });
  });
  // seventy winters of work: rope belt, whetstone pouch, a bundle on his back, bound shins
  { const D = dress(b, A); D.belt('#a8905a', { y: .99, h: .020, off: .085 }); D.pouch('#5a3a24', '#3a2616', { x: .17, w: .085, off: .10 }); D.roll('#7a5a3a', '#a8905a', { y: 1.02, len: .26, r: .055, off: .13 }); D.shin(null, '#a8905a', { y0: .20, y1: .36, off: .022, at: [.15, .85] }); }
  return { id: 'lenhador', A, b, scale: 1.0, lift: .01, sho: sx + .01, weapon: null, face: { skin, blush: '#b87862', lash: '#7a706a', brow: '#d0cbc4', eye: { col: '#5e6e62', dark: '#242c26', light: '#a8b8aa' }, iris: .76, bags: 1, mouth: 'flat', marks: g => wrinkles(g) }, cloth: [] };
};
function wrinkles(g) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#6e3a2a'; const l = (a, p) => { g.globalAlpha = a[0]; g.lineWidth = a[1]; g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke(); };
  for (const [y, w] of [[255, 170], [305, 210], [358, 180]]) l([.6, 4.5], [[512 - w, y + 10], [512, y - 14], [512 + w, y + 10]]);
  for (const s of [1, -1]) { const X = x => 512 + s * x; l([.6, 4], [[X(24), 424], [X(34), 460], [X(26), 502]]); for (const d of [-24, 4, 30]) l([.6, 3.5], [[X(248), 556 + d * .3], [X(272), 562 + d * .8], [X(300), 558 + d * 1.6]]); l([.7, 5], [[X(56), 664], [X(116), 728], [X(112), 820]]); l([.55, 3.5], [[X(108), 632], [X(170), 672], [X(234), 626]]); l([.45, 3], [[X(186), 690], [X(204), 750], [X(180), 810]]); }
  g.restore();
}
