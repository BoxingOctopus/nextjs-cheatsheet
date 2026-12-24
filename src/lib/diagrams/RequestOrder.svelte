<script lang="ts">
	const steps = [
		['headers', 'next.config'],
		['redirects', 'next.config'],
		['Proxy', 'proxy.ts'],
		['beforeFiles rewrites', 'next.config'],
		['Files and fixed routes', 'public/, app/'],
		['afterFiles rewrites', 'next.config'],
		['Dynamic routes', '[slug]'],
		['fallback rewrites', 'next.config']
	];
</script>

<ol class="grid grid-cols-2 gap-px overflow-hidden border border-rule bg-rule sm:grid-cols-4">
	{#each steps as [name, where], i (name)}
		<li class="p-3 {name === 'Proxy' ? 'bg-fg text-page' : 'bg-surface'}">
			<span class="font-mono text-xs opacity-65">{i + 1}</span>
			<p class="mt-1 text-[13.5px] leading-snug font-medium">{name}</p>
			<code class="font-mono text-xs opacity-75">{where}</code>
		</li>
	{/each}
</ol>
<p class="mt-3 text-[13px] text-muted">Read across, then down. Headers are added and the request carries on. After that, the first step to answer wins.</p>
