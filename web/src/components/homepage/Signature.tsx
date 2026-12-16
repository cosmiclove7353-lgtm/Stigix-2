"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { getProduct, img, productHref, sportLabel } from "@/lib/catalog";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

const picks = ["csp-f", "bpss-2", "field-hockeyshirt-skirt-g", "track-suit-b", "soccershirt-short-g", "polo-b", "win-jacketfull-sleeves-b"].map((s) => getProduct(s)!);

/** A long wall of kits at different scales. The page scrolls down, the wall moves sideways, the title crosses it the other way. */
export function Signature() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.wide, () => {
      const wall = root.current!.querySelector<HTMLElement>(".sg-wall")!, run = () => Math.max(0, wall.scrollWidth - innerWidth);
      const size = () => { root.current!.style.height = `${run() + innerHeight}px`; };
      size();
      const st = { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onRefreshInit: size };
      gsap.to(wall, { x: () => -run(), ease: "none", scrollTrigger: st });
      gsap.fromTo(".sg-title", { xPercent: -4 }, { xPercent: 22, ease: "none", scrollTrigger: st });
      gsap.utils.toArray<HTMLElement>(".sg-i img", root.current).forEach((m, i) => gsap.fromTo(m, { xPercent: i % 2 ? 7 : -5 }, { xPercent: i % 2 ? -7 : 5, ease: "none", scrollTrigger: st }));
      return () => { root.current?.style.removeProperty("height"); };
    });
  }, { scope: root });
  return (
    <section ref={root} className="sg" aria-labelledby="sg-h">
      <div className="sg-stage">
        <h2 id="sg-h" className="sg-title">Signature designs</h2>
        <ul className="sg-wall">
          {picks.map((p, i) => <li key={p.slug} className={`sg-i s${i}`}><Link href={productHref(p)}><span className="sg-m"><Image src={img.front(p)} alt="" width={960} height={1200} sizes="(max-width:900px) 70vw, 34vw" /></span><span className="sg-t"><b>{p.name}</b><small>{sportLabel(p)}</small><Icon n="arrow" /></span></Link></li>)}
          <li className="sg-all"><Link href="/shop/" className="dsp">All 107<br />designs<Icon n="arrow" /></Link></li>
        </ul>
      </div>
    </section>
  );
}
