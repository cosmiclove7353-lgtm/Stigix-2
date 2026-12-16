"use client";
import Link from "next/link";
import { useRef } from "react";
import { Logo } from "@/components/layout/Logo";
import { Pic } from "@/components/ui/Picture";
import { site } from "@/config/site";
import { categories, catHref, getCategory } from "@/lib/catalog";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

const cols: [string, [string, string][]][] = [
  ["Sports", categories.filter((c) => c.template).map((c) => [c.name, catHref(c.slug)])],
  ["Performance", getCategory("performance")!.subs.map((s) => [s.name, catHref("performance", s.slug)])],
  ["Teamwear", [["Custom teamwear", "/teamwear/"], ["Design your kit", "/teamwear/design/"], ["Fabrics & Colors", "/fabric-colors/"], ["Lookbook", "/lookbook/"], ["Shop all", "/shop/"]]],
  ["Help", [["Contact", "/contact/"], ["Size guide", "/size-guide/"], ["FAQs", "/faq/"], ["Orders and returns", "/shipping-returns/"], ["My account", "/my-account/"], ["About", "/about/"]]],
];
/** The last scene: the wordmark rises out of the wet track. */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const st = { trigger: root.current!.querySelector(".ft-scene"), start: "top bottom", end: "bottom bottom", scrub: true };
      gsap.fromTo(".ft-scene .logo-letter", { yPercent: 105 }, { yPercent: 0, stagger: 0.06, ease: "power2.out", scrollTrigger: st });
      gsap.fromTo(".ft-track", { scale: 1.25, yPercent: 14 }, { scale: 1, yPercent: 0, ease: "none", scrollTrigger: st });
    });
  }, { scope: root });
  return (
    <footer ref={root} className="ft">
      <div className="wrap ft-top">
        <div className="ft-contact"><p>Talk to STIGIX</p><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.phoneHref}>{site.phone}</a></div>
        <nav aria-label="Footer" className="ft-cols">{cols.map(([h, ls]) => <div key={h}><h2>{h}</h2><ul>{ls.map(([n, u]) => <li key={u}><Link href={u}><span data-t={n}>{n}</span></Link></li>)}</ul></div>)}</nav>
      </div>
      <div className="ft-scene" aria-hidden="true"><div className="ft-mark"><Logo title="" split /></div><div className="ft-track"><Pic id="hero.track" alt="" /></div></div>
      <div className="wrap ft-end"><p>© 2026 STIGIX</p><ul><li><Link href="/terms-conditions/">Terms & Conditions</Link></li><li><Link href="/privacy-policy/">Privacy Policy</Link></li></ul></div>
    </footer>
  );
}
