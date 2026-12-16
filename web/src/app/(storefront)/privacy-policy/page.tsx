import { Crumbs } from "@/components/ui/Breadcrumbs";
import { page } from "@/lib/metadata";

export const metadata = page("/privacy-policy/", "Privacy Policy", "How STIGIX collects, uses and protects personal information.");
// Wording is kept exactly as published on the live site. Legal changes need STIGIX approval.
const sections: [string, string[]][] = [
  [
    "",
    [
      "The Company respects your privacy and understands the importance of protecting the privacy of its customers, employees and visitors to this website (the “Site”). This privacy policy discloses our Company’s practices relating to collection, use and disclosure of information that you may provide to the Company."
    ]
  ],
  [
    "Consent",
    [
      "By using this site, you agree with and accept the terms of this Privacy Policy. Whenever you submit personal information through this site, you consent to the collection, disclosure, use and retention of that information in accordance to Privacy Policy."
    ]
  ],
  [
    "Collection of Information",
    [
      "We take great care to safeguard the information you provide to us. Our website does not automatically collect any information of a personal nature. However later, users who sign up for our newsletter, or purchase from our site, or communicate through our site will be required to provide personal information. This includes name, postal address, phone number, email address, credit card information or any other personally identifiable information from users."
    ]
  ],
  [
    "Cookies",
    [
      "Like many other websites, our website uses technology called “cookies”. Cookies are small pieces of information stored by your browser on your computer and not on our site. To take advantage of all of the features of this site, cookies must be enabled. We use cookies to store non-personal information and to enhance user’s experience as they browse our website."
    ]
  ],
  [
    "Use and Retention of Information",
    [
      "Except as otherwise stated at the time of collection, the Company may use user’s information for improving the content of its site, customizing the site, communicating information to its users, or for marketing and research purposes. The Company never sell or licensed the personal information it collected to a third party."
    ]
  ],
  [
    "Links to Other Sites",
    [
      "Our site may contain links to other external sites. The Company is not responsible for the privacy practices or content of such websites. Whenever the users opt in to receive future communications from a third party, the information will be subject to the third party privacy policy. If users later decide not to allow the third party to use their personal information, users will need to contact the third party directly."
    ]
  ]
];
export default function Page() {
  return <div className="wrap util nar legal"><Crumbs items={[{ name: "Privacy Policy" }]} /><h1>Privacy Policy</h1>{sections.map(([h, ps]) => <section key={h}>{h && <h2>{h}</h2>}{ps.map((p) => <p key={p}>{p}</p>)}</section>)}</div>;
}
