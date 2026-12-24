<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Dropdown, DropdownItem, Footer, NavBrand, Navbar, ThemeProvider } from 'flowbite-svelte';
	import { Menu } from '@lucide/svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { theme } from '#lib/flowbite-theme.ts';
	import { nextVersion, pages } from '#lib/site.ts';

	let { children } = $props();
	let open = $state(false);
</script>

<ThemeProvider {theme}>
	<a href="#main" class="sr-only z-50 bg-fg px-4 py-2 text-page focus:not-sr-only focus:absolute">Skip to content</a>

	<Navbar fluid class="mx-auto max-w-[1320px] bg-transparent px-4 py-3 sm:px-6 dark:bg-transparent" navContainerClass="flex-nowrap">
		<NavBrand href={resolve('/')} class="gap-2.5">
			<img src="/favicon.svg" alt="" width="22" height="22" />
			<span class="font-mono text-sm font-medium text-fg">'use cheatsheet'</span>
		</NavBrand>
		<div class="flex items-center gap-1">
			<nav class="hidden items-center gap-1 md:flex" aria-label="Pages">
				{#each pages as p (p.path)}
					{const active = $derived(page.url.pathname === p.path)}
					<a href={resolve(p.path)} aria-current={active ? 'page' : undefined} class="rounded-md px-3 py-1.5 text-sm {active ? 'font-medium text-fg' : 'text-muted hover:text-fg'}">{p.label}</a>
				{/each}
			</nav>
			<ThemeToggle />
			<div class="md:hidden">
				<Button color="alternative" size="xs" class="size-9 border-0 bg-transparent p-0 text-fg dark:bg-transparent" aria-label="Pages" aria-expanded={open}><Menu size={18} aria-hidden="true" /></Button>
				<Dropdown bind:isOpen={open} simple placement="bottom-end" class="w-48">
					{#each pages as p (p.path)}
						<DropdownItem href={resolve(p.path)} class="text-fg dark:text-fg" onclick={() => (open = false)}>{p.label}</DropdownItem>
					{/each}
				</Dropdown>
			</div>
		</div>
	</Navbar>

	<main id="main">{@render children()}</main>

	<Footer class="rounded-none border-t border-line bg-transparent p-0 shadow-none md:p-0 dark:bg-transparent">
		<div class="prose-bits mx-auto grid max-w-[1320px] gap-2 px-4 py-8 text-[13px] text-muted sm:px-6">
			<div class="mb-2 flex flex-wrap items-center gap-x-4 gap-y-3">
				<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license" class="shrink-0"><img src="/cc-by-nc-sa.svg" alt="CC BY-NC-SA 4.0 license" width="88" height="31" /></a>
				<p>
					<a href="https://boxingoctop.us">A Boxing Octopus Creative Project</a>. Licensed under
					<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>.
					<a href="https://github.com/BoxingOctopus/nextjs-cheatsheet/blob/main/LICENSE-MIT">Code samples: MIT</a>.
				</p>
			</div>
			<p>Checked against Next.js {nextVersion}. The full story is in the <a href="https://nextjs.org/docs">official docs</a>.</p>
			<p>
				Next.js and related marks are trademarks of Vercel, Inc. or its affiliates in the US and other countries. This is an unofficial reference and isn't affiliated with
				or endorsed by Vercel, and neither license above covers their logo. And yes, it's built with SvelteKit.
			</p>
		</div>
	</Footer>
</ThemeProvider>
