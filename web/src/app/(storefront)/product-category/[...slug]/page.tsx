import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeaturedUniform } from "@/components/category/FeaturedUniform";
import { MakeItYours, OtherSports } from "@/components/category/MakeItYours";
import { SportHero } from "@/components/category/SportHero";
import { SubSelector } from "@/components/category/SubSelector";
import { Cta } from "@/components/layout/ContactBand";
import { Listing } from "@/components/products/ProductListing";
import { crumbsLd, JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/config/site";
import { categories, catHref, getCategory, inCategory } from "@/lib/catalog";
import { page } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () => categories.flatMap((c) => [{ slug: [c.slug] }, ...c.subs.map((s) => ({ slug: [c.slug, s.slug] }))]);
const find = (slug: string[]) => {
  const cat = getCategory(slug[0]);
  const sub = cat?.subs.find((s) => s.slug === slug[1]);
  return !cat || slug.length > 2 || (slug[1] && !sub) ? null : { cat, sub };
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = find((await params).slug);
  if (!r) return {};
  const name = r.sub ? `${r.cat.name} ${r.sub.name}` : r.cat.name;
  const n = inCategory(r.cat, r.sub?.slug).length;
  return page(catHref(r.cat.slug, r.sub?.slug), `Custom ${name}`, `${n} custom made ${name.toLowerCase()} ${n === 1 ? "design" : "designs"} from STIGIX. ${r.cat.intro}`);
}
export default async function Page({ params }: Props) {
  const r = find((await params).slug);
  if (!r) notFound();
  const { cat, sub } = r;
  const crumbs = [{ name: cat.name, href: catHref(cat.slug) }, ...(sub ? [{ name: sub.name, href: catHref(cat.slug, sub.slug) }] : [])];
  const items = inCategory(cat, sub?.slug);
  // the outfit with the most views leads: those are the complete uniforms
  const lead = items.reduce((b, p) => (p.views.length > b.views.length ? p : b), items[Math.min(1, items.length - 1)]);
  const at = categories.indexOf(cat), next = [1, 2, 3].map((d) => categories[(at + d) % categories.length]);
  return (
    <>
      <SportHero cat={cat} sub={sub?.name} count={items.length} crumbs={crumbs} />
      <SubSelector cat={cat} sub={sub?.slug} />
      <FeaturedUniform key={`featured-${lead.slug}`} p={lead} noun={sub?.name ?? `${cat.name}, complete`} />
      <Listing key={`listing-${sub?.slug ?? cat.slug}`} items={items} />
      <MakeItYours cat={cat} />
      <OtherSports cats={next} />
      <Cta />
      <JsonLd data={crumbsLd(site.url, crumbs)} />
    </>
  );
}
