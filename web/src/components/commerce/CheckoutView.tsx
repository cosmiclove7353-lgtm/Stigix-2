"use client";
import Link from "next/link";
import { BagLine } from "@/components/commerce/QuoteBag";
import { RequestForm } from "@/components/commerce/RequestForm";
import { getProduct } from "@/lib/catalog";
import { actions, useStore } from "@/stores/storefront";

export function CheckoutView() {
  const bag = useStore((s) => s.bag);
  const lines = bag.map((b) => { const p = getProduct(b.slug); return `${b.qty} × ${p?.name}${b.size ? `, size ${b.size}` : ""}, ${b.colour} (${b.slug})`; });
  const n = bag.reduce((x, b) => x + b.qty, 0);
  return (
    <div className="two">
      <div><RequestForm kind="Quote request" summary={lines.length ? `Designs:\n${lines.join("\n")}` : ""} items={n || 1} cta="Send quote request" messageLabel={bag.length ? "Team sizes, names, numbers, dates (optional)" : "What do you need?"} onSent={() => setTimeout(() => actions.clear(), 0)} /></div>
      <aside className="sum"><h2>Your designs</h2>{bag.length ? <ul className="lines">{bag.map((b) => <BagLine key={b.id} b={b} />)}</ul> : <p>No designs in your quote bag. You can still describe what you need, or <Link href="/shop/">browse designs</Link>.</p>}<p className="note">No payment is taken on this website. STIGIX replies with a price and the order terms.</p></aside>
    </div>
  );
}
