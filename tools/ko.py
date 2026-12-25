# Paints the portraits of the game-over screen (src/ui/art/ko_<hero>.webp) from pictures of the models on pure green.
# The pictures: lab.html?items=<hero>:idle:0:-82&nw=1&down=16&d=2.2&y=1.36&fov=30&bg=%2300ff00, 1900x1900, with tools/shot.mjs
# usage: python3 tools/ko.py <folder with shinkai.png, thomas.png, mikhail.png>
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
rng = np.random.default_rng(7)
for who in ('shinkai', 'thomas', 'mikhail'):
    a = np.asarray(Image.open(f'{sys.argv[1]}/{who}.png').convert('RGB'), float) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = 1 - ((g > .5) & (g - np.maximum(r, b) > .25))
    ys, xs = np.nonzero(al[:int(al.shape[0] * .62)])
    top = ys.min(); h = al.shape[0]; side = int(h * .47)
    head = xs[ys < top + side * .3]; cx = int((head.min() + head.max()) / 2)
    box = (cx - side // 2, top - int(side * .03), cx + side // 2, top - int(side * .03) + side)
    im = Image.fromarray((a * 255).astype(np.uint8)).crop(box).resize((760, 760), Image.LANCZOS)
    m = Image.fromarray((al * 255).astype(np.uint8)).crop(box).filter(ImageFilter.MinFilter(3)).resize((760, 760), Image.LANCZOS)
    c = np.asarray(im, float) / 255; m = np.asarray(m, float) / 255
    lum = c @ np.array([.3, .59, .11])
    skin = ((c[..., 0] > .55) & (c[..., 0] - c[..., 2] > .12)).astype(float)
    # ink darks, bone lights: little colour is left
    k = np.clip((lum - .06) * 1.18, 0, 1)
    out = k[..., None] * np.array([.84, .81, .78]) + (c - lum[..., None]) * .22 + np.array([.035, .022, .028])
    out = out * (1 - skin[..., None]) + skin[..., None] * (np.clip(.25 + lum[..., None] * .8, 0, 1) * np.array([.93, .86, .80]))
    # red light from behind (the right of the picture) and a thin one along the crown
    M = Image.fromarray((m * 255).astype(np.uint8))
    def shift(dx, dy): return np.asarray(M.transform(M.size, Image.AFFINE, (1, 0, dx, 0, 1, dy)), float) / 255
    rim = np.clip(m - shift(16, 0), 0, 1) + np.clip(m - shift(-3, -7), 0, 1) * .8
    wash = np.clip(1 - np.hypot(np.arange(760)[None, :] - 470, (np.arange(760)[:, None] - 430) * .8) / 210, 0, 1)
    red = np.array([.74, .09, .10])
    t = np.clip(rim * .95 + wash * .75 * (skin + .25), 0, 1)[..., None]
    out = out * (1 - t) + red * t * (.55 + .6 * lum[..., None]).clip(0, 1)
    # dry brush: thin slanted strokes, lighter and darker, and paper grain
    st = Image.new('L', (760, 760), 128); d = ImageDraw.Draw(st)
    for _ in range(2600):
        x, y = rng.uniform(-60, 800), rng.uniform(-60, 800); n = rng.uniform(14, 60)
        d.line((x, y, x + n, y - n * .55), fill=int(128 + rng.uniform(-70, 70)), width=int(rng.integers(1, 3)))
    out += ((np.asarray(st, float) - 128) / 255 * .34)[..., None] + rng.normal(0, .022, (760, 760, 1))
    # the bust tears away at the foot in ragged strokes
    fade = Image.new('L', (760, 760), 255); d = ImageDraw.Draw(fade)
    for x in range(-200, 900, 9):
        y = 640 + rng.uniform(-75, 85)
        d.polygon([(x, y), (x + 26, y + rng.uniform(-30, 10)), (x - 70, 900), (x - 130, 900)], fill=0)
    d.rectangle((0, 735, 760, 760), fill=0)
    al2 = m * np.asarray(fade, float) / 255
    Image.fromarray((np.dstack([np.clip(out, 0, 1), al2]) * 255).astype(np.uint8), 'RGBA').save(f'src/ui/art/ko_{who}.webp', quality=82)
