"""Run with Python Playwright and Chrome. Only the initial home visit uses goto."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from settings import BASE, GL, ROOT

data = ROOT / "web/src/data"
categories = json.loads((data / "categories.json").read_text(encoding="utf8"))
products = json.loads((data / "products.json").read_text(encoding="utf8"))
origin = (sys.argv[1] if len(sys.argv) > 1 else BASE).rstrip("/")


def session(browser, mobile=False):
    page = browser.new_page(viewport={"width": 390 if mobile else 1440, "height": 860},
                            is_mobile=mobile, has_touch=mobile)
    errors = []
    # Allow the first development compilation of an uncached route.
    page.set_default_navigation_timeout(90000)
    page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append((msg.text[:500], msg.location)) if msg.type == "error" else None)
    page.goto(origin + "/")
    page.evaluate("""() => {
        window.boundaries = [];
        new MutationObserver(() => {
            if (/this page didn't load/i.test(document.querySelector('main')?.textContent))
                window.boundaries.push(location.pathname);
        }).observe(document.body, {childList:true, subtree:true});
    }""")
    return page, errors


def check(page, errors, path, selector):
    page.wait_for_url(origin + path)
    page.locator(selector).first.wait_for(state="visible")
    assert page.evaluate("window.boundaries") == [], (path, "reload or error boundary")
    assert not errors, (path, errors)


def click(page, errors, link, selector):
    path = link.get_attribute("href")
    link.click()
    check(page, errors, path, selector)
    return path


def catalogue(browser):
    page, errors = session(browser)
    seen = set()
    for category in categories:
        slug = category["slug"]
        path = f"/product-category/{slug}/"
        if category.get("template"):
            link = page.locator(f'footer a[href="{path}"]')
        else:
            page.locator('[data-menu="performance"]').click()
            link = page.locator(f'.atlas-l a[href="{path}"]')
        click(page, errors, link, '.ss [aria-current="page"]')
        for sub in category["subs"]:
            url = path + sub["slug"] + "/"
            current = f'.ss a[href="{url}"][aria-current="page"]'
            click(page, errors, page.locator(f'.ss a[href="{url}"]'), current)
            items = [p["slug"] for p in products if sub["slug"] in p["cats"]]
            for product in items:
                if product in seen:
                    continue
                card = page.locator(f'.pl .card[data-slug="{product}"] h3 a')
                while not card.count() and page.locator(".more button").count():
                    page.locator(".more button").click()
                click(page, errors, card, ".pd #pm-view")
                assert page.locator("main h1").inner_text().strip()
                seen.add(product)
                page.go_back()
                check(page, errors, url, current)
            print(url, len(seen), flush=True)
    assert seen == {p["slug"] for p in products}
    page.close()


def interactions(browser, mobile):
    page, errors = session(browser, mobile)
    if mobile:
        page.locator(".hd-burger").tap()
        page.locator(".mm summary").first.tap()
        cricket = page.locator('.mm a[href="/product-category/cricket/"]')
    else:
        page.locator('[data-menu="sports"]').click()
        cricket = page.locator('.atlas-l a[href="/product-category/cricket/"]')
    click(page, errors, cricket, ".ss")
    click(page, errors, page.locator(".ss li:nth-child(2) a"), ".pl .card")
    card = page.locator(".pl .card").first
    if not mobile:
        card.hover()
        card.locator(".quick").click()
        page.locator("dialog[open] .gl-main").wait_for()
        page.keyboard.press("Escape")
    first = click(page, errors, card.locator("h3 a"), ".pd #pm-view")
    page.locator("#pm-view").click()
    page.locator(".v3-load.is-done").wait_for(state="attached")
    print("Viewer ready", first, flush=True)
    canvas = page.locator(".v3-stage canvas")
    canvas.scroll_into_view_if_needed()
    initial = canvas.screenshot()
    box = canvas.bounding_box()
    x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
    if mobile:
        cdp = page.context.new_cdp_session(page)
        for typ, dx in [("touchStart", 0), ("touchMove", 90), ("touchEnd", None)]:
            points = [] if dx is None else [{"x": x+dx, "y": y}]
            cdp.send("Input.dispatchTouchEvent", {"type": typ, "touchPoints": points})
    else:
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+100, y, steps=8)
        page.mouse.up()
    rotated = canvas.screenshot()
    assert rotated != initial
    colour = page.locator('.pd input[type="radio"][aria-label]').first
    colour.locator("..").click()
    assert colour.is_checked() and canvas.screenshot() != rotated
    second = click(page, errors, page.locator(".rel .card h3 a").first, ".pd #pm-view")
    page.locator("#pm-view").click()
    page.locator(".v3-load.is-done").wait_for(state="attached")
    page.go_back()
    check(page, errors, first, ".pd")
    page.go_forward()
    check(page, errors, second, ".pd")
    print("Rotation, colour, second viewer and history passed", flush=True)
    click(page, errors, page.locator('footer a[href="/teamwear/design/"]'), "canvas[data-ready]")
    page.locator(".dz-sports label").nth(1).click()
    page.locator("canvas[data-ready]").first.wait_for()
    click(page, errors, page.locator('footer a[href="/contact/"]'), "main h1")
    # Dispatch two real link activations in a single task, before the first route commits.
    page.locator("footer").evaluate("""footer => {
        footer.querySelector('a[href="/about/"]').click();
        footer.querySelector('a[href="/shop/"]').click();
    }""")
    check(page, errors, "/shop/", ".pl .card")
    click(page, errors, page.locator('footer a[href="/product-category/performance/socks/"]'), ".ss")
    click(page, errors, page.locator(".pl .card h3 a"), "#pm-view")
    page.locator("#pm-view").click()
    page.locator(".v3-load.is-done").wait_for(state="attached")
    page.locator('.pd input[aria-label="Grey"]').locator("..").click()
    assert page.locator('.pd input[aria-label="Grey"]').is_checked()
    click(page, errors, page.locator(".hd-logo"), ".hero-head")
    click(page, errors, page.locator('footer a[href="/about/"]'), "main h1")
    page.close()
    print("Interactions passed", "mobile" if mobile else "desktop", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", args=GL)
        if "--interactions" not in sys.argv:
            catalogue(chrome)
        for touch in (False, True):
            interactions(chrome, touch)
        chrome.close()
