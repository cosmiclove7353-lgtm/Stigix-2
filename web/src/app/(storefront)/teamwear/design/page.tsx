import { Suspense } from "react";
import { Designer } from "@/components/teamwear/TeamwearDesigner";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { page } from "@/lib/metadata";

export const metadata = page("/teamwear/design/", "Design Your Teamwear", "Choose a sport, set team colors, add names, numbers and a logo, then send your kit to STIGIX for a quote.");
export default function Page() {
  return <div className="wrap util"><Crumbs items={[{ name: "Custom teamwear", href: "/teamwear/" }, { name: "Design your teamwear" }]} /><h1>Design your teamwear</h1><Suspense fallback={<div className="dz-wait" role="status">Loading the designer</div>}><Designer /></Suspense></div>;
}
