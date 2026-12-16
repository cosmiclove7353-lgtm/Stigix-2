"use client";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { site } from "@/config/site";
import { categories, catHref } from "@/lib/catalog";

export function MobileMenu() {
  return (
    <nav aria-label="Mobile" className="mm">
      {categories.map((c, i) => (
        <details key={c.slug} name="mm" style={{ "--i": i } as React.CSSProperties}>
          <summary>{c.name}<Icon n="plus" /></summary>
          <ul><li><Link href={catHref(c.slug)}>All {c.name}</Link></li>{c.subs.map((s) => <li key={s.slug}><Link href={catHref(c.slug, s.slug)}>{s.name}</Link></li>)}</ul>
        </details>
      ))}
      <ul className="mm-more" style={{ "--i": 7 } as React.CSSProperties}>
        {[["Custom teamwear", "/teamwear/"], ["Fabrics & Colors", "/fabric-colors/"], ["Lookbook", "/lookbook/"], ["About", "/about/"], ["Contact", "/contact/"], ["Wishlist", "/wishlist/"], ["My account", "/my-account/"]].map(([n, u]) => <li key={u}><Link href={u}>{n}</Link></li>)}
      </ul>
      <p style={{ "--i": 8 } as React.CSSProperties}><a href={site.phoneHref}>{site.phone}</a></p>
    </nav>
  );
}
