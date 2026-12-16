"""Interactive 3D garment: loading, every control, mouse, touch, keyboard, full screen, fallbacks and assets."""
import json, struct, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from settings import BASE, GL, OUT, ROOT
import cv2
import numpy as np
from playwright.sync_api import sync_playwright

results, errors = [], []
def ok(name, good, info=""): results.append((bool(good), name, str(info)[:140]))

# every product's files exist and every GLB has the two surfaces
models = json.loads((ROOT / "web/src/data/garment-models.json").read_text()); pub = ROOT / "web/public"; missing = []
for key, m in models.items():
    for q in m["parts"]:
        missing += [str(f) for f in (pub / f"models/garments/{q['shape']}.glb", pub / f"textures/garments/{key}-{'red' if key == 'socks-a' else q['role']}.webp") if not f.exists()]
ok("every model and texture exists", not missing and len(models) == 107, missing or len(models))
def header(f): b = f.read_bytes(); return json.loads(b[20:20 + struct.unpack("<I", b[12:16])[0]])
ok("every GLB has an outside and a lining", all([m["name"] for m in header(f)["materials"]] == ["Outer", "Lining"] for f in (pub / "models/garments").glob("*.glb")))

URL = BASE + "/product/csp-c/"
def watch(page):
    page.on("pageerror", lambda e: errors.append(str(e)[:200]))
    page.on("console", lambda m: errors.append(m.text[:200]) if m.type == "error" else None)
    return page
def shot(page): return cv2.imdecode(np.frombuffer(page.locator(".v3-stage").screenshot(), np.uint8), 1).astype(int)
def moved(a, b): return round(float(np.abs(a - b).mean()), 2) if a.shape == b.shape else 99
def ready(page): page.wait_for_selector(".v3-load.is-done", state="attached", timeout=90000); page.wait_for_timeout(700)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=GL)
    # reduced motion gives still frames, so pictures can be compared
    c = b.new_context(viewport={"width": 1280, "height": 860}, reduced_motion="reduce"); g = watch(c.new_page()); asked = []
    g.on("request", lambda r: asked.append(r.url))
    g.goto(URL); g.wait_for_timeout(1200)
    ok("nothing 3D loads before it is asked for", not [u for u in asked if ".glb" in u or "/textures/" in u] and g.locator("canvas").count() == 0)
    ok("images and quote controls stay", g.locator(".gl-main img").count() == 1 and g.locator(".pd .btn", has_text="Add to quote bag").is_visible())
    g.click("#pm-view"); ready(g)
    ok("3D tab opens one canvas", g.locator(".v3 canvas").count() == 1 and g.get_attribute("#pm-view", "aria-selected") == "true")
    ok("reduced motion starts still", g.get_attribute("[aria-label='360° rotate']", "aria-pressed") == "false")
    base = shot(g); seen = [base]
    for i in range(2, 8):
        g.click(f".v3-views button:nth-child({i})"); g.wait_for_timeout(500); seen.append(shot(g))
    ok("seven views, all different", min(moved(x, y) for n, x in enumerate(seen) for y in seen[n + 1:]) > .4, [moved(base, s) for s in seen])
    g.click("[aria-label='Reset view']"); g.wait_for_timeout(500); ok("reset returns to the start", moved(base, shot(g)) < .6, moved(base, shot(g)))
    g.click("[aria-label='Zoom in']"); g.wait_for_timeout(400); z = shot(g); ok("zoom in", moved(base, z) > 1, moved(base, z))
    for _ in range(12): g.click("[aria-label='Zoom in']")
    g.wait_for_timeout(400); a = shot(g); g.click("[aria-label='Zoom in']"); g.wait_for_timeout(400); ok("zoom stops at the limit", moved(a, shot(g)) < .3, moved(a, shot(g)))
    g.click("[aria-label='Reset view']"); g.wait_for_timeout(400)
    r = g.locator(".v3-stage").bounding_box(); x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
    g.mouse.move(x, y); top = g.evaluate("scrollY"); g.mouse.wheel(0, 200); g.wait_for_timeout(500)
    ok("wheel scrolls the page until the model is used", g.evaluate("scrollY") > top, g.evaluate("scrollY")); g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(300)
    before = shot(g); g.mouse.move(x, y + 60); g.mouse.down(); g.mouse.move(x + 60, y + 60, steps=5); g.mouse.move(x + 180, y + 60, steps=6); g.mouse.up(); g.wait_for_timeout(700); turned = shot(g)
    ok("mouse drag turns it", moved(before, turned) > 1, moved(before, turned))
    g.mouse.down(); g.mouse.move(x + 180, y - 120, steps=8); g.mouse.up(); g.wait_for_timeout(700); tipped = shot(g); ok("vertical drag tips it", moved(turned, tipped) > 1, moved(turned, tipped))
    top = g.evaluate("scrollY"); g.mouse.wheel(0, -240); g.wait_for_timeout(700); ok("wheel zooms once the model is in use", moved(tipped, shot(g)) > .5 and g.evaluate("scrollY") == top, moved(tipped, shot(g)))
    g.focus(".v3-stage"); k0 = shot(g); g.keyboard.press("ArrowRight"); g.wait_for_timeout(400); k1 = shot(g); g.keyboard.press("0"); g.evaluate("document.activeElement.blur()"); g.wait_for_timeout(600); ok("keyboard turns and resets", moved(k0, k1) > .5 and moved(base, shot(g)) < .8, (moved(k0, k1), moved(base, shot(g))))
    for name in ("Top", "Pant", "Full outfit"):
        prev = shot(g); g.locator(".v3-parts button", has_text=name).click(); g.wait_for_timeout(900); ok(f"show {name.lower()}", moved(prev, shot(g)) > 1, moved(prev, shot(g)))
    # full screen keeps the same canvas
    g.evaluate("document.querySelector('.v3 canvas').dataset.same='1'"); g.click("[aria-label='Full screen']"); g.wait_for_timeout(900)
    fs = g.locator(".v3-stage canvas").bounding_box(); ok("full screen fills the window, same scene", fs["width"] == 1280 and g.get_attribute(".v3 canvas", "data-same") == "1", fs)
    g.screenshot(path=OUT / "viewer-fullscreen.png"); ok("page behind is locked", g.evaluate("document.documentElement.classList.contains('locked')"))
    g.keyboard.press("Escape"); g.wait_for_timeout(900); ok("escape leaves full screen", g.locator(".v3-stage canvas").bounding_box()["width"] < 800 and g.get_attribute(".v3 canvas", "data-same") == "1" and not g.evaluate("document.documentElement.classList.contains('locked')"))
    ok("focus returns to the button", g.evaluate("document.activeElement.hasAttribute('data-full')"))
    # markers and fabric tab
    g.click("[aria-label='Reset view']"); g.wait_for_timeout(600); ok("three markers", g.locator(".spot:not(.is-off)").count() == 3, g.locator(".spot").count())
    g.locator(".spot").nth(2).click(); g.wait_for_timeout(900); ok("marker opens the matching close-up", g.get_attribute("#pm-fabric", "aria-selected") == "true" and g.locator(".v3-fab [aria-pressed=true]").inner_text() == "Hem edge")
    prev = shot(g); g.locator(".v3-fab button", has_text="Inside").click(); g.wait_for_timeout(600); ok("look inside", moved(prev, shot(g)) > 3); ok("markers hide in close-ups", not g.locator(".spot").first.is_visible())
    g.focus("#pm-fabric"); g.keyboard.press("ArrowRight"); g.wait_for_timeout(300); ok("arrow keys move between tabs", g.get_attribute("#pm-images", "aria-selected") == "true" and g.locator(".gl-main img").count() == 1)
    # open and close again and again
    for _ in range(6): g.click("#pm-view"); ready(g); g.click("#pm-images"); g.wait_for_timeout(250)
    ok("reopening leaves no scenes behind", g.locator("canvas").count() == 0)
    
    for slug, label in (("cap-f", "cap"), ("socks", "socks")):
        g.goto(BASE + f"/product/{slug}/"); g.click("#pm-view"); ready(g); s = shot(g); ok(f"{label} turn in 3D", s.std() > 12); g.click(".v3-views button:nth-child(3)"); g.wait_for_timeout(500); ok(f"{label}: back view differs", moved(s, shot(g)) > .5)
    s = shot(g); g.locator(".v3-parts button", has_text="Navy").click(); g.wait_for_timeout(1200); ok("sock colors switch", moved(s, shot(g)) > 1, moved(s, shot(g)))
    g.goto(BASE + "/shop/"); g.wait_for_timeout(700); ok("cards hold no canvas", g.locator("canvas").count() == 0)
    g.locator(".card-3d").nth(2).click(); ready(g); ok("card preview opens one scene", g.locator("canvas").count() == 1); g.screenshot(path=OUT / "viewer-quick.png")
    g.locator(".qv-3d").click(); g.wait_for_timeout(300); ok("card preview goes back to the image", g.locator("canvas").count() == 0 and g.locator(".qv-m img").is_visible())

    # full motion: auto rotation, pause, resume, off-screen rest
    g = watch(b.new_context(viewport={"width": 1280, "height": 860}).new_page())
    g.add_init_script("window.draws=0;const d=WebGL2RenderingContext.prototype.drawElements;WebGL2RenderingContext.prototype.drawElements=function(...a){window.draws++;return d.apply(this,a)}")
    g.goto(URL); g.click("#pm-view"); ready(g); g.wait_for_timeout(1500); rate = lambda ms=1200: (g.evaluate("window.draws=0"), g.wait_for_timeout(ms), g.evaluate("window.draws"))[2]
    ok("turns by itself", g.get_attribute("[aria-label='360° rotate']", "aria-pressed") == "true" and rate() > 4); g.click("[aria-label='360° rotate']"); g.wait_for_timeout(2500); n = rate(); ok("pause stops all drawing", n == 0, n)
    g.click("[aria-label='360° rotate']"); g.wait_for_timeout(400); ok("resume", rate() > 4); g.evaluate("scrollTo({top:document.body.scrollHeight,behavior:'instant'})"); g.wait_for_timeout(1200); n = rate(); ok("rests off screen", n == 0, n)
    g.evaluate("scrollTo({top:0,behavior:'instant'})"); g.wait_for_timeout(1500); ok("wakes on return", rate() > 4)
    g.evaluate("document.querySelector('.v3 canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()"); g.wait_for_timeout(900); ok("lost graphics context falls back to images", g.locator(".v3-fall img").is_visible())

    # touch
    c = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, reduced_motion="reduce"); g = watch(c.new_page()); g.goto(URL); g.tap("#pm-view"); ready(g); cdp = c.new_cdp_session(g)
    r = g.locator(".v3-stage").bounding_box(); x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] * .55
    def drag(frames):
        for i, pts in enumerate(frames): cdp.send("Input.dispatchTouchEvent", dict(type="touchStart" if i == 0 else "touchMove", touchPoints=[dict(x=px, y=py, id=n) for n, (px, py) in enumerate(pts)])); g.wait_for_timeout(16)
        cdp.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[])); g.wait_for_timeout(700)
    s0 = shot(g); drag([[(x - 60 + i * 12, y)] for i in range(12)]); s1 = shot(g); ok("one finger turns it", moved(s0, s1) > 1 and g.evaluate("scrollY") == 0, moved(s0, s1))
    drag([[(x - 20 - i * 6, y), (x + 20 + i * 6, y)] for i in range(12)]); s2 = shot(g); ok("pinch zooms", moved(s1, s2) > 1, moved(s1, s2))
    drag([[(x, y - i * 14)] for i in range(14)]); ok("a vertical swipe still scrolls the page", g.evaluate("scrollY") > 40, g.evaluate("scrollY")); ok("no sideways overflow", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(300); g.tap("[aria-label='Full screen']"); g.wait_for_timeout(700); f0 = shot(g); drag([[(195, 420 - i * 12)] for i in range(14)]); ok("full screen: one finger also tips it", moved(f0, shot(g)) > .7, moved(f0, shot(g))); g.screenshot(path=OUT / "viewer-mobile.png"); b.close()

    # no WebGL at all
    b = pw.chromium.launch(args=["--disable-gpu", "--disable-3d-apis"]); g = watch(b.new_page()); g.goto(URL); g.click("#pm-view"); g.wait_for_timeout(900); ok("no WebGL: product images and a note", g.locator(".v3-fall img").is_visible() and "not available" in g.locator(".v3-fall p").inner_text()); b.close()

for good, name, info in results: print("PASS" if good else "FAIL", name, "" if good else info)
print(sum(r[0] for r in results), "/", len(results)); print("console errors", sorted(set(errors)))
sys.exit(0 if all(r[0] for r in results) else 1)
