<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<header class="wrap pt-12 pb-8">
	<h1>{title}</h1>
	<p class="prose-bits mt-4 max-w-[58ch] text-lg text-muted">{@render children()}</p>
</header>
