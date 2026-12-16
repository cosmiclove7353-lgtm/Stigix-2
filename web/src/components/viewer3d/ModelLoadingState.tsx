"use client";
import Image from "next/image";

export function ModelLoadingState({ preview, progress, done }: { preview: string; progress: number; done: boolean }) {
  return (
    <div className={`v3-load ${done ? "is-done" : ""}`} aria-hidden={done}>
      <Image src={preview} alt="" width={960} height={1200} sizes="(max-width:900px) 100vw, 55vw" />
      <p role="status">{done ? "" : `Loading 3D model ${Math.round(progress)}%`}</p><span style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
}
