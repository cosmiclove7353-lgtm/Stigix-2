"use client";
import { useGarmentAssets } from "./GarmentAssets";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector2, type Texture } from "three";
import { FABRICS, LINING } from "@/config/visualization";

// Sample the most frequent fabric tone from this product?s UV artwork.
// Quantization keeps WebP noise from splitting a single panel into many colours.
function baseTone(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, 256, 128);
  const pixels = ctx.getImageData(0, 0, 256, 128).data;
  const counts = new Uint32Array(4096);
  let best = 0, peak = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    const bin = (pixels[i] >> 4) * 256 + (pixels[i + 1] >> 4) * 16 + (pixels[i + 2] >> 4);
    if (++counts[bin] > peak) { best = i; peak = counts[bin]; }
  }
  return new Color().setRGB(pixels[best] / 255, pixels[best + 1] / 255, pixels[best + 2] / 255);
}

/** Cloth materials: artwork on the first UV set, a tiled weave on the second, occlusion in the vertex colours. */
export function useGarmentMaterials(texture: string, fabricName: string, dye?: string, variants?: { name: string; texture: string }[], colour?: string) {
  const fabric = FABRICS[fabricName];
  const assets = useGarmentAssets();
  const [art, weave, inner, grey, black, navy] = [texture, fabric.normal, LINING.normal, ...(variants?.slice(1).map(v => v.texture) ?? [])].map(assets.texture);
  const gl = useThree((s) => s.gl);
  const made = useMemo(() => {
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const tile = (t: Texture, repeat: number) => { const c = t.clone(); c.channel = 1; c.wrapS = c.wrapT = RepeatWrapping; c.repeat.set(repeat, repeat); c.anisotropy = aniso; c.needsUpdate = true; return c; };
    const map = art.clone(); map.colorSpace = SRGBColorSpace; map.flipY = false; map.anisotropy = aniso; map.needsUpdate = true;
    const outer = new MeshPhysicalMaterial({ map, normalMap: tile(weave, fabric.repeat), normalScale: new Vector2(fabric.strength, fabric.strength), roughness: fabric.roughness, vertexColors: true, sheen: fabric.sheen, sheenRoughness: 0.6, sheenColor: new Color("#ffffff") });
    const lining = new MeshStandardMaterial({ color: LINING.colour, normalMap: tile(inner, LINING.repeat), normalScale: new Vector2(0.5, 0.5), roughness: 0.95, vertexColors: true });
    const maps = [grey, black, navy].filter(Boolean).map(t => {
      const c = t.clone();
      c.colorSpace = SRGBColorSpace;
      c.flipY = false;
      c.anisotropy = aniso;
      c.needsUpdate = true;
      return c;
    });
    const uniforms = {
      baseTone: { value: baseTone(art.image as HTMLImageElement) },
      tint: { value: new Color(0, 0, 0) },
      amount: { value: 0 },
      ...Object.fromEntries(maps.map((value, i) => ["art" + i, { value }])),
    };
    outer.customProgramCacheKey = () => maps.length ? "sock" : "fabric";
    outer.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = `
        uniform vec3 baseTone, tint;
        uniform float amount;
        ${maps.map((_, i) => "uniform sampler2D art" + i + ";").join("\n")}
      ` + shader.fragmentShader.replace("#include <map_fragment>", `
        #include <map_fragment>
        ${maps.length ? `
          diffuseColor.rgb = diffuseColor.rgb * max(0., 1. - dot(tint, vec3(1.)))
            + texture2D(art0, vMapUv).rgb * tint.r
            + texture2D(art1, vMapUv).rgb * tint.g
            + texture2D(art2, vMapUv).rgb * tint.b;
        ` : `
          vec3 source = linearToOutputTexel(vec4(diffuseColor.rgb, 1.)).rgb;
          float mask = 1. - smoothstep(.055, .22, distance(source, baseTone));
          vec3 detail = source - baseTone;
          vec3 dyed = sRGBTransferEOTF(vec4(clamp(tint + detail, 0., 1.), 1.)).rgb;
          diffuseColor.rgb = mix(diffuseColor.rgb, dyed, amount * mask);
        `}
      `);
    };
    return { outer, lining, uniforms, maps };
  }, [art, weave, inner, fabric, gl, grey, black, navy]);
  const invalidate = useThree(s => s.invalidate);
  const target = useMemo(() => {
    const idx = variants?.findIndex(v => v.name === colour);
    if (made.maps.length) return new Color(Number(idx === 1), Number(idx === 2), Number(idx === 3));
    return dye ? new Color(dye).convertLinearToSRGB() : made.uniforms.baseTone.value;
  }, [variants, colour, made, dye]);
  useEffect(() => invalidate(), [target, invalidate]);
  useFrame((_, dt) => {
    const { tint, amount } = made.uniforms;
    const end = dye ? 1 : 0;
    const k = 1 - Math.exp(-22 * Math.min(dt, 0.04));
    tint.value.lerp(target, !made.maps.length && !amount.value ? 1 : k);
    Object.assign(amount, { value: amount.value + (end - amount.value) * k });
    const { r, g, b } = tint.value;
    if (Math.max(Math.abs(r - target.r), Math.abs(g - target.g), Math.abs(b - target.b), Math.abs(end - amount.value)) > 0.002) invalidate();
    else { tint.value.copy(target); Object.assign(amount, { value: end }); }
  });
  useEffect(() => () => { made.maps.forEach(t => t.dispose()); for (const m of [made.outer, made.lining]) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); } }, [made]);
  return made;
}
