import { Suspense } from "react";
import { WishlistView } from "@/components/commerce/WishlistView";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { page } from "@/lib/metadata";

export const metadata = page("/wishlist/", "Wishlist", "Designs you have saved on this device.", true);
export default function Page() {
  return <div className="wrap util"><Crumbs items={[{ name: "Wishlist" }]} /><h1>Wishlist</h1><Suspense><WishlistView /></Suspense></div>;
}
