<script lang="ts">
	import type { Component } from 'svelte';
	import ActionTrip from './ActionTrip.svelte';
	import AuthLayers from './AuthLayers.svelte';
	import Boundary from './Boundary.svelte';
	import CacheClock from './CacheClock.svelte';
	import CacheDecision from './CacheDecision.svelte';
	import Invalidate from './Invalidate.svelte';
	import ModalRoutes from './ModalRoutes.svelte';
	import Nesting from './Nesting.svelte';
	import PrefetchStages from './PrefetchStages.svelte';
	import RequestOrder from './RequestOrder.svelte';
	import RouteMap from './RouteMap.svelte';
	import VersionLine from './VersionLine.svelte';

	const diagrams: Record<string, Component> = {
		'action-trip': ActionTrip,
		'auth-layers': AuthLayers,
		boundary: Boundary,
		'cache-clock': CacheClock,
		'cache-decision': CacheDecision,
		invalidate: Invalidate,
		'modal-routes': ModalRoutes,
		nesting: Nesting,
		'prefetch-stages': PrefetchStages,
		'request-order': RequestOrder,
		'route-map': RouteMap,
		'version-line': VersionLine
	};

	let { name }: { name: string } = $props();
	const Picture = $derived(diagrams[name]);
</script>

<div class="framed min-w-0 bg-surface p-4 text-sm sm:p-6"><Picture /></div>
