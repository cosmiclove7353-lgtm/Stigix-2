import { Lines } from "@/components/animations/Lines";

const steps = [["Share what you need", "Tell us the sport, the date you need it and roughly how many pieces."], ["Select a design", "Choose from the catalog, or send your own idea or reference."], ["Personalize it", "Set colors, names, numbers and logos in the kit designer."], ["Send sizes", "List sizes for the team in mens, womens or youth."], ["Get your quote", "STIGIX reviews the request and replies with price and order terms."]];
/** Five lanes, one per step, each starting lower than the last. */
export function OrderSteps() {
  return <section className="wrap op" aria-labelledby="op-h"><Lines id="op-h" lines={["How an", "order starts"]} /><ol>{steps.map(([h, p], i) => <li key={h} style={{ "--i": i } as React.CSSProperties}><span className="dsp" aria-hidden="true">{i + 1}</span><h3>{h}</h3><p>{p}</p></li>)}</ol></section>;
}
