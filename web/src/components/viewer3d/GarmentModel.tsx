"use client";
import { useGarmentAssets } from "./GarmentAssets";
import { useGarmentMaterials } from "@/components/viewer3d/MaterialController";
import type { GarmentPart } from "@/types/visualization";

/** The GLBs are centred in metres and share a waist datum. Keep cached geometry immutable. */
export function GarmentModel({ part, fabric, y, dye, variants, colour }: {
  part: GarmentPart; fabric: string; y: number; dye?: string;
  variants?: { name: string; texture: string }[]; colour?: string;
}) {
  const surfaces = useGarmentAssets().meshes(part.modelPath);
  const { outer, lining } = useGarmentMaterials(part.texture, fabric, dye, variants, colour);
  return (
    <group position={[0, y, 0]} rotation={part.orientation} dispose={null}>
      {surfaces.map(m => (
        <mesh key={m.uuid} geometry={m.geometry} scale={m.scale.x * (m.parent?.scale.x ?? 1)}
          material={(m.material as { name?: string }).name === "Lining" ? lining : outer} />
      ))}
    </group>
  );
}
