<script lang="ts">
	// Search and section links, stuck to the top of the page. Publishes its height as --sticky-h so section anchors land below it.
	import FilterInput from './FilterInput.svelte';

	interface Props {
		query?: string;
		placeholder: string;
		count: string;
		links: { id: string; title: string }[];
	}
	let { query = $bindable(''), placeholder, count, links }: Props = $props();
	let height = $state(0);

	// No cleanup: on client-side navigation the next page's bar sets it before this one is destroyed.
	$effect(() => {
		if (height) document.documentElement.style.setProperty('--sticky-h', `${height}px`);
	});
</script>

<div class="sticky-bar" bind:clientHeight={height}>
	<div class="wrap">
		<FilterInput bind:value={query} {placeholder} label="Filter this page" {count} />
		<nav class="chips" aria-label="Sections">
			{#each links as { id, title } (id)}
				<a href="#{id}">{title}</a>
			{/each}
		</nav>
	</div>
</div>
