<script lang="ts">
	const layers = [
		{ name: 'proxy.ts', verdict: 'A nudge', why: 'Good for redirecting signed-out people quickly. Can be skipped.' },
		{ name: 'layout.tsx', verdict: 'Not here', why: "Doesn't re-run when you move between its pages." },
		{ name: 'page.tsx', verdict: 'Useful, not enough', why: "Hides the UI. Doesn't protect the actions on it." },
		{ name: "'use server'", verdict: 'Always', why: 'Every action is a public endpoint.' },
		{ name: 'data/*.ts', verdict: 'Always', why: 'Nothing reaches the database without passing this.' }
	];
</script>

<ol class="grid gap-1.5">
	{#each layers as l (l.name)}
		{@const strong = l.verdict === 'Always'}
		<li class="grid gap-x-4 gap-y-0.5 border px-4 py-2.5 sm:grid-cols-[120px_150px_minmax(0,1fr)] {strong ? 'border-fg bg-fg text-page' : 'border-rule'}">
			<code class="font-mono text-[13px] font-medium">{l.name}</code>
			<span class="font-medium">{l.verdict}</span>
			<span class={strong ? 'opacity-80' : 'text-muted'}>{l.why}</span>
		</li>
	{/each}
</ol>
