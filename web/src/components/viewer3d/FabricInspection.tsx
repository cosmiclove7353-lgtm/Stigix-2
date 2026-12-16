"use client";
import { FABRICS } from "@/config/visualization";
import type { GarmentVisualization } from "@/types/visualization";

export function FabricInspection({ model, at, onPick }: { model: GarmentVisualization; at: string; onPick: (id: string) => void }) {
  const list = model.details;
  return (
    <div className="v3-fab">
      <div className="v3-views" role="group" aria-label="Fabric details">{list.map((d) => <button key={d.id} type="button" className="v3-pill" aria-pressed={at === d.id} onClick={() => onPick(d.id)}>{d.label}</button>)}</div>
      <p aria-live="polite">{list.find((d) => d.id === at)?.note} Shown as {FABRICS[model.fabric].label.toLowerCase()}, for illustration. Your fabric is agreed with your quote.</p>
    </div>
  );
}
