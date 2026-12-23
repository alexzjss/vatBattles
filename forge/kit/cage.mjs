// Picks the control points that carry loose clothing at runtime (src/characters/soft.js): spread over the cloth, linked along its surface.
/** garments: [{ o, n, L: looseness per vertex, I }], P: rest positions, si/sw: skin. step: distance between points in metres */
export function buildCage(garments, P, total, step = .058) {
  const pts = [], links = [], SI = new Uint16Array(total * 4), SW = new Uint8Array(total * 4), d3 = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
  for (const { o, n, L, I } of garments) {
    if (!L.some(x => x > .05)) continue; const nb = Array.from({ length: n }, () => new Set()); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; nb[a].add(b); nb[b].add(a); }
    // farthest-point sampling along the surface over everything that moves, plus a margin that stays put
    let use = Array.from(L, x => x > .02); for (let r = 0; r < 6; r++) { const q = use.slice(); for (let i = 0; i < n; i++) if (use[i]) for (const j of nb[i]) q[j] = true; use = q; }
    const dist = new Float32Array(n).fill(9), lab = new Int32Array(n).fill(-1), seeds = []; const flood = s => { const k = seeds.push(s) - 1; dist[s] = 0; lab[s] = k; let front = [s]; while (front.length) { const nx = new Set(); for (const i of front) for (const j of nb[i]) if (use[j]) { const d = dist[i] + d3(o + i, o + j); if (d < dist[j] - 1e-6) { dist[j] = d; lab[j] = k; nx.add(j); } } front = [...nx]; } };
    for (; ;) { let s = -1, m = seeds.length ? step : 0; for (let i = 0; i < n; i++) if (use[i] && dist[i] > m) { m = dist[i]; s = i; if (!seeds.length) break; } if (s < 0) break; flood(s); }
    const base = pts.length, adj = seeds.map(() => new Set()); for (let i = 0; i < n; i++) if (use[i]) for (const j of nb[i]) if (use[j] && lab[i] !== lab[j]) { adj[lab[i]].add(lab[j]); adj[lab[j]].add(lab[i]); }
    seeds.forEach((s, k) => { pts.push({ v: o + s, s: +L[s].toFixed(2) }); for (const j of adj[k]) if (j > k) links.push(base + k, base + j); });
    for (let i = 0; i < n; i++) { if (!use[i]) continue; const l = lab[i], c = [l, ...adj[l]].map(k => [k, d3(o + i, o + seeds[k])]).sort((a, b) => a[1] - b[1]).slice(0, 4), R = Math.max(step * 1.9, c[c.length - 1][1] * 1.02); let w = c.map(([, d]) => (1 - d / R) ** 2); const t = w.reduce((a, b) => a + b, 0) || 1; w = w.map(x => Math.round(x / t * 255)); w[0] += 255 - w.reduce((a, b) => a + b, 0);
      for (const g of [o + i, o + n + i]) c.forEach(([k], q) => { SI[g * 4 + q] = base + k; SW[g * 4 + q] = w[q]; }); }
  }
  return pts.length ? { pts, links, SI, SW } : null;
}
