<script lang="ts">
	import Tree from './Tree.svelte';

	const rows = [
		{ depth: 0, name: 'app/' },
		{ depth: 1, name: 'layout.tsx', note: 'wraps every route', quiet: true },
		{ depth: 1, name: 'page.tsx', note: '/' },
		{ depth: 1, name: 'blog/' },
		{ depth: 2, name: 'page.tsx', note: '/blog' },
		{ depth: 2, name: '[slug]/page.tsx', note: '/blog/hello-world' },
		{ depth: 1, name: '(marketing)/' },
		{ depth: 2, name: 'about/page.tsx', note: '/about' },
		{ depth: 1, name: '_components/card.tsx', note: 'not a route', quiet: true },
		{ depth: 1, name: 'api/posts/route.ts', note: '/api/posts' }
	];
</script>

<Tree {rows} heads={['File', 'URL']} />
