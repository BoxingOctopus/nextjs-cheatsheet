<script lang="ts">
	import sections from '../../content/caching.md';
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Sheet from '#lib/components/Sheet.svelte';
</script>

<Seo title="Next.js caching" description="How caching works in Next.js 16 with Cache Components: use cache, cacheLife, tags, prefetch stages and ensureStatic." />

<PageHead title="Caching, without the headache">Nothing is cached until you say so. That one change makes the rest of this page short.</PageHead>

<Sheet {sections} placeholder="Filter: cacheLife, tag, prefetch…" />
