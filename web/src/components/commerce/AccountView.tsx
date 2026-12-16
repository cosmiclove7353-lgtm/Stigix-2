"use client";
import Link from "next/link";
import { Btn } from "@/components/ui/Button";
import { actions, useStore } from "@/stores/storefront";

export function AccountView() {
  const { profile, requests } = { profile: useStore((s) => s.profile), requests: useStore((s) => s.requests) };
  const wish = useStore((s) => s.wish).length;
  return (
    <div className="two">
      <div>
        <h2>Your details</h2>
        <form className="form" key={profile.email} onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); const g = (k: string) => String(d.get(k) ?? "").trim(); actions.profile({ name: g("name"), email: g("email"), phone: g("phone"), team: g("team") }); (e.currentTarget.querySelector("[role=status]") as HTMLElement).textContent = "Details saved on this device."; }}>
          <div className="f2"><div className="f"><label htmlFor="ac-n">Name</label><input id="ac-n" name="name" autoComplete="name" defaultValue={profile.name} /></div><div className="f"><label htmlFor="ac-e">Email</label><input id="ac-e" name="email" type="email" autoComplete="email" defaultValue={profile.email} /></div></div>
          <div className="f2"><div className="f"><label htmlFor="ac-p">Phone</label><input id="ac-p" name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone} /></div><div className="f"><label htmlFor="ac-t">Team or organization</label><input id="ac-t" name="team" autoComplete="organization" defaultValue={profile.team} /></div></div>
          <Btn type="submit">Save details</Btn><p role="status" className="note" />
        </form>
        <h2>Request history</h2>
        {requests.length ? <ul className="hist">{requests.map((r) => <li key={r.date}><span>{new Date(r.date).toLocaleDateString("en-CA", { dateStyle: "medium" })}</span><span>{r.kind}{r.ref && `, ${r.ref}`}</span><span>{r.delivery === "sandbox" ? "Saved, test mode" : r.delivery === "email" ? "Opened in email" : "Sent"}</span></li>)}</ul> : <p>Requests you send from this device will be listed here.</p>}
      </div>
      <aside className="sum"><h2>On this device</h2><p>Your details, wishlist and request history are kept in this browser only. There is no password, and other devices won&apos;t show them.</p><Link href="/wishlist/" className="link">Wishlist ({wish})</Link><button type="button" className="link" onClick={() => actions.forget()}>Clear everything saved here</button></aside>
    </div>
  );
}
