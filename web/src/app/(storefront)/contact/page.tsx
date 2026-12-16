import { RequestForm } from "@/components/commerce/RequestForm";
import { PageHero } from "@/components/layout/PageHero";
import { site } from "@/config/site";
import { page } from "@/lib/metadata";

export const metadata = page("/contact/", "Contact", `Contact STIGIX about custom team apparel. Email ${site.email} or call ${site.phone}.`);
export default function Page() {
  return (
    <>
      <PageHero title={["Contact"]} intro="Ask about a design, a bespoke idea or an order for your team." image="campaign.lanes" crumbs={[{ name: "Contact" }]} />
      <div className="wrap two ct"><RequestForm kind="Website enquiry" cta="Send message" messageLabel="Your message" /><aside className="sum"><h2>Direct</h2><dl><div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div><div><dt>Phone</dt><dd><a href={site.phoneHref}>{site.phone}</a></dd></div></dl></aside></div>
    </>
  );
}
