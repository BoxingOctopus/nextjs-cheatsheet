<script lang="ts">
	const ways = [
		{ api: "updateTag('posts')", when: 'The person who made the change must see it', next: 'Waits for fresh data', where: 'Server Actions' },
		{ api: "revalidateTag('posts', 'max')", when: 'A short delay is fine', next: 'Old copy now, fresh one soon', where: 'Actions and Route Handlers' },
		{ api: "revalidatePath('/blog')", when: "You know the page but not the tags", next: 'Fresh data for that path', where: 'Actions and Route Handlers' },
		{ api: 'refresh()', when: 'Only uncached data changed', next: 'Current page re-renders, caches stay', where: 'Server Actions' }
	];
</script>

<dl class="grid gap-px border border-rule bg-rule sm:grid-cols-2">
	{#each ways as w (w.api)}
		<div class="bg-surface p-4">
			<dt><code class="font-mono text-[13px] font-semibold">{w.api}</code></dt>
			<dd class="mt-2 font-medium">{w.when}</dd>
			<dd class="mt-1 text-[13px] text-muted">{w.next}. {w.where}.</dd>
		</div>
	{/each}
</dl>
