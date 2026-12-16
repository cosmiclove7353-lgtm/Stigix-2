import Link from "next/link";
import { Drift } from "@/components/animations/Drift";
import { Lines } from "@/components/animations/Lines";
import { LaneReveal } from "@/components/animations/LaneReveal";
import { Cta } from "@/components/layout/ContactBand";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { Pic } from "@/components/ui/Picture";
import { catHref } from "@/lib/catalog";
import { page } from "@/lib/metadata";

export const metadata = page("/lookbook/", "Lookbook", "A moving picture of the sports STIGIX makes apparel for, with links to every kit.");
const L: [string, string, string, "left" | "right"][] = [["campaign.cricket-impact", "cricket", "full", "left"], ["look.court", "basketball", "p1", "left"], ["look.first-touch", "soccer", "w1", "right"], ["look.straight-drive", "cricket", "w2", "left"], ["look.track-turn", "track-field", "p2", "right"], ["look.night-court", "basketball", "full", "right"], ["look.hockey-strike", "field-hockey", "w3", "left"], ["look.evening-net", "cricket", "p3", "right"], ["campaign.baseball-swing", "baseball", "full", "left"]];
const N: Record<string, string> = { cricket: "Cricket", basketball: "Basketball", soccer: "Soccer", "track-field": "Track & Field", "field-hockey": "Field Hockey", baseball: "Baseball" };
export default function Page() {
  return (
    <>
      <div className="wrap ph"><Crumbs items={[{ name: "Lookbook" }]} /><Lines as="h1" lines={["In play"]} className="xl" /></div>
      <div className="lb">{L.map(([id, c, k, from]) => <Link key={id} href={catHref(c)} className={`lb-i ${k}`}><LaneReveal up={from === "right"} className="lb-im"><Drift by={14}><Pic id={id} sizes={k === "full" ? "100vw" : "55vw"} /></Drift></LaneReveal><span>{N[c]}</span></Link>)}</div>
      <Cta />
    </>
  );
}
