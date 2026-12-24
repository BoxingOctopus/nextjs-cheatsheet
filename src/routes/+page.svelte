<script lang="ts">
	import sections from '../content/cheatsheet.md';
	import Seo from '#lib/components/Seo.svelte';
	import Sheet from '#lib/components/Sheet.svelte';
	import ShellDemo from '#lib/diagrams/ShellDemo.svelte';
</script>

<Seo title="Next.js cheat sheet" description="An unofficial Next.js 16 cheat sheet: routing, Server Components, Server Actions, caching and metadata, with code you can copy." />

<header class="mx-auto grid max-w-[1320px] items-center gap-x-14 gap-y-10 px-4 pt-12 pb-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
	<div>
		<p class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
			An unofficial cheat sheet for
			<img src="/nextjs-logotype.svg" alt="Next.js" width="89" height="18" class="dark:invert" />
		</p>
		<h1 class="mt-5 font-mono text-[clamp(38px,7.4vw,76px)] leading-[0.95] font-medium tracking-[-0.075em]"><span class="text-cached">'</span>use<br />cheatsheet<span class="text-cached">'</span></h1>
		<p class="mt-6 max-w-[46ch] text-lg text-muted">
			The parts of Next.js 16 you keep looking up, with code that type-checks. App Router, Cache Components, Turbopack.
		</p>
	</div>
	<ShellDemo />
</header>

<Sheet {sections} placeholder="Filter: redirect, cookies, Image…" />
