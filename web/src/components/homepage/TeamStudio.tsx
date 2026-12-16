"use client";
import { useRef, useState } from "react";
import { Lines } from "@/components/animations/Lines";
import { KitCanvas } from "@/components/teamwear/KitCanvas";
import { Btn } from "@/components/ui/Button";
import { COLOURS } from "@/constants/garments";
import { readable } from "@/lib/colour";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

/** Put your own name on a STIGIX jersey, right on the homepage. The shirt sits behind two doors that part on scroll. */
export function TeamStudio() {
  const root = useRef<HTMLElement>(null);
  const [name, setName] = useState("Your name"), [number, setNumber] = useState("10"), [c, setC] = useState(COLOURS[4]);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const st = { trigger: ".ts-view", start: "top 85%", end: "top 10%", scrub: 0.4 };
      gsap.fromTo(".ts-door.l", { xPercent: 0 }, { xPercent: -101, ease: "power1.inOut", scrollTrigger: st });
      gsap.fromTo(".ts-door.r", { xPercent: 0 }, { xPercent: 101, ease: "power1.inOut", scrollTrigger: st });
      gsap.fromTo(".ts-view .kit", { scale: 0.82 }, { scale: 1, ease: "none", scrollTrigger: st });
    });
  }, { scope: root });
  return (
    <section ref={root} className="ts" aria-labelledby="ts-h">
      <div className="ts-view"><KitCanvas look={{ template: "baseball", side: "back", a: c.hex, b: c.hex === "#c8202f" ? "#1a1a1a" : "#c8202f", name, number }} label={`Jersey back in ${c.name} with ${name || "no name"} and number ${number || "none"}`} /><i className="ts-door l" aria-hidden="true" /><i className="ts-door r" aria-hidden="true" /></div>
      <div className="ts-text">
        <Lines id="ts-h" lines={["Put your", "name on it"]} />
        <p>Type it in. Every shirt in the order can carry its own name and number, in 13 standard colors or your own.</p>
        <div className="ts-f"><label>Name<input value={name} maxLength={14} onFocus={(e) => e.target.select()} onChange={(e) => setName(e.target.value)} /></label><label>Number<input value={number} inputMode="numeric" maxLength={2} onFocus={(e) => e.target.select()} onChange={(e) => setNumber(e.target.value.replace(/\D/g, ""))} /></label></div>
        <div className="ts-c" role="group" aria-label="Jersey color">{COLOURS.map((k) => <button key={k.name} type="button" aria-label={k.name} aria-pressed={k === c} style={{ background: k.hex, color: readable(k.hex) }} onClick={() => setC(k)} />)}</div>
        <Btn href="/teamwear/design/?sport=baseball">Open the kit designer</Btn>
      </div>
    </section>
  );
}
