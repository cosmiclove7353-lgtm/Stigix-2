import { Lines } from "@/components/animations/Lines";
import { Btn } from "@/components/ui/Button";
import { site } from "@/config/site";

/** Crimson closing panel. It slides over the section before it. */
export function Cta({ title = ["Tell us about", "your team"] }: { title?: string[] }) {
  return <section className="cta"><div className="cta-in wrap"><Lines lines={title} /><div><p>Email <a href={`mailto:${site.email}`}>{site.email}</a> or call <a href={site.phoneHref}>{site.phone}</a>.</p><div className="btns"><Btn href="/contact/" kind="light">Contact STIGIX</Btn><Btn href="/teamwear/design/" kind="line">Design your kit</Btn></div></div></div></section>;
}
