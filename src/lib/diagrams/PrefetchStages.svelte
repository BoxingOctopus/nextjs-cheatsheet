<script lang="ts">
	const stages = [
		{ name: 'Shell', link: '<Link href="…">', loads: 'Layout, headings and fallbacks that are the same for every URL', gate: 'await prefetch()' },
		{ name: 'Prefetch', link: '<Link href="…" prefetch>', loads: 'Static and cached content for this exact URL', gate: 'await navigation()' },
		{ name: 'Navigation', link: 'the click', loads: 'Everything else, streamed in', gate: '' }
	];
</script>

<ol class="grid gap-3 md:grid-cols-3 md:gap-0">
	{#each stages as s, i (s.name)}
		<li class="relative border border-line p-4 md:not-first:border-l-0" style:background="color-mix(in srgb, var(--fg) {i * 4}%, var(--surface))">
			<p class="font-semibold">{i + 1}. {s.name}</p>
			<code class="mt-1 block font-mono text-xs text-muted">{s.link}</code>
			<p class="mt-3 text-[13.5px]">{s.loads}</p>
			{#if s.gate}<p class="mt-3 text-[13px] text-muted">Skip to the next stage with <code class="font-mono text-fg">{s.gate}</code></p>{/if}
		</li>
	{/each}
</ol>
