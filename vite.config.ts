import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { content } from './content-plugin.ts';

// Absolute origin for canonical URLs, share tags and the sitemap. SITE_URL pins a custom domain;
// on Vercel it falls back to the production domain.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = (process.env.SITE_URL || (host ? `https://${host}` : '')).replace(/\/+$/, '');

export default defineConfig({
	define: { __SITE_URL__: JSON.stringify(siteUrl) },
	// adapter-static detects Vercel at build time and writes to .vercel/output
	plugins: [content(), tailwindcss(), sveltekit({ adapter: adapter() })]
});
