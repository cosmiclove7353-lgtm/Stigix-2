"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { hasWebGL } from "@/components/viewer3d/Product360Viewer";
import { Btn } from "@/components/ui/Button";
import { getProduct, img, productHref } from "@/lib/catalog";
import { ScrollTrigger, gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

const ScrollGarment = dynamic(() => import("@/components/viewer3d/ScrollGarment"), { ssr: false });
const p = getProduct("soccershirt-short-g")!;
const steps = [
  ["Walk around it", "Every design can be turned, zoomed and opened up in 3D before you ask for a quote."],
  ["Cut and sewn", "Standard cut and sew construction, from jerseys and playing pants to fleece and wind jackets."],
  ["Wicking as standard", "Most apparel is made with quality wicking fabrics, unless your request calls for something else."],
  ["Or sublimated", "Sublimation puts custom colors and graphics into the cloth, so a design can run across the whole garment."],
];
/** One outfit holds the centre of the screen while the camera visits collar, cloth and back. */
export function GarmentStage() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [n, setN] = useState(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const ok = useCallback(() => setReady(true), []), bad = useCallback(() => { setNear(false); setReady(false); }, []);
  useGSAP((_, safe) => {
    const step = safe!((i: number) => setN(i)), load = safe!(() => { if (hasWebGL()) setNear(true); });
    gsap.matchMedia().add(MQ.any, () => {
      ScrollTrigger.create({ trigger: root.current, start: "top 160%", once: true, onEnter: load });
      ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: (t) => { progress.current = t.progress; step(Math.min(steps.length - 1, Math.round(t.progress * (steps.length - 1)))); } });
      gsap.fromTo(".gs-light", { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 80%", end: "top top", scrub: true } });
    });
  }, { scope: root });
  return (
    <section ref={root} className="gs" aria-labelledby="gs-h">
      <div className="gs-stage">
        <div className="gs-light lanes-up" aria-hidden="true" />
        <h2 id="gs-h" className="gs-word" aria-label="Made to be inspected"><span aria-hidden="true">Inspect</span><span aria-hidden="true">the kit</span></h2>
        <div className={`gs-3d ${ready ? "on" : ""}`}><Image src={img.front(p)} alt={`${p.name}, shirt and short`} width={960} height={1200} sizes="60vw" />{near && <ScrollGarment p={p} progress={progress} onReady={ok} onFail={bad} />}</div>
        <ol className="gs-steps wrap">{steps.map(([h, t], i) => <li key={h} className={i === n ? "on" : ""}><h3 className="dsp">{h}</h3><p>{t}</p></li>)}</ol>
        <div className="gs-go wrap"><Btn href={productHref(p)} kind="light">Open this kit in 3D</Btn><p className="note">Demonstration model made from the product drawing.</p></div>
        <div className="gs-dots" aria-hidden="true">{steps.map((s, i) => <i key={s[0]} className={i <= n ? "on" : ""} />)}</div>
      </div>
    </section>
  );
}
