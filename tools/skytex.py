# Makes the sky textures of world/tex from CC0 skies of ambientCG, and draws the moon. usage: python3 -I skytex.py <dir of the unzipped sets> <out>
import sys, glob, numpy as np
from PIL import Image
D, O = sys.argv[1], sys.argv[2]; rng = np.random.default_rng(5)
def upper(n, w, h):
    f = sorted(glob.glob(f'{D}/{n}/*TONEMAPPED.jpg'), key=lambda p: ('_2K_' not in p, p))[0]
    im = Image.open(f).convert('RGB'); W, H = im.size
    return np.asarray(im.crop((0, 0, W, H // 2)).resize((w, h), Image.LANCZOS), np.float32) / 255
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def save(a, name, q=86): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{O}/{name}.webp', 'WEBP', quality=q, method=6, exact=True)
# clouds: red = how much cloud, green = how lit it is, blue = high thin streaks
day = upper('DaySkyHDRI008A', 2048, 512); lum = day @ [.3, .55, .15]; sat = (day[..., 2] - day[..., 0]) / np.maximum(day[..., 2], .05)
cover = smooth(.30, .08, sat); lo, hi = np.percentile(lum[cover > .5], [3, 97]); light = np.clip((lum - lo) / (hi - lo), 0, 1)
hazy = upper('MorningSkyHDRI010A', 2048, 512) @ [.3, .55, .15]; hazy = hazy - np.median(hazy, axis=1, keepdims=True); wisp = smooth(0, .16, hazy)
save(np.dstack([cover, light, wisp]), 'clouds')
# the milky way and its stars, black where there is only night
night = upper('NightSkyHDRI008', 2048, 512); base = np.percentile(night, 40, axis=1, keepdims=True); night[190:430, 1700:1920] = night[190:430, 1300:1520] # a satellite crossed the photograph
save(np.clip((night - base) * 1.5, 0, 1), 'stars', 90)
# the moon: dark seas and craters on a lit ball
N = 512; y, x = (np.mgrid[0:N, 0:N] + .5) / N * 2 - 1; r = np.hypot(x, y); z = np.sqrt(np.clip(1 - r * r, 0, 1)); P = np.stack([x, y, z])
def noise(f):
    g = rng.random((int(f) + 3,) * 3); q = (P + 1) * .5 * f; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); s = 0
    for c in range(8):
        b = [(c >> k) & 1 for k in range(3)]; s = s + g[i[0] + b[0], i[1] + b[1], i[2] + b[2]] * np.prod([t[k] if b[k] else 1 - t[k] for k in range(3)], axis=0)
    return s
fbm = lambda f: sum(noise(f * 2 ** k) * .5 ** k for k in range(5)) / 1.94
alb = .74 - .30 * smooth(.50, .62, fbm(2.2)) + .22 * (fbm(9) - .5)
for count, size in ((14, .15), (90, .065), (500, .026), (1600, .011)):
    for _ in range(count):
        c = rng.normal(size=3); c /= np.linalg.norm(c); c[2] = abs(c[2]); R = size * rng.uniform(.5, 1.3); d = np.sqrt(np.clip(2 - 2 * (c[0] * x + c[1] * y + c[2] * z), 0, 4)) / R
        rim = np.exp(-((d - 1) / .18) ** 2); side = np.clip(((x - c[0]) * -.7 + (y - c[1]) * -.7) / R, -1, 1)
        alb += rim * (.07 + .09 * side) - .05 * smooth(1, .5, d) * (.6 + side)
        if size > .1 and rng.random() < .25: a = np.arctan2(y - c[1], x - c[0]); alb += .06 * smooth(.75, 1, noise(6)) * np.exp(-d / 4) * (np.sin(a * 23) > .7)
col = np.clip(alb * (.62 + .38 * z), 0, 1); a = smooth(1, .985, r)
save(np.dstack([col * 1.0, col * .985, col * .95, a]), 'moon', 90)
