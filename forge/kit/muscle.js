// Anatomy shared by every fighter: soft bumps placed from the joints, so the same body builder works for any proportions.
import { lerp } from '../../src/core/math.js';
/** k: 0 soft .. 1 athlete .. 1.5 giant. Returns a push function (x, y, z) -> distance along the normal, in un-lifted pattern space. */
export function muscles(J, k = 1) {
  const s = J.upL.x, e = J.foL.x, w = J.haL.x, y = J.upL.y, z = J.upL.z, up = t => lerp(s, e, t), fo = t => lerp(e, w, t), hx = J.thL.x, zf = J.foL.z, sh = J.shL, A = [
    // shoulder: a round cap that stops in a groove a third of the way down the arm
    [s + .040, y + .030, z, .046, .050, .062, .028], [s + .030, y + .004, z + .045, .042, .040, .032, .010], [s + .030, y + .004, z - .045, .042, .040, .032, .010], [up(.46), y + .055, z, .030, .036, .055, -.014],
    // biceps in front with its peak near the elbow, triceps horseshoe behind, the gutter between them
    [up(.58), y - .004, z + .045, .052, .032, .030, .021], [up(.44), y - .010, z - .045, .062, .036, .032, .018], [up(.62), y + .020, z - .042, .034, .024, .026, .009], [up(.62), y + .046, z + .002, .055, .018, .016, -.006], [up(.60), y - .050, z, .055, .018, .016, -.005],
    // elbow: narrow above the joint, a bony point behind
    [up(.92), y, zf, .022, .050, .050, -.006], [e, y, zf - .044, .017, .018, .020, .011],
    // forearm: thick bundle right below the elbow, then a flat wrist with the bone on its outer side
    [fo(.17), y + .030, zf + .018, .056, .030, .036, .013], [fo(.22), y - .020, zf + .026, .056, .030, .030, .008], [fo(.24), y - .004, zf - .034, .055, .034, .028, .010], [fo(.93), y + .018, zf - .016, .015, .014, .016, .005],
    // neck to shoulder, chest with a clean lower edge, the line between both sides
    [s * .48, y + .065, z - .02, .062, .032, .050, .017], [s * .52, y - .058, .12, .070, .050, .06, .022], [s * .50, y - .125, .13, .075, .016, .05, -.007], [0, y - .06, .13, .012, .07, .06, -.009],
    // back: lats spread out, shoulder blades, the furrow of the spine
    [s * .92, y - .13, -.03, .045, .085, .070, .022], [s * .45, y - .05, -.11, .055, .055, .05, .010], [0, y - .16, -.10, .016, .20, .05, -.008], [.035, y - .30, -.09, .024, .09, .04, .006],
    // flanks and hip line
    [s * .66, y - .30, .06, .030, .075, .055, .007], [s * .62, y - .22, .09, .020, .045, .040, .006],
    // thigh: outer sweep, the drop above the knee, hamstring; calf
    [hx + .045, .74, .035, .040, .115, .055, .013], [hx - .012, .73, .065, .035, .12, .04, .010], [hx - .030, .585, .045, .028, .045, .04, .008], [hx + .008, .72, -.06, .045, .11, .04, .010], [sh.x + .022, .37, -.045, .030, .070, .05, .012], [sh.x - .026, .35, -.045, .028, .065, .05, .012],
  ];
  for (let i = 0; i < 3; i++) A.push([.034, y - .155 - i * .062, .11, .024, .023, .045, .0085]); A.push([0, y - .24, .12, .007, .12, .05, -.005]);
  return (X, Y, Z) => { const x = Math.abs(X); let d = 0; for (const [cx, cy, cz, rx, ry, rz, a] of A) { const q = ((x - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 + ((Z - cz) / rz) ** 2; if (q < 9) d += a * Math.exp(-q); } return d * k; };
}
