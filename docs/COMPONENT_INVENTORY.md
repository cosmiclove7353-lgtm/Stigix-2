# Component inventory

All components are written for this project. No code was copied from the surveyed libraries (see RESEARCH.md).

| Component | File | Purpose |
|--|--|--|
| Drift | `animations/Drift.tsx` | Slow vertical drift for images inside fixed windows. |
| LaneReveal | `animations/LaneReveal.tsx` | Picture window that opens in five lanes as it scrolls in, and closes again on the way back. |
| Lines | `animations/Lines.tsx` | Headline that climbs out of its own baseline, line by line. Text stays plain and selectable. |
| ClothStory | `category/ClothStory.tsx` | Cloth close-ups stacked like cards: each one covers the last, which sinks back. |
| FeaturedUniform | `category/FeaturedUniform.tsx` | One complete outfit, shown large, with its back and its 3D view one touch away. |
| FieldMark | `category/FieldMark.tsx` | Real field markings for each sport, used as quiet line drawings. |
| MakeItYours, OtherSports | `category/MakeItYours.tsx` | Cloth and customization, set over a close-up of fabric. |
| SportHero | `category/SportHero.tsx` | Sport opening: campaign picture, the sport's own field markings, and a title that drifts across both. |
| SubSelector | `category/SubSelector.tsx` | Picture tabs for the collections inside a sport. A crimson bar slides to the one you point at and returns to the one you are in. |
| AccountView | `commerce/AccountView.tsx` | Saved details and request history, on this device only |
| CartView | `commerce/CartView.tsx` | Quote bag page |
| CheckoutView | `commerce/CheckoutView.tsx` | Quote request: bag, contact details, files |
| BagLine, Bag | `commerce/QuoteBag.tsx` | Quote bag drawer and its lines |
| RequestForm | `commerce/RequestForm.tsx` | Contact and quote form with validation and uploads |
| WishButton | `commerce/WishButton.tsx` | Save to wishlist |
| WishlistView | `commerce/WishlistView.tsx` | Saved designs |
| Gallery | `galleries/ProductGallery.tsx` | Image views, hover magnifier, full-size dialog |
| ProductMedia | `galleries/ProductMedia.tsx` | Product images, with the 3D garment and fabric close-ups one tab away. |
| GarmentStage | `homepage/GarmentStage.tsx` | One outfit holds the centre of the screen while the camera visits collar, cloth and back. |
| Hero | `homepage/Hero.tsx` | Three depths: wet track, wordmark, athlete. On scroll they separate, then black lanes rise and hand over to the next section. |
| Legacy | `homepage/Legacy.tsx` | Two halves of one portrait meet, the line lands across them, then the picture steps back into the lookbook. |
| Range | `homepage/Range.tsx` | The Performance range as eight lanes. The one you point at opens. |
| Signature | `homepage/Signature.tsx` | A long wall of kits at different scales. The page scrolls down, the wall moves sideways, the title crosses it the other way. |
| SportsIndex | `homepage/SportsIndex.tsx` | One screen, seven sports. Scrolling or pointing changes the sport; each picture drops in over the last, lane by lane. |
| Statement | `homepage/Statement.tsx` | Two lines of giant type pass each other, with pictures set into the sentence like words. |
| TeamStudio | `homepage/TeamStudio.tsx` | Put your own name on a STIGIX jersey, right on the homepage. The shirt sits behind two doors that part on scroll. |
| Cta | `layout/ContactBand.tsx` | Crimson closing panel. It slides over the section before it. |
| Footer | `layout/Footer.tsx` | The last scene: the wordmark rises out of the wet track. |
| LETTERS, Logo | `layout/Logo.tsx` | Original STIGIX wordmark, traced to vector from the live site header. Do not redraw or stretch. |
| Overlays | `layout/Overlays.tsx` | One dialog for every card, so a page full of products never holds more than one preview scene. |
| PageHero | `layout/PageHero.tsx` | Content page opening: full-width picture with the title set into its lower edge. |
| Header | `navigation/Header.tsx` | Centered mark. The menu is a full-screen index that drops in lanes and changes its picture with the sport. |
| MobileMenu | `navigation/MobileMenu.tsx` | Phone menu |
| SearchPanel | `navigation/SearchPanel.tsx` | Live search drawer |
| BuyBox | `products/BuyBox.tsx` | Color, size, quantity, add to quote bag |
| ProductCard | `products/ProductCard.tsx` | `morph` links the image to the product page. Use it on one list per page only. |
| Listing | `products/ProductListing.tsx` | Filters, sorting, animated grid |
| Recent | `products/RecentlyViewed.tsx` | Last products seen on this device |
| SearchView | `products/SearchResults.tsx` | Search page |
| ColourWall | `teamwear/ColourWall.tsx` | The 13 standard colors, full height. The whole section takes on the color you choose. |
| originals, KitCanvas | `teamwear/KitCanvas.tsx` | Recolors the two main zones of an existing STIGIX design and adds name, number and logo. |
| OrderSteps | `teamwear/OrderSteps.tsx` | Five lanes, one per step, each starting lower than the last. |
| Designer | `teamwear/TeamwearDesigner.tsx` | Team kit builder: sport, colors, roster, logo, sizes |
| Crumbs | `ui/Breadcrumbs.tsx` | Breadcrumb trail |
| Btn | `ui/Button.tsx` | Button whose fill rises in lanes while its arrow runs through. |
| Icon | `ui/Icon.tsx` | Line icon set |
| JsonLd, crumbsLd | `ui/JsonLd.tsx` | Structured data |
| Pic | `ui/Picture.tsx` | Image from the central media config, cropped but never stretched. |
| Qty | `ui/QuantityInput.tsx` | Quantity stepper |
| Sheet | `ui/Sheet.tsx` | Native modal dialog: focus trap, Escape and inert background come from the browser. |
| CameraController | `viewer3d/CameraController.tsx` | Orbit, inertia, limits and eased moves. Remounted when the visible garment changes, so framing follows it. |
| FabricInspection | `viewer3d/FabricInspection.tsx` | Close-up buttons and notes |
| FullscreenViewer | `viewer3d/FullscreenViewer.tsx` | The same dialog element sits in the page or covers it, so the 3D scene is never rebuilt. The browser traps focus and handles Escape. |
| GarmentModel | `viewer3d/GarmentModel.tsx` | One garment: the printed outside and the lining, which share their shape. |
| GarmentViewer | `viewer3d/GarmentViewer.tsx` | Tells the page the garment has mounted, which is when loading ends. |
| Hotspots, SpotTracker | `viewer3d/Hotspots.tsx` | Markers over the garment. They are ordinary page buttons; SpotTracker keeps them on the cloth. |
| useGarmentMaterials | `viewer3d/MaterialController.ts` | Cloth materials: artwork on the first UV set, a tiled weave on the second, occlusion in the vertex colours. |
| ModelLoadingState | `viewer3d/ModelLoadingState.tsx` | Product image and progress while the model loads |
| hasWebGL, Product360Viewer | `viewer3d/Product360Viewer.tsx` | Entry point for every 3D view. The 3D code and models download only once this is on the page. |
| ScrollGarment | `viewer3d/ScrollGarment.tsx` | Where the camera stands at each step: degrees round, degrees up, distance, and the height it looks at. |
| ViewerControls | `viewer3d/ViewerControls.tsx` | View buttons, rotate, zoom, reset, full screen |
| ViewerFallback | `viewer3d/ViewerFallback.tsx` | Shown when the device has no WebGL 2, the model fails, or the graphics context is lost. |
