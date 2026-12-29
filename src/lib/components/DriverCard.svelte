<script lang="ts">
	import Arrow from './Arrow.svelte';
	import Flag from './Flag.svelte';
	import type { Pilot } from '#lib/content.ts';
	import { countryName } from '#lib/flags.ts';
	import { useI18n } from '#lib/i18n.ts';

	// A driver in their place on the grid: the kart's yellow number plate, or the
	// driver's photo with the plate in the corner. Opens the driver's profile.
	interface Props {
		p: Pilot;
		onclick: () => void;
	}

	let { p, onclick }: Props = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.drivers);
	const country = $derived(countryName(p.country, i18n.lang));
	const label = $derived(t.open(`${p.first} ${p.last}, ${country}`, p.category, p.number));
</script>

<button {onclick} class="card {p.accent}" class:photo={p.photo} aria-haspopup="dialog" aria-label={label}>
	<span class="slot">
		{#if p.photo}<img src={p.photo} alt="" loading="lazy" />{/if}
		<span class="plate num" style:--n={String(p.number).length} aria-hidden="true">{p.number}</span>
	</span>
	<span class="who">
		<span class="name">{p.first} <b style:--l={p.last.length}>{p.last}</b></span>
		<span class="cat">{p.category}</span>
		<span class="from"><Flag code={p.country} />{country}</span>
	</span>
	<span class="go"><Arrow /></span>
</button>

<style>
	/* Sized from the card's own width, so cards stay in proportion however many
	   share a row and long names still fit */
	.card {
		--accent: var(--lime);
		container-type: inline-size;
		position: relative;
		display: block;
		width: 100%;
		text-align: left;
	}
	.card.cyan {
		--accent: var(--blue);
	}

	/* The painted box each kart stops in: a line across the front, open at the back */
	.slot {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 1 / 1.02;
		padding: 9cqi 9cqi 0;
	}
	.slot::before {
		content: '';
		position: absolute;
		inset: 0 0 38%;
		border: solid #fff;
		border-width: 5px 5px 0;
		transition: border-color 0.3s;
	}
	.card:hover .slot::before {
		border-color: var(--accent);
	}
	.plate {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 1 / 0.98;
		border-radius: 5cqi;
		background: var(--plate);
		box-shadow:
			inset 0 0 0 1.4cqi var(--plate),
			inset 0 0 0 2.4cqi var(--ink);
		color: var(--ink);
		font-size: calc(108cqi / max(var(--n), 1.65));
		font-stretch: 78%;
		transition: transform 0.7s var(--ease-out);
	}
	.card:hover .plate,
	.card:focus-visible .plate {
		transform: translateY(-3cqi);
	}

	.photo .slot {
		overflow: hidden;
	}
	.slot img {
		position: absolute;
		inset: 9cqi 9cqi 0;
		width: calc(100% - 18cqi);
		height: calc(100% - 9cqi);
		object-fit: cover;
		object-position: 50% 22%;
	}
	.photo .plate {
		align-self: end;
		justify-self: start;
		width: 33cqi;
		border-radius: 2.4cqi;
		box-shadow:
			inset 0 0 0 0.7cqi var(--plate),
			inset 0 0 0 1.4cqi var(--ink);
		font-size: calc(36cqi / max(var(--n), 1.65));
	}

	.who {
		display: grid;
		gap: 0.15rem;
		padding: 1rem 9cqi 0;
	}
	.name {
		font-size: clamp(1.35rem, 9cqi, 2rem);
		font-stretch: 75%;
		font-weight: 600;
		letter-spacing: -0.01em;
		line-height: 1;
		overflow-wrap: break-word;
	}
	.name b {
		display: block;
		/* Long surnames shrink to stay on one line */
		font-size: min(1.4em, calc(158cqi / var(--l)));
		font-weight: 850;
		line-height: 0.95;
	}
	.cat {
		margin-top: 0.4rem;
		padding-right: 2.9rem;
		font-weight: 650;
	}
	.from {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		padding-right: 2.9rem;
		color: var(--fg-2);
	}
	.go {
		position: absolute;
		right: 9cqi;
		bottom: 0;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
		background: var(--veil);
		transition:
			background-color 0.3s,
			color 0.3s;
	}
	.go :global(svg) {
		width: 1rem;
	}
	.card:hover .go {
		background: var(--accent);
		color: var(--ink);
	}
</style>
