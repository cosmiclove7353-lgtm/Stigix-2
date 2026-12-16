import { Btn } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Picture";

export const metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return <div className="nf"><Pic id="campaign.lanes" priority alt="" /><div className="wrap"><h1>Out of bounds</h1><p>This page doesn&apos;t exist, or it has moved.</p><div className="btns"><Btn href="/shop/">Browse designs</Btn><Btn href="/" kind="line">Go to the homepage</Btn></div></div></div>;
}
