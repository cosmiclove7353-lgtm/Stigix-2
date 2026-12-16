"""Page changes and scroll scenes: no blank frames, back and forward work, scenes run both ways."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from settings import BASE, GL, OUT
import base64
import cv2
import numpy as np
from playwright.sync_api import sync_playwright
res, errors = [], []
def ok(n, good, info=""): res.append(bool(good)); print("PASS" if good else "FAIL", n, "" if good else info)
pic = lambda g: cv2.imdecode(np.frombuffer(g.screenshot(type="jpeg", quality=80), np.uint8), 1)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=GL); g = b.new_page(viewport={"width": 1280, "height": 800}); g.on("pageerror", lambda e: errors.append(str(e)[:200])); g.on("console", lambda m: errors.append(m.text[:200]) if m.type == "error" else None)
    F = []; cdp = g.context.new_cdp_session(g)
    def frame(e): F.append(cv2.imdecode(np.frombuffer(base64.b64decode(e['data']), np.uint8), 1)); cdp.send('Page.screencastFrameAck', dict(sessionId=e['sessionId']))
    cdp.on('Page.screencastFrame', frame)
    def leave(name, act, url):
        # frames the browser really presented, not forced screenshots
        F.clear(); cdp.send("Page.startScreencast", dict(format="jpeg", quality=60, everyNthFrame=1)); act(); g.wait_for_url(url); g.wait_for_timeout(1500); cdp.send("Page.stopScreencast")
        cv2.imwrite(str(OUT / f"transition-{name}.jpg"), np.hstack([cv2.resize(f, (480, 300)) for f in F[::max(1, len(F) // 6)]]))
        ok(f"{name}: no blank frame", min(f.std() for f in F) > 8, [round(float(f.std()), 1) for f in F]); ok(f"{name}: starts at the top", g.evaluate("scrollY") == 0, g.evaluate("scrollY"))
    g.goto(BASE + "/"); g.wait_for_timeout(2500)
    g.click("[data-menu=sports]"); g.wait_for_timeout(900); leave("home to sport", lambda: g.locator(".atlas-l a", has_text="Field Hockey").click(no_wait_after=True), "**/field-hockey/"); ok("menu closed and page unlocked", not g.evaluate("document.documentElement.classList.contains('locked')"))
    leave("sport to collection", lambda: g.locator(".ss a", has_text="Playing Shirt & Short").click(no_wait_after=True), "**/playing-shirt-short-field-hockey/")
    c = g.locator(".card h3 a").nth(1); c.scroll_into_view_if_needed(); g.wait_for_timeout(700); slug = c.get_attribute("href"); leave("card to product", lambda: c.click(no_wait_after=True), f"**{slug}")
    g.go_back(); g.wait_for_timeout(1500); ok("back returns to the collection", g.url.endswith("/playing-shirt-short-field-hockey/") and g.locator(".card").count() == 7); g.go_forward(); g.wait_for_timeout(1500); ok("forward returns to the product", g.url.endswith(slug))
    g.locator(".alt").click(); g.wait_for_url("**/teamwear/design/**"); g.wait_for_selector("canvas[data-ready]"); ok("product to kit designer", True)
    # scenes forwards and backwards: the same place looks the same
    g.goto(BASE + "/"); g.wait_for_timeout(2500); spot = lambda s, k: g.evaluate(f"(()=>{{const r=document.querySelector('{s}').getBoundingClientRect();return r.top+scrollY+(r.height-innerHeight)*{k}}})()")
    pts = [(s, k, spot(s, k)) for s, k in ((".hero", .35), (".hero", .8), (".st", .5), (".si", .3), (".si", .8), (".sg", .4), (".gs", .34), (".gs", .9), (".ts", .5), (".lg", .5), (".lg", .95))]
    go = lambda y: (g.evaluate(f"scrollTo({{top:{y},behavior:'instant'}})"), g.wait_for_timeout(1700))
    A = []; go(spot(".gs", 0)); g.wait_for_selector(".gs-3d.on", timeout=90000); g.wait_for_timeout(800)
    for s, k, y in pts: go(y); A.append(pic(g).astype(int))
    go(g.evaluate("document.documentElement.scrollHeight"))
    for (s, k, y), a in reversed(list(zip(pts, A))): go(y); d = float(np.abs(pic(g)[90:] - a[90:]).mean()); ok(f"reverse scroll {s} {k}", d < 6, round(d, 1))
    g.set_viewport_size({"width": 820, "height": 1000}); g.wait_for_timeout(1200); ok("resize: no sideways overflow", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    r = b.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce").new_page(); r.goto(BASE + "/"); r.wait_for_timeout(1200); hidden = r.evaluate("[...document.querySelectorAll('main h1,main h2,main h3,main p')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&s.visibility!=='hidden'&&(+s.opacity<.1)}).map(e=>e.textContent.slice(0,30))"); ok("reduced motion: all text visible", not hidden, hidden); b.close()
print(sum(res), "/", len(res), "errors", sorted(set(errors))); sys.exit(0 if all(res) else 1)
