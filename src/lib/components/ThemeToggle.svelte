<script lang="ts">
	import { Button } from 'flowbite-svelte';
	import { Moon, Sun } from '@lucide/svelte';

	function toggle() {
		const dark = document.documentElement.classList.toggle('dark');
		try {
			localStorage.setItem('theme', dark ? 'dark' : 'light');
		} catch {
			// Storage blocked: the toggle still works for this visit.
		}
	}
</script>

<!-- Both icons render and CSS picks one, so it's right before hydration. -->
<Button color="alternative" size="xs" class="size-9 border-0 bg-transparent p-0 text-fg dark:bg-transparent" onclick={toggle} aria-label="Switch between light and dark" title="Light / dark">
	<Sun size={16} class="hidden dark:block" aria-hidden="true" />
	<Moon size={16} class="dark:hidden" aria-hidden="true" />
</Button>
