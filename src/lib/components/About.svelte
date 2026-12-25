<script lang="ts">
	// What it is, why you'd use it, and when you wouldn't. The page adds the heading.
	import { about } from '#lib/about.ts';
</script>

<div class="about prose-bits">
	<p class="what">{@html about.what}</p>
	<div>
		<h3>Why you’d use it</h3>
		<ul>{#each about.why as item (item)}<li>{@html item}</li>{/each}</ul>
	</div>
	<div>
		<h3>When to pick something else</h3>
		<ul>{#each about.not as item (item)}<li>{@html item}</li>{/each}</ul>
	</div>
</div>
