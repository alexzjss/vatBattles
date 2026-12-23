"""Step 2 of the forge: drape every cloth piece over the posed body with Blender's cloth solver, then bake shading data.
usage: python forge/sew.py <id> [--preview out.png]     (needs: pip install bpy pymeshlab scipy)"""
import sys, os, json, time, hashlib
import numpy as np, bpy, pymeshlab as ml
from mathutils import Matrix, Vector
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix, diags
T0 = time.time(); who = sys.argv[1]; W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.work', who)
D = json.load(open(W + '/cut.json')); B = open(W + '/cut.bin', 'rb').read(); DT = dict(Float32Array='f4', Uint32Array='u4', Uint8Array='u1')
def arr(d): a = np.frombuffer(B, DT[d['t']], d['n'], d['o']); return a.reshape(-1, d['w']).copy() if d['w'] > 1 else a.copy()
BONES = list(D['J']); J = {k: np.array(v) for k, v in D['J'].items()}
toB = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); toG = lambda p: np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)
def log(*a): print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; coll = sc.collection
# ---- skeleton posed into a relaxed A-pose, so cloth hangs the way it will be seen
PAR = {'spine': 'hips', 'mid': 'spine', 'chest': 'mid', 'neck': 'chest', 'head': 'neck'}
for s in 'LR': PAR |= {'clav' + s: 'chest', 'up' + s: 'clav' + s, 'ut' + s: 'up' + s, 'fo' + s: 'up' + s, 'fw' + s: 'fo' + s, 'ha' + s: 'fo' + s, 'th' + s: 'hips', 'sh' + s: 'th' + s, 'ft' + s: 'sh' + s, 'to' + s: 'ft' + s}; PAR |= {f'f{f}{j}{s}': f'f{f}{j - 1}{s}' if j else 'ha' + s for f in range(5) for j in range(3)}
arm = bpy.data.objects.new('rig', bpy.data.armatures.new('rig')); coll.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for b in BONES: e = arm.data.edit_bones.new(b); h = Vector(toB(J[b][None])[0]); e.head = h; e.tail = h + Vector((0, 0, .04))
for b, p in PAR.items(): arm.data.edit_bones[b].parent = arm.data.edit_bones[p]
bpy.ops.object.mode_set(mode='POSE'); POSE = {}
for s, k in (('L', 1), ('R', -1)): POSE |= {'up' + s: [('Y', k * 46)], 'fo' + s: [('Z', -k * 16)], 'th' + s: [('Y', -k * 7)], 'clav' + s: [('Y', k * 5)]}
def key(frame, f):
    for b, rots in POSE.items():
        pb = arm.pose.bones[b]; pb.rotation_mode = 'QUATERNION'; R = Matrix.Identity(3)
        for ax, d in rots: R = Matrix.Rotation(np.radians(d * f), 3, ax) @ R
        r = pb.bone.matrix_local.to_3x3(); pb.rotation_quaternion = (r.inverted() @ R @ r).to_quaternion(); pb.keyframe_insert('rotation_quaternion', frame=frame)
key(1, 0); key(16, 1); bpy.ops.object.mode_set(mode='OBJECT'); sc.frame_set(16)
MAT = np.stack([np.array(arm.pose.bones[b].matrix @ arm.data.bones[b].matrix_local.inverted()) for b in BONES]); sc.frame_set(1)
def blend(si, sw): return np.einsum('nk,nkij->nij', sw, MAT[si])
# ---- mesh helpers
def obj(name, P, I, si=None, sw=None):
    m = bpy.data.meshes.new(name); m.from_pydata(toB(P).tolist(), [], I.tolist()); m.update(); o = bpy.data.objects.new(name, m); coll.objects.link(o)
    if si is not None:
        for b in np.unique(si[sw > 1e-3]):
            g = o.vertex_groups.new(name=BONES[b]); w = (sw * (si == b)).sum(1); n = np.nonzero(w > 1e-3)[0]
            for q in np.unique(np.round(w[n], 2)): g.add(n[np.round(w[n], 2) == q].tolist(), float(q), 'REPLACE')
        a = o.modifiers.new('arm', 'ARMATURE'); a.object = arm
    return o
def group(o, name, v):
    g = o.vertex_groups.new(name=name); r = np.round(v, 2)
    for q in np.unique(r):
        if q > 0: g.add(np.nonzero(r == q)[0].tolist(), float(min(q, 1)), 'REPLACE')
def collide(o, thick=.003):
    c = o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = thick; o.collision.thickness_inner = .02; o.collision.cloth_friction = 12
def adj(n, I): i = np.concatenate([I[:, 0], I[:, 1], I[:, 2], I[:, 1], I[:, 2], I[:, 0]]); j = np.concatenate([I[:, 1], I[:, 2], I[:, 0], I[:, 0], I[:, 1], I[:, 2]]); A = csr_matrix((np.ones(len(i)), (i, j)), (n, n)); A.data[:] = 1; return A
def norm(v): return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9)
def normals(P, I): c = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros_like(P); [np.add.at(N, I[:, k], c) for k in range(3)]; return norm(N)
def avg(A, X, it=1, k=1.):
    Dg = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)); M = Dg @ A
    for _ in range(it): X = X * (1 - k) + (M @ X) * k
    return X
def bedges(I):
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]).astype(np.int64); n = e.max() + 1; f = e[:, 0] * n + e[:, 1]; r = e[:, 1] * n + e[:, 0]; return e[~np.isin(r, f)]
def remesh(P, I, L):
    s = ml.MeshSet(verbose=False); s.add_mesh(ml.Mesh(P.astype('f8'), I.astype('i4'))); s.meshing_merge_close_vertices(threshold=ml.PureValue(2e-4)); s.meshing_remove_unreferenced_vertices()
    s.meshing_isotropic_explicit_remeshing(iterations=7, targetlen=ml.PureValue(L), featuredeg=50, checksurfdist=True, maxsurfdist=ml.PureValue(L * .4)); s.meshing_remove_unreferenced_vertices(); m = s.current_mesh(); return m.vertex_matrix(), m.face_matrix().astype('u4')
def dense(si, sw): A = np.zeros((len(si), len(BONES))); [np.add.at(A, (np.arange(len(si)), si[:, k]), sw[:, k]) for k in range(4)]; return A
def top4(A): i = np.argsort(-A, 1)[:, :4]; w = np.take_along_axis(A, i, 1); w /= np.maximum(w.sum(1, keepdims=True), 1e-9); i[w <= 0] = 0; return i.astype('u1'), w
def xfer(P0, P, k=4): d, i = cKDTree(P0).query(P, k=k); w = 1 / np.maximum(d, 1e-5) ** 2; w /= w.sum(1, keepdims=True); return lambda X: np.einsum('nk,nk...->n...', w, X[i])
def evalP(o, frame): dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); m = e.to_mesh(); a = np.empty(len(m.vertices) * 3, 'f4'); m.vertices.foreach_get('co', a); e.to_mesh_clear(); return a.reshape(-1, 3).astype('f8')
def cloth(o, pin, grow, stiff, end, mass=.18, self_=False):
    group(o, 'pin', pin); c = o.modifiers.new('cloth', 'CLOTH'); s = c.settings; s.quality = 7; s.mass = mass; s.air_damping = 2.; s.tension_stiffness = s.compression_stiffness = 14 * stiff; s.shear_stiffness = 5 * stiff; s.bending_stiffness = .35 * stiff; s.tension_damping = s.compression_damping = 8; s.bending_damping = .6; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1
    mx = float(grow.max()) if grow is not None else 0
    if mx > 0: group(o, 'grow', grow / mx); s.vertex_group_shrink = 'grow'; s.shrink_min = 0; s.shrink_max = -mx
    k = c.collision_settings; k.distance_min = .0035; k.collision_quality = 3; k.use_self_collision = self_; k.self_distance_min = .004; c.point_cache.frame_start = 1; c.point_cache.frame_end = end; return c
def run(o, end):
    for f in range(1, end + 1): sc.frame_set(f)
    return evalP(o, end)
# ---- colliders
b, s = D['body'], D['shoes']; bodyP, bodyI = arr(b['P']), arr(b['I']); body = obj('body', bodyP, bodyI, arr(b['si']), arr(b['sw'])); collide(body); shoes = obj('shoes', arr(s['P']), arr(s['I']), arr(s['si']), arr(s['sw'])); collide(shoes)
bodyT = cKDTree(bodyP); bodyN = normals(bodyP, bodyI); layers = []; log('body', len(bodyP))
out = []; prev = [] # (P, N) of the pieces already sewn, in rest space
CA = os.path.join(os.path.dirname(W), 'cache'); os.makedirs(CA, exist_ok=True); SRC = open(os.path.abspath(__file__)).read().split('# ---- normals and drawn')[0]
chain = hashlib.sha1(SRC.encode() + bodyP.tobytes()).hexdigest()
def finish(R, I, si, sw, col, p, q, z0):
    c = obj(f'col{q}', R, I, si, sw); p['mat'] in (0, 17, 18) and collide(c, .002); prev.append((R.copy(), normals(R, I), .003)); out.append(dict(L=np.clip(avg(adj(len(R), I), xfer(arr(p['P']), z0)(arr(p['soft'])), 3), 0, 1), P=R, I=I, si=si, sw=sw, C=col, mat=p['mat'], inner=p['inner'], th=p['th'], A=adj(len(R), I))); sc.frame_set(1)
for q, p in enumerate(D['sew']):
    chain = hashlib.sha1((chain + json.dumps([p[k] for k in ('stiff', 'frames', 'len', 'drop')])).encode() + b''.join(arr(p[k]).tobytes() for k in ('P', 'I', 'si', 'sw', 'grow', 'pin'))).hexdigest(); hit = f'{CA}/{chain}.npz'; t0 = xfer
    if os.path.exists(hit): z = np.load(hit); finish(z['R'], z['I'], z['si'], z['sw'], xfer(arr(p['P']), z['P'])(arr(p['C'])), p, q, z['P']); log('cached', q); continue
    P0, I0 = arr(p['P']), arr(p['I']); L = p['len'] or .0115; P, I = remesh(P0, I0, L); t = xfer(P0, P); A = adj(len(P), I); w = dense(arr(p['si']), arr(p['sw'])); w = avg(A, t(w), 5); si, sw = top4(w); grow, pin, col = t(arr(p['grow'])), t(arr(p['pin'])), t(arr(p['C']))
    pin[pin < .04] = 0; o = obj(f'sew{q}', P, I, si, sw); end = p['frames'] or 42; cloth(o, pin, grow, p['stiff'], end); X = run(o, end)
    M = blend(si, sw); R = np.linalg.solve(M[:, :3, :3], (X - M[:, :3, 3])[..., None])[..., 0]; R = toG(R); bad = ~np.isfinite(R).all(1) | (np.linalg.norm(R - P, axis=1) > .3); R[bad] = P[bad]
    R = avg(A, R, 1, .35) if len(R) else R; E_ = bedges(I); EA = csr_matrix((np.ones(len(E_) * 2), (np.r_[E_[:, 0], E_[:, 1]], np.r_[E_[:, 1], E_[:, 0]])), (len(R), len(R))); be = np.unique(E_)
    for r in range(10): R[be] = R[be] * .4 + avg(EA, R)[be] * .6 # hems run in one clean line
    R = R * .5 + avg(A, R) * .5 if len(R) else R; R[be] = R[be] * .4 + avg(EA, R)[be] * .6
    for (SP, SN, d) in [(bodyP, bodyN, .005)] + prev: # nothing may poke through what is underneath
        k = cKDTree(SP).query(R, k=1); h = ((R - SP[k[1]]) * SN[k[1]]).sum(1); m = (h < d) & (h > -.05) & (k[0] < .05); R[m] += SN[k[1][m]] * (d - h[m])[:, None]
    # becomes a collider for the layers above it
    o.modifiers.clear(); bpy.data.objects.remove(o); np.savez(hit, R=R, P=P, I=I, si=si, sw=sw); finish(R, I, si, sw, col, p, q, P); log('sewn', q, len(P), 'moved', round(float(np.abs(R - P).max()), 3), 'bad', int(bad.sum()))
for k, p in enumerate(D['cloth']):
    P = arr(p['P']).astype('f8'); nu, nv = p['nu'], p['nv']; hit = f"{CA}/{hashlib.sha1(chain.encode() + P.tobytes()).hexdigest()}.npy"
    if os.path.exists(hit): P = np.load(hit); log('cached', p['name'])
    elif not p.get('flat') and not p.get('press'):
        i = np.arange(nu * nv).reshape(nv, nu); a, b_, c_, d_ = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(); I = np.concatenate([np.stack([a, c_, d_], 1), np.stack([a, d_, b_], 1)]); si = np.zeros((len(P), 4), 'i4'); si[:, 0] = BONES.index(p['bone']); sw = np.zeros((len(P), 4)); sw[:, 0] = 1; o = obj('cape', P, I, si, sw); v = np.repeat(np.linspace(0, 1, nv), nu); pin = np.clip(1 - v / .035, 0, 1); end = 52
        cloth(o, pin, None, 1.3, end, .25); X = toG(run(o, end)); lost = ~np.isfinite(X).all(1); X[lost] = P[lost]; Ac = adj(len(P), I); far = np.linalg.norm(X - avg(Ac, X, 4), axis=1) > .05
        for r in range(30): X[far] = avg(Ac, X)[far] # a point that flew off comes back to its neighbours
        P = avg(adj(len(P), I), X, 1, .3); o.modifiers.clear(); bpy.data.objects.remove(o); sc.frame_set(1); np.save(hit, P); log('cape', p['name'], len(P))
    p['fine'] = P
# ---- normals and drawn shading
def shade(P, I, A, big=9, soft=4):
    N = normals(P, I); S = norm(avg(A, N, soft, .6)); lap = lambda it: ((avg(A, P, it) - P) * S).sum(1)
    c1, c2 = lap(3), lap(big); e = np.zeros(len(P)); e[np.unique(bedges(I))] = 1; e = np.clip(avg(A, e, 3) * 3, 0, 1); c1 *= 1 - e; c2 *= 1 - e
    s1, s2 = np.percentile(np.abs(c1), 92) + 1e-6, np.percentile(np.abs(c2), 92) + 1e-6
    bias = -np.clip(c2 / s2, -.6, 1.6) * .5; ink = np.clip((avg(A, c1, 1, .5) / s1 - 1.) * 1.5, 0, 1); ink = np.clip(avg(A, ink, 2, .6) * 1.5 - .12, 0, 1); return N, S, bias, ink
G = {k: [] for k in 'P N S C M si sw F I'.split()}; n0 = 0; soft = []
def add(P, N, S, C, M, si, sw, F, I):
    global n0
    for k, v in zip('P N S C M si sw F I'.split(), (P, N, S, C, M, si, sw, F, I + n0)): G[k].append(np.asarray(v))
    n0 += len(P)
s = D['solid']; sF = arr(s['F']); sF[:, 3] = np.where(sF[:, 2] > .4, 0, sF[:, 3]); sF[:, 2] = 0; add(arr(s['P']), arr(s['N']), arr(s['S']), arr(s['C']), arr(s['M']), arr(s['si']), arr(s['sw']), sF, arr(s['I']).astype('i8'))
for o in out:
    P, I = o['P'], o['I'].astype('i8'); leg = P[:, 1].mean() < .85; mt = o['mat'] or (12 if leg else 11); N, S, bias, ink = shade(P, I, o['A'], soft=9); n = len(P); F = np.zeros((n, 4)); F[:, 2] = bias; F[:, 3] = ink; soft.append([n0, n, len(I)]); add(P, S, N, o['C'], np.full(n, mt), o['si'], o['sw'], F, I)
    F2 = F.copy(); F2[:, 2:] = [-.5, 0]; add(P - N * o['th'], -S, -N, np.tile(o['inner'], (n, 1)), np.full(n, 10), o['si'], o['sw'], F2, I[:, [0, 2, 1]]); be = bedges(I); base = n0 - 2 * n; G['I'].append(np.concatenate([np.stack([be[:, 1], be[:, 0], be[:, 0] + n], 1), np.stack([be[:, 1], be[:, 0] + n, be[:, 1] + n], 1)]) + base)
G = {k: np.concatenate(v) for k, v in G.items()}; log('mesh', len(G['P']), 'tris', len(G['I']))
# ---- contact shadow: ambient occlusion baked per vertex by Cycles
def ao(P, I, hide=[], dist=.10):
    for o in list(bpy.data.objects): o.hide_render = True
    o = obj('ao', P, I); o.hide_render = False; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = dist; a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; o.data.materials.append(bpy.data.materials.new('m')); bpy.context.view_layer.objects.active = o; o.select_set(True); sc.render.bake.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); c = np.empty(len(P) * 4, 'f4'); o.data.color_attributes['ao'].data.foreach_get('color', c); o.select_set(False); return c.reshape(-1, 4)[:, 0]
O = ao(G['P'], G['I']); O = avg(adj(len(G['P']), G['I']), O, 2, .5); G['AO'] = O; log('ao', round(float(O.min()), 2), round(float(O.max()), 2))
np.savez(W + '/sewn.npz', **G); blob = bytearray(); doc = {}
def put(k, a, t):
    a = np.ascontiguousarray(a, t); doc[k] = [len(blob), int(a.size), t]; blob.extend(a.tobytes())
    while len(blob) % 4: blob.append(0)
for k, t in dict(P='f4', N='f4', S='f4', C='f4', M='u1', si='u1', sw='f4', F='f4', AO='f4', I='u4').items(): put(k, G[k], t)
for p in D['cloth']: put('cloth_' + p['name'], p['fine'], 'f4')
for k, o in enumerate(out): put(f'soft{k}', o['L'], 'f4'); put(f'softI{k}', o['I'], 'u4')
doc['soft'] = soft
open(W + '/sewn.bin', 'wb').write(blob); json.dump(doc, open(W + '/sewn.json', 'w')); log('done')
