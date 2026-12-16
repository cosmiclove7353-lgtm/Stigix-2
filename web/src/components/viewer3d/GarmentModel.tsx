"use client";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { BufferAttribute, MathUtils, type Mesh } from "three";
import { useGarmentMaterials } from "@/components/viewer3d/MaterialController";
import type { GarmentPart } from "@/types/visualization";

/** One garment: the printed outside and the lining, which share their shape. */
export function GarmentModel({ part, fabric, y, worn, texture }: { part: GarmentPart; fabric: string; y: number; worn?: boolean; texture?: string }) {
  const { scene } = useGLTF(part.modelPath, false, false);
  const { outer, lining } = useGarmentMaterials(texture ?? part.texture, fabric);
  const { meshes, scale, centre } = useMemo(() => {
    const found: Mesh[] = [];
    scene.traverse((o) => { if ((o as Mesh).isMesh) found.push(o as Mesh); });
    const node = found[0].parent!.scale.x * found[0].scale.x;
    found[0].geometry.computeBoundingBox();
    const b = found[0].geometry.boundingBox!;
    return { meshes: found, scale: node, centre: [((b.min.x + b.max.x) / 2) * node, ((b.min.y + b.max.y) / 2) * node, ((b.min.z + b.max.z) / 2) * node] };
  }, [scene]);
  // Worn with a top, the waist narrows so it sits inside the top's hem, the way a kit is put on.
  const geometry = useMemo(() => {
    const base = meshes[0].geometry;
    if (!worn || !part.worn) return null;
    const tuck = part.worn.tuck / part.scale, { squeeze } = part.worn, pos = base.attributes.position, next = new Float32Array(pos.count * 3), top = base.boundingBox!.max.y * scale, zMid = centre[2] / scale, low = Math.max(base.boundingBox!.min.y * scale, top - tuck - 0.4);
    for (let i = 0; i < pos.count; i++) {
      const t = MathUtils.clamp((pos.getY(i) * scale - low) / (top - tuck - low), 0, 1);
      next[i * 3] = pos.getX(i) * (1 - t * (1 - squeeze[0] * 0.94)); next[i * 3 + 1] = pos.getY(i); next[i * 3 + 2] = zMid + (pos.getZ(i) - zMid) * (1 - t * (1 - squeeze[1] * 0.9));
    }
    const moved = new BufferAttribute(next, 3);
    return meshes.map((m) => { const g = m.geometry.clone(); g.setAttribute("position", moved); return g; });
  }, [meshes, worn, part, scale, centre]);
  useEffect(() => () => geometry?.forEach((g) => g.dispose()), [geometry]);
  return (
    <group position={[-centre[0] * part.scale, y - centre[1] * part.scale, -centre[2] * part.scale]} rotation={part.orientation} scale={scale * part.scale}>
      {meshes.map((m, i) => <mesh key={m.uuid} geometry={geometry ? geometry[i] : m.geometry} material={(m.material as { name?: string }).name === "Lining" ? lining : outer} />)}
    </group>
  );
}
