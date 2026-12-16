"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { catHref, img, inCategory } from "@/lib/catalog";
import type { Category } from "@/types/catalog";

/** Picture tabs for the collections inside a sport. A crimson bar slides to the one you point at and returns to the one you are in. */
export function SubSelector({ cat, sub }: { cat: Category; sub?: string }) {
  const list = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  const to = (el?: HTMLElement | null) => { if (el) setBar({ x: el.offsetLeft, w: el.offsetWidth }); };
  const home = useCallback(() => to(list.current?.querySelector<HTMLElement>("[aria-current]")?.parentElement), []);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(home);
    ro.observe(list.current!);
    const on = list.current!.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    if (on) list.current!.scrollLeft = on.offsetLeft - 20;
    return () => ro.disconnect();
  }, [sub, home]);
  const items = [{ slug: undefined as string | undefined, name: `All ${cat.name}` }, ...cat.subs];
  return (
    <nav aria-label={`${cat.name} collections`} className="ss">
      <ul ref={list} onPointerLeave={home} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) home(); }}>
        {items.map((s, i) => { const ps = inCategory(cat, s.slug), p = ps[s.slug ? 0 : Math.min(3, ps.length - 1)], q = ps[Math.min(ps.length - 1, s.slug ? 1 : 5)]; return (
          <li key={s.slug ?? "all"} onPointerEnter={(e) => to(e.currentTarget)} onFocus={(e) => to(e.currentTarget)}>
            <Link href={catHref(cat.slug, s.slug)} aria-current={sub === s.slug ? "page" : undefined}>
              <span className="ss-m"><Image src={img.front(p)} alt="" width={160} height={200} priority={i < 4} /><Image src={img.front(q)} alt="" width={160} height={200} /></span>
              <span className="ss-t"><b>{s.name}</b><small>{ps.length} {ps.length === 1 ? "design" : "designs"}</small></span>
            </Link>
          </li>); })}
        {bar && <i className="ss-bar" style={{ transform: `translateX(${bar.x}px) scaleX(${bar.w})` }} aria-hidden="true" />}
      </ul>
    </nav>
  );
}
