# STIGIX V2, Obsidian Red

Dark luxury version of the STIGIX store. Separate from V1: own code, history, ports and database. Not released.

**Windows:** double-click `SETUP.bat` once, then `START.bat`.

**Any computer:**
```
npm install
npm run dev
```
Open http://localhost:3005. Needs Node 22 and Python 3.12 or newer. Without Python the site runs, but quote requests do not send.

| Command | Does |
|--|--|
| `npm run dev` | Site and API for development |
| `npm run build`, then `npm start` | The fast, finished version. Use this to judge speed and motion |
| `npm run check` | Lint, types, API tests, build |

Docs: [V1 and V2](docs/V1_V2_COMPARISON.md), [Design](docs/DESIGN_SYSTEM.md), [Motion](docs/MOTION_INVENTORY.md), [Components](docs/COMPONENT_INVENTORY.md), [Research](docs/RESEARCH.md), [Images and 3D](docs/ASSET_MANIFEST.md), [Products](docs/PRODUCT_INVENTORY.md), [Tests](docs/TESTING_REPORT.md), [Release](DEPLOYMENT_GUIDE.md).
