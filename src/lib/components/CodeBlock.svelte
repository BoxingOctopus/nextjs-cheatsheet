<script lang="ts">
	import { Button } from 'flowbite-svelte';
	import { Check, Copy } from '@lucide/svelte';

	let { html, file, lang }: { html: string; file: string; lang: string } = $props();
	let pre = $state<HTMLPreElement>();
	let copied = $state(false);

	async function copy() {
		if (!pre) return;
		try {
			await navigator.clipboard.writeText(pre.innerText.trimEnd());
			copied = true;
			setTimeout(() => (copied = false), 1400);
		} catch {
			// Clipboard blocked: select the code so it can be copied by hand.
			getSelection()?.selectAllChildren(pre);
		}
	}
</script>

<figure class="min-w-0 overflow-hidden rounded-lg border border-line bg-surface">
	<figcaption class="flex h-9 items-center justify-between gap-3 border-b border-line pr-1 pl-3.5">
		<span class="truncate font-mono text-xs text-muted">{file || (lang === 'bash' ? 'Terminal' : lang)}</span>
		<Button color="alternative" size="xs" class="h-7 shrink-0 gap-1.5 border-0 bg-transparent px-2 py-0 text-xs font-normal text-muted dark:bg-transparent" onclick={copy} aria-label={copied ? 'Copied' : `Copy ${file || 'command'}`}>
			{#if copied}<Check size={13} aria-hidden="true" /> Copied{:else}<Copy size={13} aria-hidden="true" /> Copy{/if}
		</Button>
	</figcaption>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (wide code scrolls, so keyboards need to reach it) -->
	<pre bind:this={pre} class="code overflow-x-auto px-3.5 py-3" tabindex="0">{@html html}</pre>
</figure>
