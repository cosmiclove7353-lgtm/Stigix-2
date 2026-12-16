"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

/** Slow vertical drift for images inside fixed windows. */
export function Drift({ children, className = "", by = 8 }: { children: ReactNode; className?: string; by?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      gsap.fromTo(ref.current!.firstElementChild, { yPercent: -by / 2 }, { yPercent: by / 2, ease: "none", scrollTrigger: { trigger: ref.current, scrub: true } });
    });
  }, { scope: ref });
  return <div ref={ref} className={`drift ${className}`}><div style={{ inset: `-${by / 2 + 1}% 0` }}>{children}</div></div>;
}
