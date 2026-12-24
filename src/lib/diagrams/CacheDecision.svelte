<div class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-8">
	<div class="self-center border border-fg px-4 py-3 font-medium">Does it wait for data, or for the visitor?</div>
	<div class="is-static px-4 py-3"><b class="font-medium">No: static.</b> <span class="text-fg">Nothing to do. It's in the shell.</span></div>

	<div class="self-center border border-fg px-4 py-3 font-medium sm:ml-6">Yes. Can visitors share the answer for a while?</div>
	<div class="is-cached px-4 py-3"><b class="font-medium">Yes: cached.</b> <span class="text-fg">Add <code class="font-mono text-[13px]">'use cache'</code> and a <code class="font-mono text-[13px]">cacheLife</code>.</span></div>

	<div class="self-center border border-fg px-4 py-3 font-medium sm:ml-12">No, it has to be fresh or personal.</div>
	<div class="is-dynamic px-4 py-3"><b class="font-medium">Then: dynamic.</b> <span class="text-fg">Wrap it in <code class="font-mono text-[13px]">&lt;Suspense&gt;</code> so the rest doesn't wait.</span></div>
</div>
