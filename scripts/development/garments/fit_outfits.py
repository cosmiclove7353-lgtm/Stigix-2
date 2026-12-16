"""Measure hems and waists so a kit can be shown as worn. usage: fit_outfits.py GEOMETRY ../../../web"""
import json, sys
from pathlib import Path
import numpy as np
from patterns import BOTTOMS, TOPS
GEO, WEB = Path(sys.argv[1]), Path(sys.argv[2])
span = lambda X, m: [round(float(np.ptp(X[m][:, i])), 4) for i in (0, 2)]
cut = {}
for k in TOPS: X = np.load(GEO / f"{k}.npz")["X"]; cut[k] = span(X, X[:, 1] < X[:, 1].min() + .05)
tuck = {"pant": .17, "baseball-pant": .16, "short": .15, "basketball-short": .17, "training-short": .15, "skirt": .13}
for k in BOTTOMS: X = np.load(GEO / f"{k}.npz")["X"]; cut[k] = span(X, X[:, 1] > X[:, 1].max() - tuck[k])
f = WEB / "src/data/garment-models.json"; d = json.loads(f.read_text())
for m in d.values():
    if len(m["parts"]) == 2:
        (a, b) = m["parts"]; h, w = cut[a["shape"]], cut[b["shape"]]
        b["worn"] = dict(tuck=tuck[b["shape"]], squeeze=[round(min(1, h[0] * .95 / w[0]), 3), round(min(1, h[1] * .90 / w[1]), 3)])
f.write_text(json.dumps(d, indent=1) + "\n"); print({k: m["parts"][1]["worn"] for k, m in d.items() if len(m["parts"]) == 2 and k.endswith("-a")})
