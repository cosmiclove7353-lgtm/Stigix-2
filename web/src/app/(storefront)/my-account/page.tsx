import { Suspense } from "react";
import { AccountView } from "@/components/commerce/AccountView";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { page } from "@/lib/metadata";

export const metadata = page("/my-account/", "My account", "Your saved details and request history.", true);
export default function Page() {
  return <div className="wrap util"><Crumbs items={[{ name: "My account" }]} /><h1>My account</h1><Suspense><AccountView /></Suspense></div>;
}
