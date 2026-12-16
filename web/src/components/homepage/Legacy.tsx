"use client";
import Link from "next/link";
import { useRef } from "react";
import { Drift } from "@/components/animations/Drift";
import { LaneReveal } from "@/components/animations/LaneReveal";
import { Btn } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Picture";
import { campaign } from "@/config/site";
import { catHref } from "@/lib/catalog";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

const shots: [string, string, string][] = [["look.hockey-strike", "field-hockey", "Field Hockey"], ["look.evening-net", "cricket", "Cricket"], ["look.court", "basketball", "Basketball"], ["campaign.spikes", "track-field", "Track & Field"]];

/** Two halves of one portrait meet, the line lands across them, then the picture steps back into the lookbook. */
export function Legacy() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".lg", start: "top bottom", end: "bottom bottom", scrub: true } });
      tl.fromTo(".lg-h.t", { xPercent: -62 }, { xPercent: 0, duration: 0.42, ease: "power2.out" }, 0)
        .fromTo(".lg-h.b", { xPercent: 62 }, { xPercent: 0, duration: 0.42, ease: "power2.out" }, 0)
        .fromTo(".lg-a", { xPercent: 60 }, { xPercent: 0, duration: 0.34, ease: "power2.out" }, 0.36)
        .fromTo(".lg-b", { xPercent: -60 }, { xPercent: 0, duration: 0.34, ease: "power2.out" }, 0.42)
        .fromTo(".lg-frame", { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(12% 26% 12% 26%)", duration: 0.24, ease: "power1.inOut" }, 0.76);
    });
  }, { scope: root });
  return (
    <section ref={root} aria-labelledby="lg-t">
      <div className="lg"><div className="lg-stage">
        <div className="lg-frame"><div className="lg-h t"><div><Pic id="sport.performance" /></div></div><div className="lg-h b"><div><Pic id="sport.performance" alt="" /></div></div></div>
        <h2 id="lg-t" className="lg-t"><span className="lg-a">{campaign.legacy[0]} </span><span className="lg-b">{campaign.legacy[1]}</span></h2>
      </div></div>
      <div className="wrap lb2">{shots.map(([id, s, n], i) => <Link key={id} href={catHref(s)} className={`lb2-i k${i}`}><LaneReveal up={i % 2 > 0} className="lb2-m"><Drift by={12}><Pic id={id} sizes="(max-width:900px) 100vw, 50vw" /></Drift></LaneReveal><span>{n}</span></Link>)}<div className="lb2-go"><p>STIGIX apparel can be seen live during some of the major sports events, locally and internationally.</p><Btn href="/lookbook/" kind="line">Open the lookbook</Btn></div></div>
    </section>
  );
}
