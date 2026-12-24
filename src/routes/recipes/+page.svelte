<script lang="ts">
	import sections from '../../content/recipes.md';
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Sheet from '#lib/components/Sheet.svelte';
</script>

<Seo title="Next.js recipes" description="Copyable Next.js 16 recipes: auth, validated forms, modals with URLs, webhooks, share images, languages, Docker and tests." />

<PageHead title="Recipes">Longer pieces to copy whole. Anything imported from <code>@/lib</code> is yours to write.</PageHead>

<Sheet {sections} placeholder="Filter: auth, modal, Docker…" />
