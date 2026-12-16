import Image from "next/image";
import Link from "next/link";
import { Lines } from "@/components/animations/Lines";
import { OrderSteps } from "@/components/teamwear/OrderSteps";
import { TeamStudio } from "@/components/homepage/TeamStudio";
import { Cta } from "@/components/layout/ContactBand";
import { PageHero } from "@/components/layout/PageHero";
import { Btn } from "@/components/ui/Button";
import { img, inCategory, sports } from "@/lib/catalog";
import { page } from "@/lib/metadata";

export const metadata = page("/teamwear/", "Custom Teamwear", "Custom team uniforms for clubs, schools, academies and associations. Start from a pre-designed kit or send a bespoke request.");
const opts = [["Team colors", "13 standard colors, or custom colors with sublimation and bulk orders."], ["Names and numbers", "Send your roster with the request."], ["Logos", "Attach your crest as a PNG, JPG, WebP or PDF."], ["Fabrics", "An extensive range, with wicking fabrics as standard."], ["Sizes", "Mens, womens and youth, XSmall to XXXL, or custom."], ["Your own design", "Bring a sketch or reference as a bespoke request."]];
export default function Page() {
  return (
    <>
      <PageHero title={["Made for", "one team"]} intro="Uniforms for teams, clubs, schools and associations. Pre-designed, or bespoke from your idea." image="campaign.cricket-field" crumbs={[{ name: "Custom teamwear" }]} />
      <section className="wrap tw"><div className="tw-h"><Lines lines={["What you can", "make your own"]} /><Btn href="/teamwear/design/">Design your teamwear</Btn></div><dl>{opts.map(([h, p]) => <div key={h}><dt>{h}</dt><dd>{p}</dd></div>)}</dl></section>
      <section className="tw-k" aria-labelledby="tk-h"><div className="wrap"><h2 id="tk-h">Start with your sport</h2><ul>{sports.map((s, i) => <li key={s.slug}><Link href={`/teamwear/design/?sport=${s.template}`}><Image src={img.front(inCategory(s)[[2, 5, 0, 1, 6, 5][i]])} alt="" width={960} height={1200} sizes="(max-width:900px) 45vw, 16vw" /><span>{s.name}</span></Link></li>)}</ul></div></section>
      <TeamStudio /><OrderSteps /><Cta />
    </>
  );
}
