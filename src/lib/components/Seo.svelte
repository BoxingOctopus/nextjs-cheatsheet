<script lang="ts">
	import { page } from '$app/state';
	import { absolute, siteName, siteUrl } from '#lib/site.ts';

	let { title, description }: { title: string; description: string } = $props();
	const full = $derived(`${title} | '${siteName}'`);
</script>

<svelte:head>
	<title>{full}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={absolute('/og.png')} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="'use cheatsheet', an unofficial Next.js cheat sheet" />
	<meta name="twitter:card" content="summary_large_image" />
	{#if siteUrl}
		<link rel="canonical" href={absolute(page.url.pathname)} />
		<meta property="og:url" content={absolute(page.url.pathname)} />
	{/if}
</svelte:head>
