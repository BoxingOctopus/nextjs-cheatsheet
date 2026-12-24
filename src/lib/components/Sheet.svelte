<!-- A page of the cheat sheet: filter, section list, and every section with its entries. -->
<script lang="ts">
	import { Button, Input, Kbd } from 'flowbite-svelte';
	import { Search } from '@lucide/svelte';
	import { searchText, type Section } from '#lib/content.ts';
	import Diagram from '#lib/diagrams/Diagram.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import DataTable from './DataTable.svelte';
	import Note from './Note.svelte';
	import StateTag from './StateTag.svelte';

	let { sections, placeholder }: { sections: Section[]; placeholder: string } = $props();

	let query = $state('');
	let current = $state('');
	let input = $state<HTMLInputElement>();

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

	function onkeydown(e: KeyboardEvent) {
		const typing = e.target instanceof HTMLElement && e.target.matches('input, textarea, select');
		if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
			e.preventDefault();
			input?.focus();
		} else if (e.key === 'Escape' && e.target === input) {
			query = '';
			input?.blur();
		}
	}

	// Mark the section being read in the list.
	$effect(() => {
		void shown;
		const seen = new IntersectionObserver(
			(items) => {
				for (const item of items) if (item.isIntersecting) current = item.target.id;
			},
			{ rootMargin: '-20% 0px -70% 0px' }
		);
		document.querySelectorAll('[data-section]').forEach((el) => seen.observe(el));
		return () => seen.disconnect();
	});
</script>

<svelte:window {onkeydown} />

<div class="sticky top-0 z-20 border-y border-line bg-page/95 backdrop-blur">
	<div class="mx-auto max-w-[1320px] px-4 sm:px-6">
		<div class="flex items-center gap-4 py-2.5">
			<Input type="search" bind:elementRef={input} bind:value={query} {placeholder} aria-label="Filter this page" autocomplete="off" class="border-line bg-surface ps-9 text-[15px] text-fg placeholder:text-muted dark:border-line dark:bg-surface dark:text-fg" wrapperClass="min-w-0 flex-1">
				{#snippet left()}<Search size={15} class="text-muted" aria-hidden="true" />{/snippet}
				{#snippet right()}{#if !query}<Kbd class="hidden border-line bg-transparent px-1.5 py-0.5 text-xs text-muted sm:block dark:border-line dark:bg-transparent dark:text-muted">/</Kbd>{/if}{/snippet}
			</Input>
			<span class="shrink-0 font-mono text-xs text-muted tabular-nums" role="status">{count} {count === 1 ? 'entry' : 'entries'}</span>
		</div>
		<nav class="-mx-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 pb-2 lg:hidden" aria-label="Sections">
			{#each shown as s (s.id)}
				<a href="#{s.id}" class="shrink-0 rounded-full border border-line px-3 py-1 text-[13px]">{s.title}</a>
			{/each}
		</nav>
	</div>
</div>

<div class="mx-auto grid max-w-[1320px] px-4 sm:px-6 lg:grid-cols-[184px_minmax(0,1fr)] lg:gap-10">
	<nav class="sticky top-[62px] hidden max-h-[calc(100vh-62px)] self-start overflow-y-auto py-10 lg:block" aria-label="Sections">
		<ul class="border-l border-line text-sm">
			{#each shown as s (s.id)}
				<li>
					<a href="#{s.id}" aria-current={current === s.id ? 'true' : undefined} class="-ml-px block border-l py-1.5 pl-4 {current === s.id ? 'border-fg font-medium text-fg' : 'border-transparent text-muted hover:text-fg'}">{s.title}</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="min-w-0">
		{#each shown as s (s.id)}
			<section id={s.id} data-section class="border-b border-line py-12 last:border-b-0" aria-labelledby="{s.id}-title">
				<h2 id="{s.id}-title" class="text-[28px] leading-tight font-semibold tracking-[-0.035em]">{s.title}</h2>
				<p class="prose-bits mt-2 max-w-[64ch] text-muted">{@html s.intro}</p>

				{#each s.entries as entry (entry.id)}
					{const lead = $derived(entry.blocks.findIndex((b) => b.type !== 'text'))}
					<article id={entry.id} class="mt-9 grid gap-x-8 gap-y-3 xl:grid-cols-[232px_minmax(0,1fr)]">
						<div class="min-w-0">
							<h3 class="prose-bits text-[15px] font-semibold tracking-[-0.01em]">{@html entry.title}</h3>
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
</div>
