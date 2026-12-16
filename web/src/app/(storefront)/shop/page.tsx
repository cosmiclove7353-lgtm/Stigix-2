import { PageHero } from "@/components/layout/PageHero";
import { Listing } from "@/components/products/ProductListing";
import { products } from "@/lib/catalog";
import { page } from "@/lib/metadata";

export const metadata = page("/shop/", "Shop All Designs", "Browse all 107 STIGIX custom sports apparel designs across six sports and the Performance range. Request a quote online.");
export default function Page() {
  return <><PageHero title={["Every design"]} intro="All 107 STIGIX designs. Each one is custom made, so use any of them as a starting point." image="campaign.ground" crumbs={[{ name: "Shop" }]} /><Listing items={products} showSport /></>;
}
