"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import { Mesh, Texture } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { FABRICS, LINING } from "@/config/visualization";
import type { GarmentVisualization } from "@/types/visualization";

async function load(path: string, signal: AbortSignal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`Failed to load ${path}: ${response.status}`);
  if (path.endsWith(".glb")) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const { scene } = await loader.parseAsync(await response.arrayBuffer(), "");
    const meshes: Mesh[] = [];
    scene.traverse(node => { if (node instanceof Mesh) meshes.push(node); });
    return { meshes, dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        for (const material of [mesh.material].flat()) material.dispose();
      }
    } };
  }
  const url = URL.createObjectURL(await response.blob());
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return new Texture(image);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Asset = Awaited<ReturnType<typeof load>>;
type Entry = { users: number; controller: AbortController; pending: Promise<Asset> };
const cache = new Map<string, Entry>();

// The homepage, quick view and product page can use the same mesh simultaneously.
function acquire(path: string) {
  let entry = cache.get(path);
  if (!entry) {
    const controller = new AbortController();
    entry = { users: 0, controller, pending: load(path, controller.signal) };
    cache.set(path, entry);
  }
  entry.users++;
  const owned = entry;
  return {
    pending: owned.pending,
    release() {
      if (--owned.users) return;
      cache.delete(path);
      owned.controller.abort();
      // Decoding may already be in progress and cannot be interrupted.
      void owned.pending.then(asset => asset.dispose(), () => {});
    },
  };
}

const Assets = createContext<Map<string, Asset> | null>(null);
export function useGarmentAssets() {
  const assets = useContext(Assets)!;
  return {
    meshes(path: string) {
      const asset = assets.get(path);
      if (!asset || asset instanceof Texture) throw new Error(`Missing model ${path}`);
      return asset.meshes;
    },
    texture(path: string) {
      const asset = assets.get(path);
      if (!(asset instanceof Texture)) throw new Error(`Missing texture ${path}`);
      return asset;
    },
  };
}

export function GarmentAssets({ model, children, onFail, onProgress }: {
  model: GarmentVisualization; children: ReactNode; onFail: () => void; onProgress?: (percent: number) => void;
}) {
  const canvas = useThree(state => state.gl.domElement);
  const [assets, setAssets] = useState<Map<string, Asset>>();
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);
    return () => canvas.removeEventListener("webglcontextlost", onFail);
  }, [canvas, onFail]);
  useEffect(() => {
    const paths = [...new Set([
      ...model.parts.flatMap(part => [part.modelPath, part.texture]),
      ...model.colourVariants.map(v => v.texture), FABRICS[model.fabric].normal, LINING.normal,
    ])];
    const leases = paths.map(acquire);
    let active = true;
    const loaded = new Map<string, Asset>();
    Promise.all(leases.map(async ({ pending }, index) => {
      const asset = await pending;
      if (!active) return;
      loaded.set(paths[index], asset);
      onProgress?.(100 * loaded.size / paths.length);
    })).then(() => { if (active) setAssets(loaded); }, error => {
      if (active) { console.error("Garment loading failed", error); onFail(); }
    });
    return () => {
      active = false;
      leases.forEach(lease => lease.release());
    };
  }, [model, onFail, onProgress]);
  return assets ? <Assets.Provider value={assets}>{children}</Assets.Provider> : null;
}
