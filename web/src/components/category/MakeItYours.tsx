import Link from "next/link";
import { LaneReveal } from "@/components/animations/LaneReveal";
import { Lines } from "@/components/animations/Lines";
import { Btn } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Picture";
import { catHref, inCategory } from "@/lib/catalog";
import type { Category } from "@/types/catalog";

/** Cloth and customization, set over a close-up of fabric. */
export function MakeItYours({ cat }: { cat: Category }) {
  return (
    <section className="my" aria-labelledby="my-h">
      <LaneReveal className="my-m"><Pic id={cat.template ? "fabric.weave-red" : "fabric.machine"} sizes="100vw" alt="" /></LaneReveal>
      <div className="wrap my-t"><Lines id="my-h" lines={["Same cut.", "Your colors."]} /><div><p>Most apparel is made with quality wicking fabrics. Choose from 13 standard colors, or use your own with sublimation and on bulk orders.</p><div className="btns"><Btn href={cat.template ? `/teamwear/design/?sport=${cat.template}` : "/contact/"} kind="light">{cat.template ? "Design your kit" : "Ask about colors"}</Btn><Btn href="/fabric-colors/" kind="line">Fabrics & Colors</Btn></div></div></div>
    </section>
  );
}
/** Other sports as tall picture lanes. */
export function OtherSports({ cats }: { cats: Category[] }) {
  return (
    <section className="os" aria-labelledby="os-h"><div className="wrap"><h2 id="os-h">Keep going</h2></div>
      <ul>{cats.map((c) => <li key={c.slug}><Link href={catHref(c.slug)}><Pic id={c.image} sizes="(max-width:900px) 70vw, 34vw" alt="" /><span className="dsp">{c.name}</span><small>{inCategory(c).length} designs<Icon n="arrow" /></small></Link></li>)}</ul></section>
  );
}
