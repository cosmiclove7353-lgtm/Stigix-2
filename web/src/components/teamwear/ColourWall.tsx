"use client";
import { useState } from "react";
import { KitCanvas } from "@/components/teamwear/KitCanvas";
import { COLOURS } from "@/constants/garments";
import { readable } from "@/lib/colour";

/** The 13 standard colors, full height. The whole section takes on the color you choose. */
export function ColourWall() {
  const [c, setC] = useState(COLOURS[10]);
  return (
    <section className="cw" style={{ background: c.hex, color: readable(c.hex) }} aria-labelledby="cw-h">
      <div className="cw-t wrap"><div><h2 id="cw-h">13 standard colors</h2><p>Screen colors can differ a little from the finished garment.</p></div><p className="dsp cw-n" role="status">{c.name}</p></div>
      <div className="cw-k"><KitCanvas look={{ template: "basketball", side: "front", a: c.hex, b: c.hex === "#1a1a1a" ? "#c8202f" : "#1a1a1a" }} label={`Basketball jersey in ${c.name}`} /></div>
      <div className="cw-b" role="group" aria-label="Standard colors">{COLOURS.map((k) => <button type="button" key={k.name} aria-label={k.name} aria-pressed={k === c} style={{ background: k.hex, color: readable(k.hex) }} onFocus={() => setC(k)} onClick={() => setC(k)} />)}</div>
    </section>
  );
}
