"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { WishButton } from "@/components/commerce/WishButton";
import { Btn } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Qty } from "@/components/ui/QuantityInput";
import { COLOURS, SIZES } from "@/constants/garments";
import { placesOf } from "@/lib/catalog";
import { openOverlay } from "@/stores/overlay";
import { actions } from "@/stores/storefront";
import type { Product } from "@/types/catalog";

export function BuyBox({ p, full }: { p: Product; full?: boolean }) {
  const [size, setSize] = useState("");
  const [colour, setColour] = useState("As shown");
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState(false);
  const [done, setDone] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const tpl = placesOf(p).length === 1 ? placesOf(p)[0].cat.template : undefined;
  const add = () => {
    if (p.sized && !size) { setErr(true); first.current?.focus(); return; }
    actions.add({ slug: p.slug, size, qty, colour: `Color: ${colour}` });
    setDone(true);
    setTimeout(() => setDone(false), 1800);
    openOverlay("bag");
  };
  return (
    <div className="buy">
      <fieldset>
        <legend>Color <span>{colour}</span></legend>
        <div className="sw">
          <label className="sw-own"><input type="radio" name={`c-${p.slug}`} checked={colour === "As shown"} onChange={() => setColour("As shown")} /><span>As shown</span></label>
          {COLOURS.map((c) => <label key={c.name} title={c.name}><input type="radio" name={`c-${p.slug}`} checked={colour === c.name} onChange={() => setColour(c.name)} aria-label={c.name} /><i style={{ background: c.hex }} /></label>)}
        </div>
      </fieldset>
      {p.sized && (
        <fieldset aria-describedby={err ? `e-${p.slug}` : undefined}>
          <legend>Size {full && <Link href="/size-guide/">Size guide</Link>}</legend>
          <div className="sz">{[...SIZES, "Mixed"].map((s, i) => <label key={s}><input ref={i ? undefined : first} type="radio" name={`s-${p.slug}`} checked={size === s} onChange={() => { setSize(s); setErr(false); }} /><span>{s}</span></label>)}</div>
          {err && <p className="err" id={`e-${p.slug}`} role="alert">Choose a size. Pick Mixed to list team sizes with your request.</p>}
        </fieldset>
      )}
      <div className="buy-row">
        <Qty value={qty} onChange={setQty} label="Quantity" />
        <Btn onClick={add} className={done ? "done" : ""}>{done ? "Added" : "Add to quote bag"}</Btn>
        <WishButton slug={p.slug} name={p.name} className="wish-l" />
      </div>
      <p className="note">Custom made to order. STIGIX confirms the price in your quote.</p>
      {full && tpl && <Link className="alt" href={`/teamwear/design/?sport=${tpl}`}><span>Adding names, numbers or a logo?</span> Design a team kit <Icon n="arrow" /></Link>}
    </div>
  );
}
