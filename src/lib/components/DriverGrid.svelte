<script lang="ts">
	import DriverCard from './DriverCard.svelte';
	import DriverSheet from './DriverSheet.svelte';
	import type { Pilot } from '#lib/content.ts';
	import { inview } from '#lib/motion.ts';
	import { columns } from '#lib/grid.ts';

	// The team lined up on a starting grid, each place set back from the one
	// before it. A profile opens over the page; show(id) opens one directly.

	let { pilots }: { pilots: Pilot[] } = $props();

	let sheet: DriverSheet | undefined = $state();

	export function show(id: string) {
		const i = pilots.findIndex((p) => p.id === id);
		if (i >= 0) sheet?.show(i);
	}
</script>

<ul class="grid" use:inview style:--n={columns(pilots.length)}>
	{#each pilots as p, i (p.id)}
		<li id={p.id} class="rv" style:--place={i % columns(pilots.length)} style:--d="{(i % 4) * 80}ms"><DriverCard {p} onclick={() => sheet?.show(i)} /></li>
	{/each}
</ul>

<DriverSheet {pilots} bind:this={sheet} />

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2.5rem clamp(0.9rem, 2.6vw, 2.25rem);
		margin: 0;
		padding: 0 0 3.5rem;
		list-style: none;
	}
	li {
		/* Clear of the header when the browser scrolls to #<driver id> */
		scroll-margin-top: calc(var(--nav-compact) + 2rem);
	}
	li > :global(.card) {
		translate: 0 0;
	}
	li:nth-child(even) > :global(.card) {
		translate: 0 3.5rem;
	}
	@media (max-width: 360px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
			padding-bottom: 0;
		}
		li:nth-child(even) > :global(.card) {
			translate: none;
		}
	}
	/* As many to a row as leaves no driver on the last row alone (lib/grid.ts) */
	@media (min-width: 900px) {
		.grid {
			grid-template-columns: repeat(var(--n), minmax(0, 1fr));
			max-width: calc(var(--n) * 28rem);
			row-gap: 4.5rem;
			padding-bottom: calc((var(--n) - 1) * 2.25rem);
		}
	}
	/* Down the row like a real grid, one place behind the other */
	@media (min-width: 900px) {
		li:nth-child(n) > :global(.card) {
			translate: 0 calc(var(--place, 0) * 2.25rem);
		}
	}
</style>
