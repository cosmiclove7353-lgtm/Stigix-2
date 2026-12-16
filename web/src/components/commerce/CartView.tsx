"use client";
import { BagLine } from "@/components/commerce/QuoteBag";
import { Btn } from "@/components/ui/Button";
import { actions, useStore } from "@/stores/storefront";

export function CartView() {
  const bag = useStore((s) => s.bag);
  if (!bag.length) return <div className="empty"><h2>Your quote bag is empty</h2><p>Add designs with sizes and quantities, then ask for a quote.</p><Btn href="/shop/">Browse designs</Btn></div>;
  const n = bag.reduce((x, b) => x + b.qty, 0);
  return (
    <div className="two">
      <ul className="lines">{bag.map((b) => <BagLine key={b.id} b={b} />)}</ul>
      <aside className="sum"><h2>Summary</h2><dl><div><dt>Designs</dt><dd>{bag.length}</dd></div><div><dt>Pieces</dt><dd>{n}</dd></div><div><dt>Price</dt><dd>With your quote</dd></div></dl><Btn href="/checkout/">Request a quote</Btn><button type="button" className="link" onClick={() => actions.clear()}>Empty bag</button></aside>
    </div>
  );
}
