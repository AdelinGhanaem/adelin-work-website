# adelin-work-website

Astro static site for adelin.work. Content via Sveltia CMS (git-based), hosted on Cloudflare Pages.

## Commands

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs dist/
```

## Deploy on Cloudflare Pages

1. Workers & Pages > Create > Pages > Connect to Git, pick this repo (branch `main`).
2. Build command `npm run build`, output directory `dist`, environment variable `NODE_VERSION` = `22`.
3. Custom domains: add `adelin.work` (and `www`, redirected to the apex).
4. Contact form (`functions/api/contact.ts` runs as a Pages Function). Set in Pages > Settings:
   - Variables: `PUBLIC_TURNSTILE_SITE_KEY` (build-time), `CONTACT_TO`, `CONTACT_FROM`
   - Secrets: `TURNSTILE_SECRET`, `RESEND_API_KEY`
5. CMS login at `/admin`: deploy the `sveltia-cms-auth` Cloudflare Worker with a GitHub OAuth app,
   then set `base_url:` in `public/admin/config.yml` (still a placeholder).
6. Review each case study, remove anything identifying, then set `draft: false`.
