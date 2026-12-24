<!-- The hero: one page loading, with and without a static shell. Timings are made up. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Button, ButtonGroup } from 'flowbite-svelte';
	import { RotateCcw } from '@lucide/svelte';

	const END = 1600;
	let shell = $state(true);
	let t = $state(END); // starts finished, so the picture is complete without JavaScript
	let frame = 0;

	const parts = $derived([
		{ id: 'static', label: 'Static', what: 'Header and layout', at: shell ? 80 : 1400 },
		{ id: 'cached', label: 'Cached', what: "Products, 'use cache'", at: shell ? 80 : 1400 },
		{ id: 'dynamic', label: 'Dynamic', what: 'Cart, in <Suspense>', at: 1400 }
	]);
	const ready = $derived(parts.map((p) => t >= p.at));

	function play(withShell = shell) {
		shell = withShell;
		cancelAnimationFrame(frame);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			t = END;
			return;
		}
		const start = performance.now();
		const tick = (now: number) => {
			t = Math.min(END, Math.max(0, (now - start) * 0.7)); // a little slower than life
			if (t < END) frame = requestAnimationFrame(tick);
		};
		t = 0;
		frame = requestAnimationFrame(tick);
	}

	onMount(() => {
		play();
		return () => cancelAnimationFrame(frame);
	});
</script>

<figure class="framed bg-surface" aria-label="Demo: a shop page loading. With a static shell, the header and products show at once and only the cart waits. Without one, the whole page waits for the cart.">
	<div class="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
		<ButtonGroup size="sm">
			<Button size="xs" color={shell ? 'primary' : 'alternative'} class={shell ? 'bg-fg text-page dark:bg-fg dark:text-page' : ''} aria-pressed={shell} onclick={() => play(true)}>With a shell</Button>
			<Button size="xs" color={shell ? 'alternative' : 'primary'} class={shell ? '' : 'bg-fg text-page dark:bg-fg dark:text-page'} aria-pressed={!shell} onclick={() => play(false)}>Without</Button>
		</ButtonGroup>
		<Button size="xs" color="alternative" class="gap-1.5" onclick={() => play()}><RotateCcw size={13} aria-hidden="true" /> Replay</Button>
	</div>

	<div class="grid h-60 grid-cols-[1fr_116px] grid-rows-[44px_1fr] gap-2.5 p-3 sm:grid-cols-[1fr_150px]" aria-hidden="true">
		<div class="slot col-span-2 flex items-center justify-between px-3 {ready[0] ? 'is-static' : 'empty'}">
			{#if ready[0]}<b class="text-sm font-semibold text-fg">Hat Shop</b><span class="flex gap-3 text-xs text-fg"><span>New</span><span>Sale</span><span>Help</span></span>{/if}
		</div>
		<div class="slot grid grid-cols-3 content-center gap-2.5 p-3 {ready[1] ? 'is-cached' : 'empty'}">
			{#if ready[1]}
				{#each ['Bucket', 'Beret', 'Fedora'] as hat (hat)}
					<div><div class="h-20 bg-cached/20"></div><p class="mt-1.5 text-xs text-fg">{hat}</p></div>
				{/each}
			{/if}
		</div>
		<div class="slot p-3 text-xs {ready[2] ? 'is-dynamic' : ready[0] ? 'waiting' : 'empty'}">
			{#if ready[2]}<b class="text-sm font-semibold">Your cart</b><p class="mt-2 text-fg">1 × Beret</p><p class="text-fg">2 × Fedora</p>
			{:else if ready[0]}<span class="text-muted">Loading cart…</span>{/if}
		</div>
	</div>

	<div class="grid gap-1.5 border-t border-line p-3 text-[13px]" aria-hidden="true">
		{#each parts as p (p.id)}
			<div class="grid grid-cols-[62px_1fr] items-center gap-3 sm:grid-cols-[62px_160px_1fr]">
				<span class="font-medium" style:color="var(--{p.id})">{p.label}</span>
				<span class="hidden text-muted sm:block">{p.what}</span>
				<span class="relative h-1.5 overflow-hidden bg-line">
					<span class="absolute inset-y-0 left-0" style:background="var(--{p.id})" style:width="{(Math.min(t, p.at) / END) * 100}%"></span>
				</span>
			</div>
		{/each}
	</div>
</figure>

<style>
	.slot { min-width: 0; overflow: hidden; }
	.empty { border: 1px solid transparent; }
	.waiting { border: 1px dashed var(--line); }
</style>
