"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Picture";
import { categories, catHref, inCategory } from "@/lib/catalog";
import { openOverlay } from "@/stores/overlay";
import { useStore } from "@/stores/storefront";

const more = [["Custom teamwear", "/teamwear/"], ["Design your kit", "/teamwear/design/"], ["Fabrics & Colors", "/fabric-colors/"], ["Lookbook", "/lookbook/"], ["About", "/about/"], ["Contact", "/contact/"]];

/** Centered mark. The menu is a full-screen index that drops in lanes and changes its picture with the sport. */
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const root = useRef<HTMLElement>(null);
  const bag = useStore((s) => s.bag).reduce((n, b) => n + b.qty, 0);
  const wish = useStore((s) => s.wish).length;

  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) { setSeenPath(path); setOpen(null); }

  useEffect(() => {
    const el = root.current!;
    let last = scrollY, frame = 0;
    const run = () => {
      frame = 0;
      const y = scrollY;
      el.classList.toggle("scrolled", y > 24);
      if (Math.abs(y - last) > 6) { el.classList.toggle("tucked", y > last && y > innerHeight * 0.9 && !el.contains(document.activeElement)); last = y; }
    };
    const on = () => { frame ||= requestAnimationFrame(run); };
    run();
    addEventListener("scroll", on, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", on); };
  }, []);
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("locked");
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); root.current?.querySelector<HTMLElement>(`[data-menu=${open}]`)?.focus(); } };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); document.documentElement.classList.remove("locked"); };
  }, [open]);

  const trigger = (id: string, label: string, i: number) => <button type="button" data-menu={id} aria-expanded={open === id} aria-controls="atlas" onClick={() => { setAt(i); setOpen(open === id ? null : id); }}>{label}</button>;
  const c = categories[at];
  return (
    <header ref={root} className={`hd ${open ? "open" : ""}`}>
      <div className="hd-bar wrap">
        <nav aria-label="Main" className="hd-nav">
          <button type="button" className="hd-burger" data-menu="all" aria-expanded={open === "all"} aria-controls="atlas" onClick={() => { if (matchMedia("(max-width: 900px)").matches) openOverlay("menu"); else { setAt(0); setOpen(open ? null : "all"); } }}><i aria-hidden="true" /><span>{open ? "Close" : "Menu"}</span></button>
          {trigger("sports", "Sports", 0)}{trigger("performance", "Performance", categories.length - 1)}
          <Link href="/teamwear/">Teamwear</Link>
        </nav>
        <Link href="/" className="hd-logo" aria-label="STIGIX home"><Logo title="" /></Link>
        <div className="hd-tools">
          <button type="button" onClick={() => { setOpen(null); openOverlay("search"); }} aria-label="Search"><Icon n="search" /></button>
          <Link href="/my-account/" aria-label="Account" className="hide-s"><Icon n="user" /></Link>
          <Link href="/wishlist/" aria-label={`Wishlist, ${wish} saved`} className="hide-s"><Icon n="heart" />{wish > 0 && <b>{wish}</b>}</Link>
          <button type="button" className="hd-bag" onClick={() => { setOpen(null); openOverlay("bag"); }} aria-label={`Quote bag, ${bag} items`}><Icon n="bag" />{bag > 0 && <b key={bag}>{bag > 99 ? "99+" : bag}</b>}</button>
        </div>
      </div>
      <div id="atlas" className="atlas" inert={!open} data-lenis-prevent>
        <div className="atlas-in wrap">
          <ul className="atlas-l">{categories.map((k, i) => <li key={k.slug} style={{ "--i": i } as React.CSSProperties}><Link href={catHref(k.slug)} className={`dsp ${i === at ? "on" : ""}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)}>{k.name}<small>{inCategory(k).length}</small></Link></li>)}</ul>
          <div className="atlas-s" key={c.slug}>
            <p>{c.name}</p>
            <ul>{c.subs.map((s, i) => <li key={s.slug} style={{ "--i": i } as React.CSSProperties}><Link href={catHref(c.slug, s.slug)}>{s.name}<Icon n="arrow" /></Link></li>)}</ul>
          </div>
          <div className="atlas-p" aria-hidden="true">{open && <div key={c.slug} className="lanes"><Pic id={c.image} sizes="36vw" alt="" /></div>}</div>
          <ul className="atlas-m"><li><Link href="/shop/">Shop all</Link></li>{more.map(([n, u]) => <li key={u}><Link href={u}>{n}</Link></li>)}</ul>
        </div>
      </div>
    </header>
  );
}
