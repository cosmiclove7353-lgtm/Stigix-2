import { ClothStory } from "@/components/category/ClothStory";
import { ColourWall } from "@/components/teamwear/ColourWall";
import { Cta } from "@/components/layout/ContactBand";
import { PageHero } from "@/components/layout/PageHero";
import { ALL_SIZES } from "@/constants/garments";
import { page } from "@/lib/metadata";

export const metadata = page("/fabric-colors/", "Fabrics & Colors", "Wicking fabrics, 13 standard colors, custom colors by sublimation, and mens, womens and youth sizes from XSmall to XXXL.");
export default function Page() {
  return (
    <>
      <PageHero title={["Fabrics", "& Colors"]} intro="What your apparel is made from, and the colors it can come in." image="fabric.needle" crumbs={[{ name: "Fabrics & Colors" }]} />
      <ColourWall />
      <ClothStory />
      <section className="wrap facts">
        <div><h2>Fabric</h2><ul className="dots"><li>We have an extensive range of fabrics available depending on conditions.</li><li>Most apparel is manufactured with quality wicking fabrics unless there is a special custom made request.</li><li>Quick turnaround time.</li></ul></div>
        <div><h2>Colors</h2><ul className="dots"><li>Stocks are subject to availability.</li><li>Bulk orders can be done in custom made colors.</li><li>Sublimation can be done with custom colors.</li><li>There may be some variation between the color on screen and the finished product.</li></ul></div>
        <div><h2>Size</h2><ul className="dots"><li>North American sizing is used unless custom sizing is requested.</li><li>Standard and custom sizes are available in mens, womens and youth: {ALL_SIZES.join(", ")}.</li></ul></div>
      </section>
      <Cta title={["Need a fabric", "or color match?"]} />
    </>
  );
}
