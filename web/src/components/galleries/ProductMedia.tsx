"use client";
import { useState } from "react";
import { Gallery } from "@/components/galleries/ProductGallery";
import { Icon } from "@/components/ui/Icon";
import { Product360Viewer } from "@/components/viewer3d/Product360Viewer";
import { has3d } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

const TABS = [["images", "Product images"], ["view", "3D view"], ["fabric", "Fabric details"]] as const;

/** Product images, with the 3D garment and fabric close-ups one tab away. */
export function ProductMedia({ p }: { p: Product }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("images");
  if (!has3d(p)) return <Gallery p={p} />;
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    const i = (TABS.findIndex((t) => t[0] === tab) + d + 3) % 3; setTab(TABS[i][0]); document.getElementById(`pm-${TABS[i][0]}`)?.focus();
  };
  return (
    <div className="pm">
      <div className="pm-t" role="tablist" aria-label="Product views" onKeyDown={key}>{TABS.map(([id, label]) => <button key={id} id={`pm-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls="pm-panel" tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{id === "view" && <Icon n="cube" />}{label}</button>)}</div>
      <div id="pm-panel" role="tabpanel" aria-labelledby={`pm-${tab}`}>
        {tab === "images" ? <Gallery p={p} /> : <><Product360Viewer p={p} mode={tab} onInspect={() => setTab("fabric")} /><p className="pm-n">Demonstration model made from the product drawing. Shape, fabric and fit are illustrative.</p></>}
      </div>
    </div>
  );
}
