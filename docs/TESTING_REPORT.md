# Testing report

Local production build, 16 December 2026. Chromium only, with software graphics.

| Check | Result |
|--|--|
| Lint, types, build | Clean, 159 pages |
| API tests | 13 of 13 |
| Shopping, quote, kit designer, redirects | 46 of 46. One expected console message: the server refusing a fake image |
| 3D viewer, all 107 products' files, outfits, caps, socks, touch, full screen, fallback | 48 of 48 |
| Page changes and scroll scenes, forwards and back | 23 of 23 |
| All 149 listed pages, 157 links | No dead links, no console errors, no repeated titles |
| Sideways overflow, broken images: 19 pages at 3840, 1920, 1440, 1280, 1024, 768, 430, 390, 360 | None |
| axe (WCAG 2.2 AA), 1280 and 390, 3D open too | 0 violations |

| Lighthouse | Phone | Desktop |
|--|--|--|
| Home | 99 | 100 |
| Field Hockey collection | 94 | 100 |
| Product | 100 | 100 |

Second visit, after images are prepared. Accessibility, best practice and SEO: 100. Layout shift: 0.

## Found and fixed
- Search could drop letters when typed very fast. **V1 still has this.**
- Long sport names were cut on the sport pages
- Lookbook pictures were wider than the screen
- Low-contrast heading on the teamwear page
- Loading cover sat above the 3D scene

## Not tested
Firefox and Safari (their engines could not be installed here), real phones, real screen readers, the Windows `.bat` files (written but run on no Windows computer), a live server. 60 fps was not measured on a real graphics card.

## Run again
Start the site, then with Python `playwright opencv-python-headless numpy`:
`tests/e2e/shopping_flow.py`, `garment_viewer.py`, `transitions.py`, `site_sweep.py`, and `accessibility.py` (needs `AXE_PATH`).
