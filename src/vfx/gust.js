// The wind of an explosion. Whatever is made of cloth or hair asks blow() how hard it is pushed, and from where.
export const gust = { x: 0, z: 0, k: 0 };
const o = [0, 0, 0];
/** push at a point, metres per second squared: outwards from the blast, a little up, weaker with distance */
export function blow(x, z) { if (gust.k < .02) { o[0] = o[1] = o[2] = 0; return o; } const dx = x - gust.x, dz = z - gust.z, d = Math.hypot(dx, dz) || 1e-3, f = gust.k * Math.min(1, d * 2) / (1 + d * .16); o[0] = dx / d * f; o[1] = f * .35; o[2] = dz / d * f; return o; }
