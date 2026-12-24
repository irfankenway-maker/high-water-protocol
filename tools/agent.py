"""Builds the agents you can make yourself: two bodies, six faces each, three builds, ten hair styles, three outfits (MakeHuman, CC0).
python3 tools/agent.py COLD_ENTRY/tools MAKEHUMAN_DATA ASSETS_DATA RIGS CLOTH_SCANS OUT m|f|tex
Every shape shares its corners between faces and builds, so the game only swaps places. Units on the way in are decimetres."""
import sys, os, json, glob, re
sys.path.insert(0, sys.argv[1])
import numpy as np
from PIL import Image
import bl, bpy, people as M, fingers as G
from mathutils.kdtree import KDTree
_, _, MH, DATA, RIGS, TEX, OUT, WHAT = sys.argv; os.makedirs(OUT, exist_ok=True); NAMES = G.NAMES
HAIR = ['short04', 'short01', 'short02', 'short03', 'afro01', 'bob01', 'braid01', 'ponytail01', 'long01']; SUIT = ['male_casualsuit02', 'male_casualsuit05', None]; TEE = {'m': 'male_casualsuit06', 'f': 'female_casualsuit01'}; BROW = {'m': ['eyebrow008', 'eyebrow010'], 'f': ['eyebrow001', 'eyebrow002']}
R = lambda a=0, c=0, f=0: dict(asian=a, caucasian=c, african=f)
# race, age, seed and extra shape changes of each face
FACE = {'m': [(R(1), .1, 7, {}), (R(.6, .4), .3, 19, {'chin/chin-width-incr': .6}), (R(.35, .35, .3), .2, 23, {'nose/nose-hump-incr': .4}), (R(0, 0, 1), .15, 41, {}), (R(0, 1), .28, 52, {'chin/chin-prominent-incr': .5}), (R(.7, .1, .2), .62, 93, {'head/head-fat-incr': .3})],
        'f': [(R(1), .05, 12, {}), (R(.6, .4), .2, 159, {'cheek/l-cheek-bones-incr': .4, 'cheek/r-cheek-bones-incr': .4}), (R(.35, .35, .3), .15, 31, {}), (R(0, 0, 1), .15, 192, {}), (R(0, 1), .2, 148, {}), (R(.7, .1, .2), .6, 170, {})]}
BUILD = {'m': [(.72, .45), (.5, .32), (.95, .62)], 'f': [(.62, .42), (.45, .3), (.85, .62)]}
def obj(path, old=M.obj):
    if os.path.exists(path): return old(path)
    z = np.load(path[:-4]+'.npz'); F = []
    for v, u in zip(z['fvert'].astype(int), z['fuvs'].astype(int)): q = list(zip(v.tolist(), u.tolist())); F.append(('g', q[:3] if v[3] == v[0] else q))
    return z['coord'].astype(float), z['texco'].astype(float), F
M.obj = obj; one = lambda g: sorted(glob.glob(g))[0]; clo = lambda d, n: one(f'{DATA}/{d}/{n}/*.mhclo')
def body(sx):
    os.environ['X'] = sx; H = M.Human(MH); rig = json.load(open(f'{RIGS}/rig.mixamo.json'))['bones']; ww = json.load(open(f'{RIGS}/weights.mixamo.json'))['weights']; BW = np.zeros((len(H.V), len(NAMES)))
    for n, L in ww.items():
        for i, w in L: BW[i, G.bone(n)] += w
    BW /= np.maximum(BW.sum(1, keepdims=True), 1e-9); hd, nk = NAMES.index('Head'), NAMES.index('Neck'); hw = np.clip(BW[:, hd]+BW[:, nk]*.55, 0, 1)
    base = dict(sex='male' if sx == 'm' else 'female', age=.2, race=R(.5, .3, .2), height=.55, seed=5, tall=1.8 if sx == 'm' else 1.7); shape = lambda **k: H.shape({**base, **k}); mw = lambda b: dict(muscle=b[0], weight=b[1]); B0 = BUILD[sx][0]; V = shape(**mw(B0)); at = lambda V, e: V[e['vertex_indices'] if e['strategy'] == 'MEAN' else list(H.cube[e['cube_name']])].mean(0)
    def joints(V):
        J = np.zeros((len(NAMES), 3)); c = np.zeros(len(NAMES)); T = {}; E = np.zeros((10, 3))
        for n, b in rig.items():
            k = G.bone(n); J[k] += at(V, b['head']); c[k] += 1; s = n.split(':')[1]; T[s] = at(V, b['tail']); m = re.match(r'(Left|Right)Hand(Index|Middle|Ring|Pinky|Thumb)3', s)
            if m: E[(m[1] == 'Right')*5+['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].index(m[2])] = T[s]
        return J/c[:, None], np.array([T[k] for k in ('Head', 'LeftToeBase', 'RightToeBase', 'LeftHandMiddle3', 'RightHandMiddle3')]), E
    J0, T0, E0 = joints(V); face = []
    for r, a, sd, ex in FACE[sx]:
        W = shape(race=r, age=a, seed=sd, **mw(B0))
        for n, w in ex.items(): i, d = H.tg(n); np.add.at(W, i, d*w)
        hv = hw > .9; W = W+(V[hv].mean(0)-W[hv].mean(0)); neck = J0[nk]; W = V+(W-V)*hw[:, None]**1.5; face.append(W)
    build = []
    for b in BUILD[sx]: W = shape(**mw(b)); hv = hw > .9; W = W+(V[hv].mean(0)-W[hv].mean(0))*[0, 1, 1]; build.append(V+(W-V)*(1-hw[:, None]))
    feet = [W[[f[0][0] for f in H.F]][:, 1].min() for W in build]; f0 = feet[0]; meta = {'build': [], 'mesh': {}}; blob = bytearray()
    for W, fy in zip(build, feet): j, t, e = joints(W); o = np.array([0, fy, 0]); meta['build'].append({k: ((q-o)*.1).round(4).tolist() for k, q in (('J', j), ('tips', t), ('ends', e))})
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    def mesh(name, parts):
        """parts: P, U, F, weights, faces' places, builds' places, budget, id per corner, uv rectangle"""
        got = []
        for P, U, F, W, FP, BP, budget, ident, rect, keep in parts:
            used = sorted({a for f in F for a, _ in f}); m = {a: i for i, a in enumerate(used)}; bl.reset(); o = bl.obj('o', P[used], [[m[a] for a, _ in f] for f in F]); uv = o.data.uv_layers.new(name='uv'); uu = np.array([U[b] for f in F for _, b in f], np.float32); uv.data.foreach_set('uv', uu.reshape(-1)); t = sum(len(f)-2 for f in F); bpy.context.view_layer.objects.active = o
            if t > budget*1.1:
                if keep is not None: g = o.vertex_groups.new(name='k'); [g.add([i], float(keep[a]), 'REPLACE') for i, a in enumerate(used)]; bl.mod(o, 'DECIMATE', ratio=budget/t, use_collapse_triangulate=True, vertex_group='k', vertex_group_factor=2.0, invert_vertex_group=True)
                else: bl.mod(o, 'DECIMATE', ratio=budget/t, use_collapse_triangulate=True)
            p, n, u, _ = bl.arrays(o, 180); u = u.copy(); u[:, 1] = 1-u[:, 1]; k = ident(u); u = rect(u); kd = KDTree(len(used))
            for i, a in enumerate(P[used]): kd.insert(a, i)
            kd.balance(); ix, (p, n, u, k) = bl.weld(p, n, u, k[:, None]); I = np.zeros((len(p), 3), int); C = np.zeros((len(p), 3))
            for i, a in enumerate(p): r = kd.find_n(a, 3); g = np.array([1/(d+1e-4) for _, _, d in r]); I[i] = [used[c] for _, c, _ in r]; C[i] = g/g.sum()
            mix = lambda Q: (Q[I]*C[..., None]).sum(1); w = mix(W); fd = [mix(Q-P) if Q is not None else np.zeros_like(p) for Q in FP]; bd = [mix(Q-P) if Q is not None else np.zeros_like(p) for Q in BP]; got.append((p, n, u, k[:, 0], w, ix, fd, bd)); print('  ', sx, name, t, '->', len(ix)//3, flush=True)
        o = 0; ii = []
        for g in got: ii.append(g[5]+o); o += len(g[0])
        cat = lambda i: np.concatenate([g[i] for g in got]); p, n, u, k, w = (cat(i) for i in range(5)); ix = np.concatenate(ii).astype('<u2'); top = np.argsort(-w, 1)[:, :4]; tw = np.take_along_axis(w, top, 1); tw /= np.maximum(tw.sum(1, keepdims=True), 1e-9); q = np.round(tw*255).astype(int); q[:, 0] += 255-q.sum(1); assert o < 65536
        P = (p-[0, f0, 0])*.1; S = 1/16000; e = {'n': int(o), 'i': [put(ix), len(ix)], 'p': [put(np.round(P/S).astype('<i2')), S], 'nrm': [], 'u': put(np.round(u.clip(0, 1)*65535).astype('<u2')), 'k': put(k.astype('u1')), 'b': put(top.astype('u1')), 'w': put(q.astype('u1')), 'f': [], 'g': []}
        D = 1/40000; _, inv = np.unique(np.round(p*2000).astype(int), axis=0, return_inverse=True); inv = inv.reshape(-1); T = ix.reshape(-1, 3).astype(int)
        def normals(Q): fn = np.cross(Q[T[:, 1]]-Q[T[:, 0]], Q[T[:, 2]]-Q[T[:, 0]]); a = np.zeros((inv.max()+1, 3)); [np.add.at(a, inv[T[:, c]], fn) for c in range(3)]; a = a[inv]; return a/np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
        n0 = normals(p); pk = lambda n: put(np.column_stack([np.round(n*127), np.zeros(len(n))]).astype('i1'))
        for i in range(max(len(g[6]) for g in got)): d = np.concatenate([g[6][i] for g in got]); e['f'].append(put(np.round(d*.1/D).clip(-32767, 32767).astype('<i2'))); nn = n+(normals(p+d)-n0); e['nrm'].append(pk(nn/np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)))
        for i in range(1, 3): d = np.concatenate([g[7][i] for g in got])-[0, feet[i]-f0, 0]; e['g'].append(put(np.round(d*.1/D).clip(-32767, 32767).astype('<i2')))
        e['d'] = D; meta['mesh'][name] = e
    # ---- what is worn, fitted to every face and every build
    def fitted(path): P, U, F, I, B, d = M.fit(path, V); return P, U, F, (BW[I]*np.maximum(B, 0)[..., None]).sum(1), [M.fit(path, W)[0] for W in face], [M.fit(path, W)[0] for W in build], d
    uf = np.column_stack([H.U[:, 0], 1-H.U[:, 1]]); headv = hw > .5; ishead = lambda f: all(headv[a] for a, _ in f) and all(H.U[b][0] > .62 and .1 < 1-H.U[b][1] < .88 for _, b in f); HF = [f for f in H.F if ishead(f)]; hu = np.array([H.U[b] for f in HF for _, b in f]); lo, hi = hu.min(0)-.004, hu.max(0)+.004; box = (lo[0], 1-hi[1], hi[0], 1-lo[1]); meta['box'] = [float(x) for x in box]
    headuv = lambda u: np.column_stack([(u[:, 0]-box[0])/(box[2]-box[0])*1024/1536, (u[:, 1]-box[1])/(box[3]-box[1])]); bodyuv = lambda u: np.column_stack([(1024+u[:, 0]*512)/1536, u[:, 1]*.5]); num = lambda v: (lambda u: np.full(len(u), v)); none = [None]*len(face)
    eye = fitted(f'{DATA}/eyes/low-poly/low-poly.mhclo'); onlyhead = lambda W: np.eye(len(NAMES))[np.full(len(W), hd)]
    for o in range(3):
        suit = SUIT[o] or TEE[sx]; S = fitted(clo('clothes', suit)); K = fitted(clo('clothes', 'shoes02')); dele = S[6] | K[6]; legs = {'male_casualsuit02': lambda u: (u[:, 1] > .41) & (u[:, 0] < .775), 'male_casualsuit05': lambda u: (u[:, 1] > .55) & (u[:, 0] < .6), 'male_casualsuit06': lambda u: (u[:, 1] > .41) & (u[:, 0] < .8), 'female_casualsuit01': lambda u: (u[:, 1] > .425) & (u[:, 0] < .74)}[suit]
        for s in ('Left', 'Right'):  # socks go inside the trousers
            for Q, Bd in [(K[0], V)]+list(zip(K[4], face))+list(zip(K[5], build)): j, _, _ = joints(Bd); a, b = j[NAMES.index(s+'Foot')], j[NAMES.index(s+'Leg')]; near = (Q[:, 0]*a[0] > 0) & (Q[:, 1] > a[1]); t = ((Q[near, 1]-a[1])/(b[1]-a[1]))[:, None]; c = a+(b-a)*t; Q[near] = np.where([True, False, True], c+(Q[near]-c)*(1-.4*np.clip(t*7, 0, 1)), Q[near])
        mesh(f'cloth{o}', [(S[0], S[1], S[2], S[3], none, S[5], 5600, lambda u: legs(u).astype(float), lambda u: (u % 1.0001)*[1024/1536, 1], None), (K[0], K[1], K[2], K[3], none, K[5], 1300, num(2), lambda u: ((u % 1.0001)*[512, 512]+[1024, 0])/[1536, 1024], None)])
        from mathutils.bvhtree import BVHTree
        QV = S[0].tolist()+K[0].tolist(); QF = [[a for a, _ in f] for f in S[2]]+[[a+len(S[0]) for a, _ in f] for f in K[2]]; bv = BVHTree.FromPolygons(QV, QF); nn = np.zeros_like(V)
        for f in H.F: a = [i for i, _ in f]; nn[a] += np.cross(V[a[1]]-V[a[0]], V[a[2]]-V[a[0]])
        nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); F = [f for f in H.F if not all(a in dele for a, _ in f)]; cov = {a: bv.ray_cast((V[a]-nn[a]*.12).tolist(), nn[a].tolist(), .62)[0] is not None for a in {a for f in F for a, _ in f}}; F = [f for f in F if not all(cov[a] and hw[a] < .5 for a, _ in f)]; sink = np.zeros_like(V)
        for a, c in cov.items():
            if c and hw[a] < .5: sink[a] = -nn[a]*.09
        P = V+sink; hf = [f for f in F if ishead(f)]; bf = [f for f in F if not ishead(f)]; fa = [W+sink for W in face]; bu = [W+sink for W in build]; keep = np.where(headv, 1., .3)
        front = (V[:, 2] > np.percentile(V[headv][:, 2], 55)) & headv; keep = np.where(front, 1., np.where(headv, .35, .5))
        mesh(f'skin{o}', [(P, H.U, hf, BW, fa, bu, 4200, num(0), headuv, keep), (P, H.U, bf, BW, fa, bu, 2300, num(0), bodyuv, None), (eye[0], eye[1], eye[2], onlyhead(eye[3]), eye[4], eye[5], 500, num(1), lambda u: ((u % 1.0001)*[256, 256]+[1024, 512])/[1536, 1024], None)])
    cell = lambda x, y, s: (lambda u: ((u % 1.0001)*s+[x, y])/[1536, 1792])
    for h, n in enumerate(HAIR):
        q = fitted(clo('hair', n)); w = onlyhead(q[3]); hy = J0[hd][1]
        if n in ('long01', 'braid01'): t = np.clip((hy-.2-q[0][:, 1])/1.3, 0, 1); w = w*(1-t)[:, None]; w[:, NAMES.index('Spine2')] = t
        mesh(f'hair{h}', [(q[0], q[1], q[2], w, q[4], [q[0]]*3, 3400, num(0), cell(h % 3*512, h//3*512, 512), None)])
    lash = fitted(f'{DATA}/eyelashes/eyelashes01/eyelashes01.mhclo'); lp = (lash[0], lash[1], lash[2], onlyhead(lash[3]), lash[4], [lash[0]]*3, 300, num(1), cell(1024, 1536, 256), None)
    for b, n in enumerate(BROW[sx]): q = fitted(clo('eyebrows', n)); mesh(f'brow{b}', [(q[0], q[1], q[2], onlyhead(q[3]), q[4], [q[0]]*3, 300, num(0), cell((b+(sx == 'f')*2)*256, 1536, 256), None), lp])
    e = eye[0]; meta['eye'] = ((np.array([0, e[:, 1].mean(), e[:, 2].max()])-[0, f0, 0])*.1).round(4).tolist(); open(f'{OUT}/agent-{sx}.bin', 'wb').write(blob); json.dump(meta, open(f'{OUT}/agent-{sx}.json', 'w'), separators=(',', ':')); print('@', sx, round(len(blob)/1e6, 2), 'MB')
def pictures():
    A = lambda im: np.asarray(im).astype(np.float32)/255; rgb = lambda p: Image.open(p).convert('RGB'); save = lambda a, n: Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8), 'RGBA').save(f'{OUT}/{n}.png', compress_level=1); meta = {}
    H = M.Human(MH)
    for sx in 'mf':
        box = json.load(open(f'{OUT}/agent-{sx}.json'))['box']; base = dict(sex='male', age=.2, race=R(.5, .3, .2), height=.55, seed=5, tall=1.8, muscle=.72, weight=.45); beard = np.zeros((1024, 1024), np.float32)
        if sx == 'm':  # where a beard grows, kept beside the colour so the game can colour it
            V = H.shape(base); ww = json.load(open(f'{RIGS}/weights.mixamo.json'))['weights']; hw = np.zeros(len(V))
            for n, L in ww.items():
                if n.split(':')[1] in ('Head', 'Neck'):
                    for i, w in L: hw[i] += w
            hf = [f for f in H.F if all(hw[a] > .5 for a, _ in f) and all(H.U[b][0] > .62 and .1 < 1-H.U[b][1] < .88 for _, b in f)]; u = (np.column_stack([H.U[:, 0], 1-H.U[:, 1]])-box[:2])/[box[2]-box[0], box[3]-box[1]]; eye = M.fit(f'{DATA}/eyes/low-poly/low-poly.mhclo', V)[0]; ey, ez = eye[:, 1].mean(), eye[:, 2].max(); a = np.nan_to_num(M.places(V, hf, u, 1024), nan=-99); X, Y, Z = np.abs(a[..., 0]), a[..., 1]-ey, a[..., 2]-ez; hp = V[[i for f in hf for i, _ in f]]; mo = .5*(hp[(np.abs(hp[:, 0]) < .12) & (hp[:, 2] > ez-.45)][:, 1].min()-ey); line = mo+.27-.12*np.clip(X/.3, 0, 1)+np.clip(X-.42, 0, 9)*1.5; edge = np.clip((line-Y)*5, 0, 1)*np.clip((Y-mo+.66+.25*np.clip(X-.3, 0, 1))*3.2, 0, 1)*np.clip((Z+1.3)*3, 0, 1); lip = 1-np.clip(1.25-np.hypot(X/.3, (Y-mo)/.085), 0, 1)*1.6; g = np.random.default_rng(3).normal(size=(1024, 1024)); g = sum(np.roll(g, k, 0) for k in range(5))/5**.5; beard = np.clip(edge*np.clip(lip, 0, 1)*(.8+.2*g), 0, 1)
        for i, r in enumerate(('asian', 'caucasian', 'african')):
            n = f'young_{r}_{"male" if sx == "m" else "female"}'; q = next(l.split()[1] for l in open(f'{DATA}/skins/{n}/{n}.mhmat') if l.startswith('diffuseTexture')); p = [f'{DATA}/skins/{n}/{q}']; im = rgb(p[0]); W, h = im.size; out = np.zeros((1024, 1536, 4), np.float32)
            out[:, :1024, :3] = A(im.crop((int(box[0]*W), int(box[1]*h), int(box[2]*W), int(box[3]*h))).resize((1024, 1024), Image.LANCZOS)); out[:, :1024, 3] = beard; bd = A(im.resize((512, 512), Image.LANCZOS)); bd[118:425, 60:255] = np.median(bd[60:110, 100:220].reshape(-1, 3), 0); out[:512, 1024:, :3] = bd  # nothing under the clothes is ever kept
            for k, c in enumerate(('brown', 'brownlight', 'grey', 'green')): e = Image.open(f'{DATA}/eyes/materials/{c}_eye.png').convert('RGB').resize((256, 256), Image.LANCZOS); out[512+k//2*256:768+k//2*256, 1024+k % 2*256:1280+k % 2*256, :3] = A(e)
            m = out[:, :1024, :3].reshape(-1, 3); face = m[(m.mean(1) > .1)]; meta[f'{sx}{i}'] = [round(float(x), 3) for x in np.median(face, 0)]; save(out, f'skin-{sx}{i}')
    f = lambda d, e: (glob.glob(f'{d}/*_{e}.png') or [''])[0]; tile = lambda n, k: M.tile(TEX, n, k)
    for o, n in enumerate((SUIT[0], SUIT[1], TEE['m'], TEE['f'])):
        d = f'{DATA}/clothes/{n}'; L = lambda p: np.asarray(Image.open(p).convert('L').resize((1024, 1024), Image.LANCZOS)).astype(np.float32)[..., None]/255; dif = np.asarray(rgb(f(d, 'diffuse')).resize((1024, 1024), Image.LANCZOS)).astype(np.float32)/255; ao = L(f(d, 'ao') or f(d, 'diffuse')); y, x = np.mgrid[0:1024, 0:1024]/1024; leg = {'male_casualsuit02': (y > .41) & (x < .775), 'male_casualsuit05': (y > .55) & (x < .6), 'male_casualsuit06': (y > .41) & (x < .8), 'female_casualsuit01': (y > .425) & (x < .74)}[n][..., None]; l = dif.mean(-1, keepdims=True); knit = tile('polar_fleece', 192)**.5*tile('rough_linen', 128)**.35; weave = tile('denim_fabric', 160)**.5; top = knit*(.55+.45*np.clip(l/np.median(l[~leg & (l > .05)]), .3, 1.4) if n == 'male_casualsuit05' else 1); c = np.where(leg, weave*np.clip(.45+l*1.25, .5, 1.4), top)*(.3+.7*ao)*.5; out = np.zeros((1024, 1536, 4), np.float32); out[:, :1024, :3] = c; out[:, :1024, 3] = .88
        s = f'{DATA}/clothes/shoes02'; sh = np.asarray(rgb(f(s, 'diffuse')).resize((512, 512), Image.LANCZOS)).astype(np.float32)/255; sl = sh.mean(-1, keepdims=True); out[:512, 1024:, :3] = (.2+sl*.75); out[:512, 1024:, 3] = .7; save(out, f'cloth-{o}'); nr = np.full((1024, 1536, 2), .5, np.float32); nr[:, :1024] = A(rgb(f(d, 'normal')).resize((1024, 1024), Image.LANCZOS))[..., :2]; save(np.dstack([nr[..., 0]]*3+[nr[..., 1]]), f'cloth-{o}n'); print('cloth', o, n, bool(f(d, 'ao')))
    out = np.zeros((1792, 1536, 4), np.float32)
    def hair(p, x, y, s): a = A(Image.open(p).convert('RGBA').resize((s, s), Image.LANCZOS)); l = a[..., :3].mean(-1, keepdims=True); m = np.median(l[a[..., 3:] > .5]); out[y:y+s, x:x+s, :3] = np.clip(.42*(l/m)**.8, 0, 1); out[y:y+s, x:x+s, 3] = a[..., 3]
    for h, n in enumerate(HAIR): hair(f(f'{DATA}/hair/{n}', 'diffuse') or one(f'{DATA}/hair/{n}/*.png'), h % 3*512, h//3*512, 512)
    for b, n in enumerate(BROW['m']+BROW['f']): hair(one(f'{DATA}/eyebrows/{n}/*.png'), b*256, 1536, 256)
    hair(one(f'{DATA}/eyelashes/eyelashes01/*.png'), 1024, 1536, 256); save(out, 'hair'); json.dump(meta, open(f'{OUT}/skins.json', 'w')); print(meta)
pictures() if WHAT == 'tex' else body(WHAT)
