import Link from "next/link";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { page } from "@/lib/metadata";

export const metadata = page("/faq/", "FAQs", "Answers about STIGIX custom orders, fabrics, colors, sizes, payment terms and returns.");
const Q: [string, string, string?, string?][] = [
  ["Can I buy a design at a fixed price?", "No. Every piece is custom made, so you add designs to a quote bag and STIGIX replies with a price."],
  ["Do I have to use one of your designs?", "No. STIGIX makes pre-designed team apparel and specific bespoke requests. Attach a sketch or reference to your request.", "Design your teamwear", "/teamwear/design/"],
  ["How is the apparel made?", "As standard cut and sew apparel, or by sublimation, using quality fabrics."],
  ["Which fabrics do you use?", "Most apparel is made with quality wicking fabrics unless there is a special request. Other fabrics are available.", "Fabrics & Colors", "/fabric-colors/"],
  ["Can I have custom colors?", "Yes, with sublimation and on bulk orders. There are also 13 standard colors, subject to stock."],
  ["Will the color match my screen?", "There may be some variation between the color you see on screen and the finished product."],
  ["Which sizes can I order?", "XSmall to XXXL in mens, womens and youth, using North American sizing. Custom sizing is available on request.", "Size guide", "/size-guide/"],
  ["When do I pay?", "Normal terms are 100% in advance with a confirmed order, or as agreed. Wire transfer is preferred.", "Orders and returns", "/shipping-returns/"],
  ["Can I cancel an order?", "Orders cannot be cancelled after confirmation."],
  ["Can I return an order?", "Returns need authorization first, and the request must be made within thirty days of shipment. A restocking charge may apply.", "Orders and returns", "/shipping-returns/"],
];
export default function Page() {
  return <div className="wrap util nar"><Crumbs items={[{ name: "FAQs" }]} /><h1>Questions</h1>{Q.map(([q, a, l, u]) => <details className="acc big" key={q} name="faq"><summary>{q}<Icon n="plus" /></summary><div><p>{a}</p>{u && <Link href={u}>{l}</Link>}</div></details>)}<JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: Q.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} /></div>;
}
