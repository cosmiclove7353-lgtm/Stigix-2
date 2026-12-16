import categoryData from "@/data/categories.json";
import data from "@/data/products.json";
import models from "@/data/garment-models.json";
import type { Category, Product } from "@/types/catalog";

export const products = data as Product[];
/** Same categories, nesting and slugs as the live WooCommerce store. The API seeds its database from the same files. */
export const categories = categoryData as Category[];
export const sports = categories.filter((c) => c.template);

export const catHref = (c: string, s?: string) => `/product-category/${c}/${s ? `${s}/` : ""}`;
export const productHref = (p: Pick<Product, "slug">) => `/product/${p.slug}/`;
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const inCategory = (c: Category, sub?: string) => {
  const set = sub ? [sub] : c.subs.map((s) => s.slug);
  return set.flatMap((s) => products.filter((p) => p.cats.includes(s)));
};
/** Every sport and sub-category a product sits in. */
export const placesOf = (p: Product) =>
  categories.flatMap((c) => c.subs.filter((s) => p.cats.includes(s.slug)).map((s) => ({ cat: c, sub: s })));
export const sportLabel = (p: Product) => {
  const pl = placesOf(p);
  return pl.length > 1 ? "Training, all sports" : pl[0].cat.name;
};
export const related = (p: Product, n = 4) => {
  const same = products.filter((q) => q.slug !== p.slug && q.cats.some((c) => p.cats.includes(c)));
  const i = same.findIndex((q) => q.key > p.key);
  return [...same.slice(Math.max(i, 0)), ...same.slice(0, Math.max(i, 0))].slice(0, n);
};
export const img = {
  front: (p: Pick<Product, "key">) => `/images/products/${p.key}-front.webp`,
  back: (p: Pick<Product, "key">) => `/images/products/${p.key}-back.webp`,
  view: (p: Pick<Product, "key">, i: number) => `/images/products/${p.key}-${i + 1}.webp`,
};
export function search(q: string) {
  const terms = q.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products.filter((p) => {
    const hay = ` ${[p.name, p.type, ...p.colours, ...placesOf(p).flatMap((x) => [x.cat.name, x.sub.name])].join(" ")} `.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
    return terms.every((t) => hay.includes(` ${t}`) || hay.includes(` ${t.replace(/s$/, "")}`));
  });
}
/** Products with a 3D model: all of them in this version. */
export const has3d = (p: Pick<Product, "key">) => p.key in models;
