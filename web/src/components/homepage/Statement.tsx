"use client";
import { useRef } from "react";
import { Pic } from "@/components/ui/Picture";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

/** Two lines of giant type pass each other, with pictures set into the sentence like words. */
export function Statement() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.3 };
      gsap.fromTo(".st-a", { xPercent: 12 }, { xPercent: -26, ease: "none", scrollTrigger: st });
      gsap.fromTo(".st-b", { xPercent: -34 }, { xPercent: 4, ease: "none", scrollTrigger: st });
      gsap.fromTo(".st-w", { "--p": 0 }, { "--p": 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: root.current, start: "top 70%", end: "top 5%", scrub: 0.3 } });
    });
  }, { scope: root });
  return (
    <section ref={root} className="st" aria-labelledby="st-h">
      <h2 id="st-h"><span className="st-a">From <i className="st-w lanes"><Pic id="fabric.needle" sizes="30vw" alt="" /></i> concept</span> <span className="st-b">to <i className="st-w lanes"><Pic id="campaign.cricket-impact" sizes="36vw" alt="" /></i> reality</span></h2>
      <div className="wrap st-p"><p>STIGIX has extensive experience manufacturing sports apparel, from pre-designed team apparel to specific bespoke requests.</p></div>
    </section>
  );
}
