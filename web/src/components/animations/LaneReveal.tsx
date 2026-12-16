"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

/** Picture window that opens in five lanes as it scrolls in, and closes again on the way back. */
export function LaneReveal({ children, className = "", up }: { children: ReactNode; className?: string; up?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      gsap.fromTo(ref.current, { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 96%", end: "top 42%", scrub: 0.4 } });
    });
  }, { scope: ref });
  return <div ref={ref} className={`${up ? "lanes-up" : "lanes"} ${className}`}>{children}</div>;
}
