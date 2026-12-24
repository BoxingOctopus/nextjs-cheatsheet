<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { ThemeProvider } from 'flowbite-svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { theme } from '#lib/flowbite-theme.ts';
	import { nextVersion, pages } from '#lib/site.ts';

	let { children } = $props();

	const links = pages.slice(1).map((p) => ({ href: resolve(p.path), label: p.label }));
</script>

<ThemeProvider {theme}>
	<div class="site">
		<a class="skip-link" href="#main">Skip to content</a>

		<SiteHeader name="'use cheatsheet'" {links}>
			{#snippet mark()}<img src="/favicon.svg" alt="" width="26" height="26" />{/snippet}
		</SiteHeader>

		<main id="main">{@render children()}</main>

		<footer class="site-footer">
			<div class="wrap">
				<div>
					<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener">
						<img src="/cc-by-nc-sa.svg" alt="CC BY-NC-SA 4.0" width="100" height="35" />
					</a>
					<p>
						<a href="https://boxingoctop.us" target="_blank" rel="noopener">A Boxing Octopus Creative Project</a>.
						Licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a>, except for the Next.js logo.
						Code samples: <a href="/LICENSE-MIT.txt" target="_blank" rel="noopener">MIT</a>.
					</p>
				</div>
				<p class="trademark">
					Unofficial, and not affiliated with or endorsed by Vercel. Next.js and related marks are trademarks of Vercel, Inc. or its affiliates in the US and other countries.
					Checked against Next.js {nextVersion}. The full story is in the <a href="https://nextjs.org/docs" target="_blank" rel="noopener">official docs</a>. And yes, it's built with SvelteKit.
				</p>
			</div>
		</footer>
	</div>
</ThemeProvider>
