"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Lines } from "@/components/animations/Lines";
import { Icon } from "@/components/ui/Icon";
import { catHref, getCategory, img, inCategory } from "@/lib/catalog";

const perf = getCategory("performance")!;
/** The Performance range as eight lanes. The one you point at opens. */
export function Range() {
  const [at, setAt] = useState(2);
  return (
    <section className="rg" aria-labelledby="rg-h">
      <div className="wrap rg-top"><Lines id="rg-h" lines={["Off the field"]} /><p>{perf.intro}</p></div>
      <ul className="rg-l">{perf.subs.map((s, i) => { const p = inCategory(perf, s.slug)[0]; return (
        <li key={s.slug} className={i === at ? "on" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
          <Link href={catHref("performance", s.slug)} onFocus={() => setAt(i)}><span className="rg-m"><Image src={img.front(p)} alt="" width={960} height={1200} sizes="(max-width:900px) 60vw, 34vw" /></span><span className="rg-t"><b className="dsp">{s.name}</b><Icon n="arrow" /></span></Link>
        </li>); })}</ul>
    </section>
  );
}
