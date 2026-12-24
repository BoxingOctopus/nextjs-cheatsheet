<script lang="ts">
	const steps = [
		{ side: 'browser', text: 'The form is submitted', code: '<form action>' },
		{ side: 'server', text: 'Your function runs with the form data', code: 'POST' },
		{ side: 'server', text: 'Check who it is, validate, write', code: 'auth()' },
		{ side: 'server', text: 'Expire what changed', code: 'updateTag()' },
		{ side: 'browser', text: 'New data and new UI arrive in the same response', code: 'one round trip' }
	];
</script>

<div class="grid grid-cols-2 gap-x-3 pb-3 text-xs font-medium text-muted sm:gap-x-8"><span>Browser</span><span>Server</span></div>
<ol class="grid gap-2">
	{#each steps as step, i (i)}
		<li class="grid grid-cols-2 gap-x-3 sm:gap-x-8">
			<div class="border-l-2 border-fg bg-page px-3 py-2 {step.side === 'server' ? 'col-start-2' : ''}">
				<code class="font-mono text-xs text-muted">{step.code}</code>
				<p class="text-[13.5px]">{step.text}</p>
			</div>
		</li>
	{/each}
</ol>
