"use client";
import { Icon } from "@/components/ui/Icon";

export function Qty({ value, onChange, label, min = 1 }: { value: number; onChange: (n: number) => void; label: string; min?: number }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Fewer"><Icon n="minus" /></button>
      <input inputMode="numeric" aria-label={label} value={value} onChange={(e) => onChange(Math.max(min, Math.min(9999, parseInt(e.target.value.replace(/\D/g, "") || String(min), 10))))} />
      <button type="button" onClick={() => onChange(Math.min(9999, value + 1))} aria-label="More"><Icon n="plus" /></button>
    </div>
  );
}
