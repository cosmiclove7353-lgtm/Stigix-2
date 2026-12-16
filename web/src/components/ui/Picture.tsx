import Image from "next/image";
import { getMedia } from "@/config/media";

/** Image from the central media config, cropped but never stretched. */
export function Pic({ id, sizes = "100vw", priority, className = "", alt }: { id: string; sizes?: string; priority?: boolean; className?: string; alt?: string }) {
  const m = getMedia(id);
  return <Image src={m.src} alt={alt ?? m.alt} fill sizes={sizes} quality={85} {...(priority ? { preload: true, loading: "eager" as const } : {})} className={`object-cover ${className}`} style={{ objectPosition: m.focus }} />;
}
