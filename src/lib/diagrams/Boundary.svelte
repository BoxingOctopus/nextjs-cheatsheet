<script lang="ts">
	type Node = { x: number; y: number; name: string; note: string; client?: boolean };
	const W = 156, H = 52;
	const nodes: Node[] = [
		{ x: 242, y: 8, name: '<Page>', note: 'server' },
		{ x: 20, y: 112, name: '<Article>', note: 'server' },
		{ x: 242, y: 112, name: '<LikeButton>', note: "'use client'", client: true },
		{ x: 464, y: 112, name: '<Modal>', note: "'use client'", client: true },
		{ x: 242, y: 232, name: '<HeartIcon>', note: 'imported, so client', client: true },
		{ x: 464, y: 232, name: '<Cart>', note: 'children, so server' }
	];
	const edges = [[0, 1], [0, 2], [0, 3], [2, 4], [3, 5]];
	const mid = (n: Node) => n.x + W / 2;
</script>

<div class="overflow-x-auto">
	<svg viewBox="0 0 640 296" class="w-full min-w-[560px]" role="img" aria-label="A server page renders an article on the server and two client components. An icon imported by a client component becomes client code. A cart passed to a client modal as children stays on the server.">
		{#each edges as [a, b] (`${a}-${b}`)}
			{@const from = nodes[a]}{@const to = nodes[b]}
			{@const bend = (from.y + H + to.y) / 2}
			<path d="M{mid(from)} {from.y + H}V{bend}H{mid(to)}V{to.y}" fill="none" stroke="var(--muted)" stroke-dasharray={b === 5 ? '4 4' : undefined} />
		{/each}
		<text x="550" y="203" font-size="12" fill="var(--muted)">children</text>
		<text x="328" y="203" font-size="12" fill="var(--muted)">import</text>
		{#each nodes as n (n.name)}
			<rect x={n.x} y={n.y} width={W} height={H} rx="6" fill={n.client ? 'var(--fg)' : 'var(--surface)'} stroke="var(--fg)" />
			<text x={mid(n)} y={n.y + 22} text-anchor="middle" font-size="13" font-weight="600" font-family="var(--font-mono)" fill={n.client ? 'var(--page)' : 'var(--fg)'}>{n.name}</text>
			<text x={mid(n)} y={n.y + 40} text-anchor="middle" font-size="12" fill={n.client ? 'var(--page)' : 'var(--muted)'}>{n.note}</text>
		{/each}
	</svg>
</div>
<p class="mt-3 text-[13px] text-muted">Filled boxes ship JavaScript to the browser. Outlined ones don't.</p>
