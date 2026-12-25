# Makes world/tex/c_*.webp, the surfaces of the fighters: r,g = which way the relief leans, b = light and dark of the grain
# (0.5 is the average, so each garment keeps its own colour). Cloth, leather and metal from CC0 sets of ambientCG;
# there is no such set for skin or hair, so those two are drawn here. usage: python3 -I tools/skins.py <dir of the unzipped sets> world/tex
import sys, numpy as np
from PIL import Image, ImageFilter
D, O = sys.argv[1], sys.argv[2]; S = 512; rng = np.random.default_rng(7)
def load(n, k): return np.asarray(Image.open(f'{D}/{n}/{n}_1K-JPG_{k}.jpg').convert('RGB').resize((S, S), Image.LANCZOS), np.float32) / 255
def norm(d, spread):
    """centre on 0.5 with a given spread"""
    d = d - d.mean(); return np.clip(.5 + d / (d.std() + 1e-6) * spread, 0, 1)
def slope(h, k):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k; l = np.sqrt(gx * gx + gy * gy + 1); return np.stack([-gx / l, -gy / l], 2) * .5 + .5
def save(nxy, d, name): Image.fromarray((np.dstack([nxy, d]) * 255 + .5).astype(np.uint8)).save(f'{O}/{name}.webp', 'WEBP', lossless=True, method=6)
def stretch(nxy, k): return np.clip(.5 + (nxy - .5) * k, 0, 1)
for n, name, kn, spread in [('Fabric077', 'c_cloth', 1.0, .13), ('Leather030', 'c_leather', 2.6, .13), ('Metal009', 'c_metal', 2.0, .11)]:
    nm = load(n, 'NormalGL')[..., :2]; col = load(n, 'Color').mean(2)
    if name == 'c_metal':  # brushed steel with the scratches and pits of a second sheet
        s = load('Metal038', 'Color').mean(2); col = norm(col, .1) * .5 + norm(s, .1) * .5; nm = np.clip(nm + slope(col, 1.4) - .5, 0, 1)
    save(stretch(nm, kn), norm(col, spread), name)
def noise(cells):
    """noise that wraps"""
    a = rng.random((cells, cells)).astype(np.float32); t = np.tile(a, (3, 3)); im = Image.fromarray(t, 'F').resize((S * 3, S * 3), Image.BICUBIC); return np.asarray(im)[S:2 * S, S:2 * S]
def blur(a, r): t = Image.fromarray(np.tile((a * 255).astype(np.uint8), (3, 3))).filter(ImageFilter.GaussianBlur(r)); return np.asarray(t, np.float32)[S:2 * S, S:2 * S] / 255
# skin: pores (small round pits between cells), a finer grain and soft mottling
h = noise(160) * .55 + noise(64) * .25 + noise(256) * .2
pores = np.clip((noise(128) - .68) * 4, 0, 1); h = h - blur(pores, 1.0) * .8
save(slope(h, 1.7), norm(h * .45 + noise(14) * .35 + noise(40) * .2, .09), 'c_skin')
# hair: thousands of fine strands running down (v), gathered in locks
x = np.arange(S)[None, :].repeat(S, 0).astype(np.float32); y = np.arange(S)[:, None].repeat(S, 1).astype(np.float32)
def strands(n, sway):
    line = rng.random(n).astype(np.float32); u = ((x + np.sin(y / S * 6.2832 * 2 + x / S * 6.2832 * 7) * sway + (noise(6) - .5) * 14) % S) / S * n; i = u.astype(int) % n; f = u - np.floor(u)
    return line[i] * (1 - f) + line[(i + 1) % n] * f
h = strands(64, 5) * .45 + strands(150, 3) * .35 + strands(17, 9) * .35 + noise(8) * .1
save(slope(h, 2.2), norm(h, .17), 'c_hair')
