import models from "@/data/garment-models.json";
import type { Product } from "@/types/catalog";
import type { Detail, GarmentVisualization, ViewName } from "@/types/visualization";

/** Degrees around (0 = front) and down from the top. `fit` multiplies the distance that frames the whole garment. */
export const VIEWS: Record<ViewName, { label: string; azimuth: number; polar: number; fit: number }> = {
  threeQuarter: { label: "Three-quarter", azimuth: 32, polar: 78, fit: 1 },
  front: { label: "Front", azimuth: 0, polar: 86, fit: 1 },
  back: { label: "Back", azimuth: 180, polar: 86, fit: 1 },
  left: { label: "Left side", azimuth: 90, polar: 86, fit: 1 },
  right: { label: "Right side", azimuth: -90, polar: 86, fit: 1 },
  top: { label: "Top", azimuth: 0, polar: 24, fit: 0.86 },
  underside: { label: "Underside", azimuth: 20, polar: 148, fit: 0.86 },
};
/** Close-up points. x and y are shares of the garment's width and height; `spot` is where its marker sits. */
const GARMENT: Detail[] = [
  { id: "surface", label: "Fabric surface", note: "Come in close to see how the surface catches the light.", x: 0.5, y: 0.5, azimuth: 14, polar: 84, distance: 0.17, touch: true, spot: [0.5, 0.5] },
  { id: "collar", label: "Collar", note: "Look into the open collar, down to the lining.", x: 0.5, y: 0.06, azimuth: 18, polar: 62, distance: 0.46, spot: [0.5, 0.17] },
  { id: "hem", label: "Hem edge", note: "The hem is folded under, so the edge has real thickness.", x: 0.42, y: 0.985, azimuth: -20, polar: 96, distance: 0.22, touch: true, spot: [0.56, 0.95] },
  { id: "inside", label: "Inside", note: "Look up through the hem at the inside of the garment.", x: 0.5, y: 0.97, azimuth: 12, polar: 142, distance: 0.62 },
];
const CAP: Detail[] = [
  { id: "surface", label: "Crown", note: "The panels meet at the button on top.", x: 0.5, y: 0.3, azimuth: 48, polar: 72, distance: 0.26, spot: [0.5, 0.24] },
  { id: "peak", label: "Peak", note: "A curved peak with a finished edge.", x: 0.5, y: 0.86, azimuth: 24, polar: 70, distance: 0.3, spot: [0.5, 0.82] },
  { id: "back", label: "Back opening", note: "The open arch at the back.", x: 0.5, y: 0.7, azimuth: 180, polar: 84, distance: 0.3 },
  { id: "inside", label: "Inside", note: "Look up into the crown.", x: 0.5, y: 0.8, azimuth: 20, polar: 158, distance: 0.36 },
];
const SOCK: Detail[] = [
  { id: "surface", label: "Fabric surface", note: "Come in close to see the knit.", x: 0.8, y: 0.45, azimuth: 8, polar: 84, distance: 0.16, touch: true, spot: [0.8, 0.45] },
  { id: "cuff", label: "Cuff", note: "Look down into the open cuff.", x: 0.8, y: 0.04, azimuth: 24, polar: 44, distance: 0.26, spot: [0.82, 0.07] },
  { id: "toe", label: "Toe", note: "The shape follows the product drawing.", x: 0.14, y: 0.88, azimuth: -34, polar: 78, distance: 0.26, spot: [0.14, 0.86] },
];

/** Illustrative surface patterns. The real fabric is agreed with each quote, so none is named as a product fact. */
export const FABRICS: Record<string, { label: string; normal: string; repeat: number; strength: number; roughness: number; sheen: number }> = {
  knit: { label: "Smooth knit", normal: "/textures/fabrics/knit-normal.webp", repeat: 200, strength: 0.55, roughness: 0.82, sheen: 0.25 },
  mesh: { label: "Open mesh", normal: "/textures/fabrics/mesh-normal.webp", repeat: 190, strength: 0.6, roughness: 0.78, sheen: 0.25 },
  pique: { label: "Pique knit", normal: "/textures/fabrics/pique-normal.webp", repeat: 170, strength: 0.6, roughness: 0.85, sheen: 0.25 },
  fleece: { label: "Brushed fleece", normal: "/textures/fabrics/fleece-normal.webp", repeat: 110, strength: 0.7, roughness: 0.96, sheen: 0.6 },
  woven: { label: "Light woven", normal: "/textures/fabrics/woven-normal.webp", repeat: 150, strength: 0.5, roughness: 0.6, sheen: 0.1 },
};
export const LINING = { normal: "/textures/fabrics/lining-normal.webp", repeat: 170, colour: "#d6d7d8" };
/** Shorts and skirts are drawn smaller than the tops they belong to; this brings them back to size on the body. */
const ON_BODY: Record<string, number> = { short: 1.2, "training-short": 1.16, "basketball-short": 1.12, skirt: 1.16 };
const SOCK_COLOURS = [["Red", "red"], ["Grey", "grey"], ["Black", "black"], ["Navy", "navy"]];
export const VIEWER = { fov: 28, gap: 0.035, minDistance: 0.34, minDetailDistance: 0.11, maxFit: 1.5, autoRotate: true, autoRotateSpeed: 0.42, defaultView: "threeQuarter" as ViewName };

type Entry = { fabric: string; parts: { role: string; shape: string; back: boolean; size: number[]; worn?: { tuck: number; squeeze: number[] } }[] };
const entries = models as Record<string, Entry>;

/** Everything the viewer needs for one product, or null when it has no model yet. Swap `modelPath` and `texture` here for production scans. */
export function visualizationFor(p: Product): GarmentVisualization | null {
  const m = entries[p.key];
  if (!m) return null;
  const shape = m.parts[0].shape, sock = shape === "sock";
  return {
    productId: p.key, slug: p.slug, preview: `/images/products/${p.key}-front.webp`, fabric: m.fabric,
    parts: m.parts.map((q) => ({ role: q.role as "top" | "bottom", modelPath: `/models/garments/${q.shape}.glb`, texture: sock ? `/textures/garments/${p.key}-red.webp` : `/textures/garments/${p.key}-${q.role}.webp`, size: q.size.map((v) => v * (ON_BODY[q.shape] ?? 1)) as [number, number, number], hasBackArtwork: q.back, orientation: [0, 0, 0], scale: ON_BODY[q.shape] ?? 1, worn: q.worn && { tuck: q.worn.tuck * (ON_BODY[q.shape] ?? 1), squeeze: q.worn.squeeze.map((v) => v / (ON_BODY[q.shape] ?? 1)) as [number, number] } })),
    colourVariants: sock ? SOCK_COLOURS.map(([name, f]) => ({ name, texture: `/textures/garments/${p.key}-${f}.webp` })) : [],
    details: shape === "cap" ? CAP : sock ? SOCK : m.parts[0].role === "top" ? GARMENT : GARMENT.filter((d) => d.id !== "collar"), defaultView: VIEWER.defaultView, zoom: { min: VIEWER.minDistance, maxFit: VIEWER.maxFit }, autoRotate: VIEWER.autoRotate, placeholder: true, fallback: "images",
  };
}
