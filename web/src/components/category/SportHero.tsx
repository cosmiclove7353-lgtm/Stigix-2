"use client";
import { useRef } from "react";
import { FieldMark } from "@/components/category/FieldMark";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { Pic } from "@/components/ui/Picture";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";
import type { Category } from "@/types/catalog";

/** Sport opening: campaign picture, the sport's own field markings, and a title that drifts across both. */
export function SportHero({ cat, sub, count, crumbs }: { cat: Category; sub?: string; count: number; crumbs: { name: string; href?: string }[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".sh-pic", { scale: 1.14, yPercent: 9, ease: "none", scrollTrigger: st });
      gsap.to(".sh-title", { xPercent: 9, ease: "none", scrollTrigger: st });
      gsap.to(".sh-mark", { yPercent: -16, xPercent: -5, ease: "none", scrollTrigger: st });
    });
  }, { scope: root });
  const words = cat.name.split(" ");
  return (
    <header ref={root} className={`sh sh-${cat.slug} ${sub ? "sub" : ""}`} style={{ "--n": Math.max(6, ...words.map((w) => w.length)) } as React.CSSProperties}>
      <div className="sh-pic"><div className="lanes"><Pic id={cat.image} priority alt="" /></div></div>
      <FieldMark sport={cat.slug} className="sh-mark" />
      <div className="sh-in wrap">
        <Crumbs items={crumbs} />
        <div>
          <h1><span className="sh-title dsp">{words.map((w, i) => <span className="ln" key={i}><span style={{ "--i": i } as React.CSSProperties}>{w} </span></span>)}</span>{sub && <span className="sh-sub">{sub}</span>}</h1>
          <p className="sh-p">{cat.intro} <span>{count} {count === 1 ? "design" : "designs"}, each one custom made.</span></p>
        </div>
      </div>
    </header>
  );
}
