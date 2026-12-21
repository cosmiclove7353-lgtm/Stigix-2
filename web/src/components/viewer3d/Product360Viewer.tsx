"use client";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useColour } from "@/components/products/BuyBox";
import { ViewerFallback } from "@/components/viewer3d/ViewerFallback";

import type { Product } from "@/types/catalog";

const GarmentViewer = dynamic(() => import("@/components/viewer3d/GarmentViewer"), { ssr: false, loading: () => <div className="v3" /> });
export const hasWebGL = () => { try { const c = document.createElement("canvas").getContext("webgl2"); c?.getExtension("WEBGL_lose_context")?.loseContext(); return !!c; } catch { return false; } };

/** Entry point for every 3D view. The 3D code and models download only once this is on the page. */
export function Product360Viewer({ p }: { p: Product }) {
  const { colour } = useColour();
  const [ok, setOk] = useState(hasWebGL);
  const fail = useCallback(() => setOk(false), []);
  return <div className="v3-box">{ok ? <GarmentViewer colour={colour} key={p.key} p={p} onFail={fail} /> : <ViewerFallback p={p} />}</div>;
}
