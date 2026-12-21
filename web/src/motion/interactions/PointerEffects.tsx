"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PULL = 0.16, TILT = 5;

/** Pointer responses for the whole site from one listener: buttons lean towards the mouse, cards tilt under a moving light. Mouse only, off with reduced motion. */
export function PointerEffects() {
  const path = usePathname();
  useEffect(() => {
    const ok = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let last: HTMLElement | null = null, frame = 0, ev: PointerEvent;
    const clear = () => { if (last) for (const v of ["--mx", "--my", "--rx", "--ry", "--lx", "--ly"]) last.style.removeProperty(v); last = null; };
    const run = () => {
      frame = 0;
      const t = ev.target as Element, el = t.closest?.<HTMLElement>(".btn, .card-m") ?? null;
      if (el !== last) clear();
      if (!el?.isConnected) return;
      last = el;
      const r = el.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2, set = (k: string, v: string) => el.style.setProperty(k, v);
      if (el.classList.contains("btn")) { set("--mx", `${(x * PULL).toFixed(1)}px`); set("--my", `${(y * PULL * 1.6).toFixed(1)}px`); }
      else { set("--ry", `${((x / r.width) * TILT * 2).toFixed(2)}deg`); set("--rx", `${((-y / r.height) * TILT * 2).toFixed(2)}deg`); set("--lx", `${(x / r.width + 0.5) * 100}%`); set("--ly", `${(y / r.height + 0.5) * 100}%`); }
    };
    const move = (e: PointerEvent) => { if (!ok.matches || e.pointerType !== "mouse") return; ev = e; frame ||= requestAnimationFrame(run); };
    addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", clear);
    return () => { cancelAnimationFrame(frame); removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", clear); clear(); };
  }, [path]);
  return null;
}
