#!/usr/bin/env python3
"""Arruma o que saiu do jogo (godot/data/scene.*) no formato que o main.gd só precisa fatiar (godot/data/pack.*)."""
import json, gzip, os, shutil, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(ROOT, 'data')
S = json.load(open(f'{D}/scene.json')); B = gzip.decompress(open(f'{D}/scene.bin.gz', 'rb').read())
out = bytearray()
def put(a):
    a = np.ascontiguousarray(a); at = len(out); out.extend(a.tobytes()); out.extend(b'\0' * (-len(out) % 4)); return [at, a.nbytes]
def f32(at, n): return np.frombuffer(B, np.float32, n, at)
def attr(g, name):
    a = g['attrs'].get(name)
    return None if a is None else f32(a['at'], a['n'] * a['size']).reshape(a['n'], a['size'])

geos = {}
kinds = {}
for m in S['meshes']: kinds.setdefault(m['geo'], m['kind'])
for gid, g in S['geos'].items():
    n = g['count']; P = attr(g, 'position'); G = {'n': n}
    if P.shape[1] != 3: P = np.pad(P, ((0, 0), (0, 3 - P.shape[1])))
    G['pos'] = put(P)
    N = attr(g, 'normal')
    if N is not None: G['nrm'] = put(N)
    z = np.zeros((n, 4), np.float32)
    def pack(*parts):
        a = z.copy(); c = 0
        for p, w in parts:
            if p is not None and len(p) == n: a[:, c:c + p.shape[1]] = p
            c += w
        return put(a)
    inst = any(a['inst'] for a in g['attrs'].values())
    if 'y' in g['attrs']:  # capim
        G['c0'] = pack((attr(g, 'y'), 1), (attr(g, 'w'), 2)); r = attr(g, 'r'); G['r'] = put(r[:g.get('instances', len(r))])
    else:
        G['c0'] = pack((attr(g, 'aSN'), 3), (attr(g, 'aMat'), 1))
        G['c1'] = pack((attr(g, 'aColor'), 3), (attr(g, 'aSway'), 1))
        G['c2'] = pack((attr(g, 'aFold') if 'aFold' in g['attrs'] else attr(g, 'aLay'), 4))
        G['c3'] = pack((attr(g, 'aArm'), 2))
        uv, rest, sk = attr(g, 'uv'), attr(g, 'aRest'), attr(g, 'skinIndex')
        if uv is not None: G['uv'] = put(uv)
        if rest is not None: G['uv'] = put(rest[:, :2].copy()); G['uv2'] = put(np.stack([rest[:, 2], rest[:, 2] * 0], 1))
        if sk is not None:
            i = sk.round(); G['uv2'] = put(np.stack([i[:, 0] + 256 * i[:, 1], i[:, 2] + 256 * i[:, 3]], 1).astype(np.float32))
            G['col'] = put(attr(g, 'skinWeight').astype(np.float32))
    I = np.frombuffer(B, np.uint32, g['indices'], g['index']).copy() if 'index' in g else np.arange(n, dtype=np.uint32)
    if 'draw' in g: a, c = g['draw']; I = I[a:a + c]
    I = I[:len(I) // 3 * 3].reshape(-1, 3)[:, [0, 2, 1]]  # na Godot a face da frente roda no sentido do relógio
    G['idx'] = put(I.astype(np.int32)); G['tris'] = len(I)
    geos[gid] = G

def mats16(at, k): return f32(at, k * 16).reshape(k, 4, 4)  # colunas
def rows(M):  # 12 números por instância, linha a linha, como o MultiMesh quer
    return np.ascontiguousarray(M.transpose(0, 2, 1)[:, :3, :]).reshape(len(M), 12)

meshes = []
for m in S['meshes']:
    d = {k: m[k] for k in ('geo', 'mat', 'm', 'kind', 'slot') if k in m}
    if 'inst' in m:
        W = np.array(m['m'], np.float32).reshape(4, 4); I = mats16(m['inst'], m['count'])
        d['count'] = m['count']; d['xf'] = put(rows(I @ W).astype(np.float32)); d['m'] = None
    meshes.append(d)

frames = []
for f in S['rec']:
    fr = {k: f[k] for k in ('name', 'pos', 'from', 'to', 'u', 'rigid')}
    fr['bones'] = put(f32(f['bones'], S['bones'] * 16))
    frames.append(fr)
cloth = []
C = [f for f in S['rec'] if 'cloth' in f]
for s in range(len(C[0]['cloth'])):
    n = S['geos'][[m for m in S['meshes'] if m.get('kind') == 'cloth' and m['slot'] == s][0]['geo']]['count']
    P = np.stack([np.frombuffer(B, np.int16, n * 3, f['cloth'][s]['p']).reshape(n, 3) / 8000 + np.array(f['pos']) for f in C])
    N = np.stack([np.frombuffer(B, np.int16, n * 3, f['cloth'][s]['n']).reshape(n, 3) / 32000 for f in C])
    cloth.append({'n': n, 'rows': len(C), 'p': put(P.astype(np.float16)), 'nr': put(N.astype(np.float16)), 'm': C[0]['cloth'][s]['m']})

# texturas
T = {}
for tid, t in S['tex'].items():
    d = dict(t)
    if 'raw' in t:
        size = {'Float32Array': 4, 'Uint8Array': 1, 'Uint16Array': 2, 'HalfFloatType': 2}.get(t['type'], 1)
        w, h = t['raw']; ch = {1028: 1, 1030: 2, 1023: 4}.get(t['format'], 4); nb = w * h * ch * size
        d['data'] = put(np.frombuffer(B, np.uint8, nb, t['at'])); d['channels'] = ch; d.pop('at')
    T[tid] = d
os.makedirs(f'{D}/stack', exist_ok=True)
SHEETS = ['grass', 'dirt', 'rock', 'bark', 'wood', 'blocks', 'tiles', 'plaster', 'brick', 'cobble', 'thatch', 'strata', 'sand', 'shingle', 'moss']
for s in SHEETS:
    for e in ('', '_n'): shutil.copy(f'{ROOT}/../world/tex/p/{s}{e}.webp', f'{D}/stack/{s}{e}.webp')

mats = {k: {'uniforms': m['uniforms']} for k, m in S['mats'].items()}
P = {'fps': S['fps'], 'bones': S['bones'], 'mats': mats, 'geos': geos, 'meshes': meshes, 'frames': frames, 'cloth': cloth, 'tex': T, 'sheets': SHEETS, 'size': len(out)}
json.dump(P, open(f'{D}/pack.json', 'w'), separators=(',', ':'))
open(f'{D}/pack.bin.gz', 'wb').write(gzip.compress(bytes(out), 6))
os.remove(f'{D}/scene.bin.gz'); os.remove(f'{D}/scene.json')
open(f'{D}/.gdignore', 'w').close()
print('malhas', len(meshes), 'bytes', len(out) // 1e6, 'gz', os.path.getsize(f'{D}/pack.bin.gz') // 1e6)
