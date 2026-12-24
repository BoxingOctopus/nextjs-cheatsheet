<script lang="ts">
	import { Badge } from 'flowbite-svelte';
	import type { RenderState } from '#lib/content.ts';

	let { state }: { state: RenderState } = $props();
	const label = { static: 'Static', cached: 'Cached', dynamic: 'Dynamic' };
</script>

<Badge class="is-{state} rounded px-1.5 py-px font-mono text-[11px] font-medium">{label[state]}</Badge>
