import { absolute, siteUrl } from '#lib/site.ts';

export const prerender = true;

export const GET = () =>
	new Response(['User-agent: *', 'Allow: /', ...(siteUrl ? [`Sitemap: ${absolute('/sitemap.xml')}`] : []), ''].join('\n'), {
		headers: { 'content-type': 'text/plain' }
	});
