"use client";
import { useEffect, useRef, useState } from "react";
import templates from "@/data/templates.json";
import { LETTERS } from "@/components/layout/Logo";
import { readable } from "@/lib/colour";

export type KitLook = { template: string; side: "front" | "back"; a?: string; b?: string; name?: string; number?: string; logo?: ImageBitmap | null };
type View = { w: number; h: number; zones: number[][]; mark?: number[] };
export type Layers = { base: ImageData; mask: ImageData; view: View };
const cache = new Map<string, Promise<Layers>>();
export const originals = (t: string) => (templates as Record<string, { views: { front: View } }>)[t].views.front.zones.map((z) => "#" + z.map((v) => v.toString(16).padStart(2, "0")).join(""));

function layers(t: string, side: "front" | "back") {
  const key = `${t}-${side}`;
  if (!cache.has(key)) {
    const view = (templates as unknown as Record<string, { views: Record<string, View> }>)[t].views[side];
    const read = (src: string) => new Promise<ImageData>((ok, bad) => {
      const im = new Image();
      im.onload = () => { const c = document.createElement("canvas"); c.width = view.w; c.height = view.h; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(im, 0, 0); ok(x.getImageData(0, 0, view.w, view.h)); };
      im.onerror = bad;
      im.src = src;
    });
    const job = Promise.all([read(`/images/teamwear/teamwear-${key}.webp`), read(`/images/teamwear/teamwear-${key}-mask.png`)]).then(([base, mask]) => ({ base, mask, view }));
    job.catch(() => cache.delete(key));
    cache.set(key, job);
  }
  return cache.get(key)!;
}
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Recolors the two main zones of an existing STIGIX design and adds name, number and logo. */
export function KitCanvas({ look, label, className = "" }: { look: KitLook; label: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [bad, setBad] = useState(false);
  const { template, side, a, b, name, number, logo } = look;
  // Draw only when the preview is about to be seen.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "60% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let live = true;
    layers(template, side).then(({ base, mask, view }) => {
      const c = ref.current;
      if (!live || !c) return;
      const { w, h, zones } = view;
      const W = 960, H = 1120, s = Math.min((W * 0.94) / w, (H * 0.94) / h);
      const out = new ImageData(new Uint8ClampedArray(base.data), w, h);
      const d1 = a ? rgb(a).map((v, i) => v - zones[0][i]) : [0, 0, 0];
      const d2 = b ? rgb(b).map((v, i) => v - zones[1][i]) : [0, 0, 0];
      const o = out.data, m = mask.data;
      for (let i = 0; i < o.length; i += 4) {
        const p = m[i] / 255, q = m[i + 1] / 255;
        if (p || q) { o[i] += d1[0] * p + d2[0] * q; o[i + 1] += d1[1] * p + d2[1] * q; o[i + 2] += d1[2] * p + d2[2] * q; }
      }
      const t = document.createElement("canvas"); t.width = w; t.height = h; t.getContext("2d")!.putImageData(out, 0, 0);
      c.width = W; c.height = H;
      const x = c.getContext("2d")!;
      const ox = (W - w * s) / 2, oy = (H - h * s) / 2;
      x.imageSmoothingQuality = "high";
      x.drawImage(t, ox, oy, w * s, h * s);
      const ink = readable(a ?? originals(template)[0]);
      if (view.mark) {
        const [mx, my, mw] = view.mark;
        x.save(); x.translate(ox + mx * s, oy + my * s); x.scale((mw * s) / 1000, (mw * s) / 1000); x.fillStyle = ink;
        LETTERS.forEach((d) => x.fill(new Path2D(d)));
        x.restore();
      }
      if (side === "back" && (name || number)) {
        x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "alphabetic";
        const font = getComputedStyle(document.body).fontFamily;
        const fit = (txt: string, size: number, max: number, y: number, wt: number) => {
          x.font = `${wt} ${size}px ${font}`;
          (x as unknown as { fontStretch?: string }).fontStretch = "expanded";
          const k = Math.min(1, max / x.measureText(txt).width);
          x.save(); x.translate(W / 2, y); x.scale(k, k); x.fillText(txt, 0, 0); x.restore();
        };
        const top = template === "basketball" ? 0.3 : 0.24;
        if (name) fit(name.toUpperCase(), 58, w * s * 0.5, oy + h * s * top, 700);
        if (number) fit(number, 250, w * s * 0.46, oy + h * s * (top + 0.24), 800);
      }
      if (side === "front" && logo) {
        const k = Math.min(120 / logo.width, 120 / logo.height);
        x.drawImage(logo, W / 2 + w * s * 0.13 - (logo.width * k) / 2, oy + h * s * 0.31 - (logo.height * k) / 2, logo.width * k, logo.height * k);
      }
      c.dataset.ready = "1";
    }).catch(() => live && setBad(true));
    return () => { live = false; };
  }, [near, template, side, a, b, name, number, logo]);
  if (bad) return <p className="note">The preview did not load. Your choices are still saved with the request.</p>;
  return <canvas ref={ref} width={960} height={1120} role="img" aria-label={label} className={`kit ${className}`} />;
}
