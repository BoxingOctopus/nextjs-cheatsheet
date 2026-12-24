<script lang="ts">
	const stops = [
		{ v: '15', when: 'Oct 2024', what: 'Async params' },
		{ v: '16', when: 'Oct 2025', what: "'use cache', Turbopack by default" },
		{ v: '16.3', when: 'Aug 2026', what: 'Partial Prefetching' },
		{ v: '16.5', when: 'Dec 2026', what: 'You should be here', now: true },
		{ v: '17', when: 'Early 2027', what: 'webpack leaves', later: true }
	];
</script>

<ol class="grid gap-x-3 gap-y-4 sm:grid-cols-5">
	{#each stops as s (s.v)}
		<li class="border-t-4 pt-3 {s.now ? 'border-fg' : s.later ? 'border-dashed border-line' : 'border-line'}">
			<p class="text-xl font-semibold tracking-tight">{s.v}</p>
			<p class="text-xs text-muted">{s.when}</p>
			<p class="mt-1 text-[13px]">{s.what}</p>
		</li>
	{/each}
</ol>
