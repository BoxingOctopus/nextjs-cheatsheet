<script lang="ts">
	import { Table, TableBody, TableBodyCell, TableBodyRow, TableHead, TableHeadCell } from 'flowbite-svelte';

	let { head, rows }: { head: string[]; rows: string[][] } = $props();
</script>

<div class="prose-bits min-w-0 overflow-hidden rounded-lg border border-line bg-surface">
	<Table>
		<TableHead class="border-b border-line">
			{#each head as cell, i (i)}<TableHeadCell>{@html cell}</TableHeadCell>{/each}
		</TableHead>
		<TableBody>
			{#each rows as row, r (r)}
				<TableBodyRow class="border-line bg-transparent last:border-b-0 dark:border-line dark:bg-transparent">
					{#each row as cell, i (i)}<TableBodyCell class={head.length > 3 ? 'min-w-28' : 'min-w-32'}>{@html cell}</TableBodyCell>{/each}
				</TableBodyRow>
			{/each}
		</TableBody>
	</Table>
</div>
