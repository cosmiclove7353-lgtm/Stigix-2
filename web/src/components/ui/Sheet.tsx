"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/** Native modal dialog: focus trap, Escape and inert background come from the browser. */
export function Sheet({ open, onClose, label, side = "right", children }: { open: boolean; onClose: () => void; label: string; side?: "right" | "left" | "top" | "center" | "full"; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) { d.showModal(); d.querySelector<HTMLElement>("[data-autofocus]")?.focus(); }
    if (!open && d.open) d.close();
    document.documentElement.classList.toggle("locked", open);
    return () => { if (open) document.documentElement.classList.remove("locked"); };
  }, [open]);
  return (
    <dialog ref={ref} className={`sheet sheet-${side}`} aria-label={label} data-lenis-prevent onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="sheet-in">
        <button type="button" className="sheet-x" onClick={onClose} aria-label={`Close ${label.toLowerCase()}`}><Icon n="close" /></button>
        {open && children}
      </div>
    </dialog>
  );
}
