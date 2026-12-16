export type ViewName = "threeQuarter" | "front" | "back" | "left" | "right" | "top" | "underside";
export type GarmentPart = { role: "top" | "bottom"; modelPath: string; texture: string; size: [number, number, number]; hasBackArtwork: boolean; orientation: [number, number, number]; scale: number; worn?: { tuck: number; squeeze: [number, number] } };
export type Detail = { id: string; label: string; note: string; x: number; y: number; azimuth: number; polar: number; distance: number; /** aim at the cloth under the point instead of the centre plane */ touch?: boolean; spot?: [number, number] };
export type GarmentVisualization = {
  productId: string; slug: string; preview: string; fabric: string; parts: GarmentPart[];
  /** Colour options of the same model. Only the socks share one product between colours. */
  colourVariants: { name: string; texture: string }[];
  details: Detail[];
  defaultView: ViewName; zoom: { min: number; maxFit: number }; autoRotate: boolean;
  /** True while the model is a demonstration model generated from product drawings. */
  placeholder: boolean; fallback: "images";
};
/** What the buttons can ask the camera to do. */
export type CameraHandle = { view: (v: ViewName) => void; detail: (id: string) => void; zoom: (dir: 1 | -1) => void; turn: (azimuth: number, polar: number) => void; reset: () => void };
