import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, T, both, avatar, ADULT, smooth, min, max, abs, hairFit, skull, armF, skinPart } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
import { squadUniform, surf, boneAt, bolt } from '../kit/prologo.js';
// Dominik, the Yaksha of thunder: a lanky adult who carries himself loosely. The squad tunic hangs open over a purple shirt, purple in the hair and at the cuffs, sparks on his hands. No picture of him exists: this is a proposal.
const PURPLE = '#7a3fd8', PALE = '#c9a0ff', SPARK = '#e9d4ff';
export default () => {
  const A = avatar({ ...ADULT, headK: .95, wide: .040, neckK: 1.12, build: .65, slant: .13, browS: .22, eye: [1.04, .92], lid: .56, jaw: [.012, .92] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e3b698', hair = '#1d1826', sheen = '#4a2c78';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  squadUniform(b, A, { trim: PURPLE, button: PALE, shirt: '#4a2a72', open: .050 });
  both((s, n) => { const h = J['ha' + n], x = s * (wx + .03);
    bolt(b, 'ha' + n, SPARK, [[x, h.y + .03, h.z + .04], [x + s * .03, h.y + .075, h.z + .055], [x + s * .005, h.y + .10, h.z + .035], [x + s * .045, h.y + .15, h.z + .06]], .0055);
    bolt(b, 'ha' + n, PALE, [[x - s * .02, h.y - .03, h.z + .03], [x + s * .015, h.y - .075, h.z + .07], [x - s * .01, h.y - .10, h.z + .05], [x + s * .02, h.y - .15, h.z + .08]], .0050);
    bolt(b, 'fo' + n, PALE, [[s * (wx - .13), h.y + .045, h.z - .03], [s * (wx - .09), h.y + .09, h.z - .055], [s * (wx - .06), h.y + .07, h.z - .09], [s * (wx - .03), h.y + .13, h.z - .08]], .0042); });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07 });
    flames(b, hair, sheen, [
      { el: -18, az: [105, 255], n: 7, L: .11, w: .042, rise: .3, dir: [0, -.9, -.2], curl: [0, .3, -.3] },
      { el: 12, az: [80, 280], n: 10, L: .14, w: .048, rise: .6, dir: [0, -.3, -.8], curl: [0, .7, -.1] },
      { el: 42, az: [56, 304], n: 10, L: .15, w: .050, rise: .7, dir: [0, .1, -.8], curl: [0, .5, -.1] },
      { el: 68, az: [-150, 150], n: 10, L: .14, w: .048, rise: .75, dir: [0, .3, -.8], curl: [0, -.2, -.2], fan: 1.2 },
    ], { seed: 61 });
    drape(b, hair, sheen, [[-76, 44, -.118, 1.610, .028, .024, 0, .016], [-34, 62, -.084, 1.640, .032, .050, -.02, .022], [10, 66, -.050, 1.625, .028, .060, -.03, .020], [72, 46, .118, 1.640, .028, .028, .01, -.016]]);
  });
  // thunder, worn loose: a bead string, a purple armband, an off-kilter strap
  { const D = dress(b, A); D.pendant('#17151c', '#c9a0ff', { shape: 'tooth', y: 1.28, mat: 7 }); D.armband('#7a3fd8', { side: 'L', at: .58, trim: '#c9a0ff' }); D.strap('#2a2038', { dir: -1, y: 1.14, off: .040, buckle: '#c8ccd8' }); }
  return { id: 'dominik', A, b, scale: 1.03, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#c4887a', lash: '#160f1c', brow: '#231a30', eye: { col: '#b06cff', dark: '#3a146a', light: '#f0dcff' }, iris: .72, mouth: 'smirk', bags: 1 }, cloth: [] };
};
