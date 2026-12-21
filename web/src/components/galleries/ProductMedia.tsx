"use client";
import { useId, useState } from "react";
import { Gallery } from "@/components/galleries/ProductGallery";
import { Icon } from "@/components/ui/Icon";
import { Product360Viewer } from "@/components/viewer3d/Product360Viewer";
import { has3d } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

const TABS = [["images", "Product Details"], ["view", "3D View"]] as const;

/** Product images, with the 3D garment one tab away. */
export function ProductMedia({ p, spin }: { p: Product; spin?: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>(spin ? "view" : "images");
  const instance = useId();
  const uid = spin === undefined ? "pm" : instance;
  if (!has3d(p)) return <Gallery p={p} quick={spin !== undefined} />;
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    const i = (TABS.findIndex((t) => t[0] === tab) + d + TABS.length) % TABS.length; setTab(TABS[i][0]); document.getElementById(`${uid}-${TABS[i][0]}`)?.focus();
  };
  return (
    <div className="pm">
      <div className="pm-t" role="tablist" aria-label="Product views" onKeyDown={key}>{TABS.map(([id, label]) => <button key={id} id={`${uid}-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls={`${uid}-panel`} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{id === "view" && <Icon n="cube" />}{label}</button>)}</div>
      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${tab}`}>
        {tab === "images" ? <Gallery p={p} quick={spin !== undefined} /> : <><Product360Viewer p={p} /><p className="pm-n">Demonstration model &middot; Fit and fabric are illustrative.</p></>}
      </div>
    </div>
  );
}
