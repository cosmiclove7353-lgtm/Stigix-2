# Architecture

Browser → Next.js (`web/`, port 3005) → `/api/*` → Flask (`api/`, port 5005) → its own database in `api/database/`.

| `web/src/` | Holds |
|--|--|
| `app/` | Routes (App Router only) |
| `components/homepage`, `category`, `products`, `viewer3d`, `navigation`, `layout`, `teamwear`, `commerce`, `galleries`, `animations`, `ui` | Components |
| `motion/` | GSAP setup, conditions, pointer effects |
| `styles/` | `base` (tokens, lanes, page change), `chrome`, `home`, `shop`, `viewer`, `pages` |
| `data/`, `lib/`, `services/`, `stores/`, `config/` | Catalog, helpers, API calls, saved state, image and 3D settings |

`web/public/` holds images, models, textures and fonts. There are no videos yet.

3D downloads only when someone opens it, or when the home 3D section is near. It draws only while something moves. A page never shows more than one 3D card preview.
Models are built by `scripts/development/garments/` (patterns, cloth, accessories, outfit fitting).
