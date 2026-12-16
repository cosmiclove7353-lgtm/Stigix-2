"""Cut, sew and drape every garment pattern. Writes one .npz per shape for export_glb.py."""
import ctypes, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from scipy.spatial import Delaunay, cKDTree
import cv2
from patterns import BOTTOMS, METRES_PER_PIXEL, TOPS
HERE = Path(__file__).parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "build"
OUT.mkdir(exist_ok=True, parents=True)
STEP = 0.0085
lib_path = Path(tempfile.gettempdir()) / "stigix_cloth.so"
subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-shared", "-fPIC", str(HERE / "cloth.c"), "-o", str(lib_path), "-lm"], check=True)
lib = ctypes.CDLL(str(lib_path))


def spline(pts, n=14):
    """Smooth curve through points, corners kept where the angle is sharp."""
    P = np.array(pts, float); out = [P[0]]
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]
        def tan(j):
            if j == 0 or j == len(P) - 1: return None
            u, v = P[j] - P[j - 1], P[j + 1] - P[j]; c = u @ v / np.linalg.norm(u) / np.linalg.norm(v)
            if c < .78: return None
            t = u / np.linalg.norm(u) + v / np.linalg.norm(v); return t / np.linalg.norm(t)
        L = np.linalg.norm(b - a); d = (b - a) / L; ta, tb = tan(i), tan(i + 1); ta = d if ta is None else ta; tb = d if tb is None else tb
        for s in np.linspace(0, 1, n)[1:]:
            out.append((2*s**3-3*s**2+1)*a + (s**3-2*s**2+s)*L*ta + (-2*s**3+3*s**2)*b + (s**3-s**2)*L*tb)
    return np.array(out)


def resample(c, step=STEP):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; n = max(2, int(round(d[-1] / step)) + 1)
    s = np.linspace(0, d[-1], n); return np.c_[np.interp(s, d, c[:, 0]), np.interp(s, d, c[:, 1])]


def outline(spec, W, H):
    """Runs of (points, is_open) around the left half, in metres, y up."""
    runs, cur, is_open = [], [], False
    for p in spec["out"]:
        if isinstance(p, str):
            runs.append((cur, is_open)); is_open = p == "|"; cur = [cur[-1]]
        else: cur.append(p)
    runs.append((cur, is_open)); sc = np.array([W, -H]); return [(resample(spline(np.array(r) * sc)), o) for r, o in runs if len(r) > 1]


def panel(loop, hole=None):
    """Triangulate inside a closed loop; boundary points come first, in order."""
    lo, hi = loop.min(0), loop.max(0); g = []
    for r, y in enumerate(np.arange(lo[1], hi[1], STEP * .866)):
        for x in np.arange(lo[0] + (r % 2) * STEP / 2, hi[0], STEP): g.append((x, y))
    g = np.array(g); S = 8000
    def inside(q, l): return np.array([cv2.pointPolygonTest((l * S).astype(np.float32).reshape(-1, 1, 2), (float(a * S), float(b * S)), True) / S for a, b in q])
    keep = inside(g, loop) > STEP * .55; B = loop
    if hole is not None: keep &= inside(g, hole) < -STEP * .55; B = np.vstack([loop, hole])
    V = np.vstack([B, g[keep]]); T = Delaunay(V).simplices; c = V[T].mean(1); ok = inside(c, loop) > 0
    if hole is not None: ok &= inside(c, hole) < 0
    T = T[ok]; u = V[T[:, 1]] - V[T[:, 0]]; v = V[T[:, 2]] - V[T[:, 0]]; cr = u[:, 0]*v[:, 1]-u[:, 1]*v[:, 0]
    T = T[np.abs(cr) > 1e-9]; cr = cr[np.abs(cr) > 1e-9]; T[cr < 0] = T[cr < 0][:, ::-1]; return V, T


def poisson(V, T, pinned):
    """Soft inflation height: zero at seams, free at openings."""
    import scipy.sparse as sp, scipy.sparse.linalg as sl
    n = len(V); E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(E)*2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); A.data[:] = 1
    Lp = sp.diags(np.asarray(A.sum(1)).ravel()) - A; free = ~pinned; u = np.zeros(n); u[free] = sl.spsolve(Lp[free][:, free].tocsc(), np.full(free.sum(), STEP**2 * 6)); return np.sqrt(np.maximum(u, 0))


def build(name, spec, bottom):
    W, H = (np.array(spec["size"]) * METRES_PER_PIXEL * spec.get("scale", 1)); cx = spec.get("centre", .5) * W
    runs = outline(spec, W, H)
    half = [(p, o) for p, o in runs]; mirror = lambda p: np.c_[2 * cx - p[:, 0], p[:, 1]]
    # full loop for the back panel: left runs down, then right runs back up
    pts, sew = [], []
    def add(p, o):
        for i, q in enumerate(p):
            if pts and np.linalg.norm(pts[-1] - q) < 1e-6: sew[-1] = sew[-1] or not o; continue
            pts.append(q); sew.append(not o)
    if bottom and len(runs) and abs(runs[-1][0][-1][0] - cx) < 1e-6 and not runs[-1][1]:
        pass
    for p, o in half: add(p, o)
    for p, o in half[::-1]: add(mirror(p)[::-1], o)
    n_side = len(pts)
    top_is_open = "hole" not in spec
    if np.linalg.norm(pts[0] - pts[-1]) < 1e-6: pts.pop(); sew.pop(); n_side -= 1
    a, b = pts[-1], pts[0]
    if top_is_open:
        dip = .004 if not bottom else 0.0
        back_top = resample(spline([a, (a + b) / 2 - [0, dip], b]))[1:-1]
        back_loop = np.vstack([pts, back_top])
        if bottom: front_top = resample(np.array([a, (a + b) / 2 - [0, .012], b]))[1:-1]
        else:
            nk = spline(np.array(spec["neck"]) * [W, -H]); full = np.vstack([mirror(nk), nk[::-1][1:]]); front_top = resample(full)[1:-1]
        front_loop = np.vstack([pts, front_top]); hole = None
    else:
        back_loop = front_loop = np.array(pts); (hx, hy), (rx, ry) = spec["hole"]; t = np.linspace(0, 2*np.pi, int(2*np.pi*((rx*W+ry*H)/2)/STEP), endpoint=False)
        sq = lambda c: np.sign(c) * np.abs(c)**.82; hole = np.c_[(hx + rx * sq(np.cos(t))) * W, -(hy + ry * sq(np.sin(t))) * H]
    Vf, Tf = panel(front_loop, hole); Vb, Tb = panel(back_loop); sew = np.array(sew)
    pin = lambda V: np.r_[sew, np.zeros(len(V) - len(sew), bool)]
    hf, hb = poisson(Vf, Tf, pin(Vf)), poisson(Vb, Tb, pin(Vb)); cap = .10 if not bottom else .085; sq = lambda h: cap * np.tanh(h / cap * .8)
    # weld the two panels along sewn points
    nf = len(Vf); mapb = np.arange(len(Vb)) + nf; mapb[:n_side][sew] = np.arange(n_side)[sew]
    X = np.vstack([np.c_[Vf, sq(hf)], np.c_[Vb, -sq(hb)]]); F = np.vstack([Tf, mapb[Tb][:, ::-1]]); flat = np.vstack([Vf, Vb])
    used = np.zeros(len(X), bool); used[F] = True; new = np.cumsum(used) - 1; X, flat, F = X[used], flat[used], new[F]; isback = (np.arange(len(used)) >= nf)[used]; n = len(X)
    sewn = np.zeros(len(used), bool); sewn[:n_side] = sew; sewn = sewn[used]
    nT = len(Tf); fedge = lambda T: np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
    Ef, Eb = fedge(F[:nT]), fedge(F[nT:]); E = np.unique(np.vstack([Ef, Eb]), axis=0)
    # flat rest lengths: a welded vertex has the same flat position on both panels
    L = np.linalg.norm(flat[E[:, 0]] - flat[E[:, 1]], axis=1)
    from collections import defaultdict
    opp = defaultdict(list)
    for k, t in enumerate(F):
        for i in range(3): opp[tuple(sorted((t[i], t[(i+1) % 3])))].append((t[(i+2) % 3], k < nT))
    bd = [(o[0][0], o[1][0], o[0][1] == o[1][1]) for o in opp.values() if len(o) == 2]
    Bp = np.array([(i, j) for i, j, s in bd if s]); BL = np.linalg.norm(flat[Bp[:, 0]] - flat[Bp[:, 1]], axis=1)
    # sleeves want round tubes, the body stays flatter like a real torso
    x = flat[:, 0] / W; arm = .22 if not bottom else 0; edge = np.minimum(x, 1 - x * 1.0) if not bottom else np.full(n, .5)
    sleeved = not bottom and name != "sleeveless"
    pz = np.where(edge < arm - .02, 1.0, .50) if sleeved else np.full(n, .52 if not bottom else .8)
    if name == "hoody": pz = np.where(flat[:, 1] > -.22 * H, .9, pz)
    rng = np.random.default_rng(7); X = X + rng.normal(0, .0016, X.shape)
    # hold the shoulder and waist line, as a hidden form would, fading out so no step is left in the cloth
    aw = np.zeros(n); yy = -flat[:, 1] / H; fade = lambda v, lo, hi: np.clip((hi - v) / (hi - lo), 0, 1) ** 2 * (3 - 2 * np.clip((hi - v) / (hi - lo), 0, 1))
    if bottom: aw = .25 * fade(yy - spec["out"][0][1], .03, .10)
    else: aw = .10 * fade(yy, *((.05, .16) if name != "hoody" else (.2, .34))) * fade(np.abs(x - spec.get("centre", .5)), .12, .24)
    anchor = X.copy()
    if not bottom:
        r = np.abs(x - spec.get("centre", .5)) / .2; anchor[:, 2] = np.where(isback, -1, 1) * .055 * np.sqrt(np.clip(1 - (r * .9)**2, 0, 1)) * (1 if name != "hoody" else 1.5); anchor[sewn, 2] = 0
        anchor[:, 0] = cx + (anchor[:, 0] - cx) * .93
    else:
        half_w = (1 - 2 * spec["out"][0][0]) * W / 2; q = np.clip((flat[:, 0] - cx) / half_w, -1, 1); th = q * np.pi / 2
        A, Bz = half_w * .80, half_w * .80 * .62; anchor[:, 0] = cx + A * np.sin(th); anchor[:, 2] = np.where(isback, -1, 1) * Bz * np.cos(th)
    # keep the centre line on the centre plane so the garment cannot twist (x only matters here: y and z follow the cloth)
    centre = np.abs(flat[:, 0] - cx) < STEP * .75
    C = lambda a, t: a.astype(t).ravel().copy(); x3 = C(X, np.float32); ptr = lambda a: a.ctypes.data_as(ctypes.c_void_p); keep = [C(np.full(n, 1.), np.float32), C(E, np.int32), C(L, np.float32), C(Bp, np.int32), C(BL, np.float32), C(F, np.int32), C(pz, np.float32), C(anchor, np.float32), C(aw, np.float32)]
    perm = rng.permutation(len(E)); keep[1] = C(E[perm], np.int32); keep[2] = C(L[perm], np.float32)
    f = ctypes.c_float; pressure = 5.5e5 * (1 if not bottom else .7)
    run = lambda press, grav, steps, damp, bend, reach: lib.simulate(n, ptr(x3), ptr(keep[0]), len(E), ptr(keep[1]), ptr(keep[2]), len(Bp), ptr(keep[3]), ptr(keep[4]), len(F), ptr(keep[5]), ptr(keep[6]), ptr(keep[7]), ptr(keep[8]), f(press), f(grav), steps, f(damp), f(bend), f(reach))
    for k in range(16):
        run(pressure * (1 if k < 9 else .55), 4.0 if not bottom else 5, 30, .965, .10, 0)
        q = x3.reshape(-1, 3); mid = centre & (aw < .02); c, z = (q[mid, 0] - cx).mean(), q[mid, 2]
        yaw = np.arctan2(q[mid & ~isback, 0].mean() - q[mid & isback, 0].mean(), q[mid & ~isback, 2].mean() - q[mid & isback, 2].mean()); co, si = np.cos(yaw), np.sin(yaw)
        rx, rz = q[:, 0] - cx - c, q[:, 2] - z.mean(); q[:, 0], q[:, 2] = cx + co * rx - si * rz, si * rx + co * rz + z.mean()
    # second pass: the filled shape becomes the form, and slightly larger cloth settles on it in folds
    form = x3.copy(); d = flat[E[perm]][:, 1] - flat[E[perm]][:, 0]; up = np.abs(d[:, 1]) / (np.linalg.norm(d, axis=1) + 1e-9)
    keep[2] = C(np.linalg.norm(d, axis=1) * (1.012 + .03 * up), np.float32); keep[7] = form.copy(); keep[8] = C(aw * .6, np.float32)
    run(pressure * .04, 9.8, 260, .94, .22, .015)
    Y = x3.reshape(-1, 3).astype(float)
    # two shrink-free smoothing rounds remove the triangle pattern and keep the folds; open edges stay as cut
    import scipy.sparse as sp
    A = sp.coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); deg = np.asarray(A.sum(1)); rim = np.zeros(n, bool); rim[[i for e, o in opp.items() if len(o) == 1 for i in e]] = True
    for lam in (.5, -.52) * 3: Y = Y + lam * (A @ Y / deg - Y) * (~rim)[:, None]
    # seams get a little more, so the join reads as one clean line
    near = sewn.astype(float)
    for _ in range(3): near = np.maximum(near, (A @ near > 0) * .999 * (near == 0) + near * (near > 0))
    along = sp.diags(sewn.astype(float)); S = along @ A @ along; sd = np.maximum(np.asarray(S.sum(1)), 1); both = sewn & (np.asarray(S.sum(1)).ravel() >= 2) & ~rim
    for _ in range(8):
        Y = Y + .5 * (S @ Y / sd - Y) * both[:, None]; Y = Y + .35 * (A @ Y / deg - Y) * ((near > 0) & ~sewn & ~rim)[:, None]
    print(name, "verts", n, "tris", len(F), "size", (Y.max(0) - Y.min(0)).round(3), "finite", np.isfinite(Y).all())
    np.savez(OUT / f"{name}.npz", X=Y, F=F, nT=nT, flat=flat, isback=isback, sewn=sewn, W=W, H=H, cx=cx)


if __name__ == "__main__":
    only = sys.argv[2:]
    for k, s in TOPS.items():
        if not only or k in only: build(k, s, False)
    for k, s in BOTTOMS.items():
        if not only or k in only: build(k, s, True)
