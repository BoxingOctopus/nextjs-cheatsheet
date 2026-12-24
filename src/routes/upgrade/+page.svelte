<script lang="ts">
	import sections from '../../content/upgrade.md';
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Sheet from '#lib/components/Sheet.svelte';
</script>

<Seo title="Upgrading Next.js" description="Move to Next.js 16: supported versions, breaking changes, Pages Router to App Router, and turning on Cache Components." />

<PageHead title="Upgrading">What changed, what breaks and what to run, whether you're on 15 or still on the Pages Router.</PageHead>

<Sheet {sections} placeholder="Filter: middleware, webpack…" />
