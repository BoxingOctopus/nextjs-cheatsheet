<script lang="ts">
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

<figure class="card">
	<figcaption class="card-head">
		<span class="file">{file || (lang === 'bash' ? 'Terminal' : lang)}</span>
		<button type="button" class="copy" onclick={copy} aria-label={copied ? 'Copied' : `Copy ${file || 'command'}`}>
			{#if copied}<Check size={15} aria-hidden="true" /> Copied{:else}<Copy size={15} aria-hidden="true" /> Copy{/if}
		</button>
	</figcaption>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (wide code scrolls, so keyboards need to reach it) -->
	<pre bind:this={pre} class="code" tabindex="0">{@html html}</pre>
</figure>
