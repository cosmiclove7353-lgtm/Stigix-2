import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { categories, catHref, productHref, products } from "@/lib/catalog";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/shop/", "/teamwear/", "/teamwear/design/", "/fabric-colors/", "/lookbook/", "/about/", "/contact/", "/faq/", "/size-guide/", "/shipping-returns/", "/terms-conditions/", "/privacy-policy/"];
  return [...pages, ...categories.flatMap((c) => [catHref(c.slug), ...c.subs.map((s) => catHref(c.slug, s.slug))]), ...products.map(productHref)].map((u) => ({ url: site.url + u }));
}
