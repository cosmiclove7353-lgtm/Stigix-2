"use client";
import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/motion/gsap/setup";

/** Smooth wheel scrolling on mouse devices only. Touch, keyboard and reduced motion keep native scrolling. */
export function SmoothScroll() {
  const path = usePathname();
  const lenis = useRef<Lenis>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const l = new Lenis({ lerp: 0.12, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    const lock = new MutationObserver(() => (document.documentElement.classList.contains("locked") ? l.stop() : l.start()));
    lock.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => { lock.disconnect(); gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => { lenis.current?.resize(); ScrollTrigger.refresh(); }, 120);
    return () => clearTimeout(t);
  }, [path]);
  return null;
}
