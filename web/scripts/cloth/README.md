# V2 garment assets

Run from web with the locked dependencies installed. The input is the uncompressed,
quantized output of the existing Python pattern and cloth pipeline. The exact source
set for this pass is web/public/models/garments at 85f2bb08f2fce4fb854337541edc884be3a3e14f.
Extract it to tmp/cloth/original/ before rebuilding. Never feed the fitted output
back into the pattern pass.

1. Run node scripts/cloth/build.mjs tmp/cloth/original/ tmp/cloth/test/ for a trial.
2. Run node scripts/cloth/audit.mjs tmp/cloth/test/ to compare representatives
   with the source drawings. This diagnostic renderer uses uncompressed input.
3. Run node scripts/cloth/build.mjs tmp/cloth/original/ to write the final meshes
   and update dimensions in the viewer manifest.
4. Run node scripts/cloth/compress.mjs once to encode the buffer views. It compares
   decoded vertex streams with the originals using the storefront decoder.
5. Run node scripts/cloth/check.mjs to check sizes, texture paths and outer surface
   intersections. The normalized interleaved positions are expanded before testing.
6. Run node scripts/cloth/capture.mjs with the local Chrome executable path as its
   argument. This serves the studio on loopback, using a separate headless profile.
7. Run node scripts/cloth/report.mjs to check the four angles and refresh the report
   in docs/garment-review. The historical before.png and old.png are kept as baselines.

The diagram-based pattern fits are illustrative. Do not infer production measurements
from them. Update the fabric settings in studio.html if the storefront materials change.
