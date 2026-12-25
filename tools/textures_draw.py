# Surfaces of the scenery drawn from nothing, in the brushwork of the painted set (world/tex/p): broad tones, crevices in ink. Nothing is taken from a photograph.
# usage: python3 tools/textures_draw.py <world/tex>       writes p/<name>.webp (1024) and p/<name>_n.webp (512, how the relief leans)
import sys
import numpy as np
from PIL import Image, ImageFilter
O = sys.argv[1] + '/p'; N = 1024; Y, X = np.mgrid[0:N, 0:N] / N
def noise(f, seed, fy=None):
    """smooth noise that repeats: f cells across, fy down"""
    fy = fy or f; r = np.random.default_rng(seed).random((fy, f)); x, y = X * f, Y * fy; i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); g = lambda a, b: r[(j + b) % fy, (i + a) % f]
    return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v
def fbm(f, seed, fy=None, n=4): return sum(noise(f * 2 ** k, seed + k, (fy or f) * 2 ** k) / 2 ** k for k in range(n)) / sum(1 / 2 ** k for k in range(n))
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cells(nx, ny, jit, seed, wx=0, wy=0, off=.5):
    """stones set in rows: for each point the two nearest middles, and which stone it is"""
    R = np.random.default_rng(seed); jx, jy = (R.random((ny, nx)) - .5) * jit, (R.random((ny, nx)) - .5) * jit; x, y = (X + wx) * nx, (Y + wy) * ny; a = np.full((N, N), 9.); b = np.full((N, N), 9.); who = np.zeros((N, N), int); j0 = np.floor(y).astype(int)
    for dj in (-1, 0, 1):
        j = j0 + dj; o = off * (j % 2); i0 = np.floor(x - o).astype(int)
        for di in (-1, 0, 1):
            i = i0 + di; cx, cy = i + .5 + o + jx[j % ny, i % nx], j + .5 + jy[j % ny, i % nx]; d = np.hypot((x - cx), (y - cy)); m = d < a; b = np.where(m, a, np.minimum(b, d)); who = np.where(m, (j % ny) * nx + i % nx, who); a = np.where(m, d, a)
    return a, b, who
def tone(who, seed): return np.random.default_rng(seed).random(9999)[who]
def lines(p, w): return 1 - step(w * .4, w, np.abs(p - .5))     # where a noise crosses its middle: a crack
def blur(h, r):
    for ax in (0, 1): h = sum(np.roll(h, k, ax) for k in range(-r, r + 1)) / (2 * r + 1)
    return h
def save(name, col, h, ink=1., lean=5., q=84):
    """col: three planes 0..1; h: height 0..1. The light tones are flattened as with a brush and what lies deep is drawn in"""
    im = Image.fromarray((np.clip(np.dstack(col), 0, 1) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)); a = np.asarray(im) / 255.; l = a.mean(2, keepdims=True) + 1e-4; s = 11.; f = l * s; k = np.floor(f); t = (k + step(.62, 1., f - k)) / s + .5 / s * .4; a = a * (t / l * .72 + .28)
    h = np.clip(h, 0, 1); deep = step(.015, .16, blur(h, 9) - h)[..., None]; a = a * (1 - deep * .62 * ink)
    Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(f'{O}/{name}.webp', 'WEBP', quality=q, method=6)
    g = np.asarray(h.reshape(512, 2, 512, 2).mean((1, 3))); nx = (np.roll(g, 1, 1) - np.roll(g, -1, 1)) * lean * 2; ny = (np.roll(g, -1, 0) - np.roll(g, 1, 0)) * lean * 2; z = 1 / np.sqrt(nx * nx + ny * ny + 1); Image.fromarray((np.dstack([nx * z * .5 + .5, ny * z * .5 + .5, z * .5 + .5]) * 255).astype('uint8')).save(f'{O}/{name}_n.webp', 'WEBP', quality=88, method=6)
mix = lambda A, B, k: [a * (1 - k) + b * k for a, b in zip(A, B)]
flat = lambda *c: [np.full((N, N), v) for v in c]
shade = lambda A, k: [a * k for a in A]
# plaster: trowel marks, stains that run down, cracks, and where it has fallen the bricks under it
def bricks(nx, ny, seed, gap=.07):
    r = np.floor(Y * ny).astype(int); x = X * nx + .5 * (r % 2) + (noise(24, seed) - .5) * .05; i = np.floor(x).astype(int); u, v = x - i, Y * ny - r + (noise(20, seed + 1) - .5) * .06; e = np.minimum(np.minimum(u, 1 - u) * ny / nx * 1.0, np.minimum(v, 1 - v)); return step(gap * .5, gap * 1.8, e + (noise(60, seed + 2) - .5) * .05), (r % ny) * nx + i % nx
up, who = bricks(8, 20, 5); fell = step(.70, .725, fbm(4, 11) + (noise(40, 12) - .5) * .07); trowel = fbm(5, 21, 14, 3); run = step(.55, .9, noise(38, 31, 3)) * step(.35, .7, noise(6, 32)); crack = lines(fbm(4, 41, n=5), .012) * step(.48, .62, noise(5, 44))
c = shade(flat(.80, .77, .71), .86 + .22 * trowel); c = mix(c, flat(.55, .52, .46), run * .42); c = mix(c, flat(.70, .64, .54), step(.5, .72, fbm(3, 51)) * .5); b = shade(flat(.60, .40, .31), .72 + .5 * tone(who, 3)); b = mix(flat(.52, .49, .44), b, up); c = mix(c, b, fell); c = shade(c, 1 - .62 * crack * (1 - fell))
save('plaster', c, (.72 + .10 * trowel - .16 * crack) * (1 - fell) + fell * (.30 + .24 * up), 1.0, 5)
# brick: fired unevenly, chipped, lime in the joints
up, who = bricks(6, 16, 60, .075); t = tone(who, 7); chip = step(.62, .74, noise(46, 63)) * step(.5, .9, noise(9, 64)); c = shade(flat(.62, .37, .28), .62 + .62 * t + .12 * (fbm(22, 65) - .5)); c = mix(c, flat(.33, .27, .27), (t > .86) * .6); c = mix(c, flat(.72, .52, .40), chip * .5); c = mix(flat(.62, .58, .52), c, up)
save('brick', c, .2 + up * (.55 + .16 * t) - chip * up * .13 + .05 * fbm(30, 66), 1., 6)
# cobble: rounded stones, worn bright on their backs, earth and moss between
a, b, who = cells(9, 11, .42, 71, (noise(14, 72) - .5) * .02, (noise(14, 73) - .5) * .02); e = step(.05, .34, b - a); t = tone(who, 9); c = shade(flat(.58, .56, .54), .60 + .55 * t + .22 * (fbm(18, 74) - .5)); warm = tone(who, 10) > .72; c = mix(c, [c[0] * 1.10, c[1] * .98, c[2] * .84], warm * .8); moss = step(.52, .7, fbm(5, 76)); c = mix(mix(flat(.30, .27, .22), flat(.30, .36, .18), moss), c, e)
save('cobble', c, .16 + e * (.5 + .18 * t) + e * .2 * np.clip(1 - a * 1.5, 0, 1) + .05 * fbm(26, 77), 1., 6)
# thatch: courses of straw laid over each other, the lower edge ragged and in shadow
K = 5; edge = Y * K + (noise(34, 81, 1) - .5) * .30 + (noise(130, 82, 1) - .5) * .13; r = np.floor(edge); v = edge - r; straw = noise(210, 83, 5) * .55 + noise(96, 84, 7) * .3 + noise(340, 85, 9) * .15; c = shade(flat(.66, .55, .34), .52 + .52 * straw + .34 * v); c = mix(c, flat(.40, .36, .27), step(.55, .8, fbm(5, 86)) * .55); c = shade(c, 1 - .55 * step(.16, 0, v))
save('thatch', c, .30 + .36 * v + .30 * straw, .9, 6)
# strata: beds of rock of uneven thickness, broken by joints; ledges jut and the soft beds are eaten back
wob = (fbm(3, 91, 3) - .5) * .12 + (noise(18, 92, 6) - .5) * .018; R = np.random.default_rng(93); cut = np.cumsum(R.uniform(.5, 1.7, 17)); cut = np.concatenate([[0], cut / cut[-1]]); y = (Y + wob) % 1; bed = np.clip(np.searchsorted(cut, y, 'right') - 1, 0, 16); lo, hi = cut[bed], cut[bed + 1]; v = (y - lo) / (hi - lo); hard = R.random(17)[bed]; joint = lines((noise(7, 94, 3) * .5 + noise(17, 95, 2) * .5 + bed * .37) % 1, .022) * (hard > .35); edge = np.minimum(v, 1 - v) * (hi - lo) * 17
c = shade(flat(.60, .55, .50), .58 + .55 * hard + .20 * (fbm(9, 96, 26) - .5)); c = mix(c, flat(.56, .44, .35), (tone(bed, 97) > .6) * .5); c = shade(c, 1 - .4 * joint)
save('strata', c, .22 + .52 * hard * step(0, .22, edge) + .13 * fbm(12, 98, 20) - .2 * joint, 1., 6)
# sand: ripples that run, fork and fade
w = (fbm(3, 101) - .5) * .5; p = (Y * 16 + w * 7 + (noise(6, 102) - .5) * 1.4) % 1; rip = np.where(p < .7, step(0, .7, p), step(1, .7, p)); k = .35 + .65 * step(.3, .65, fbm(3, 103)); c = shade(flat(.74, .66, .52), .84 + .18 * rip * k + .10 * (noise(300, 104) - .5)); save('sand', c, .4 + .32 * rip * k + .05 * noise(200, 105), .25, 4)
# shingles of split wood, each with its grain, some slipped
nx, ny = 13, 8; r = np.floor(Y * ny).astype(int); x = X * nx + .5 * (r % 2) + (noise(30, 111, 8) - .5) * .06; i = np.floor(x).astype(int); who = (r % ny) * nx + i % nx; t = tone(who, 12); u, v = x - i, Y * ny - r - (tone(who, 13) - .5) * .16; gap = step(.02, .07, np.minimum(u, 1 - u)); grain = noise(260, 112, 9) * .6 + noise(120, 113, 6) * .4; c = shade(flat(.55, .45, .36), .50 + .42 * t + .30 * grain + .22 * v); c = mix(c, flat(.44, .47, .42), step(.55, .75, fbm(6, 114)) * .6); c = shade(c, (.45 + .55 * gap) * (1 - .5 * step(.12, 0, v)))
save('shingle', c, .2 + gap * (.30 + .34 * np.clip(v, 0, 1) + .10 * t) + .08 * grain, 1., 6)
# moss: cushions over stone
a, b, who = cells(17, 17, .8, 121); e = np.clip(1 - a * 1.25, 0, 1); f = fbm(5, 122); on = step(.36, .5, f + (e - .5) * .12); fuzz = noise(180, 123) * .5 + noise(320, 124) * .5; c = mix(shade(flat(.52, .52, .49), .7 + .5 * fbm(14, 125)), shade(flat(.42, .50, .24), .50 + .5 * e + .35 * (fuzz - .3)), on); save('moss', c, .25 + on * (.2 + .42 * e) + .08 * fuzz, .8, 5)
