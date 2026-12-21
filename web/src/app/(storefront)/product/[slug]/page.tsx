import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductMedia } from "@/components/galleries/ProductMedia";
import { BuyBox, ProductSelection } from "@/components/products/BuyBox";
import { ProductCard } from "@/components/products/ProductCard";
import { Recent } from "@/components/products/RecentlyViewed";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { Pic } from "@/components/ui/Picture";
import { Icon } from "@/components/ui/Icon";
import { crumbsLd, JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/config/site";
import { catHref, getProduct, img, placesOf, productHref, products, related, sportLabel } from "@/lib/catalog";
import { page } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const m = page(productHref(p), p.name, `${p.name} by STIGIX. ${p.spec.join(" ")} Request a quote online.`);
  return { ...m, openGraph: { ...m.openGraph, images: [img.front(p)] } };
}
const Acc = ({ h, children, open }: { h: string; children: React.ReactNode; open?: boolean }) => <details className="acc" open={open}><summary>{h}<Icon n="plus" /></summary><div>{children}</div></details>;

export default async function Page({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const places = placesOf(p), { cat, sub } = places[0];
  const crumbs = places.length > 1 ? [{ name: "Shop", href: "/shop/" }, { name: p.name, href: productHref(p) }] : [{ name: cat.name, href: catHref(cat.slug) }, { name: sub.name, href: catHref(cat.slug, sub.slug) }, { name: p.name, href: productHref(p) }];
  return (
    <>
      <ProductSelection key={p.key}><div className="pd">
        <div className="pd-m"><ProductMedia p={p} /></div>
        <div className="pd-i"><div className="pd-s">
          <Crumbs items={crumbs} />
          <h1>{p.name}</h1><p className="pd-k">{sportLabel(p)}</p>
          <BuyBox p={p} full />
          <Acc h="Details" open><ul className="dots">{p.spec.map((s) => <li key={s}>{s}</li>)}</ul></Acc>
          <Acc h="Fabric and color"><p>Most apparel is made with quality wicking fabrics unless you ask for something else. Standard colors depend on stock. Custom colors are possible with sublimation and on bulk orders. The finished color can differ a little from your screen.</p><Link href="/fabric-colors/">Fabrics & Colors</Link></Acc>
          {p.sized && <Acc h="Sizing"><p>North American sizing, in mens, womens and youth. Custom sizing on request.</p><Link href="/size-guide/">Size guide</Link></Acc>}
          <Acc h="Customization"><p>This is a pre-designed kit. Ask for your own colors, names, numbers or logos in your request, or send a bespoke idea.</p><Link href="/teamwear/">Custom teamwear</Link></Acc>
          <Acc h="Care"><p>Care depends on the fabric chosen for your order. Ask for care instructions with your quote.</p></Acc>
          {places.length > 1 && <Acc h="Made for"><ul className="dots">{places.map((x) => <li key={x.sub.slug}><Link href={catHref(x.cat.slug, x.sub.slug)}>{x.cat.name}</Link></li>)}</ul></Acc>}
        </div></div>
      </div></ProductSelection>
      <section className="pd-x" aria-label="Collection"><Pic id={cat.image} sizes="100vw" alt="" /><Link href={places.length > 1 ? "/shop/" : catHref(cat.slug)} className="wrap"><span className="dsp">{places.length > 1 ? "Training" : cat.name}</span><b>See the whole collection<Icon n="arrow" /></b></Link></section>
      <section className="wrap rel" aria-labelledby="rl-h"><h2 id="rl-h">More like this</h2><div className="grid g4">{related(p).map((q) => <ProductCard key={q.slug} p={q} morph />)}</div></section>
      <Recent slug={p.slug} />
      <JsonLd data={crumbsLd(site.url, crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.slug, brand: { "@type": "Brand", name: "STIGIX" }, image: site.url + img.front(p), description: p.spec.join(" "), category: cat.name, color: p.colours.join(", ") || undefined }} />
    </>
  );
}
