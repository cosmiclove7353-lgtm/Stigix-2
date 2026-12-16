import { Drift } from "@/components/animations/Drift";
import { Lines } from "@/components/animations/Lines";
import { LaneReveal } from "@/components/animations/LaneReveal";
import { Cta } from "@/components/layout/ContactBand";
import { PageHero } from "@/components/layout/PageHero";
import { Btn } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Picture";
import { page } from "@/lib/metadata";

export const metadata = page("/about/", "About", "STIGIX is a specialty custom apparel house making pre-designed team apparel and bespoke sportswear.");
export default function Page() {
  return (
    <>
      <PageHero title={["A custom", "apparel house"]} image="campaign.cricket-impact" crumbs={[{ name: "About" }]} />
      <section className="wrap ab"><p className="ab-l">STIGIX has extensive experience manufacturing sports apparel, from pre-designed team apparel to specific bespoke requests.</p><div><p>We take pride in the products and services we offer our clients, consistently turning concepts into reality.</p><p>The apparel we offer is standard cut and sew and sublimation apparel, made with quality fabrics.</p><p>Our custom made apparel can be seen live during some of the major sports events, locally and internationally.</p></div></section>
      <section className="ab-2"><LaneReveal className="ab-i"><Drift><Pic id="fabric.machine" sizes="60vw" /></Drift></LaneReveal><div><Lines lines={["From concept", "to kit"]} /><p>Look through the designs for your sport, then contact us about your team or association. We&apos;ll take it from there.</p><div className="btns"><Btn href="/shop/">Browse designs</Btn><Btn href="/teamwear/" kind="line">Custom teamwear</Btn></div></div></section>
      <Cta />
    </>
  );
}
