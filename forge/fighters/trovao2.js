import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, rolled, boots, hairFit, HC } from '../kit/tailor.js';
import { printer } from '../kit/suit.js';
// 304, the second White Thunder: a version of the White Thunder's armour (the same suit) with no colour left in it, only black and white. What was gold is
// black steel, the claws run the other way (black on the arms, white on the black), and the helmet is another: a white shell with a black mask of its own
// over the face (no red star): a heavy brow, two thin white slits, a grille at the mouth, and a low black blade from brow to nape.
export default () => {
  const A = avatar({ ...ADULT, headK: .95, wide: .046, neckK: 1.1, hand: 1.12 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), white = '#e9e8ee', black = '#1b1b21', gold = '#2a2a32', silver = '#c3c6d2';
  { const P = body.P; for (let i = 0; i < body.n; i++) { const x = abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x > .085 || y > .99 || y < .80 || z < 0) continue; const lim = lerp(.056, .108, smooth(.855, .985, y)) + max(0, x - .04) * .9; if (z > lim) P[i * 3 + 2] = lim; } } // a smooth front under the belt
  // suit: white trunk and legs, black sleeves, white gloves
  b.mesh(body.clip((x, y) => min(ny + .012 - y, sx + .035 - abs(x))).push(() => .003), { color: white, mat: 16 }); b.mesh(body.clip((x, y) => min(y - 1.15, min(abs(x) - sx - .03, wx - .035 - abs(x)))).push(() => .004), { color: black, mat: 16 }); b.mesh(body.clip((x, y) => min(y - 1.15, abs(x) - wx + .04)).push(() => .005), { color: white, mat: 5 });
  b.mesh(body.clip((x, y) => min(y - ny + .02, .09 - abs(x))).push(() => .004), { color: black, mat: 5 });
  boots(b, A, { color: white, sole: black, top: .44, off: .014, cuff: black });
  const P = printer(b, body, J), K = P.claw;
  both((s, n) => {
    for (const [x, a, d, w] of [[.03, 20, 95, .020], [.085, 30, 88, .017], [.14, 15, 80, .015]]) { K('arm', s, [sx + .02 + x, a - 40], [sx + .07 + x, a + d], w, '#ffffff', { off: .012, mat: 0 }); K('arm', s, [sx + .02 + x, 200 + a], [sx + .06 + x, 200 + a - d * .8], w * .9, '#ffffff', { off: .012, mat: 0 }); }
    for (const [x, a, d, w] of [[.04, -10, 110, .019], [.10, 0, 100, .016]]) { K('arm', s, [ex + x, a], [ex + x + .05, a + d], w, '#ffffff', { off: .012, mat: 0 }); K('arm', s, [ex + x, a + 190], [ex + x + .04, a + 190 - d * .8], w, '#ffffff', { off: .012, mat: 0 }); }
    rolled(b, 'fw' + n, wx - .052, wx - .03, J['ha' + n], s, [[0, .034], [0, .056], [1, .058], [1, .036]], gold);
    // black claws closing in from the flanks and the outside of the legs
    for (const [y, e, w, bd] of [[1.27, 34, .024, -.01], [1.205, 28, .022, -.008], [1.14, 32, .020, -.004], [1.085, 40, .017, 0]]) { K('trunk', s, [y, 98], [y + .035, e], w, black, { bend: bd, off: .011 }); K('trunk', s, [y, 92], [y + .03, 180 - e * .9], w, black, { bend: bd, off: .011 }); }
    for (const [y, e, w] of [[.86, 14, .030], [.765, 24, .028], [.67, 10, .026], [.575, 26, .022], [.50, 16, .018]]) { K('leg', s, [y, 96], [y - .07, e], w, black, { off: .009 }); K('leg', s, [y - .02, 90], [y - .08, 180 - e], w, black, { off: .009 }); }
    for (const [y, e, w] of [[.36, 20, .020], [.29, 30, .017]]) { K('leg', s, [y, 96], [y - .05, e], w, black, { off: .022 }); K('leg', s, [y, 90], [y - .05, 170], w, black, { off: .022 }); }
  });
  // breastplate: a deep V that runs over the shoulders, gold hem, black claws on top
  const v = (x, y) => y - (1.235 + abs(x) * .80 - max(0, abs(x) - .17) * .55), end = sx + .055; const plate = body.clip((x, y) => min(v(x, y), min(end - abs(x), ny - .012 - y))); const peak = (o, k = 1) => (x, y, z, i, nx, n_) => { const q = smooth(sx - .05, end, abs(x)); return [o + .016 * smooth(sx - .06, sx + .03, abs(x)), 0, [Math.sign(x) * .026 * q * k, .050 * q * q * max(0, n_) * k, 0]]; }; const shell = plate.push(peak(.020)); /* the shoulders flare up to a point */ b.mesh(shell, { color: white, mat: 5, th: .012 }); const Q = printer(b, plate.push(peak(.038))._relax(3), J).claw;
  b.mesh(body.clip((x, y) => min(min(v(x, y) + .004, .020 - v(x, y)), min(end + .004 - abs(x), ny - .012 - y))).push(peak(.025)), { color: gold, mat: 5, th: .014 }); b.mesh(body.clip((x, y) => min(y - 1.2, min(abs(x) - end + .014, end + .004 - abs(x)))).push(peak(.026)), { color: gold, mat: 5, th: .016 });
  both(s => { for (const [x, a, d, w] of [[-.085, 4, 74, .014], [-.045, 0, 86, .015], [-.005, -4, 78, .015], [.03, 0, 60, .011]]) { Q('arm', s, [sx + x, a], [sx + x - .035, a + d], w, black, { off: .004 }); Q('arm', s, [sx + x, a], [sx + x - .03, a - d], w, black, { off: .004 }); } });
  collar(b, 'neck', gold, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .084, ny - .022 - .035 * smooth(.6, 1, f), C * .078 + .004], [S * .098, ny + .040 - .040 * smooth(.6, 1, f), C * .092 + .01]]; }, 30, .008, 5); collar(b, 'neck', black, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .078, ny - .02, C * .072 + .004], [S * .090, ny + .036 - .04 * smooth(.6, 1, abs(t)), C * .084 + .01]]; }, 30, .005, 5);
  b.mesh(waist(A, .965, 1.02, .020), { color: gold, th: .014, mat: 5 }); { const z = P.at('trunk', 1, .992, 0, .024).z; b.geo(new THREE.CylinderGeometry(.046, .05, .022, 6), 'hips', gold, 5, T(0, .992, z, Math.PI / 2)); b.geo(new THREE.CylinderGeometry(.03, .03, .03, 20), 'hips', black, 5, T(0, .992, z, Math.PI / 2)); for (const q of [-.5, 0, .5]) b.geo(new THREE.BoxGeometry(.006, .036, .008), 'hips', white, 4, T(q * .024, .992, z + .015, 0, 0, -.35)); }
  // helmet: closed shell, star visor, tall black crest
  hairFit(b, A.fm.k, () => {
    const cy = 1.685, cz = .010, rx = y => .138 * (y < cy ? lerp(1, .74, smooth(.02, .19, cy - y)) : 1), ry = y => y < cy ? .192 : .160, rz = y => y < cy ? lerp(.158, .146, smooth(0, .17, cy - y)) : .158, hz = (x, y, o = 0) => cz + (rz(y) + o) * Math.sqrt(max(.02, 1 - (x / (rx(y) + o)) ** 2 - ((y - cy) / (ry(y) + o)) ** 2));
    const S = new THREE.SphereGeometry(1, 48, 36), q = S.attributes.position; for (let i = 0; i < q.count; i++) { const y = cy + q.getY(i) * (q.getY(i) < 0 ? .192 : .160); q.setXYZ(i, q.getX(i) * rx(y), y, cz + q.getZ(i) * (q.getZ(i) < 0 ? .150 : rz(y))); } S.computeVertexNormals(); b.geo(S, 'head', '#f0eff4', 5);
    const lay = (half, color, o, mat, mirror = 1) => { const pts = mirror ? [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])] : half, sh = pts.map(([x, y]) => new THREE.Vector2(x, y)), F = THREE.ShapeUtils.triangulateShape(sh, []); let tri = F.map(f => f.map(i => [sh[i].x, sh[i].y])); for (let k = 0; k < 4; k++) tri = tri.flatMap(([a, c, d]) => { const m = (p, r) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], e = m(a, c), f = m(c, d), g = m(d, a); return [[a, e, g], [e, c, f], [g, f, d], [e, f, g]]; }); const g = new THREE.BufferGeometry(), at = [], nn = []; for (const t of tri) for (const [x, y] of t) { const X = x, Y = cy + y, z = hz(X, Y, o); at.push(X * (1 + o * 4), Y, z); const n = V(X / rx(Y) ** 2, (Y - cy) / ry(Y) ** 2, (z - cz) / rz(Y) ** 2).normalize(); nn.push(n.x, n.y, n.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); const I = []; for (let i = 0; i < at.length / 3; i += 3) { const a = V(at[i * 3 + 3] - at[i * 3], at[i * 3 + 4] - at[i * 3 + 1], 0), c = V(at[i * 3 + 6] - at[i * 3], at[i * 3 + 7] - at[i * 3 + 1], 0); I.push(i, ...(a.x * c.y - a.y * c.x > 0 ? [i + 1, i + 2] : [i + 2, i + 1])); } g.setIndex(I); b.geo(g, 'head', color, mat); };
    // the mask: a black plate from the brow to under the chin, its own shape, standing a little off the white shell
    const ink = '#15151a', ink2 = '#2b2b34';
    lay([[0, .050], [.040, .056], [.092, .046], [.108, .014], [.098, -.052], [.066, -.112], [.030, -.150], [0, -.158]], ink, .006, 5);
    lay([[0, .072], [.052, .080], [.112, .066], [.120, .040], [.070, .040], [.024, .028], [0, .018]], ink2, .012, 5); // the brow
    for (const s of [1, -1]) lay([[.018, .006], [.050, .020], [.086, .026], [.082, .014], [.048, .008], [.020, -.004]].map(([x, y]) => [x * s, y]), '#f4f6ff', .0145, 15, 0);
    lay([[0, .020], [.010, .004], [.016, -.048], [.009, -.056], [0, -.058]], ink2, .012, 5); // the nose ridge
    for (let i = 0; i < 4; i++) lay([[0, -.076 - i * .017], [.040 - i * .007, -.074 - i * .017], [.038 - i * .007, -.081 - i * .017], [0, -.083 - i * .017]], '#8f929c', .010, 4);
    for (const s of [1, -1]) lay([[.058, -.022], [.096, -.008], [.090, -.048], [.062, -.092], [.050, -.076]].map(([x, y]) => [x * s, y]), ink2, .010, 5); // cheek plates
    // a low black blade over the crown, and two black bands round the back of the shell
    b.lock({ path: [[0, cy + .070, hz(0, cy + .070) - .012], [0, cy + .185, .070], [0, cy + .200, -.040], [0, cy + .070, -.175]], w: .030, th: .30, color: ink, tip: ink2, mat: 5, seg: 24, belly: .5, root: .25, sharp: 1, side: [0, 1, 0], c: [0, cy, 0] });
    for (const s of [1, -1]) { b.geo(new THREE.CylinderGeometry(.034, .034, .016, 6), 'head', ink, 5, T(s * .136, cy - .006, -.004, 0, 0, Math.PI / 2)); b.geo(new THREE.CylinderGeometry(.018, .018, .022, 6), 'head', '#8f929c', 4, T(s * .137, cy - .006, -.004, 0, 0, Math.PI / 2));
      for (const [y, w] of [[.052, .026], [-.040, .018]]) b.lock({ path: [[s * .122, cy + y, .040], [s * .142, cy + y + .006, -.030], [s * .128, cy + y + .014, -.095], [s * .076, cy + y + .030, -.146]], w, th: .14, color: ink, tip: ink, mat: 5, seg: 18, belly: .5, root: .6, sharp: .6, side: [0, 1, 0], c: [0, cy, 0] }); }
  });
  { const P = A.fm.P; for (let i = 0; i < A.fm.n; i++) { P[i * 3] *= .78; P[i * 3 + 1] = 1.66 + (P[i * 3 + 1] - 1.66) * .78; P[i * 3 + 2] *= .78; } } // the face stays inside the helmet
  // White Thunder in armour: gold knee plates with the storm's edge
  { const D = dress(b, A); D.knee('#eeeae8', '#24242c', { r: .058, fwd: .048 }); }
  return { id: 'trovao2', A, b, scale: 1.05, lift: .085, sho: sx + .01, weapon: null, face: { skin: '#e3b592', lash: '#1b1b21', brow: '#1b1b21', eye: { col: '#6b4a34', dark: '#2a1a12', light: '#b08a66' }, iris: .8 }, cloth: [] };
};
