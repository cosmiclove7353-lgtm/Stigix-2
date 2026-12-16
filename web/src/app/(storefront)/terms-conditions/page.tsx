import { Crumbs } from "@/components/ui/Breadcrumbs";
import { page } from "@/lib/metadata";

export const metadata = page("/terms-conditions/", "Terms & Conditions", "Sales agreement, returns and website terms for STIGIX.");
// Wording is kept exactly as published on the live site. Legal changes need STIGIX approval.
const sections: [string, string[]][] = [
  [
    "Sales Agreement",
    [
      "Our normal terms are 100% advance with confirmed order or as terms finalized. Wire transfer is preferred.",
      "All orders are subject to acceptance. Orders cannot be cancelled after confirmation.",
      "Any refused shipment is subject to freight charges and a 20% re-handling charge. These charges will be added to the next order and may be subject to prepayment prior to shipping."
    ]
  ],
  [
    "Returns",
    [
      "We cannot be held responsible for any delays beyond our control such as Hurricanes, Typoons, Tornadoes, Earthquake, Vessel setbacks, Flight delays or Customs holdups",
      "Merchandise should be inspected carefully upon delivery. Claims for damages or shortages must be made within 30 days of order shipment. Requests for returns must be made within thirty days from date of shipment. No returns allowed without authorization. Returns must be sent freight prepaid, and may be subject to a 15% restocking charge. No returns will be accepted on merchandise that is removed from original packaging."
    ]
  ],
  [
    "Disclaimers and Liability Limitations",
    [
      "YOU USE THE SITE SOELY AT YOUR OWN RISK. THE SITE IS PROVIDED “AS IS”, AND DISCLAIMS ALL EXPRESS AND IMPLIED WARRANTIES AND REPRESENTAIONS, INCLUDING BUT NOT LIMITED TO ACCURACY, COMPLETENESS, IMPLIED WARRANTIES OF MERCHANTABILITY, QUIET ENJOYMENT, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT WE OR ITS LICENSORS BE LIABLE UNDER ANY THEORY FOR ANY DAMAGES RELATED TO YOUR USE OF OR INABILITY TO USE THE SITE INCLUDING WITHOUT LIMITATION DIRECT, INDIRECT, INCIDENTAL, SPECIAL, COMPENSATORY OR CONSEQUENTIAL DAMAGES, LOST PROFITS OR LOSS OF OR DAMAGE TO PROPERTY, EVEN IF WE HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. If you are dissatisfied with the Site or any of the Terms, your sole and exclusive remedy is to stop using the Site. Some states do not allow certain limitations on implied warranties or certain damages, so some of the above exclusions may not apply to you."
    ]
  ],
  [
    "Indemnification",
    [
      "You agree to defend, indemnify and hold harmless the company and it officers, directors, owners, agents, employees, affiliates, licensees and licensors from and against any and all claims, damages, costs and expenses, including reasonable attorneys’ fees, arising from or related to your use of the Site, and for your violation of any of the Terms."
    ]
  ],
  [
    "Termination",
    [
      "Your failure to comply with any of the Terms automatically revokes your authorization to use the Site and terminates any and all rights granted to you under the Terms. Various parts of these Terms will continue in force and effect upon termination of your rights, according to their nature, including restrictions, disclaimers, liability limitations and indemnification obligations. Upon termination, you must promptly destroy all Content and Software downloaded or obtained from this Site. We may change, suspend or discontinue or restrict any Site featured at any time without prior notice."
    ]
  ],
  [
    "Applicable Law and Dispute Resolution",
    [
      "The Terms will be construed according to the laws of Canada without regard to its conflicts of laws principles. Any dispute arising under or relating to the Site, Marketing Tools, Software or Terms shall be resolved mutually."
    ]
  ],
  [
    "Miscellaneous",
    [
      "If any provision or portion of the Terms is found to be void or unenforceable, that provision or portion will be enforced to the maximum extent allowed to affect the intent of the Terms, and the remainder of the Terms will remain in full force and effect. No waiver of any Terms shall be effective unless in writing and signed by both parties. No waiver of any past or present right arising from any breach of failure to perform shall be deemed to be a waiver of any future right arising under the Terms. The Terms are the entire agreement between you and the company relating to the Site. Any prior agreement between you and the company regarding the subject matter of the Terms is superseded and has no force or effect. All rights not expressly granted herein are reserved."
    ]
  ]
];
export default function Page() {
  return <div className="wrap util nar legal"><Crumbs items={[{ name: "Terms & Conditions" }]} /><h1>Terms & Conditions</h1>{sections.map(([h, ps]) => <section key={h}>{h && <h2>{h}</h2>}{ps.map((p) => <p key={p}>{p}</p>)}</section>)}</div>;
}
