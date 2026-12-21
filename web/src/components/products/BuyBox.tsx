"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { WishButton } from "@/components/commerce/WishButton";
import { Btn } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Qty } from "@/components/ui/QuantityInput";
import { COLOURS, SIZES } from "@/constants/garments";
import { placesOf } from "@/lib/catalog";
import { openOverlay } from "@/stores/overlay";
import { actions } from "@/stores/storefront";
import type { Product } from "@/types/catalog";

const Selection = createContext<{ colour: string; setColour: (name: string) => void }>({ colour: "Original", setColour: () => {} });
export const useColour = () => useContext(Selection);
export function ProductSelection({ children }: { children: React.ReactNode }) {
  const [colour, setColour] = useState("Original");
  return <Selection.Provider value={{ colour, setColour }}>{children}</Selection.Provider>;
}

export const palette = [...COLOURS, { name: "Orange", hex: "#fa7015" }];
export function BuyBox({ p, full }: { p: Product; full?: boolean }) {
  const [size, setSize] = useState("");
  const { colour, setColour } = useColour();
  const id = useId();
  const socks = p.type === "Socks";
  const options = palette.filter(c => socks ? ["Grey", "Black", "Navy Blue"].includes(c.name) : p.colours.includes(c.name));
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const first = useRef<HTMLInputElement>(null);
  const tpl = placesOf(p).length === 1 ? placesOf(p)[0].cat.template : undefined;
  const add = () => {
    if (p.sized && !size) { setErr(true); first.current?.focus(); return; }
    actions.add({ slug: p.slug, size, qty, colour: `Color: ${colour === "Original" ? "As shown" : colour}` });
    setDone(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1800);
    openOverlay("bag");
  };
  return (
    <div className="buy">
      <fieldset>
        <legend>Color <span>{colour}</span></legend>
        <div className="sw">
          <label className="sw-own"><input type="radio" name={`c-${id}`} checked={colour === "Original"} onChange={() => setColour("Original")} /><span>{socks ? "Original (Red)" : "Original"}</span></label>
          {options.map((c) => <label key={c.name} title={c.name}><input type="radio" name={`c-${id}`} checked={colour === c.name} onChange={() => setColour(c.name)} aria-label={c.name} /><i style={{ background: c.hex, color: ["Pure White", "Off White", "Light Green", "Yellow", "Dark Yellow", "Light Blue", "Orange"].includes(c.name) ? "#111" : "#fff" }} /></label>)}
        </div>
        {!socks && <small>Custom colour preview &middot; Availability confirmed with your quote.</small>}
      </fieldset>
      {p.sized && (
        <fieldset aria-describedby={err ? `e-${id}` : undefined}>
          <legend>Size {full && <Link href="/size-guide/">Size guide</Link>}</legend>
          <div className="sz">{[...SIZES, "Mixed"].map((s, i) => <label key={s}><input ref={i ? undefined : first} type="radio" name={`s-${id}`} checked={size === s} onChange={() => { setSize(s); setErr(false); }} /><span>{s}</span></label>)}</div>
          {err && <p className="err" id={`e-${id}`} role="alert">Choose a size. Pick Mixed to list team sizes with your request.</p>}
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
