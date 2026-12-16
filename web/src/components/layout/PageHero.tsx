import { Drift } from "@/components/animations/Drift";
import { Lines } from "@/components/animations/Lines";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { Pic } from "@/components/ui/Picture";

/** Content page opening: full-width picture with the title set into its lower edge. */
export function PageHero({ title, intro, image, crumbs }: { title: string[]; intro?: string; image?: string; crumbs: { name: string; href?: string }[] }) {
  return (
    <header className={`phero ${image ? "" : "plain"}`}>
      {image && <div className="phero-i lanes"><Drift by={14}><Pic id={image} priority /></Drift></div>}
      <div className="phero-t wrap"><Crumbs items={crumbs} /><Lines as="h1" lines={title} />{intro && <p>{intro}</p>}</div>
    </header>
  );
}
