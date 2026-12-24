<script lang="ts">
	import { Alert } from 'flowbite-svelte';
	import { Lightbulb, TriangleAlert } from '@lucide/svelte';

	let { kind, html }: { kind: 'tip' | 'warn'; html: string } = $props();
	const Icon = $derived(kind === 'warn' ? TriangleAlert : Lightbulb);
</script>

<!-- role="note": Flowbite's default "alert" would be announced by screen readers on load. -->
<Alert color="gray" role="note" class="prose-bits items-start rounded-lg border border-line bg-surface p-3.5 text-sm text-fg dark:bg-surface dark:text-fg">
	{#snippet icon()}<Icon size={16} class="mt-0.5 shrink-0" aria-label={kind === 'warn' ? 'Watch out' : 'Tip'} />{/snippet}
	<p>{@html html}</p>
</Alert>
