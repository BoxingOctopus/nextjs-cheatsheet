<script lang="ts">
	import Tree from './Tree.svelte';

	const rows = [
		{ depth: 0, name: 'app/' },
		{ depth: 1, name: 'layout.tsx', note: 'renders children and modal', quiet: true },
		{ depth: 1, name: 'page.tsx', note: 'the feed', quiet: true },
		{ depth: 1, name: '@modal/' },
		{ depth: 2, name: 'default.tsx', note: 'nothing, until a photo is clicked', quiet: true },
		{ depth: 2, name: '(.)photo/[id]/page.tsx', note: 'clicked from the feed: opens as a modal', quiet: true },
		{ depth: 1, name: 'photo/[id]/page.tsx', note: 'refreshed or shared: opens as a page', quiet: true }
	];
</script>

<Tree {rows} heads={['File', 'What it does']} />
