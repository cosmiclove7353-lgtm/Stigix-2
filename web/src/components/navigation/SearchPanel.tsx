"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useRef, useState } from "react";
import { Btn } from "@/components/ui/Button";
import { img, productHref, search } from "@/lib/catalog";

export function SearchPanel() {
  // the field keeps its own text, so a slow results render can never overwrite fast typing
  const field = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);
  const router = useRouter();
  const hits = search(dq);
  return (
    <div className="search wrap">
      <form role="search" onSubmit={(e) => { e.preventDefault(); const t = field.current!.value.trim(); if (t) router.push(`/search/?q=${encodeURIComponent(t)}`); }}>
        <input ref={field} data-autofocus type="search" onChange={(e) => setQ(e.target.value)} placeholder="Search designs" aria-label="Search designs" maxLength={80} />
        <Btn type="submit">Search</Btn>
      </form>
      {dq.trim() ? (
        <>
          <p role="status">{hits.length ? `${hits.length} ${hits.length === 1 ? "design" : "designs"}` : `No designs match “${dq}”. Try a sport, a garment or a color.`}</p>
          <ul className="search-hits">{hits.slice(0, 6).map((p) => <li key={p.slug}><Link href={productHref(p)}><Image src={img.front(p)} alt="" width={160} height={200} /><span>{p.name}</span></Link></li>)}</ul>
        </>
      ) : <ul className="search-sug">{["Cricket shirt", "Soccer", "Navy track suit", "Polo", "Hoody", "Field hockey skirt"].map((s) => <li key={s}><button type="button" onClick={() => { field.current!.value = s; setQ(s); }}>{s}</button></li>)}</ul>}
    </div>
  );
}
