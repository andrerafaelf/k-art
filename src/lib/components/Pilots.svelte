<script lang="ts">
	import Opening from './Opening.svelte';
	import DriverGrid from './DriverGrid.svelte';
	import type { Pilot } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';

	// The drivers page. /pilotos#<driver id> opens straight onto that driver.

	let { pilots, year }: { pilots: Pilot[]; year: number } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.drivers);
	const classes = $derived(new Set(pilots.map((p) => p.category)).size);

	let grid: DriverGrid | undefined = $state();

	$effect(() => {
		const open = () => grid?.show(decodeURIComponent(location.hash.slice(1)));
		open();
		addEventListener('hashchange', open);
		return () => removeEventListener('hashchange', open);
	});
</script>

<Opening place="drivers" eyebrow="{i18n.text('drivers.eyebrow')} {year}" lines={i18n.lines('drivers.title')}>
	{#if pilots.length}
		<p>{t.count(pilots.length, classes)} {i18n.text('drivers.intro')}</p>
	{:else}
		<p>{i18n.text('drivers.empty')}</p>
	{/if}
</Opening>

{#if pilots.length}
	<section id="drivers" class="paper tarmac drivers">
		<div class="wrap"><DriverGrid {pilots} bind:this={grid} /></div>
	</section>
{/if}

<style>
	.drivers {
		padding-block: clamp(3rem, 5vw, 5rem) var(--section);
	}
</style>
