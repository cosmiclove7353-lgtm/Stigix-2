"""Artwork atlases, fabric normal maps and the viewer's product map, from the STIGIX product drawings.

usage: build_textures.py CUTOUTS GEOMETRY WEB
CUTOUTS may hold larger originals as {key}--{n}.png (transparent, n from 0). Without them the site's own product images are used.
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from patterns import BOTTOMS, TOPS
CUT, GEO, WEB = map(Path, sys.argv[1:4])
ART, FAB = WEB / "public/textures/garments", WEB / "public/textures/fabrics"
for p in (ART, FAB): p.mkdir(parents=True, exist_ok=True)


def drawing(key, i):
    big = CUT / f"{key}--{i}.png"; return big if big.exists() else WEB / f"public/images/products/{key}-{i + 1}.webp"


def shape_for(key):
    """Pattern that matches the outline of a product's top, and of its bottom."""
    fam, v = key.rsplit("-", 1)
    top = {"baseball-jersey": "baseball-jersey-wide" if v == "i" else "baseball-jersey", "basketball": "sleeveless", "cricket": "crew-tee" if v == "h" else "raglan-tee",
        "hockey-short": "sleeveless" if v in "cef" else "raglan-tee", "hockey-skirt": "sleeveless" if v in "cde" else "raglan-tee", "track": "crew-tee" if v == "d" else "sleeveless",
        "training": {"b": "raglan-tee", "d": "sleeveless"}.get(v, "crew-tee"), "soccer": "mandarin-tee", "polo": "polo" if v == "a" else "mandarin-tee",
        "fleece": "zip-jacket" if v in "abcd" else "pullover", "tracksuit": "hoody" if v == "b" else "zip-jacket", "hoody": "hoody", "wind-full": "wind-jacket", "wind-half": "wind-jacket-short"}.get(fam)
    bottom = {"basketball": "basketball-short", "cricket": "pant", "tracksuit": "pant", "hoody": "pant", "soccer": "short", "hockey-short": "short", "track": "short", "hockey-skirt": "skirt", "training": "training-short", "baseball-pant": "baseball-pant"}.get(fam)
    cloth = {"polo": "pique", "fleece": "fleece", "hoody": "fleece", "tracksuit": "knit", "wind-full": "woven", "wind-half": "woven", "basketball": "mesh", "soccer": "mesh", "track": "mesh", "baseball-pant": "knit"}.get(fam, "knit")
    return top, bottom, cloth


def spread(im, w, h):
    """Resize a cut-out and grow its edge colours outwards so seams never show the background."""
    a = im[:, :, 3]; ys, xs = np.where(a > 128); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA); solid = (cv2.erode(im[:, :, 3], np.ones((13, 13))) > 250).astype(np.uint8)
    _, lab = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lut = np.zeros((lab.max() + 1, 3), np.uint8); lut[lab[solid > 0]] = im[:, :, :3][solid > 0]; full = lut[lab]
    # soften the grown area only, so edges stay clean instead of streaked
    return np.where(solid[:, :, None] > 0, full, cv2.GaussianBlur(full, (0, 0), 7))


def atlas(front, back, w, h, out):
    sheet = np.hstack([spread(front, w, h), spread(back, w, h)]); cv2.imwrite(str(out), sheet, [cv2.IMWRITE_WEBP_QUALITY, 84]); return out.stat().st_size


def products():
    info = json.loads((GEO / "shapes.json").read_text()); shapes = {**TOPS, **BOTTOMS}; result, total = {}, 0
    for p in json.loads((WEB / "src/data/products.json").read_text()):
        key = p["key"]; top, bottom, cloth = shape_for(key); views = [v.lower() for v in p["views"]]; parts = []
        load = lambda i: cv2.imread(str(drawing(key, i)), cv2.IMREAD_UNCHANGED)
        def add(role, shape, f, b):
            nonlocal total
            fi, bi = load(f), load(b) if b is not None else None
            if bi is None:  # no back drawing: a plain panel in the main colour, never a mirrored logo
                bi = fi.copy(); px = fi[:, :, :3][fi[:, :, 3] > 250]; q, n = np.unique(px // 8, axis=0, return_counts=True); bi[:, :, :3] = np.median(px[(px // 8 == q[n.argmax()]).all(1)], axis=0)
            tall = shape in ("pant", "baseball-pant"); w, h = (512, 1024) if tall else ((1024, 1024) if role == "top" else (640, 640))
            total += atlas(fi, bi, w, h, ART / f"{key}-{role}.webp"); parts.append(dict(role=role, shape=shape, back=b is not None, size=info[shape]["size"]))
        if top and drawing(key, 0).exists(): add("top", top, 0, 1 if "back" in views else None)
        low = [i for i, v in enumerate(views) if v.startswith(("short", "pant", "skirt", "fitted"))] if top else list(range(len(views)))
        if bottom and low:
            f = next((i for i in low if "front" in views[i]), low[0]); b = next((i for i in low if "back" in views[i]), None); add("bottom", bottom, f, b)
        if parts: result[key] = dict(fabric=cloth, parts=parts)
    (WEB / "src/data/garment-models.json").write_text(json.dumps(result, indent=1) + "\n"); print(len(result), "products,", total // 1024, "kB of artwork")


def normal_map(name, height, strength):
    blur = lambda a: cv2.GaussianBlur(np.tile(a, (3, 3)), (0, 0), .8)[512:1024, 512:1024]
    z = blur(height.astype(np.float32)); dx = np.roll(z, -1, 1) - np.roll(z, 1, 1); dy = np.roll(z, -1, 0) - np.roll(z, 1, 0)
    n = np.dstack([-dx * strength, dy * strength, np.ones_like(z)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    cv2.imwrite(str(FAB / f"{name}-normal.webp"), np.round((n[:, :, ::-1] * .5 + .5) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])


def fabrics():
    t = np.arange(512) / 512; x, y = np.meshgrid(t, t); tau = 2 * np.pi; fr = lambda a: a - np.floor(a); rng = np.random.default_rng(5)
    def noise(n, seed): g = np.random.default_rng(seed).random((n, n), np.float32); return cv2.resize(np.pad(g, 1, "wrap"), None, fx=512 / n, fy=512 / n, interpolation=cv2.INTER_CUBIC)[int(512 / n):][:, int(512 / n):][:512, :512]
    u = fr(x * 16); side = np.abs(u - .5) * 2; v = fr(y * 16 + side * .55); loop = np.sqrt(np.clip(1 - (2 * fr(u * 2) - 1) ** 2, 0, 1)) * (.55 + .45 * np.sin(np.pi * v)); normal_map("knit", loop, 5)
    a, b = x * 12, y * 12; d = np.minimum(np.hypot(fr(a) - .5, fr(b) - .5), np.hypot(fr(a + .5) - .5, fr(b + .5) - .5)); normal_map("mesh", np.clip((d - .14) / .16, 0, 1) * (1 + .12 * np.sin(tau * x * 48)), 5)
    c = np.abs(np.sin(tau * (x * 6 + y * 6) / 1)) * np.abs(np.sin(tau * (x * 6 - y * 6))); normal_map("pique", np.sqrt(c) * .9 + .12 * np.sin(tau * y * 64), 5)
    w = np.abs(np.sin(np.pi * x * 48)), np.abs(np.sin(np.pi * y * 48)); over = (np.floor(x * 48) + np.floor(y * 48)) % 2; grid = np.maximum(fr(x * 4) < .05, fr(y * 4) < .05); normal_map("woven", np.where(over, w[0] * (.5 + .5 * w[1]), w[1] * (.5 + .5 * w[0])) * .5 + grid * .6, 4)
    normal_map("fleece", noise(128, 1) * .9 + noise(64, 2) * .8 + noise(16, 3) * .7 + rng.random((512, 512)) * .25, 3.2)
    normal_map("lining", (np.sin(tau * x * 24) * np.sin(tau * y * 24) + noise(64, 4)) * .6, 3)


products(); fabrics()
