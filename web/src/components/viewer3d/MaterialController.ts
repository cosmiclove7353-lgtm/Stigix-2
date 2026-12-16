"use client";
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector2, type Texture } from "three";
import { FABRICS, LINING } from "@/config/visualization";

/** Cloth materials: artwork on the first UV set, a tiled weave on the second, occlusion in the vertex colours. */
export function useGarmentMaterials(texture: string, fabricName: string) {
  const fabric = FABRICS[fabricName];
  const [art, weave, inner] = useTexture([texture, fabric.normal, LINING.normal]);
  const gl = useThree((s) => s.gl);
  const made = useMemo(() => {
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const tile = (t: Texture, repeat: number) => { const c = t.clone(); c.channel = 1; c.wrapS = c.wrapT = RepeatWrapping; c.repeat.set(repeat, repeat); c.anisotropy = aniso; c.needsUpdate = true; return c; };
    const map = art.clone(); map.colorSpace = SRGBColorSpace; map.flipY = false; map.anisotropy = aniso; map.needsUpdate = true;
    const outer = new MeshPhysicalMaterial({ map, normalMap: tile(weave, fabric.repeat), normalScale: new Vector2(fabric.strength, fabric.strength), roughness: fabric.roughness, vertexColors: true, sheen: fabric.sheen, sheenRoughness: 0.6, sheenColor: new Color("#ffffff") });
    const lining = new MeshStandardMaterial({ color: LINING.colour, normalMap: tile(inner, LINING.repeat), normalScale: new Vector2(0.5, 0.5), roughness: 0.95, vertexColors: true });
    return { outer, lining };
  }, [art, weave, inner, fabric, gl]);
  useEffect(() => () => { for (const m of Object.values(made)) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); } }, [made]);
  return made;
}
