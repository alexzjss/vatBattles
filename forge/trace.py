"""Forge step 2b: copy the drawn folds of a character sheet onto the clothes.
usage: python forge/trace.py <id>        reads forge/fighters/<id>.trace.json and the drawings it names
Every garment is unrolled into a strip (angle round the limb x height). Each texel looks up the matching spot of the drawing,
decides "lit / shadow / ink" against the garment's own colours and stores only that: colour stays with the recipe.
Output: forge/.work/<id>/folds.webp   R shadow, G ink.   Strips, top to bottom: torso, leg -x, leg +x, cape, sleeve."""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import map_coordinates, gaussian_filter, grey_opening
H = os.path.dirname(os.path.abspath(__file__)); who = sys.argv[1]
if not os.path.exists(f'{H}/fighters/{who}.trace.json'): print('no drawn folds for', who); sys.exit()
T = json.load(open(f'{H}/fighters/{who}.trace.json')); ART = os.environ.get('ART', H + '/art')
W, R = 1024, 512; rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float); views = {}
def thin(m, h): m = m.astype(float); k = max(3, int(h * .0065)) | 1; return np.clip(m - gaussian_filter(grey_opening(m, k), 1.5) * 2, 0, 1) # keep lines, drop solid black
for k, v in T['views'].items():
    im = Image.open(f"{ART}/{v['img']}").convert('RGBA'); a = np.asarray(im).astype(float); n = a[..., :3]; al = a[..., 3] if v.get('alpha', 1) else np.full(n.shape[:2], 255.); d = []; kind = []
    for lit, sh, ink in v['cloth']: d += [np.linalg.norm(n - rgb(lit), axis=2), np.linalg.norm(n - rgb(sh), axis=2)]; kind += [0, 1]; d.append(np.linalg.norm(n - rgb(ink), axis=2) if ink else np.full(d[0].shape, 1e9)); kind.append(2)
    d = np.stack(d); q = np.array(kind)[d.argmin(0)]; ok = (al > 200) & (d.min(0) < v.get('tol', 60)); m = Image.new('L', im.size, 255); dr = ImageDraw.Draw(m)
    for poly in v.get('hide', []): dr.polygon([(x * im.width / 100, y * im.height / 100) for x, y in poly], fill=0)
    ok &= np.asarray(m) > 0; views[k] = dict(sh=((q == 1) & ok).astype(float), ink=thin((q == 2) & ok, im.height) * v.get('ink', 1), ok=ok.astype(float), w=im.width, h=im.height)
def strip(rows, lat, t, view, y0, y1):
    """rows: [height, xl, yl, xr, yr] top to bottom, in % of the drawing. lat -1..1 across, t 0..1 down the strip"""
    V = views[view]; r = np.array(rows, float); r = r[np.argsort(r[:, 0])]; y = y1 + (y0 - y1) * t; E = [np.interp(y, r[:, 0], r[:, i]) for i in (1, 2, 3, 4)]; k = (lat * .87 + 1) / 2
    X = (E[0] + (E[2] - E[0]) * k) / 100 * V['w']; Y = (E[1] + (E[3] - E[1]) * k) / 100 * V['h']; inside = (y >= r[0, 0] - .03) & (y <= r[-1, 0] + .03)
    s = [map_coordinates(V[c], [Y, X], order=1, mode='nearest') for c in ('sh', 'ink', 'ok')]; return s[0] * inside, s[1] * inside * (np.abs(lat) < .86), s[2] * inside
out = np.zeros((R * 5, W, 2)); tt, uu = np.meshgrid((np.arange(R) + .5) / R, (np.arange(W) + .5) / W, indexing='ij'); ang = (uu - .5) * 2 * np.pi
SP = dict(torso=(0, .86, 1.52), legR=(1, .08, 1.0), legL=(2, .08, 1.0))
for name, (row, y0, y1) in SP.items():
    g = T.get(name) or {}; S = np.zeros((R, W)); I = np.zeros((R, W)); K = np.zeros((R, W))
    for side in ('front', 'back'):
        if side not in g: continue
        fr = side == 'front'; m = np.cos(ang) >= 0 if fr else np.cos(ang) < 0; lat = np.sin(ang) * (1 if fr else -1); s, i, k = strip(g[side], lat, tt, side, y0, y1)
        if g.get('mirror') or name == 'torso': s2, i2, k2 = strip(g[side], -lat, tt, side, y0, y1); u = k < .5; s, i, k = np.where(u, s2, s), np.where(u, i2, i), np.maximum(k, k2)
        S, I, K = np.where(m, s, S), np.where(m, i, I), np.where(m, k, K)
    if 'front' in g: # parts the back view does not show borrow the front
        s, i, k = strip(g['front'], np.sin(ang), tt, 'front', y0, y1); u = (K < .5) & (np.cos(ang) < 0) & (name != 'torso'); S, I = np.where(u, s, S), np.where(u, i, I)
    out[row * R:(row + 1) * R] = np.stack([S, I], 2)
if 'cape' in T: lat = np.clip((uu - .5) / T.get('capeSpan', .36), -1.05, 1.05); s, i, k = strip([[-r[0], *r[1:]] for r in T['cape']], -lat, tt, 'back', -1, 0); out[3 * R:4 * R] = np.stack([s, i], 2) * (np.abs(lat) < 1.04)[..., None]
def brush(row, polys, c=0): # hand-drawn wedges [u,v] for places the drawing hides
    m = Image.new('L', (W * 2, R * 2)); d = ImageDraw.Draw(m); [d.polygon([(u * W * 2, v * R * 2) for u, v in p], fill=255) for p in polys]; out[row * R:(row + 1) * R, :, c] = np.maximum(out[row * R:(row + 1) * R, :, c], np.asarray(m.resize((W, R), Image.LANCZOS)) / 255)
sl = []
for s in (1, -1):
    f = lambda pts: [(.5 + s * u, v) for u, v in pts]
    sl += [f([(.02, .0), (.10, .0), (.27, .46)]), f([(.0, .10), (.05, .06), (.20, .74), (.13, .62)]), f([(.30, .02), (.36, .0), (.33, .40)]), f([(.05, .62), (.12, .78), (.30, .70), (.13, .92), (.03, .90)]), f([(.24, .98), (.38, .80), (.31, 1.)])]
if T.get('sleeve', 1): brush(4, sl)
for r, k in (('torso', 0), ('legR', 1), ('legL', 2), ('cape', 3)):
    if r in T.get('brush', {}): brush(k, T['brush'][r])
for r in range(5):
    b = out[r * R:(r + 1) * R]; b[..., 0] = gaussian_filter(b[..., 0], 2.6, mode=('nearest', 'wrap')); b[..., 1] = np.clip(gaussian_filter(b[..., 1], 1.6, mode=('nearest', 'wrap')) * 1.15, 0, 1)
im = Image.fromarray((np.dstack([out, np.zeros(out.shape[:2])]).clip(0, 1) * 255).astype('u1')); im.save(f'{H}/.work/{who}/folds.webp', quality=88, method=6); im.save(f'{H}/.work/{who}/folds.png'); print(who, 'folds', os.path.getsize(f'{H}/.work/{who}/folds.webp') // 1024, 'KB')
