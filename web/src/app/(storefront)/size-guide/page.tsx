import { Crumbs } from "@/components/ui/Breadcrumbs";
import { Btn } from "@/components/ui/Button";
import { ALL_SIZES } from "@/constants/garments";
import { page } from "@/lib/metadata";

export const metadata = page("/size-guide/", "Size Guide", "STIGIX apparel uses North American sizing in mens, womens and youth, from XSmall to XXXL. Custom sizing on request.");
export default function Page() {
  return (
    <div className="wrap util nar"><Crumbs items={[{ name: "Size guide" }]} /><h1>Size guide</h1>
      <p className="lead">STIGIX uses North American sizing, unless you ask for custom sizing.</p>
      <div className="tbl" tabIndex={0} role="region" aria-label="Sizes available by fit"><table><caption className="sr">Sizes available by fit</caption><thead><tr><th scope="col">Fit</th>{ALL_SIZES.map((s) => <th scope="col" key={s}>{s}</th>)}</tr></thead><tbody>{["Mens", "Womens", "Youth"].map((f) => <tr key={f}><th scope="row">{f}</th>{ALL_SIZES.map((s) => <td key={s}>Available</td>)}</tr>)}</tbody></table></div>
      <h2>Getting the fit right</h2><p>Body measurements for each size depend on the garment. Ask for the measurement chart for your chosen design before you confirm sizes, especially for a full team. Product pages list Small to XXXL; ask if you need XSmall.</p>
      <div className="btns"><Btn href="/contact/">Ask about sizing</Btn></div></div>
  );
}
