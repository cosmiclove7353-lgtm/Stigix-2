# Deployment guide

Nothing is deployed. Release only after STIGIX approves the content list below.

## Before release
- [ ] Confirm which terms and privacy versions are in force
- [ ] Approve campaign lines, process steps and customization wording
- [ ] Replace the placeholder photographs
- [ ] Accept the demonstration 3D models, or supply final ones
- [ ] Choose where requests go (`ENQUIRY_WEBHOOK_URL`)
- [ ] Back up the live WordPress site and database

## API
1. `pip install -r api/requirements.txt` and a PostgreSQL driver if you use PostgreSQL
2. Set `SECRET_KEY`, `DATABASE_URL`, `ALLOWED_ORIGINS`, `UPLOAD_DIR`, `ENQUIRY_WEBHOOK_URL`
3. `flask db upgrade && flask seed`
4. `gunicorn -b 127.0.0.1:5005 "app:create_app()"` (keep the brackets: the folder and the file are both called app)

Keep it private behind the site. Keep uploads out of public folders and in your backups.

## Site
```
# in the project folder, with API_URL and NEXT_PUBLIC_SITE_URL set
npm run build
npm --prefix web start
```
Both values are fixed at build time. Any Node 22 host works. Put HTTPS and compression in front, and open each page type once after release so images are prepared.

### Vercel

Set the Vercel project's **Root Directory** to `web` and leave **Output Directory** unset.
The Next.js output is managed by Vercel automatically; do not set it to `public`, `out`, or
another custom directory for this deployment.

## Going live
1. Release on a staging address. Run the browser tests with `STIGIX_URL` set to it.
2. Lower the DNS lifetime a day ahead, then switch.
3. Check the home page, a product, its 3D view, and one real quote request from start to finish.
4. Going back: point DNS to WordPress again. Keep it running for at least a month.

## Needs your accounts
Hosting, domain and DNS, database, webhook or email service, and analytics if wanted. Prices and payment are not part of this site.
