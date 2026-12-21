"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import { Btn } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/Sheet";
import { placesOf } from "@/lib/catalog";
import { swatchHex } from "@/lib/colour";
import { Flip, gsap } from "@/motion/gsap/setup";
import type { Product } from "@/types/catalog";

const PAGE = 12;
type Sort = "featured" | "az" | "za";
const toggle = (l: string[], v: string) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

export function Listing({ items, showSport }: { items: Product[]; showSport?: boolean }) {
  const [f, setF] = useState({ sport: [] as string[], type: [] as string[], colour: [] as string[] });
  const [sort, setSort] = useState<Sort>("featured");
  const [n, setN] = useState(PAGE);
  const [open, setOpen] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const before = useRef<Flip.FlipState | null>(null);

  const sportsOf = (p: Product) => [...new Set(placesOf(p).map((x) => x.cat.name))];
  const opts = useMemo(() => {
    const count = (g: (p: Product) => string[]) => { const m = new Map<string, number>(); items.forEach((p) => g(p).forEach((v) => m.set(v, (m.get(v) ?? 0) + 1))); return [...m]; };
    return { sport: showSport ? count(sportsOf) : [], type: count((p) => [p.type]), colour: count((p) => p.colours).sort((a, b) => b[1] - a[1]) };
  }, [items, showSport]);
  const list = useMemo(() => {
    const ok = (sel: string[], v: string[]) => !sel.length || v.some((x) => sel.includes(x));
    const l = items.filter((p) => ok(f.sport, sportsOf(p)) && ok(f.type, [p.type]) && ok(f.colour, p.colours));
    return sort === "featured" ? l : [...l].sort((a, b) => a.name.localeCompare(b.name) * (sort === "az" ? 1 : -1));
  }, [items, f, sort]);
  const on = f.sport.length + f.type.length + f.colour.length;

  // Cards glide to their new places when the list changes.
  const change = (fn: () => void) => {
    if (grid.current && matchMedia("(prefers-reduced-motion: no-preference) and (min-width: 701px)").matches) before.current = Flip.getState(grid.current.querySelectorAll(".card"));
    fn();
  };
  useLayoutEffect(() => {
    const s = before.current;
    before.current = null;
    if (!s || !grid.current) return;
    const cards = grid.current.querySelectorAll(".card");
    const ctx = gsap.context(() => {
      Flip.from(s, { targets: cards, duration: 0.5, ease: "power2.inOut", absolute: false, onEnter: (e) => gsap.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.35, clearProps: "opacity" }) });
    }, grid);
    return () => ctx.revert();
  }, [list]);
  const set = (k: keyof typeof f, v: string) => change(() => { setF({ ...f, [k]: toggle(f[k], v) }); setN(PAGE); });
  const clear = () => change(() => { setF({ sport: [], type: [], colour: [] }); setN(PAGE); });

  const panel = (id: string) => (
    <div className="flt">
      {([["sport", "Sport"], ["type", "Garment"], ["colour", "Color shown"]] as const).filter(([k]) => opts[k].length > 1).map(([k, h]) => (
        <fieldset key={k}><legend>{h}</legend>
          <ul>{opts[k].map(([v, c]) => <li key={v}><label><input type="checkbox" name={`${id}-${k}`} checked={f[k].includes(v)} onChange={() => set(k, v)} />{k === "colour" && <i style={{ background: swatchHex(v) }} />}<span>{v}</span><small>{c}</small></label></li>)}</ul></fieldset>
      ))}
      {on > 0 && <button type="button" className="link" onClick={clear}>Clear filters</button>}
    </div>
  );
  return (
    <div className="wrap pl" id="designs">
      <div className="pl-bar">
        <p role="status">{list.length} {list.length === 1 ? "design" : "designs"}</p>
        <button type="button" className="pl-f" onClick={() => setOpen(true)}><Icon n="filter" />Filter{on > 0 && ` (${on})`}</button>
        <label className="pl-s">Sort by<select value={sort} onChange={(e) => { const v = e.target.value as Sort; change(() => setSort(v)); }}><option value="featured">Featured</option><option value="az">Name, A to Z</option><option value="za">Name, Z to A</option></select></label>
      </div>
      <h2 className="sr">Designs</h2>
      <div className="pl-main">
        <aside aria-label="Filters">{panel("d")}</aside>
        <div>
          {list.length ? <div ref={grid} className="grid ed">{list.slice(0, n).map((p, i) => <ProductCard key={p.slug} p={p} morph eager={i < 4} sizes={i % 8 === 0 ? "(max-width:700px) 100vw, 48vw" : "(max-width:700px) 50vw, 25vw"} />)}</div>
            : <div className="empty"><h2>No designs match those filters</h2><p>Remove a filter to see more, or ask for it as a custom design.</p><Btn onClick={clear}>Clear filters</Btn></div>}
          {n < list.length && <div className="more"><p>Showing {n} of {list.length}</p><Btn kind="line" onClick={() => setN(n + PAGE)}>Show more</Btn></div>}
        </div>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} label="Filters" side="left"><div className="flt-m"><h2>Filters</h2>{panel("m")}<Btn onClick={() => setOpen(false)}>{`Show ${list.length} designs`}</Btn></div></Sheet>
    </div>
  );
}
