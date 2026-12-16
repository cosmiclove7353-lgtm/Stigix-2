"""Cap and sock demonstration models, shaped from the STIGIX drawings.

usage: build_accessories.py GEOMETRY ../../../web/public/models/garments ../../../web
Cap: crown and curved peak sized from the side and back drawings, artwork projected from both sides and the back.
Sock: the drawing's outline filled to a round tube with an open top.
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from build_geometry import panel, poisson, resample
from export_models import normals, occlusion, write
from mathutils.bvhtree import BVHTree
GEO, WEB = Path(sys.argv[1]), Path(sys.argv[3])
IMG, ART = WEB / "public/images/products", WEB / "public/textures/garments"


def crop(path):
    im = cv2.imread(str(path), cv2.IMREAD_UNCHANGED); ys, xs = np.where(im[:, :, 3] > 128); return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def spread(im, w, h):
    im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA); solid = (cv2.erode(im[:, :, 3], np.ones((9, 9))) > 250).astype(np.uint8)
    _, lab = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); lut = np.zeros((lab.max() + 1, 3), np.uint8); lut[lab[solid > 0]] = im[:, :, :3][solid > 0]; return lut[lab]


def grid(nu, nv, loop):
    """Quads of an nu x nv lattice as triangles."""
    t = []
    for i in range(nu if loop else nu - 1):
        for j in range(nv - 1): a, b, c, d = i * nv + j, ((i + 1) % nu) * nv + j, i * nv + j + 1, ((i + 1) % nu) * nv + j + 1; t += [[a, c, b], [b, c, d]]
    return np.array(t)


def finish(name, X, F, uv, fab, thick, flip=False):
    """Give a surface thickness: outside, edge and inside share one mesh; the lining uses the inner sheet."""
    if flip: F = F[:, ::-1]
    N = normals(X, F); tree = BVHTree.FromPolygons(X.tolist(), F.tolist()); ao, ai = occlusion(tree, X, N, .12), occlusion(tree, X, -N, .14); n = len(X)
    half = {(t[i], t[(i + 1) % 3]) for t in F for i in range(3)}; rim = [(a, b) for a, b in half if (b, a) not in half]
    P = np.vstack([X, X - N * thick]); hem = [q for a, b in rim for q in ([a, n + a, b], [b, n + a, n + b])]
    return write(name, P, np.vstack([N, N]), np.vstack([uv, uv]), np.vstack([fab, fab]), np.r_[ao, ao * .8], np.r_[ai, ai], F.tolist() + hem, (F + n).tolist())


def cap():
    W, L, H = .083, .105, .128   # half width, half depth, height of the crown in metres
    side = crop(IMG / "cap-a-1.webp"); asp = side.shape[0] / side.shape[1]; total = .29; tall = total * asp; zback = -L; zfront = zback + total
    nu, nv = 120, 44; th = np.linspace(0, 2 * np.pi, nu, endpoint=False); r = np.sin(np.linspace(.004, 1, nv) * np.pi / 2) ** .8  # rows evenly spaced down the side
    T, R = np.meshgrid(th, r, indexing="ij"); y = (1 - R ** 2.5) ** (1 / 2.05); X = np.stack([W * R * np.sin(T), H * y, L * R * np.cos(T)], -1).reshape(-1, 3); F = grid(nu, nv, True)
    f = np.hypot(X[:, 0] / .032, X[:, 1] / .040); near = (X[:, 2] < 0) & (np.abs(f - 1) < .13); X[near, :2] /= f[near, None]  # the arch edge runs through vertices, so it is smooth
    c = X[F].mean(1); F = F[~((c[:, 2] < 0) & (np.hypot(c[:, 0] / .032, c[:, 1] / .040) < 1))]
    base = tall - H * 1.0                                          # the peak dips below the crown
    back = X[:, 2] < -L * .62
    side_uv = lambda p: ((zfront - p[:, 2]) / total, 1 - np.clip((p[:, 1] + base * .55) / (tall * .985), 0, 1))
    u, v = side_uv(X); left = X[:, 0] >= 0; uv = np.c_[np.where(left, u, 2 - u - 1 + 1) / 3, v]; uv[~left, 0] = (1 + (1 - u[~left])) / 3
    bu = (1 - (X[:, 0] / W + 1) / 2 + 2) / 3; uv[back] = np.c_[bu, 1 - X[:, 1] / H * .97][back]
    # corners belong to one drawing per triangle, so split vertices where drawings meet
    cen = X[F].mean(1); kind = np.where(cen[:, 2] < -L * .62, 2, np.where(cen[:, 0] >= 0, 0, 1)); Xn, Un, Fn, seen = [], [], [], {}
    for t, k in zip(F, kind):
        o = []
        for i in t:
            if (i, k) not in seen:
                seen[(i, k)] = len(Xn); Xn.append(X[i]); a = np.clip(u[i], .01, .99); Un.append([(a if k == 0 else 1 + 1 - a if k == 1 else 2 + np.clip(1 - (X[i, 0] / W + 1) / 2, .01, .99)) / 3, np.clip(v[i] if k < 2 else 1 - X[i, 1] / H * .97, .01, .99)])
            o.append(seen[(i, k)])
        Fn.append(o)
    crown_n = normals(X, grid(nu, nv, True)); Nn = np.zeros((len(Xn), 3)); idx = {j: i for (i, k), j in seen.items()}; Nn = np.array([crown_n[idx[j]] for j in range(len(Xn))])
    if (Nn * (np.array(Xn) - [0, .03, 0])).sum(1).mean() < 0: Nn = -Nn; Fn = [f[::-1] for f in Fn]
    Xn, Un, Fn = np.array(Xn), np.array(Un), np.array(Fn)
    # peak: curved sheet from the front of the crown
    nt, ns = 60, 14; a = np.linspace(-1.18, 1.18, nt); s = np.linspace(0, 1, ns); A, S = np.meshgrid(a, s, indexing="ij"); reach = .082 * np.cos(A * .98) ** .62
    Bx = W * 1.0 * np.sin(A) * (1 + .03 * S); Bz = L * 1.0 * np.cos(A) + reach * S; By = .004 - .036 * np.abs(np.sin(A)) ** 2 * S ** .8 * (reach / .082) - .010 * S + .006 * np.sin(np.pi * S)
    B = np.stack([Bx, By, Bz], -1).reshape(-1, 3); BF = grid(nt, ns, False); BN = normals(B, BF)
    if BN[:, 1].mean() < 0: BF = BF[:, ::-1]; BN = -BN
    flat = np.tile([[.22 / 3, .80]], (len(B), 1))
    n1 = len(Xn); X0 = np.vstack([Xn, B]); F0 = np.vstack([Fn, BF + n1]); N0 = np.vstack([Nn, BN]); U0 = np.vstack([Un, flat]); n = len(X0)
    tree = BVHTree.FromPolygons(X0.tolist(), F0.tolist()); ao, ai = occlusion(tree, X0, N0, .10), occlusion(tree, X0, -N0, .13)
    thick = np.r_[np.full(n1, .0022), np.full(len(B), .0034)][:, None]; weld = {tuple(np.round(p, 6)): i for i, p in enumerate(X0)}; wid = np.array([weld[tuple(np.round(p, 6))] for p in X0])
    half = {(wid[t[i]], wid[t[(i + 1) % 3]]) for t in F0 for i in range(3)}; hem = []
    for t in F0:
        for i in range(3):
            p, q = t[i], t[(i + 1) % 3]
            if (wid[q], wid[p]) not in half: hem += [[p, n + p, q], [q, n + p, n + q]]
    under = (BF + n1 + n)[:, ::-1]                                  # underside of the peak is printed cloth too
    fab = np.c_[X0[:, 0] + X0[:, 2] + .5, X0[:, 1] + X0[:, 2] + .5] / 4
    P = np.vstack([X0, X0 - N0 * thick, X0[n1:] - N0[n1:] * thick[n1:]]); NN = np.vstack([N0, N0, -N0[n1:]]); U = np.vstack([U0, U0, U0[n1:]]); under = (BF + 2 * n)[:, ::-1]
    info = write("cap", P, NN, U, np.vstack([fab, fab, fab[n1:]]), np.r_[ao, ao * .8, ai[n1:]], np.r_[ai, ai, ai[n1:]], F0.tolist() + hem + under.tolist(), (Fn + n).tolist())
    for k in "abcdef":
        sheet = np.hstack([spread(crop(IMG / f"cap-{k}-{i}.webp"), 512, 512) for i in (1, 2, 3)]); cv2.imwrite(str(ART / f"cap-{k}-top.webp"), sheet, [cv2.IMWRITE_WEBP_QUALITY, 88])
    return info


def sock():
    im = crop(IMG / "socks-a-1.webp"); h, w = im.shape[:2]; k = .36 / h
    c = max(cv2.findContours((im[:, :, 3] > 128).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float); c[:, 1] = h - c[:, 1]
    c = np.array([np.convolve(np.r_[c[-21:, i], c[:, i], c[:21, i]], np.hanning(43) / np.hanning(43).sum(), "valid") for i in (0, 1)]).T * k; loop = resample(np.vstack([c, c[:1]]), .0055)[:-1]
    V, T = panel(loop); top = loop[:, 1] > loop[:, 1].max() - .016; pin = np.r_[~top, np.zeros(len(V) - len(loop), bool)]; z = poisson(V, T, pin); z = .046 * np.tanh(z / .046 * 1.05); n, m = len(V), len(loop)
    # front and back sheets welded along the closed outline
    back = np.arange(n) + n; back[:m][~top] = np.arange(m)[~top]; X = np.vstack([np.c_[V, z], np.c_[V, -z]]); F = np.vstack([T, back[T][:, ::-1]]); used = np.zeros(2 * n, bool); used[F] = True; new = np.cumsum(used) - 1
    A = [set() for _ in range(2 * n)]
    for t in F:
        for i in range(3): A[t[i]].update((t[(i + 1) % 3], t[(i + 2) % 3]))
    still = np.zeros(2 * n, bool); still[:m][top] = still[n:n + m][top] = True
    for _ in range(14): X = np.array([X[i] if not A[i] else np.where([0, still[i], 0], X[i], X[i] * .4 + X[list(A[i])].mean(0) * .6) for i in range(2 * n)])
    uv = np.vstack([np.c_[V[:, 0] / (w * k) * .5, 1 - V[:, 1] / (h * k)], np.c_[.5 + (1 - V[:, 0] / (w * k)) * .5, 1 - V[:, 1] / (h * k)]]); fab = np.vstack([V, V]) / 4
    X = X[used] - [w * k / 2, 0, 0]; uv = np.clip(uv[used], .004, .996); info = finish("sock", X, new[F], uv, fab[used], .0022)
    for i, name in enumerate(("red", "grey", "black", "navy"), 1):
        q = crop(IMG / f"socks-a-{i}.webp"); front = spread(q, 512, 640); px = q[:, :, :3][q[:, :, 3] > 250]; u, c = np.unique(px // 8, axis=0, return_counts=True); plain = np.full_like(front, np.median(px[(px // 8 == u[c.argmax()]).all(1)], axis=0))
        cv2.imwrite(str(ART / f"socks-a-{name}.webp"), np.hstack([front, plain]), [cv2.IMWRITE_WEBP_QUALITY, 88])
    return info


if __name__ == "__main__":
    f = Path(__file__).parent / "shapes.json"; s = json.loads(f.read_text()); s["cap"], s["sock"] = cap(), sock(); f.write_text(json.dumps(s, indent=1))
    g = WEB / "src/data/garment-models.json"; d = json.loads(g.read_text())
    for k in "abcdef": d[f"cap-{k}"] = dict(fabric="woven", parts=[dict(role="top", shape="cap", back=True, size=s["cap"]["size"])])
    d["socks-a"] = dict(fabric="knit", parts=[dict(role="top", shape="sock", back=False, size=s["sock"]["size"])]); g.write_text(json.dumps(d, indent=1) + "\n"); print(len(d), "products with models")
