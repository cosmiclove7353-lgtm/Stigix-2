"use client";
import { ProductCard } from "@/components/products/ProductCard";
import { Btn } from "@/components/ui/Button";
import { getProduct } from "@/lib/catalog";
import { useStore } from "@/stores/storefront";

export function WishlistView() {
  const list = useStore((s) => s.wish).map(getProduct).filter((p) => !!p);
  if (!list.length) return <div className="empty"><h2>Nothing saved yet</h2><p>Press the heart on any design to keep it here, on this device.</p><Btn href="/shop/">Browse designs</Btn></div>;
  return <div className="grid g4">{list.map((p) => <ProductCard key={p.slug} p={p} morph />)}</div>;
}
