// Serves the repo's LICENSE-MIT, so the site links to it without needing GitHub.
import license from '../../../LICENSE-MIT?raw';

export const prerender = true;

export const GET = () => new Response(license, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
