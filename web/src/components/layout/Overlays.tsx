"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Bag } from "@/components/commerce/QuoteBag";
import { MobileMenu } from "@/components/navigation/MobileMenu";
import { SearchPanel } from "@/components/navigation/SearchPanel";
import { BuyBox } from "@/components/products/BuyBox";
import { Sheet } from "@/components/ui/Sheet";
import { Product360Viewer } from "@/components/viewer3d/Product360Viewer";
import { getProduct, has3d, img, productHref } from "@/lib/catalog";
import { openOverlay, useOverlay } from "@/stores/overlay";
import type { Product } from "@/types/catalog";

/** One dialog for every card, so a page full of products never holds more than one preview scene. */
function QuickMedia({ p, spin }: { p: Product; spin: boolean }) {
  const [on, setOn] = useState(spin);
  return (
    <div className="qv-m">
      {on ? <Product360Viewer p={p} /> : <Image src={img.front(p)} alt={`${p.name}, front`} width={960} height={1200} sizes="480px" />}
      {has3d(p) && <button type="button" className="qv-3d" onClick={() => setOn(!on)}><Icon n={on ? "eye" : "cube"} />{on ? "View image" : "View in 3D"}</button>}
    </div>
  );
}

export function Overlays() {
  const o = useOverlay();
  const path = usePathname();
  const close = () => openOverlay(null);
  useEffect(() => { openOverlay(null); }, [path]);
  const quick = o && typeof o === "object" ? getProduct(o.quick) : undefined;
  return (
    <>
      <Sheet open={o === "bag"} onClose={close} label="Quote bag"><Bag /></Sheet>
      <Sheet open={o === "search"} onClose={close} label="Search" side="top"><SearchPanel /></Sheet>
      <Sheet open={o === "menu"} onClose={close} label="Menu" side="left"><MobileMenu /></Sheet>
      <Sheet open={!!quick} onClose={close} label="Quick view" side="center">
        {quick && <div className="qv"><QuickMedia p={quick} spin={!!(o as { spin?: boolean }).spin} /><div><h2>{quick.name}</h2><BuyBox p={quick} /><Link className="link" href={productHref(quick)}>See all details</Link></div></div>}
      </Sheet>
    </>
  );
}
