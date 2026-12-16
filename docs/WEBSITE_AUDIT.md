# Live site audit

Subject: https://stigix.net/ (WooCommerce), read through its public pages. Nothing on the live site was changed.

| Found | What the rebuild does |
|--|--|
| 107 products in 7 categories and 22 sub-categories, no prices, enquiry only | All kept, same slugs. Buying stays a quote request |
| Addresses `/product/…`, `/product-category/…` | Kept exactly, with redirects for old page addresses |
| Product images are flat drawings on white | Cut out, cleaned and reused; also the source of the 3D models |
| Names such as "Win Jacket" | Shown as "Wind Jacket", addresses unchanged |
| Two versions of the legal pages (`/terms`, `/privacy` and the footer-linked ones) | Footer-linked versions kept word for word, typos included; the others redirect. **STIGIX should confirm which version is in force** |
| No named fabric, weight or care data per product | Not invented. Pages say these are agreed with the quote |
| Contact details, email and phone | Kept |

Limits: one public data query was refused by the site's firewall and was not repeated, so product details come from the public pages and feeds. Orders, customers and the admin area were not seen.
