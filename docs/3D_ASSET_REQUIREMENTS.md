# 3D asset requirements

## What the site has now
20 shapes used by all 107 products. All are **demonstration models** made from the product drawings (see ASSET_MANIFEST.md). The viewer says so under the model. Colors and artwork are each product's own; fit, folds, seams and fabric are illustrative.

## What to supply per product
| Item | Requirement |
|--|--|
| Model | GLB, one garment per file, real size in metres, Y up, front facing +Z, centred left to right |
| Detail | 15,000–40,000 triangles, under 1.5 MB. Open neck, cuffs and hem, with a modelled inside |
| Materials | Two, named `Outer` and `Lining` |
| UV 1 | Artwork, no overlaps: front panel left half, back panel right half |
| UV 2 | Cloth position in metres ÷ 4, for the repeating weave |
| Vertex color | Ambient occlusion (white if none) |
| Artwork | 2048×1024 WebP, sRGB, edge color extended past the seams |
| Fabric | 512×512 repeating normal map (OpenGL style) per real fabric, with its name, weight and composition |
| Source | CLO 3D, Marvelous Designer, Browzwear or a photographic scan |

Order of priority: cricket shirt and pant, soccer kit, baseball jersey, basketball kit, hoody, then the rest.

## Putting one in
1. Save the GLB in `web/public/models/garments/` and the artwork in `web/public/textures/garments/`.
2. Edit the product's entry in `web/src/data/garment-models.json` (shape, size, fabric).
3. Set `placeholder` to false in `visualizationFor` in `web/src/config/visualization.ts` once every model is final, and remove the note in `ProductMedia.tsx`.
4. Run `python3 tests/e2e/garment_viewer.py`.

Camera views, zoom limits, turning speed, close-up points and fabric settings are all in `web/src/config/visualization.ts`.

A 360° photo sequence can take over the same tab later: 36 frames, 10° apart, 1600×2000, same light and height.
