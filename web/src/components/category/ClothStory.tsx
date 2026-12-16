"use client";
import { useRef } from "react";
import { Pic } from "@/components/ui/Picture";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

const layers = [["fabric.weave-red", "Wicking, as standard", "Most STIGIX apparel is made with quality wicking fabrics, unless your request calls for something else."], ["fabric.seam", "Cut and sewn", "Standard cut and sew construction, from jerseys and playing pants to fleece and wind jackets."], ["fabric.sublimated", "Or sublimated", "Custom colors and graphics go into the cloth, so a design can run across the whole garment."]];
/** Cloth close-ups stacked like cards: each one covers the last, which sinks back. */
export function ClothStory() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const c = gsap.utils.toArray<HTMLElement>(".cs-i", root.current);
      c.slice(0, -1).forEach((el, i) => gsap.to(el.firstElementChild, { scale: 0.9, opacity: 0.35, ease: "none", scrollTrigger: { trigger: c[i + 1], start: "top bottom", end: "top top", scrub: true } }));
      c.forEach((el) => gsap.fromTo(el.querySelector("img"), { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } }));
    });
  }, { scope: root });
  return <section ref={root} className="cs" aria-label="Fabric and construction">{layers.map(([id, h, p]) => <div className="cs-i" key={id}><div><Pic id={id} /><div className="wrap"><h2>{h}</h2><p>{p}</p></div></div></div>)}</section>;
}
