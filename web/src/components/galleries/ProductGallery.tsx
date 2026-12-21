"use client";
import Image from "next/image";
import { useRef, useState, ViewTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/Sheet";
import { img } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

export function Gallery({ p, quick }: { p: Product; quick?: boolean }) {
  const look = p.views.length > 2 && !["Cap", "Pant"].includes(p.type) ? ["Full kit"] : [];
  const shots = [...look.map((l) => ({ l, src: img.front(p) })), ...p.views.map((l, i) => ({ l, src: img.view(p, i) }))];
  if (p.type === "Socks") shots.length = 1;
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const box = useRef<HTMLButtonElement>(null);
  const move = (e: React.PointerEvent) => { if (e.pointerType !== "mouse") return; const r = box.current!.getBoundingClientRect(); box.current!.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`); box.current!.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`); };
  const step = (d: number) => setI((i + d + shots.length) % shots.length);
  const big = <Image key={i} src={shots[i].src} alt={`${p.name}, ${shots[i].l.toLowerCase()}`} width={1000} height={1250} sizes="(max-width:900px) 100vw, 55vw" quality={85} loading="eager" className="gl-im" />;
  return (
    <div className="gl">
      <div className="gl-main">
        <ViewTransition name={quick ? "auto" : `p-${p.slug}`} share="morph" default="none"><div className="gl-vt"><button ref={box} type="button" className="gl-z" onPointerMove={move} onClick={() => setZoom(true)} aria-label={`Enlarge ${shots[i].l.toLowerCase()} view`}>{big}</button></div></ViewTransition>
        <p className="gl-l" aria-live="polite">{shots[i].l}</p>
      </div>
      {shots.length > 1 && <ul className="gl-th">{shots.map((s, j) => <li key={s.l}><button type="button" aria-pressed={i === j} onClick={() => setI(j)} aria-label={s.l}><Image src={s.src} alt="" width={100} height={125} /></button></li>)}</ul>}
      <Sheet open={zoom} onClose={() => setZoom(false)} label="Product images" side="full">
        <div className="gl-full" onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
          <div className="gl-pan"><Image src={shots[i].src} alt={`${p.name}, ${shots[i].l.toLowerCase()}`} width={1000} height={1250} quality={85} sizes="100vw" /></div>
          {shots.length > 1 && <div className="gl-nav"><button type="button" onClick={() => step(-1)} aria-label="Previous view"><Icon n="left" /></button><span aria-live="polite">{shots[i].l}</span><button type="button" onClick={() => step(1)} aria-label="Next view"><Icon n="arrow" /></button></div>}
        </div>
      </Sheet>
    </div>
  );
}
