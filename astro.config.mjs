import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Production domain, served by Cloudflare Pages.
export default defineConfig({
  site: 'https://adelin.work',
  integrations: [sitemap()],
});
