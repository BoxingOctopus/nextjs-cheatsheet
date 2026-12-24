<script lang="ts">
	import { Label, Range } from 'flowbite-svelte';

	// Uses the built-in 'hours' profile: revalidate 1 h, expire 1 day.
	// The slider's thirds are the three zones, so short times get as much room as long ones.
	let at = $state(48);
	const minutes = $derived(at < 33 ? (at / 33) * 59 : at < 67 ? 60 + ((at - 33) / 34) * (24 * 60 - 60) : 24 * 60 + ((at - 67) / 33) * 48 * 60);
	const zone = $derived(at < 33 ? 0 : at < 67 ? 1 : 2);
	const time = $derived(minutes < 60 ? `${Math.round(minutes)} min` : minutes < 48 * 60 ? `${Math.round(minutes / 60)} hours` : `${Math.round(minutes / 1440)} days`);

	const zones = [
		{ name: 'Fresh', what: 'Cached copy, straight away.' },
		{ name: 'Past revalidate', what: 'Old copy, straight away. A new one is made in the background.' },
		{ name: 'Past expire', what: 'The visitor waits while a new copy is made.' }
	];
</script>

<Label for="cache-age" class="text-sm font-normal text-fg dark:text-fg">
	With <code class="font-mono text-[13px]">cacheLife('hours')</code>, someone visits <b class="font-semibold tabular-nums">{time}</b> after the copy was made:
</Label>
<Range id="cache-age" min={0} max={100} bind:value={at} class="cache-range mt-4 w-full" aria-valuetext="{time}: {zones[zone].name}" />
<div class="mt-3 grid grid-cols-3 text-xs sm:text-[13px]">
	{#each zones as z, i (z.name)}
		<div class="border-t-4 pt-2 pr-2 {i === zone ? 'border-cached font-medium' : 'border-line text-muted'}">{z.name}</div>
	{/each}
</div>
<p class="mt-4 min-h-12 text-base" aria-live="polite">{zones[zone].what}</p>
<p class="text-[13px] text-muted">The third clock, <code class="font-mono">stale</code>, is how long the browser reuses its own copy without asking the server at all.</p>
