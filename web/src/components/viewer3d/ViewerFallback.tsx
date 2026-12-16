"use client";
import Image from "next/image";
import { useState } from "react";
import { img } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

/** Shown when the device has no WebGL 2, the model fails, or the graphics context is lost. */
export function ViewerFallback({ p }: { p: Product }) {
  const [back, setBack] = useState(false);
  return (
    <div className="v3-fall">
      <Image src={back ? img.back(p) : img.front(p)} alt={`${p.name}, ${back ? "back" : "front"}`} width={960} height={1200} sizes="(max-width:900px) 100vw, 55vw" />
      <p>3D is not available on this device, so here are the product images.</p>
      {p.back && <button type="button" className="v3-pill" onClick={() => setBack(!back)}>{back ? "Show front" : "Show back"}</button>}
    </div>
  );
}
