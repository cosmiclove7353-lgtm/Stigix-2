"use client";
import { useRef, useState } from "react";
import { Btn } from "@/components/ui/Button";
import { site } from "@/config/site";
import { FILE_TYPES, LIMITS, validate } from "@/lib/enquiry";
import { sendEnquiry } from "@/services/enquiries";
import { actions, useStore } from "@/stores/storefront";
import type { Enquiry } from "@/types/commerce";

type Sent = { ref: string; mode: "sandbox" | "stored" | "delivered" | "email" };
const preview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";

export function RequestForm({ kind, summary = "", items = 1, files: preset = [], cta = "Send request", messageLabel = "What do you need?", onSent }: { kind: string; summary?: string; items?: number; files?: File[]; cta?: string; messageLabel?: string; onSent?: () => void }) {
  const profile = useStore((s) => s.profile);
  const form = useRef<HTMLFormElement>(null);
  const [err, setErr] = useState<Partial<Record<keyof Enquiry, string>>>({});
  const [fail, setFail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [fileErr, setFileErr] = useState("");
  const all = [...preset, ...files];

  const read = (): Enquiry => {
    const d = new FormData(form.current!);
    const g = (k: string) => String(d.get(k) ?? "");
    return { kind, name: g("name"), email: g("email"), phone: g("phone"), team: g("team"), message: g("message"), summary };
  };
  const body = (e: Enquiry) => [`${kind}`, "", `Name: ${e.name}`, `Email: ${e.email}`, !!e.phone && `Phone: ${e.phone}`, !!e.team && `Team or organization: ${e.team}`, "", e.summary, !!e.message && `\nMessage:\n${e.message}`, all.length > 0 && `\nPlease attach: ${all.map((f) => f.name).join(", ")}`].filter((x) => x !== false).join("\n");
  const mail = (e: Enquiry) => `mailto:${site.email}?subject=${encodeURIComponent(`${kind}: ${e.team || e.name}`)}&body=${encodeURIComponent(body(e).slice(0, 1700))}`;
  const finish = (s: Sent) => {
    actions.sent({ ref: s.ref, date: new Date().toISOString(), kind, items, delivery: s.mode === "stored" ? "delivered" : s.mode });
    setSent(s);
    onSent?.();
  };
  const pick = (list: FileList | null) => {
    const next = [...files, ...(list ?? [])];
    const bad = next.find((f) => !FILE_TYPES.includes(f.type) || f.size > LIMITS.bytes);
    if (bad) return setFileErr(`${bad.name} can't be used. Choose PNG, JPG, WebP or PDF, up to 5 MB.`);
    if (next.length + preset.length > LIMITS.files) return setFileErr(`Attach up to ${LIMITS.files} files.`);
    setFileErr(""); setFiles(next);
  };
  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = read(), bad = validate(e);
    setErr(bad); setFail("");
    const firstBad = Object.keys(bad)[0];
    if (firstBad) { form.current!.querySelector<HTMLElement>(`[name=${firstBad}]`)?.focus(); return; }
    actions.profile({ name: e.name, email: e.email, phone: e.phone, team: e.team });
    if (preview) { window.location.href = mail(e); finish({ ref: "", mode: "email" }); return; }
    setBusy(true);
    try {
      const d = new FormData(form.current!);
      d.delete("files"); d.set("kind", kind); d.set("summary", summary);
      all.forEach((f) => d.append("files", f));
      const j = await sendEnquiry(d);
      if (!j.ok) { setErr(j.fields ?? {}); setFail(j.error); } else finish({ ref: j.ref, mode: j.mode });
    } catch { setFail("The request didn't go through. Check your connection, or send it by email."); }
    setBusy(false);
  };
  if (sent) return (
    <div className="sent" role="status">
      <h2>{sent.mode === "email" ? "Finish in your email app" : sent.mode === "sandbox" ? "Request saved" : "Request sent"}</h2>
      {sent.mode === "email" && <p>Your email app should open with the request filled in. Press send there to deliver it to {site.email}.</p>}
      {sent.mode === "sandbox" && <p>Reference {sent.ref}. This is a test copy of the website, so the request was stored and not sent to STIGIX.</p>}
      {(sent.mode === "delivered" || sent.mode === "stored") && <p>Reference {sent.ref}. STIGIX will reply to your email address.</p>}
      <p>Questions? Call <a href={site.phoneHref}>{site.phone}</a>.</p>
    </div>
  );
  const F = (n: keyof Enquiry, label: string, p: React.ComponentProps<"input"> = {}) => (
    <div className="f">
      <label htmlFor={`${kind}-${n}`}>{label}</label>
      <input id={`${kind}-${n}`} name={n} maxLength={200} aria-invalid={!!err[n]} aria-describedby={err[n] ? `${kind}-${n}-e` : undefined} {...p} />
      {err[n] && <p className="err" id={`${kind}-${n}-e`}>{err[n]}</p>}
    </div>
  );
  return (
    <form ref={form} onSubmit={submit} noValidate className="form" key={profile.email || "new"}>
      <div className="f2">{F("name", "Name", { autoComplete: "name", required: true, defaultValue: profile.name })}{F("email", "Email", { type: "email", autoComplete: "email", required: true, defaultValue: profile.email })}</div>
      <div className="f2">{F("phone", "Phone (optional)", { type: "tel", autoComplete: "tel", defaultValue: profile.phone })}{F("team", "Team or organization (optional)", { autoComplete: "organization", defaultValue: profile.team })}</div>
      <div className="f"><label htmlFor={`${kind}-m`}>{messageLabel}</label><textarea id={`${kind}-m`} name="message" rows={5} maxLength={LIMITS.text} aria-invalid={!!err.message} aria-describedby={err.message ? `${kind}-m-e` : undefined} />{err.message && <p className="err" id={`${kind}-m-e`}>{err.message}</p>}</div>
      <div className="f">
        <label htmlFor={`${kind}-fl`} className="drop"><span>Attach logos or references</span><small>PNG, JPG, WebP or PDF. Up to {LIMITS.files} files, 5 MB each.</small></label>
        <input id={`${kind}-fl`} type="file" multiple accept={FILE_TYPES.join(",")} className="sr" onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
        {all.length > 0 && <ul className="files">{all.map((f, i) => <li key={f.name + i}>{f.name}{i >= preset.length && <button type="button" className="link" onClick={() => setFiles(files.filter((_, j) => j !== i - preset.length))}>Remove</button>}</li>)}</ul>}
        {fileErr && <p className="err" role="alert">{fileErr}</p>}
      </div>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {fail && <p className="err fail" role="alert">{fail} <a href={`mailto:${site.email}`} onClick={(ev) => { ev.currentTarget.href = mail(read()); }}>Email {site.email}</a></p>}
      <Btn type="submit" disabled={busy}>{busy ? "Sending" : cta}</Btn>
      <p className="note">{preview ? "This preview opens your email app to send the request." : "Your details are used to answer this request."}</p>
    </form>
  );
}
