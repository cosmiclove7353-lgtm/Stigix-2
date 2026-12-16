"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** The same dialog element sits in the page or covers it, so the 3D scene is never rebuilt. The browser traps focus and handles Escape. */
export function FullscreenViewer({ full, onExit, label, children }: { full: boolean; onExit: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const was = useRef(false);
  useEffect(() => {
    const d = ref.current!;
    if (full === was.current) return;
    was.current = full;
    if (d.open) d.close();
    if (full) d.showModal(); else d.show();
    d.querySelector<HTMLElement>("[data-full]")?.focus({ preventScroll: true });
    document.documentElement.classList.toggle("locked", full);
    return () => document.documentElement.classList.remove("locked");
  }, [full]);
  return <dialog ref={ref} open className={`v3 ${full ? "is-full" : ""}`} aria-label={label} data-lenis-prevent={full || undefined} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onExit(); }}>{children}</dialog>;
}
