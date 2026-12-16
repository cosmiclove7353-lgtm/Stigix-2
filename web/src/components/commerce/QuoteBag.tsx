"use client";
import Image from "next/image";
import Link from "next/link";
import { Btn } from "@/components/ui/Button";
import { Qty } from "@/components/ui/QuantityInput";
import { getProduct, img, productHref } from "@/lib/catalog";
import { actions, useStore } from "@/stores/storefront";
import type { BagItem } from "@/types/commerce";

export function BagLine({ b }: { b: BagItem }) {
  const p = getProduct(b.slug);
  if (!p) return null;
  return (
    <li className="line">
      <Link href={productHref(p)} className="line-m" tabIndex={-1} aria-hidden="true"><Image src={img.front(p)} alt="" width={96} height={120} /></Link>
      <div>
        <h3><Link href={productHref(p)}>{b.kit?.title ?? p.name}</Link></h3>
        {b.kit ? <p>{b.kit.summary.slice(0, 3).join(". ")}</p> : <p>{[b.size && `Size ${b.size}`, b.colour].filter(Boolean).join(", ")}</p>}
        <div className="line-f"><Qty value={b.qty} onChange={(n) => actions.qty(b.id, n)} label={`Quantity of ${p.name}`} /><button type="button" className="link" onClick={() => actions.remove(b.id)} aria-label={`Remove ${p.name}`}>Remove</button></div>
      </div>
    </li>
  );
}
export function Bag() {
  const bag = useStore((s) => s.bag);
  if (!bag.length) return <div className="empty"><h2>Your quote bag is empty</h2><p>Add designs you like, with sizes and quantities. STIGIX replies with a quote.</p><Btn href="/shop/">Browse designs</Btn></div>;
  return (
    <div className="bag">
      <h2>Quote bag</h2>
      <ul>{bag.map((b) => <BagLine key={b.id} b={b} />)}</ul>
      <div className="bag-end"><p>Every piece is custom made, so prices come with your quote. Nothing is charged here.</p><Btn href="/checkout/">Request a quote</Btn><Link href="/cart/" className="link">View quote bag</Link></div>
    </div>
  );
}
