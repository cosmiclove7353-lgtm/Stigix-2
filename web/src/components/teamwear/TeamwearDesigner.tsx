"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import templates from "@/data/templates.json";
import { RequestForm } from "@/components/commerce/RequestForm";
import { KitCanvas } from "@/components/teamwear/KitCanvas";
import { Btn } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Qty } from "@/components/ui/QuantityInput";
import { ALL_SIZES, COLOURS } from "@/constants/garments";
import { inCategory, sports } from "@/lib/catalog";
import { FILE_TYPES, LIMITS } from "@/lib/enquiry";

const STEPS = ["Sport", "Colors", "Details", "Sizes", "Review"];
type Player = { name: string; number: string; size: string };
const FITS = ["Mens", "Womens", "Youth"];

export function Designer() {
  const want = useSearchParams().get("sport");
  const [step, setStep] = useState(0);
  const [tpl, setTpl] = useState(sports.find((s) => s.template === want)?.template ?? "cricket");
  const [a, setA] = useState<string>();
  const [b, setB] = useState<string>();
  const [custom, setCustom] = useState("");
  const [side, setSide] = useState<"front" | "back">("front");
  const [team, setTeam] = useState("");
  const [roster, setRoster] = useState<Player[]>([{ name: "", number: "", size: "" }]);
  const [fit, setFit] = useState("Mens");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [logo, setLogo] = useState<{ file: File; bmp: ImageBitmap } | null>(null);
  const [msg, setMsg] = useState("");

  const sport = sports.find((s) => s.template === tpl)!;
  const base = inCategory(sport).find((p) => p.key === (templates as Record<string, { base: string }>)[tpl].base)!;
  const total = Object.values(qty).reduce((x, y) => x + y, 0);
  const named = (hex?: string) => COLOURS.find((c) => c.hex === hex)?.name ?? "As shown";
  const players = roster.filter((r) => r.name || r.number);
  const lead = players[0];
  const summary = [
    `Sport: ${sport.name}`, `Based on: ${base.name}`, `Main color: ${named(a)}`, `Second color: ${named(b)}`,
    custom && `Custom colors: ${custom}`, team && `Team name: ${team}`, logo && `Logo: ${logo.file.name}`,
    `Fit: ${fit}`, total ? `Sizes: ${ALL_SIZES.filter((s) => qty[s]).map((s) => `${s} × ${qty[s]}`).join(", ")} (${total} in total)` : "Sizes: to be confirmed",
    players.length && `Roster:\n${players.map((p) => `  ${p.number || "–"}  ${p.name || "–"}${p.size ? `  (${p.size})` : ""}`).join("\n")}`,
  ].filter(Boolean) as string[];

  const go = (n: number) => { setStep(n); setMsg(""); if (n === 2) setSide("back"); if (n < 2) setSide("front"); };
  const next = () => { if (step === 3 && !total) { setMsg("Add at least one size, or choose Skip sizes."); return; } go(step + 1); };
  const upload = async (f?: File) => {
    if (!f) return;
    if (!FILE_TYPES.slice(0, 3).includes(f.type) || f.size > LIMITS.bytes) return setMsg("Choose a PNG, JPG or WebP logo up to 5 MB.");
    try { setLogo({ file: f, bmp: await createImageBitmap(f) }); setSide("front"); setMsg(""); } catch { setMsg("That image could not be opened. Try another file."); }
  };
  const paste = (t: string) => {
    const rows = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 60).map((l) => { const n = l.match(/\b\d{1,3}\b/)?.[0] ?? ""; return { number: n, name: l.replace(n, "").replace(/[,;\t]+/g, " ").trim().slice(0, 24), size: "" }; });
    if (rows.length) setRoster(rows);
  };
  const swatches = ({ value, set, label }: { value?: string; set: (h?: string) => void; label: string }) => (
    <fieldset><legend>{label} <span>{named(value)}</span></legend>
      <div className="sw sw-l">
        <label className="sw-own"><input type="radio" name={label} checked={!value} onChange={() => set(undefined)} /><span>As shown</span></label>
        {COLOURS.map((c) => <label key={c.name} title={c.name}><input type="radio" name={label} checked={value === c.hex} onChange={() => set(c.hex)} aria-label={c.name} /><i style={{ background: c.hex }} /></label>)}
      </div></fieldset>
  );
  return (
    <div className="dz">
      <div className="dz-view">
        <div className="bs-flip" key={side + tpl}><KitCanvas look={{ template: tpl, side, a, b, name: lead?.name || team, number: lead?.number, logo: logo?.bmp }} label={`${sport.name} kit, ${side}. Main color ${named(a)}, second color ${named(b)}`} /></div>
        <div className="dz-side" role="group" aria-label="View">{(["front", "back"] as const).map((s) => <button type="button" key={s} aria-pressed={side === s} onClick={() => setSide(s)}>{s === "front" ? "Front" : "Back"}</button>)}</div>
        <p className="note">The preview is a guide, not final artwork.</p>
      </div>
      <div className="dz-panel">
        <ol className="dz-steps" style={{ "--p": step / (STEPS.length - 1) } as React.CSSProperties}>{STEPS.map((s, i) => <li key={s}><button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>{s}</button></li>)}</ol>
        <div className="dz-body" key={step}>
          {step === 0 && <><h2>Choose your sport</h2><div className="dz-sports">{sports.map((s) => <label key={s.slug}><input type="radio" name="sport" checked={tpl === s.template} onChange={() => { setTpl(s.template!); setA(undefined); setB(undefined); }} /><span>{s.name}</span></label>)}</div><p className="note">Shown on {base.name}. Found another design you like? Mention it on the last step.</p></>}
          {step === 1 && <><h2>Set the colors</h2>{swatches({ label: "Main color", value: a, set: setA })}{swatches({ label: "Second color", value: b, set: setB })}
            <div className="f"><label htmlFor="dz-c">Custom colors (optional)</label><input id="dz-c" value={custom} maxLength={120} onChange={(e) => setCustom(e.target.value)} placeholder="Color names or codes" /><p className="note">Custom colors are possible with sublimation and on bulk orders.</p></div></>}
          {step === 2 && <><h2>Names, numbers and logo</h2>
            <div className="f"><label htmlFor="dz-t">Team or organization</label><input id="dz-t" value={team} maxLength={24} onChange={(e) => setTeam(e.target.value)} /></div>
            <fieldset><legend>Roster</legend>
              <ul className="dz-roster">{roster.map((r, i) => { const up = (p: Partial<Player>) => setRoster(roster.map((x, j) => (j === i ? { ...x, ...p } : x))); return (
                <li key={i}><input aria-label={`Player ${i + 1} number`} placeholder="No." inputMode="numeric" value={r.number} onFocus={() => setSide("back")} onChange={(e) => up({ number: e.target.value.replace(/\D/g, "").slice(0, 3) })} /><input aria-label={`Player ${i + 1} name`} placeholder="Player name" maxLength={24} value={r.name} onFocus={() => setSide("back")} onChange={(e) => up({ name: e.target.value })} />
                  <select aria-label={`Player ${i + 1} size`} value={r.size} onChange={(e) => up({ size: e.target.value })}><option value="">Size</option>{ALL_SIZES.map((s) => <option key={s}>{s}</option>)}</select>
                  <button type="button" aria-label={`Remove player ${i + 1}`} disabled={roster.length === 1} onClick={() => setRoster(roster.filter((_, j) => j !== i))}><Icon n="close" /></button></li>); })}</ul>
              <button type="button" className="link" disabled={roster.length >= 60} onClick={() => setRoster([...roster, { name: "", number: "", size: "" }])}>Add player</button>
              <details className="dz-paste"><summary>Paste a list</summary><textarea aria-label="Paste one player per line" rows={4} placeholder={"7 Player name\n10 Player name"} onChange={(e) => paste(e.target.value)} /></details>
            </fieldset>
            <div className="f"><label htmlFor="dz-l" className="drop"><span>{logo ? logo.file.name : "Add a logo"}</span><small>PNG, JPG or WebP, up to 5 MB. It stays on your device until you send.</small></label><input id="dz-l" type="file" className="sr" accept={FILE_TYPES.slice(0, 3).join(",")} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />{logo && <button type="button" className="link" onClick={() => setLogo(null)}>Remove logo</button>}</div></>}
          {step === 3 && <><h2>Sizes and quantities</h2><div className="sz" role="radiogroup" aria-label="Fit">{FITS.map((f) => <label key={f}><input type="radio" name="fit" checked={fit === f} onChange={() => setFit(f)} /><span>{f}</span></label>)}</div>
            <ul className="dz-sizes">{ALL_SIZES.map((s) => <li key={s}><span>{s}</span><Qty min={0} value={qty[s] ?? 0} onChange={(n) => { setQty({ ...qty, [s]: n }); setMsg(""); }} label={`${s} quantity`} /></li>)}</ul>
            <p className="dz-total" role="status">{total} {total === 1 ? "piece" : "pieces"}</p><button type="button" className="link" onClick={() => go(4)}>Skip sizes</button></>}
          {step === 4 && <><h2>Review and send</h2><ul className="dz-sum">{summary.map((s) => { const [k, ...v] = s.split(": "); return <li key={k}><span>{k.split(":")[0]}</span><span>{v.join(": ") || s.split(":\n")[1]}</span></li>; })}</ul>
            <RequestForm kind="Teamwear request" summary={summary.join("\n")} items={total || 1} files={logo ? [logo.file] : []} messageLabel="Anything else? (optional)" cta="Send teamwear request" /></>}
          {msg && <p className="err" role="alert">{msg}</p>}
        </div>
        <div className="dz-nav">{step > 0 && <Btn kind="line" onClick={() => go(step - 1)}>Back</Btn>}{step < 4 && <Btn onClick={next}>{`Next: ${STEPS[step + 1].toLowerCase()}`}</Btn>}</div>
      </div>
      <link rel="prefetch" href={`/images/teamwear/teamwear-${tpl}-back.webp`} as="image" />
    </div>
  );
}
