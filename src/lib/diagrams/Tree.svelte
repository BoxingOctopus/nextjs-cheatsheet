<!-- A file tree with a note beside each row. -->
<script lang="ts">
	type Row = { depth: number; name: string; note?: string; quiet?: boolean };
	let { rows, heads }: { rows: Row[]; heads: [string, string] } = $props();
</script>

<div class="overflow-x-auto">
	<table class="w-full font-mono text-[13px]">
		<thead class="font-sans text-xs text-muted"><tr><th class="pb-2 text-left font-medium">{heads[0]}</th><th class="pb-2 text-left font-medium">{heads[1]}</th></tr></thead>
		<tbody>
			{#each rows as row, i (i)}
				<tr>
					<td class="pr-4 whitespace-nowrap sm:pr-6">
						<span class="flex items-center">
							{#each { length: row.depth } as _, d (d)}<span class="shrink-0 mr-2.5 ml-1.5 inline-block h-8 w-px bg-line" aria-hidden="true"></span>{/each}
							<span class={row.name.endsWith('/') ? 'text-muted' : 'font-medium'}>{row.name}</span>
						</span>
					</td>
					<td class="{row.quiet ? 'font-sans text-muted' : ''}">{row.note ?? ''}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
