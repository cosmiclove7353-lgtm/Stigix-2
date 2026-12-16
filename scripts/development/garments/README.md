# Demonstration garment builder

Makes the 3D models on the site from the STIGIX product drawings. Needed only to change the demonstration models; production scans replace its output.

1. `patterns.py` – sewing patterns read from the drawings' outlines (12 tops, 6 bottoms)
2. `build_geometry.py OUT [names]` – cuts, sews and drapes the cloth (`cloth.c`, compiled with gcc)
3. `export_models.py OUT ../../../web/public/models/garments` – adds hems, lining and occlusion, writes GLB
4. `build_textures.py CUTOUTS OUT ../../../web` – artwork sheets, fabric maps and `web/src/data/garment-models.json`

Needs Python with `numpy scipy opencv-python-headless bpy` in a separate environment, and gcc.
`shapes.json` is the last export's sizes in metres.
