import Link from "next/link";
import { Crumbs } from "@/components/ui/Breadcrumbs";
import { page } from "@/lib/metadata";

export const metadata = page("/shipping-returns/", "Orders and Returns", "Payment terms, refused shipments, damage claims and return conditions for STIGIX custom orders.");
export default function Page() {
  return (
    <div className="wrap util nar legal"><Crumbs items={[{ name: "Orders and returns" }]} /><h1>Orders and returns</h1>
      <h2>Payment and confirmation</h2><ul className="dots"><li>Normal terms are 100% advance with a confirmed order, or as terms are finalized.</li><li>Wire transfer is preferred.</li><li>All orders are subject to acceptance.</li><li>Orders cannot be cancelled after confirmation.</li></ul>
      <h2>Delivery</h2><ul className="dots"><li>STIGIX cannot be held responsible for delays beyond its control, such as severe weather, vessel or flight delays, or customs holdups.</li><li>Inspect merchandise carefully on delivery. Claims for damages or shortages must be made within 30 days of order shipment.</li><li>Any refused shipment is subject to freight charges and a 20% re-handling charge. These charges will be added to the next order and may be subject to prepayment prior to shipping.</li></ul>
      <h2>Returns</h2><ul className="dots"><li>No returns are allowed without authorization.</li><li>Requests for returns must be made within thirty days from the date of shipment.</li><li>Returns must be sent freight prepaid, and may be subject to a 15% restocking charge.</li><li>No returns will be accepted on merchandise that is removed from original packaging.</li></ul>
      <p>This is a summary. The <Link href="/terms-conditions/">Terms & Conditions</Link> apply to every order.</p></div>
  );
}
