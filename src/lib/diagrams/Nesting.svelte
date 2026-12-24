<script lang="ts">
	const layers = [
		['layout.tsx', 'stays mounted'],
		['template.tsx', 'remounts on navigation'],
		['error.tsx', 'error boundary'],
		['loading.tsx', 'Suspense boundary'],
		['not-found.tsx', '404 boundary']
	];
</script>

{#snippet layer(i: number)}
	{#if i < layers.length}
		<div class="border border-line p-2 sm:p-3">
			<div class="flex flex-wrap justify-between gap-x-4 pb-2 text-[13px]"><code class="font-mono font-medium">{layers[i][0]}</code><span class="text-muted">{layers[i][1]}</span></div>
			{@render layer(i + 1)}
		</div>
	{:else}
		<div class="bg-fg px-3 py-3 text-[13px] text-page"><code class="font-mono font-medium">page.tsx</code> or the next folder's layout, and round again</div>
	{/if}
{/snippet}

{@render layer(0)}
