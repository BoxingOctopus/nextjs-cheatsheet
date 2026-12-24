<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<header class="mx-auto max-w-[1320px] px-4 pt-14 pb-10 sm:px-6">
	<h1 class="text-[clamp(34px,5vw,56px)] leading-[1.02] font-semibold tracking-[-0.05em]">{title}</h1>
	<p class="prose-bits mt-4 max-w-[58ch] text-lg text-muted">{@render children()}</p>
</header>
