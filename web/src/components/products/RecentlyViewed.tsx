"use client";
import { useEffect } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import { getProduct } from "@/lib/catalog";
import { actions, useStore } from "@/stores/storefront";

export function Recent({ slug }: { slug: string }) {
  const recent = useStore((s) => s.recent);
  useEffect(() => actions.seen(slug), [slug]);
  const list = recent.filter((s) => s !== slug).map(getProduct).filter((p) => !!p).slice(0, 4);
  if (!list.length) return null;
  return <section className="wrap rel" aria-labelledby="rc-h"><h2 id="rc-h">Recently viewed</h2><div className="grid g4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div></section>;
}
