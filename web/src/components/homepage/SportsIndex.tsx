"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { FieldMark } from "@/components/category/FieldMark";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Picture";
import { categories, catHref, getProduct, img, inCategory } from "@/lib/catalog";
import { ScrollTrigger, gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

const KIT: Record<string, string> = { cricket: "csp-f", soccer: "soccershirt-short-g", baseball: "bpsp-1", basketball: "bpss-2", "field-hockey": "field-hockeyshirt-skirt-g", "track-field": "track-and-fieldtop-bottom-a", performance: "fleece-hoodyfull-sleeves-d" };

/** One screen, seven sports. Scrolling or pointing changes the sport; each picture drops in over the last, lane by lane. */
export function SportsIndex() {
  const root = useRef<HTMLElement>(null);
  const [s, setS] = useState({ at: 0, was: 0 });
  const go = (i: number) => setS((o) => (o.at === i ? o : { at: i, was: o.at }));
  useGSAP(() => {
    // These callbacks only update React. Re-entering the parent GSAP context from
    // its media context would make each context own the other during teardown.
    gsap.matchMedia().add(MQ.wide, () => {
      ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: (t) => go(Math.min(categories.length - 1, Math.floor(t.progress * categories.length * 0.999))) });
    });
  }, { scope: root });
  const c = categories[s.at], kit = getProduct(KIT[c.slug])!;
  return (
    <section ref={root} className="si" aria-labelledby="si-h">
      <div className="si-stage">
        <div className="si-pics" aria-hidden="true">{categories.map((k, i) => <div key={k.slug} className={i === s.at ? "on lanes" : i === s.was ? "was" : ""}><Pic id={k.image} alt="" /></div>)}</div>
        <div className="si-mark" key={c.slug}><FieldMark sport={c.slug} /></div>
        <div className="si-in wrap">
          <h2 id="si-h" className="sr">Shop by sport</h2>
          <ul className="si-l">{categories.map((k, i) => <li key={k.slug}><Link href={catHref(k.slug)} className={`dsp ${i === s.at ? "on" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && go(i)} onFocus={() => go(i)}>{k.name}</Link></li>)}</ul>
          <Link href={catHref(c.slug)} className="si-kit" tabIndex={-1} aria-hidden="true" key={c.slug}><span><Image src={img.front(kit)} alt="" width={960} height={1200} sizes="22vw" /></span><b>{inCategory(c).length} designs<Icon n="arrow" /></b></Link>
        </div>
      </div>
      <ul className="si-m">{categories.map((k) => <li key={k.slug}><Link href={catHref(k.slug)}><Pic id={k.image} alt="" sizes="100vw" /><span className="dsp">{k.name}</span><b>{inCategory(k).length} designs<Icon n="arrow" /></b></Link></li>)}</ul>
    </section>
  );
}
