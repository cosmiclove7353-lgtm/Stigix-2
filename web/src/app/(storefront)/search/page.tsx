import { Suspense } from "react";
import { SearchView } from "@/components/products/SearchResults";
import { page } from "@/lib/metadata";

export const metadata = page("/search/", "Search", "Search STIGIX designs by sport, garment or color.", true);
export default function Page() { return <Suspense fallback={<div className="wrap ph"><h1>Search</h1></div>}><SearchView /></Suspense>; }
