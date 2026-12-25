import { dress } from '../kit/dress.js';
import { THREE, Builder, V, T, lerp, smooth, both, avatar, ADULT, prof, min, max, abs, hairFit, skull, armF, skinPart } from '../kit/tailor.js';
import { drape, shell, strandlock } from '../kit/hair.js';
import { squadUniform } from '../kit/prologo.js';
import { sheet, sleeves } from '../kit/l1.js';
// Ayato, the Yaksha of water: calm, straight pale blue hair to the shoulder blades, the squad black under a long white haori whose hem has gone to deep blue, in two waves.
const WHITE = '#e6ebf0', MID = '#4f8ec4', DEEP = '#1f4d82';
/** the colour of the haori at a height: white, then two wave crests, deep water at the hem */
const tide = (x, y, z, c) => { const a = Math.atan2(x, z), w = y + .045 * Math.sin(a * 7) + .018 * Math.sin(a * 17); return w < .48 ? c.set(DEEP) : w < .62 ? c.set(MID) : w < .645 ? c.set(WHITE) : w < .70 ? c.set(MID) : c; };
export default () => {
  const A = avatar({ ...ADULT, headK: .94, build: .55, wide: .040, neckK: 1.12, slant: .04, browS: .02, eye: [1.04, .96], lid: .66, jaw: [.008, .92], arm: prof([0, 1.2], [.3, 1.14], [.6, 1.12], [1, 1.0]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#eec9b0', hair = '#8fc4e6', sheen = '#d4f0ff', root = '#6497bd';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  squadUniform(b, A, { trim: WHITE });
  // where the arm leaves the body the tunic is white too, so that no black shows through under the haori
  { const { pos, col } = b.a, w = new THREE.Color(WHITE); for (let i = 0; i < pos.length / 3; i++) { const x = abs(pos[i * 3]); if (x > sx - .05 && x < sx + .15 && pos[i * 3 + 1] > 1.18) { col[i * 3] = w.r; col[i * 3 + 1] = w.g; col[i * 3 + 2] = w.b; } } }
  // the haori's body: open at the front, hanging from the shoulders to the calf
  const front = (x, y) => .062 + .012 * smooth(1.3, .6, y);
  b.mesh(body.clip((x, y, z) => min(y - .96, ny + .006 - y, sx + .12 - abs(x), z > 0 ? abs(x) - front(x, y) : 1))._relax(3).push(() => .036), { color: WHITE, inner: MID, th: .007 });
  // the yoke closes over the shoulders, where the sleeves leave the body
  b.mesh(body.clip((x, y) => min(y - 1.30, ny + .004 - y, sx + .13 - abs(x), abs(x) - sx + .07))._relax(6).push(() => .037), { color: WHITE, inner: MID, th: .006 });
  both(s => sheet(b, (u, v) => { const x = s * lerp(.066, .098, u * 1) + s * u * .02, y = lerp(ny - .02, .97, v); return [x, y, .100 + .045 * Math.sin(v * 2.6) - u * .015]; }, 4, 14, { color: DEEP, bone: 'chest', th: .004 }));
  sleeves(b, A, { color: WHITE, inner: MID, r0: .086, r1: .138, hang: .12, from: sx - .015, to: A.wx - .10, trim: DEEP });
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.07, side: -.1, nape: -.72 });
    drape(b, hair, sheen, [[-86, 38, -.128, 1.500, .034, .024, 0, .012], [-58, 56, -.110, 1.590, .034, .034, -.01, .014], [-30, 66, -.066, 1.632, .034, .040, -.01, .010], [-4, 70, -.014, 1.650, .030, .046, 0, .004], [22, 68, .034, 1.646, .032, .044, .012, -.008], [50, 58, .096, 1.610, .034, .038, .012, -.012], [86, 38, .128, 1.500, .034, .024, 0, -.012]]);
    // long and straight, gathered low by a white tie
    for (let i = 0; i < 17; i++) { const q = (i - 8) / 8, a = q * 1.75, S = Math.sin(a), C = Math.cos(a); strandlock(b, i % 4 === 1 ? sheen : hair, sheen, [V(S * .080, 1.785 - q * q * .02, -C * .055), V(S * .150, 1.700, -C * .130), V(S * .122, 1.560, -C * .150 - .02), V(S * (.075 - .02 * abs(q)), 1.385 + .02 * (i % 3), -C * .110 - .105)], .030, { th: .3, seg: 22, sharp: .7 }); }
    for (const s of [-1, 1]) strandlock(b, hair, sheen, [V(s * .100, 1.735, .040), V(s * .136, 1.645, .060), V(s * .122, 1.530, .074), V(s * .128, 1.420, .088)], .022, { th: .3, seg: 20 });
    b.geo(new THREE.TorusGeometry(.042, .011, 8, 20), 'head', WHITE, 5, T(0, 1.470, -.185, 1.30));
  });
  // the skirt of the haori, in three panels that leave the front and the legs free
  const panel = (name, x, z, w, bone = 'hips', ry = 0) => ({ name, cols: 7, rows: 13, colorOut: WHITE, colorIn: MID, trim: DEEP, trimHem: 1, th: .006, grav: 8, drag: .984, wind: .9, stiff: 1.0, body: 1.14, bone, pleat: 4, amp: .014, rest: (u, v) => { const q = (u - .5) * w * (1 + .45 * v); return V(x + q * Math.cos(ry), 1.00 - .78 * v, z - .12 * v + q * Math.sin(ry) + .02 * abs(u - .5)); } });
  const cloth = [panel('back', 0, -.232, .30), panel('sideL', .248, -.080, .14, 'hips', 1.2), panel('sideR', -.248, -.080, .14, 'hips', -1.2)];
  // the two waves, drawn across the back of the hem in stitched cord
  { const D = dress(b, A); D.belt('#1f4d82', { y: .985, h: .050, off: .052, metal: '#c8d4e4', round: .024 }); D.pendant('#2a3a52', '#7fd0ff', { shape: 'drop', y: 1.30, off: .040 }); }
  return { id: 'ayato', A, b, scale: 1.02, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#d09484', lash: '#2a4a66', brow: '#5f8fb4', eye: { col: '#4aa6e0', dark: '#12406a', light: '#c8efff' }, iris: .80, mouthW: 40, sheet: 1 }, cloth };
};
