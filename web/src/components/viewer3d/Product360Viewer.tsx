"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ModelLoadingState } from "@/components/viewer3d/ModelLoadingState";
import { ViewerFallback } from "@/components/viewer3d/ViewerFallback";
import { img } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

const GarmentViewer = dynamic(() => import("@/components/viewer3d/GarmentViewer"), { ssr: false, loading: () => <div className="v3" /> });
export const hasWebGL = () => { try { const c = document.createElement("canvas").getContext("webgl2"); c?.getExtension("WEBGL_lose_context")?.loseContext(); return !!c; } catch { return false; } };

/** Entry point for every 3D view. The 3D code and models download only once this is on the page. */
export function Product360Viewer({ p, mode = "view", onInspect }: { p: Product; mode?: "view" | "fabric"; onInspect?: () => void }) {
  const [ok, setOk] = useState(hasWebGL);
  return <div className="v3-box">{ok ? <><ModelLoadingState preview={img.front(p)} progress={0} done={false} /><GarmentViewer key={p.key} p={p} mode={mode} onFail={() => setOk(false)} onInspect={onInspect} /></> : <ViewerFallback p={p} />}</div>;
}
