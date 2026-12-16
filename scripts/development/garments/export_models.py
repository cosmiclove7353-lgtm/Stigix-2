"""Turn the draped .npz shapes into web-ready GLB files.

Each GLB holds one mesh with two primitives on shared vertices: "Outer" (artwork) and "Lining" (reversed faces).
TEXCOORD_0 is the artwork atlas, TEXCOORD_1 the cloth position in metres / 4 for tiled fabric maps,
COLOR_0 is baked ambient occlusion. Needs the Blender Python module for ray casting.
"""
import json, struct, sys
from collections import defaultdict
from pathlib import Path
import bpy  # noqa: F401  (makes mathutils importable)
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT = Path(sys.argv[2])
PAD = 0.004
rng = np.random.default_rng(3)
g = rng.normal(size=(56, 3)); DIRS = g / np.linalg.norm(g, axis=1, keepdims=True)


def normals(X, F):
    N = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); V = np.zeros_like(X)
    for i in range(3): np.add.at(V, F[:, i], N)
    return V / (np.linalg.norm(V, axis=1, keepdims=True) + 1e-12)


def occlusion(tree, X, N, reach):
    out = np.empty(len(X))
    for i, (p, n) in enumerate(zip(X, N)):
        d = DIRS * np.sign(DIRS @ n)[:, None]; w = d @ n; o = Vector(p + n * .0025)
        out[i] = sum(wi for di, wi in zip(d, w) if tree.ray_cast(o, Vector(di), reach)[0] is None) / w.sum()
    return out


def garment(path):
    d = np.load(path); X, F, nT, flat, W, H, cx = d["X"], d["F"], int(d["nT"]), d["flat"], float(d["W"]), float(d["H"]), float(d["cx"])
    N = normals(X, F); tree = BVHTree.FromPolygons(X.tolist(), F.tolist()); ao_out = occlusion(tree, X, N, .22); ao_in = occlusion(tree, X, -N, .30)
    # rolled hem: every open edge turns 3 mm inwards and 10 mm back under itself
    half = defaultdict(int)
    for t in F:
        for i in range(3): half[(t[i], t[(i + 1) % 3])] += 1
    rim = [(a, b) for a, b in half if (b, a) not in half]; isb = np.zeros(len(F), bool); isb[nT:] = True
    owner = {(t[i], t[(i + 1) % 3]): k >= nT for k, t in enumerate(F) for i in range(3)}
    inward = np.zeros_like(X); cnt = np.zeros(len(X))
    nb = defaultdict(set)
    for t in F:
        for i in range(3): nb[t[i]].update((t[(i + 1) % 3], t[(i + 2) % 3]))
    rv = sorted({v for e in rim for v in e}); rs = set(rv)
    for v in rv:
        q = [u for u in nb[v] if u not in rs] or list(nb[v]); u = X[q].mean(0) - X[v]; inward[v] = u / (np.linalg.norm(u) + 1e-9)
    # split seam vertices so front and back artwork keep their own coordinates
    P, NN, UV, FAB, AO, AI, key = [], [], [], [], [], [], {}
    def vert(v, back, ring=0):
        k = (v, back, ring)
        if k in key: return key[k]
        x, y = flat[v, 0] / W, -flat[v, 1] / H; x = np.clip(x, PAD, 1 - PAD); y = np.clip(y, PAD, 1 - PAD)
        uv = (.5 + (1 - x) * .5, y) if back else (x * .5, y)
        p, n, a, b = X[v], N[v], ao_out[v], ao_in[v]
        if ring == 1: n = -inward[v]; a = 1 - (1 - a) * .6
        if ring == 2: p = p - n * .0022; n = -inward[v]; a *= .85
        if ring == 3: p = p - n * .0026 + inward[v] * .011; n = -n; a = b * .9
        key[k] = len(P); P.append(p); NN.append(n); UV.append(uv); FAB.append((flat[v] + [0, H]) / 4); AO.append(a); AI.append(b); return key[k]
    tri = [[vert(v, k >= nT) for v in t] for k, t in enumerate(F)]; outer = list(tri)
    hem = []
    for a, b in rim:
        o = owner[(a, b)]
        for r, s in ((1, 2), (2, 3)):
            A, B, C, D = vert(a, o, r), vert(b, o, r), vert(a, o, s), vert(b, o, s); hem += [[A, C, B], [B, C, D]]
    P, NN, UV, FAB, AO, AI = (np.array(q) for q in (P, NN, UV, FAB, AO, AI)); return write(path.stem, P - [cx, 0, 0], NN, UV, FAB, AO, AI, outer + hem, tri)

def write(name, P, NN, UV, FAB, AO, AI, outer, tri, centred=False):
    """One GLB: outer and lining primitives on shared, quantised vertices."""
    lo, hi = P.min(0), P.max(0); mid = (lo + hi) / 2; mid[0] = 0; sc = np.abs(P - mid).max()
    assert len(P) < 65536
    q16 = lambda a: np.round(a * 32767).astype("<i2"); pad4 = lambda a, t: np.c_[a, np.zeros(len(a), t)]
    tone = lambda a, floor: np.round(255 * np.clip(floor + (1 - floor) * a, 0, 1)).astype("u1")
    col = lambda a, floor: np.repeat(tone(a, floor)[:, None], 4, 1) | np.array([0, 0, 0, 255], "u1")
    order = lambda T: np.array(T, "<u2").ravel()
    views, accs, blob = [], [], b""
    def put(a, comp, typ, target, norm=False, mm=False):
        nonlocal blob
        raw = a.tobytes(); views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(raw), target=target, **({"byteStride": a.strides[0]} if target == 34962 else {}))); blob += raw + b"\0" * (-len(raw) % 4)
        acc = dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=typ)
        if norm: acc["normalized"] = True
        if mm: acc["min"], acc["max"] = a[:, :3].min(0).tolist(), a[:, :3].max(0).tolist()
        accs.append(acc); return len(accs) - 1
    pos = put(pad4(q16((P - mid) / sc), "<i2"), 5122, "VEC3", 34962, True, True); nor, nin = (put(pad4(np.round(k * NN * 127).astype("i1"), "i1"), 5120, "VEC3", 34962, True) for k in (1, -1))
    uv = put(np.round(UV * 65535).astype("<u2"), 5123, "VEC2", 34962, True); fab = put(np.round(FAB * 65535).astype("<u2"), 5123, "VEC2", 34962, True)
    co, ci = put(col(AO, .30), 5121, "VEC4", 34962, True), put(col(AI, .22), 5121, "VEC4", 34962, True)
    io, ii = put(order(outer), 5123, "SCALAR", 34963), put(order([t[::-1] for t in tri]), 5123, "SCALAR", 34963)
    attr = lambda c, n: dict(POSITION=pos, NORMAL=n, TEXCOORD_0=uv, TEXCOORD_1=fab, COLOR_0=c)
    doc = dict(asset=dict(version="2.0", generator="STIGIX garment builder (demonstration model)"), extensionsUsed=["KHR_mesh_quantization"], extensionsRequired=["KHR_mesh_quantization"], scene=0, scenes=[dict(nodes=[0])],
        nodes=[dict(name=name, mesh=0, scale=[sc] * 3)], materials=[dict(name="Outer"), dict(name="Lining")],
        meshes=[dict(name=name, primitives=[dict(attributes=attr(co, nor), indices=io, material=0), dict(attributes=attr(ci, nin), indices=ii, material=1)])], accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(blob))])
    js = json.dumps(doc, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
    data = struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(blob)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(blob), b"BIN\0") + blob
    (OUT / f"{name}.glb").write_bytes(data); size = (hi - lo).round(3).tolist(); print(name, len(P), len(outer), f"{len(data) // 1024} kB", size); return dict(size=size, kilobytes=len(data) // 1024)


if __name__ == "__main__":
    SRC = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True); info = {p.stem: garment(p) for p in sorted(SRC.glob("*.npz"))}
    (SRC / "shapes.json").write_text(json.dumps(info, indent=1))
