"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LaneReveal } from "@/components/animations/LaneReveal";
import { Btn } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { COLOURS } from "@/constants/garments";
import { has3d, img, productHref } from "@/lib/catalog";
import { openOverlay } from "@/stores/overlay";
import type { Product } from "@/types/catalog";

/** One complete outfit, shown large, with its back and its 3D view one touch away. */
export function FeaturedUniform({ p, noun }: { p: Product; noun: string }) {
  const [back, setBack] = useState(false);
  return (
    <section className="fu" aria-labelledby="fu-h">
      <LaneReveal className="fu-m" up>
        <Image src={img.front(p)} alt={`${p.name}, front`} width={960} height={1200} sizes="(max-width:900px) 100vw, 56vw" className={back ? "" : "on"} />
        {p.back && <Image src={img.back(p)} alt={`${p.name}, back`} width={960} height={1200} sizes="(max-width:900px) 100vw, 56vw" className={back ? "on" : ""} />}
        {p.back && <div className="seg" role="group" aria-label="Side"><button type="button" aria-pressed={!back} onClick={() => setBack(false)}>Front</button><button type="button" aria-pressed={back} onClick={() => setBack(true)}>Back</button></div>}
      </LaneReveal>
      <div className="fu-t">
        <p className="fu-k">{noun}</p>
        <h2 id="fu-h">{p.name}</h2>
        <p>{p.spec.join(" ")}</p>
        {p.colours.length > 0 && <ul className="fu-c">{p.colours.map((c) => <li key={c}><i style={{ background: COLOURS.find((x) => x.name === c)?.hex ?? c.toLowerCase() }} />{c}</li>)}</ul>}
        <div className="btns"><Btn onClick={() => openOverlay({ quick: p.slug })}>Request a quote</Btn>{has3d(p) && <button type="button" className="txt" onClick={() => openOverlay({ quick: p.slug, spin: true })}><Icon n="cube" />View in 3D</button>}</div>
        <Link href={productHref(p)} className="link">All details</Link>
      </div>
    </section>
  );
}
