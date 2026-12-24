<script lang="ts">
	import { Lightbulb, TriangleAlert } from '@lucide/svelte';

	let { kind, html }: { kind: 'tip' | 'warn'; html: string } = $props();
	const Icon = $derived(kind === 'warn' ? TriangleAlert : Lightbulb);
</script>

<div class="note {kind} prose-bits text-[15px]" role="note">
	<Icon size={18} aria-label={kind === 'warn' ? 'Watch out' : 'Tip'} />
	<p>{@html html}</p>
</div>
