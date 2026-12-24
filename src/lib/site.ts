export const siteName = 'use cheatsheet';
export const siteUrl = __SITE_URL__;
export const absolute = (path: string) => `${siteUrl}${path}`;
export const nextVersion = '16.5.3';

export const pages = [
	{ path: '/', label: 'Cheat Sheet' },
	{ path: '/caching', label: 'Caching' },
	{ path: '/recipes', label: 'Recipes' },
	{ path: '/upgrade', label: 'Upgrading' }
] as const;
