"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Raycaster, Vector3, type Group } from "three";
import type { Detail, GarmentPart } from "@/types/visualization";

type Box = React.RefObject<HTMLDivElement | null>;

/** Markers over the garment. They are ordinary page buttons; SpotTracker keeps them on the cloth. */
export function Hotspots({ ref, active, details, onPick }: { ref: Box; active: boolean; details: Detail[]; onPick: (id: string) => void }) {
  return (
    <div ref={ref} className={`spots ${active ? "" : "is-off"}`} inert={!active}>
      {details.filter((d) => d.spot).map((d) => <button key={d.id} type="button" className="spot" data-spot={d.id} aria-label={`Look closer: ${d.label}`} onClick={() => onPick(d.id)}><span>{d.label}</span></button>)}
    </div>
  );
}

/** Finds the cloth under each marker once, then moves the buttons with the camera. Hides them while the front faces away. */
export function SpotTracker({ box, details, part, centre, garment }: { box: Box; details: Detail[]; part: GarmentPart; centre: number; garment: React.RefObject<Group | null> }) {
  const points = useRef<Map<string, Vector3>>(null);
  useFrame(({ camera, size }) => {
    if (!box.current || !garment.current) return;
    if (!points.current) {
      garment.current.updateMatrixWorld(true);
      points.current = new Map(details.filter((d) => d.spot).map((s) => {
        const [x, y] = s.spot!;
        const at = new Vector3((x - 0.5) * part.size[0], centre + (0.5 - y) * part.size[1], 3);
        return [s.id, new Raycaster(at, new Vector3(0, 0, -1)).intersectObject(garment.current!, true)[0]?.point ?? at.setZ(part.size[2] / 2)];
      }));
    }
    const away = camera.position.z < 0.35 * camera.position.length();
    for (const el of box.current.querySelectorAll<HTMLElement>(".spot")) {
      const v = points.current.get(el.dataset.spot!)!.clone().project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -50%)`;
      el.classList.toggle("is-off", away); el.tabIndex = away ? -1 : 0;
    }
  });
  return null;
}
