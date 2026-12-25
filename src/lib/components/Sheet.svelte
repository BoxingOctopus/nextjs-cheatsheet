<!-- A page of the cheat sheet: filter, section list, and every section with its entries. -->
<script lang="ts">
	import { Button } from 'flowbite-svelte';
	import { about } from '#lib/about.ts';
	import { searchText, type Section } from '#lib/content.ts';
	import Diagram from '#lib/diagrams/Diagram.svelte';
	import About from './About.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import DataTable from './DataTable.svelte';
	import Note from './Note.svelte';
	import StateTag from './StateTag.svelte';
	import StickyBar from './StickyBar.svelte';

	let { sections, placeholder, home = false }: { sections: Section[]; placeholder: string; home?: boolean } = $props();

	let query = $state('');

	const index = $derived(new Map(sections.flatMap((s) => s.entries.map((e) => [e.id, searchText(s, e)] as const))));
	const words = $derived(query.toLowerCase().split(/\s+/).filter(Boolean));
	const shown = $derived(
		words.length === 0
			? sections
			: sections
					.map((s) => ({ ...s, entries: s.entries.filter((e) => words.every((w) => index.get(e.id)?.includes(w))) }))
					.filter((s) => s.entries.length > 0)
	);
	const count = $derived(shown.reduce((n, s) => n + s.entries.length, 0));
</script>

<StickyBar bind:query {placeholder} links={home && !words.length ? [{ id: 'what-and-why', title: 'What & Why' }, ...shown] : shown} count={`${count} ${count === 1 ? 'entry' : 'entries'}`} />

<div class="wrap">
	{#if home && !words.length}
		<section id="what-and-why" class="section" aria-labelledby="what-and-why-title">
			<h2 id="what-and-why-title">{about.title}</h2>
			<About />
		</section>
	{/if}
	{#each shown as s (s.id)}
		<section id={s.id} class="section" aria-labelledby="{s.id}-title">
			<h2 id="{s.id}-title">{s.title}</h2>
			<p class="prose-bits max-w-[64ch] text-muted">{@html s.intro}</p>

			{#each s.entries as entry (entry.id)}
				{const lead = $derived(entry.blocks.findIndex((b) => b.type !== 'text'))}
				<article id={entry.id} class="entry grid gap-x-8 gap-y-3 pt-5 lg:grid-cols-[232px_minmax(0,1fr)]">
					<div class="min-w-0">
						<h3 class="prose-bits">{@html entry.title}</h3>
						{#if entry.states.length}
							<div class="mt-2 flex flex-wrap gap-1.5">{#each entry.states as state (state)}<StateTag {state} />{/each}</div>
						{/if}
						{#each entry.blocks.slice(0, lead) as b, i (i)}
							{#if b.type === 'text'}<p class="prose-bits mt-1.5 max-w-[64ch] text-sm leading-relaxed text-muted">{@html b.html}</p>{/if}
						{/each}
					</div>
					<div class="grid min-w-0 content-start gap-3">
						{#each entry.blocks.slice(lead) as b, i (i)}
							{#if b.type === 'code'}<CodeBlock html={b.html} file={b.file} lang={b.lang} />
							{:else if b.type === 'table'}<DataTable head={b.head} rows={b.rows} />
							{:else if b.type === 'note'}<Note kind={b.kind} html={b.html} />
							{:else if b.type === 'diagram'}<Diagram name={b.name} />
							{:else}<p class="prose-bits max-w-[64ch] text-sm text-muted">{@html b.html}</p>{/if}
						{/each}
					</div>
				</article>
			{/each}
		</section>
	{:else}
		<div class="py-24 text-center">
			<p class="text-lg font-medium">Nothing here matches “{query}”.</p>
			<Button color="alternative" size="sm" class="mt-4" onclick={() => (query = '')}>Clear the filter</Button>
		</div>
	{/each}
</div>
