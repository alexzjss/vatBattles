# The painted set of the scenery textures (world/tex/p): photographs turned into an anime backdrop's brushwork. CC0 sets of ambientCG.
# usage: python3 -I tools/textures_paint.py <dir of the unzipped 1K sets: Bricks075A Planks021 Bark007> <world/tex>
import sys, os
from PIL import Image, ImageChops, ImageFilter
D, T = sys.argv[1], sys.argv[2]; O = f'{T}/p'; os.makedirs(O, exist_ok=True)
def paint(im, step=26, line=1.):
    """broad flat patches in a few tones, the crevices drawn as lines"""
    im = im.convert('RGB').resize((1024, 1024), Image.LANCZOS)
    flat = im.resize((512, 512), Image.LANCZOS).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MedianFilter(5)).resize((1024, 1024), Image.BICUBIC)
    y, cb, cr = flat.convert('YCbCr').split()
    y = y.point(lambda v: int(v // step * step + step / 2 + max(0, (v % step) - step * .72) / (step * .28) * step * .5))
    flat = Image.merge('YCbCr', (y, cb, cr)).convert('RGB')
    g = im.convert('L').filter(ImageFilter.GaussianBlur(1.2))
    ink = ImageChops.subtract(g.filter(ImageFilter.GaussianBlur(9)), g).point(lambda v: 255 - int(line * min(150, max(0, v - 14) * 6)))   # darker than what is round it
    return ImageChops.multiply(flat, Image.merge('RGB', (ink, ink, ink)))
def relief(im): return im.convert('RGB').resize((512, 512), Image.LANCZOS).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.6))
def save(im, name, q): im.save(f'{O}/{name}.webp', 'WEBP', quality=q, method=6)
for n, name in [('Bricks075A', 'blocks'), ('Planks021', 'wood'), ('Bark007', 'bark')]:
    save(paint(Image.open(f'{D}/{n}/{n}_1K-JPG_Color.jpg')), name, 80); save(relief(Image.open(f'{D}/{n}/{n}_1K-JPG_NormalGL.jpg')), name + '_n', 88)
for name in ['grass', 'dirt', 'tiles', 'rock']:   # these keep their set, only repainted
    save(paint(Image.open(f'{T}/{name}.webp'), *((12, .35) if name == 'rock' else ())), name, 80); save(relief(Image.open(f'{T}/{name}_n.webp')), name + '_n', 88)
