"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Bag } from "@/components/commerce/QuoteBag";
import { MobileMenu } from "@/components/navigation/MobileMenu";
import { SearchPanel } from "@/components/navigation/SearchPanel";
import { BuyBox, ProductSelection } from "@/components/products/BuyBox";
import { Sheet } from "@/components/ui/Sheet";
import { ProductMedia } from "@/components/galleries/ProductMedia";
import { getProduct, productHref } from "@/lib/catalog";
import { openOverlay, useOverlay } from "@/stores/overlay";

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
        {quick && <ProductSelection key={quick.key}><div className="qv"><ProductMedia p={quick} spin={!!(o as { spin?: boolean }).spin} /><div><h2>{quick.name}</h2><BuyBox p={quick} /><Link className="link" href={productHref(quick)}>See all details</Link></div></div></ProductSelection>}
      </Sheet>
    </>
  );
}
