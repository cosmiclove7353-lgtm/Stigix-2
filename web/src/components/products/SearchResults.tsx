"use client";
import { useSearchParams } from "next/navigation";
import { Listing } from "@/components/products/ProductListing";
import { Btn } from "@/components/ui/Button";
import { search } from "@/lib/catalog";

export function SearchView() {
  const q = useSearchParams().get("q")?.slice(0, 80) ?? "";
  const hits = search(q);
  return (
    <>
      <div className="wrap ph"><h1>{q ? `Results for “${q}”` : "Search"}</h1>
        <form action="/search/" className="ph-s" role="search"><input type="search" name="q" defaultValue={q} key={q} aria-label="Search designs" placeholder="Search designs" /><Btn type="submit">Search</Btn></form></div>
      {q && (hits.length ? <Listing key={q} items={hits} showSport /> : <div className="wrap"><div className="empty"><h2>No designs match “{q}”</h2><p>Try a sport, a garment or a color. Or ask for it as a custom design.</p><Btn href="/teamwear/design/">Design your teamwear</Btn></div></div>)}
    </>
  );
}
