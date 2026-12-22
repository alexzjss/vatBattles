"""Pack the CC0 VRoid sample avatars into a compact binary: body, face (+morphs), hair.
usage: python3 -I tools/pack_base.py HairSample_Male.vrm Sakurada_Fumiriya.vrm assets/base"""
import sys, json, struct, io
import numpy as np
from PIL import Image
CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Vrm:
    def __init__(s, f):
        d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; s.j = json.loads(d[20:20 + n]); s.b = d[28 + n:]
        s.par = {c: a for a, x in enumerate(s.j['nodes']) for c in x.get('children', [])}
        s.hum = {b['node']: b['bone'] for b in s.j['extensions']['VRM']['humanoid']['humanBones']}
    def acc(s, i):
        a = s.j['accessors'][i]; v = s.j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; st = v.get('byteStride')
        if st and st != t.itemsize * c: return np.stack([np.frombuffer(s.b, t, c, o + k * st) for k in range(a['count'])])
        return np.frombuffer(s.b, t, a['count'] * c, o).reshape(-1, c)
    def pos(s, i):
        p = np.zeros(3)
        while i is not None: p = p + np.array(s.j['nodes'][i].get('translation', [0, 0, 0])); i = s.par.get(i)
        return p
    def bone(s, i):
        while i is not None and i not in s.hum: i = s.par.get(i)
        return s.hum.get(i, 'hips')
    def mesh(s, name): 
        for i, m in enumerate(s.j['meshes']):
            if m['name'].startswith(name): return i, m
    def img(s, i): v = s.j['bufferViews'][s.j['images'][i]['bufferView']]; o = v.get('byteOffset', 0); return Image.open(io.BytesIO(s.b[o:o + v['byteLength']])).convert('RGBA')
FLIP = np.array([-1, 1, -1])
A = Vrm(sys.argv[1]); B = Vrm(sys.argv[2]); out = sys.argv[3]
H = {'joints': {b: (A.pos(n) * FLIP).round(5).tolist() for n, b in A.hum.items()}, 'jointsB': {b: (B.pos(n) * FLIP).round(5).tolist() for n, b in B.hum.items() if b in ('head', 'neck')}, 'meshes': {}}
H['bones'] = sorted(set(A.hum.values())); bi = {b: i for i, b in enumerate(H['bones'])}; blob = bytearray()
def put(a): 
    while len(blob) % 4: blob.append(0)
    o = len(blob); b = np.ascontiguousarray(a); blob.extend(b.tobytes()); return [o, int(b.size), b.dtype.name]
def pack(V, mesh_i, mesh, key, want, morphs=None):
    node = next(x for x in V.j['nodes'] if x.get('mesh') == mesh_i); sk = V.j['skins'][node['skin']]['joints']; jm = np.array([bi[V.bone(n)] for n in sk], np.uint8)
    P0 = mesh['primitives'][0]['attributes']; shared = all(p['attributes']['POSITION'] == P0['POSITION'] for p in mesh['primitives']); groups = {}; idx = []; arrs = [[], [], [], [], []]; base = 0; seen = {}
    for p in mesh['primitives']:
        nm = V.j['materials'][p['material']]['name']; g = want(nm)
        if not g: continue
        at = p['attributes']; k = at['POSITION']
        if k not in seen: seen[k] = base; [arrs[q].append(V.acc(at[n])) for q, n in enumerate(['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'])]; base += len(arrs[0][-1])
        groups.setdefault(g, []).append(V.acc(p['indices']).ravel().astype(np.int64) + seen[k])
    P, N, T, J, W = [np.concatenate(a) for a in arrs]; used = np.unique(np.concatenate([np.concatenate(g) for g in groups.values()])); re = -np.ones(len(P), np.int64); re[used] = np.arange(len(used))
    m = {'n': len(used), 'P': put((P[used] * FLIP).astype(np.float32)), 'N': put((N[used] * FLIP * 127).round().astype(np.int8)), 'T': put(T[used].astype(np.float32)), 'J': put(jm[J[used].astype(int)]), 'W': put((W[used].astype(float) * 255).round().astype(np.uint8)), 'G': {}}
    for g, l in groups.items(): m['G'][g] = put(re[np.concatenate(l)].astype(np.uint16))
    print(key, len(used), {g: v[1] // 3 for g, v in m['G'].items()}, 'uv', T[used].min(0), T[used].max(0))
    if morphs:
        names = mesh['primitives'][0].get('extras', {}).get('targetNames') or mesh['extras']['targetNames']; m['M'] = {}
        for i, nm in enumerate(names):
            s = nm.split('Fcl_')[-1]
            if s in morphs:
                d = V.acc(mesh['primitives'][0]['targets'][i]['POSITION'])[used] * FLIP; nz = np.where(np.abs(d).max(1) > 1e-5)[0]; sc = float(np.abs(d).max()) or 1; m['M'][s] = [put(nz.astype(np.uint16)), put((d[nz] / sc * 32767).round().astype(np.int16)), sc]
        print(' morphs', {k: v[0][1] for k, v in m['M'].items()})
    H['meshes'][key] = m
def bg(n): return 'skin' if 'Body' in n else 'top' if 'Tops' in n else 'pants' if 'Bottoms' in n else 'shoes' if 'Shoes' in n else None
def fg(n): 
    for k in ['FaceBrow', 'FaceMouth', 'EyeIris', 'EyeHighlight', 'EyeWhite', 'FaceEyelash', 'FaceEyeline']:
        if k in n: return k
    return 'Face' if 'Face_00_SKIN' in n else None
pack(A, *A.mesh('Body'), 'body', bg)
pack(A, *A.mesh('Face'), 'face', fg, {'BRW_Angry', 'BRW_Sorrow', 'EYE_Close', 'EYE_Angry', 'EYE_Joy', 'EYE_Surprised', 'EYE_Sorrow', 'MTH_A', 'MTH_I', 'MTH_E', 'MTH_Angry', 'MTH_Joy', 'MTH_Fun', 'MTH_Down', 'HA_Fung1', 'HA_Fung2'})
pack(B, *B.mesh('Hair'), 'hairB', lambda n: 'hair')
names = {m['name']: A.j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source'] for m in A.j['materials'] if 'baseColorTexture' in m.get('pbrMetallicRoughness', {})}
at = Image.new('RGBA', (2048, 1024)); tiles = {'Face': (0, 0, 1024, 1024), 'FaceMouth': (1024, 0, 512, 512), 'EyeIris': (1536, 0, 512, 256), 'EyeWhite': (1536, 256, 512, 256), 'EyeHighlight': (1024, 512, 512, 256), 'FaceEyeline': (1024, 768, 1024, 256), 'FaceEyelash': (1536, 512, 512, 128), 'FaceBrow': (1536, 640, 512, 128)}
for n, i in names.items():
    g = fg(n)
    if g and g in tiles: x, y, w, h = tiles[g]; at.paste(A.img(i).resize((w, h), Image.LANCZOS), (x, y))
at.save(out + '/face.webp', quality=90, exact=True); H['tiles'] = tiles
hd = json.dumps(H, separators=(',', ':')).encode(); hd += b' ' * (-len(hd) % 4); open(out + '/base.bin', 'wb').write(struct.pack('<I', len(hd)) + hd + blob); print('bytes', len(hd) + len(blob))
