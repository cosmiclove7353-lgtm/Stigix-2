"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

/** Headline that climbs out of its own baseline, line by line. Text stays plain and selectable. */
export function Lines({ as: T = "h2", lines, className = "", id }: { as?: "h1" | "h2" | "p"; lines: string[]; className?: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      gsap.from(ref.current!.querySelectorAll(".ln > span"), { yPercent: 108, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: ref.current, start: "top 90%", toggleActions: "play none none reverse" } });
    });
  }, { scope: ref });
  return <T ref={ref} id={id} className={className}>{lines.map((l, i) => <span className="ln" key={i}><span>{l}{i < lines.length - 1 ? " " : ""}</span></span>)}</T>;
}
