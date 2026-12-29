<script lang="ts">
	import Arrow from './Arrow.svelte';
	import Kerb from './Kerb.svelte';
	import { numbered, nextRound, shortRange, type Pilot, type Round, type Settings } from '#lib/content.ts';
	import { useI18n, pagePath, type PageId } from '#lib/i18n.ts';
	import { useRoad } from '#lib/road/road.svelte.ts';
	import { onMap } from '#lib/road/engine.ts';

	// The home page opens on the starting straight, with the headline painted on
	// the asphalt. Scrolling drives a lap: over the words, past the grid, the
	// season and the logo and back to the start, then up until the whole circuit is
	// in view, where every page of the site has its place. Without the road it is an ordinary page.

	interface Props {
		pilots: Pilot[];
		season: Round[];
		settings: Settings;
		links: { id: PageId; href: string; label: string }[];
	}

	let { pilots, season, settings, links }: Props = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t);
	const road = useRoad();
	const lines = $derived(i18n.lines('home.title'));

	let now = $state(Date.now());
	$effect(() => {
		now = Date.now();
		const id = setInterval(() => (now = Date.now()), 60_000);
		return () => clearInterval(id);
	});
	const rounds = $derived(numbered(season));
	const next = $derived(nextRound(rounds, now));

	let el: HTMLElement;
	$effect(() => {
		const mine = { place: 'home' as const, lines, el };
		road.opening = mine;
		return () => {
			if (road.opening === mine) road.opening = undefined;
		};
	});

	/** How much of a caption shows while the lap is between two points of it */
	const step = (a: number, b: number, x: number) => {
		const v = Math.min(Math.max((x - a) / (b - a), 0), 1);
		return v * v * (3 - 2 * v);
	};
	const during = (from: number, to: number) => {
		const o = step(from, from + 0.03, road.at) * (1 - step(to - 0.03, to, road.at));
		return road.on ? `opacity:${o.toFixed(3)};visibility:${o > 0.02 ? 'visible' : 'hidden'}` : '';
	};
	const dim = $derived(Math.max(1 - step(0.05, 0.08, road.at), step(0.17, 0.2, road.at) * (1 - step(0.32, 0.35, road.at)), step(0.43, 0.46, road.at) * (1 - step(0.54, 0.57, road.at)), step(0.92, 0.95, road.at)));

	let width = $state(0);
	let height = $state(0);
	const marks = $derived(width >= 1000 ? links.map((l) => ({ ...l, ...onMap(l.id, width, height) })) : []);
</script>

<svelte:window bind:innerWidth={width} bind:innerHeight={height} />

<section class="lap" id="top" bind:this={el}>
	<div class="stage">
		<div class="shade" style:opacity={road.on ? dim : 1}></div>
		<div class="wrap in">
			<h1 class="painted">{#each lines as line}<span>{line}</span>{' '}{/each}</h1>

			<div class="say" style={during(-1, 0.08)}>
				<p class="eyebrow">{i18n.text('home.eyebrow')}</p>
				<p class="lead">{i18n.text('home.lead')}</p>
				<div class="actions">
					{#if pilots.length}
						<a class="btn" href={pagePath('drivers', i18n.lang)}>{t.hero.meet}</a>
					{/if}
					{#if season.length}
						<a class="btn btn-ghost" href={pagePath('season', i18n.lang)}>{t.hero.season(settings.seasonYear)}</a>
					{/if}
				</div>
			</div>

			{#if pilots.length}
				<div class="say" style={during(0.17, 0.35)}>
					<h2>{lines.length ? i18n.lines('drivers.title').join(' ') : ''}</h2>
					<ul class="names">
						{#each pilots.slice(0, 6) as p (p.id)}
							<li><a href="{pagePath('drivers', i18n.lang)}#{p.id}"><b>{p.number}</b> {p.first} {p.last}</a></li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if next}
				<div class="say" style={during(0.43, 0.57)}>
					<p class="eyebrow">{t.season.next(next.round, rounds.length)}</p>
					<h2>{next.location}</h2>
					<p class="lead">{shortRange(next, i18n.lang)}</p>
				</div>
			{/if}

			<div class="say last" style={during(0.92, 3)}>
				<p class="eyebrow">{i18n.text('team.track.eyebrow')}</p>
				<h2>{t.madeira.workshop}</h2>
				<p class="lead">{t.hero.length} {i18n.text('team.track.place')}</p>
			</div>
		</div>

		{#if road.on && marks.length}
			<!-- The pages, where they are on the circuit. The header has the same links -->
			<div class="marks" style={during(0.96, 3)} aria-hidden="true">
				{#each marks as m (m.id)}
					<a href={m.href} tabindex="-1" class={m.id} style:left="{m.x * 100}%" style:top="{m.y * 100}%">
						<i></i><span>{m.label}</span>
					</a>
				{/each}
			</div>
		{/if}
	</div>
</section>
<Kerb />

<style>
	.lap {
		position: relative;
		z-index: 1;
		color: #fff;
	}
	.stage {
		position: relative;
	}
	.shade {
		position: absolute;
		inset: auto 0 0;
		height: 60%;
		background: linear-gradient(transparent, rgb(8 14 18 / 0.5) 45%, rgb(8 14 18 / 0.86));
		pointer-events: none;
	}
	.in {
		position: relative;
		padding-block: calc(var(--nav-h) + 3rem) 3rem;
	}
	.say {
		--fg: #fff;
		--veil: rgb(255 255 255 / 0.18);
		max-width: 30rem;
		padding-block: 1.5rem;
	}
	.say .eyebrow {
		font-size: var(--t-lead);
		color: var(--lime);
	}
	.lead {
		margin-top: 0.3rem;
		font-weight: 500;
		line-height: 1.42;
		color: #fff;
	}
	.say h2 {
		font-size: clamp(2.8rem, 5.4vw, 5.2rem);
	}
	.last {
		max-width: 24rem;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.3rem;
	}
	.names {
		display: grid;
		grid-template-columns: repeat(2, auto);
		justify-content: start;
		gap: 0 2rem;
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
	}
	.names a {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 2.75rem;
		font-size: var(--t-lead);
		font-weight: 650;
	}
	.names b {
		min-width: 1.6em;
		font-size: 1.45em;
		font-stretch: 72%;
		font-weight: 850;
		color: var(--plate);
	}
	.names a:hover {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}

	h1 {
		font-size: clamp(3.4rem, 12vw, 10.5rem);
		line-height: 0.86;
		text-transform: uppercase;
	}
	h1 span {
		display: block;
	}
	h1 span:last-child {
		color: var(--lime);
	}

	/* ---------- with the road ---------- */
	:global(html.road) .lap {
		height: 540vh;
	}
	:global(html.road) .stage {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		overflow: hidden;
	}
	:global(html.road) .in {
		position: static;
		padding-block: 0;
	}
	:global(html.road) .say {
		position: absolute;
		bottom: clamp(1.25rem, 4.5vh, 2.75rem);
		padding-block: 0;
		width: calc(100% - 2 * var(--gutter));
	}
	:global(html:not(.no-road)) h1 {
		animation: late 0.4s 2.5s both;
	}
	:global(html.road) h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		animation: none;
	}
	@keyframes late {
		from {
			opacity: 0;
		}
	}

	/* ---------- the pages on the map ---------- */
	.marks {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.marks a {
		position: absolute;
		display: flex;
		align-items: center;
		gap: 0.1rem;
		height: 2.75rem;
		margin-top: -1.375rem;
		margin-left: -1.1rem;
		font-size: 1.1rem;
		font-weight: 750;
		pointer-events: auto;
	}
	.marks i {
		flex-shrink: 0;
		width: 2.2rem;
		height: 2.2rem;
		background: radial-gradient(circle, var(--lime) 0.4rem, var(--ink) 0.45rem 0.6rem, transparent 0.65rem);
		transition: scale 0.4s var(--ease-out);
	}
	.marks span {
		padding: 0.15rem 0.6rem;
		background: var(--ink);
		transition:
			background-color 0.25s,
			color 0.25s;
	}
	.marks a:hover i {
		scale: 1.5;
	}
	.marks a:hover span {
		background: var(--lime);
		color: var(--ink);
	}
	/* Labels to the left where the track is close on the right */
	.marks .team,
	.marks .drivers,
	.marks .shop {
		flex-direction: row-reverse;
		margin-left: 1.1rem;
		translate: -100% 0;
	}

	@media (max-width: 420px) {
		.names {
			gap: 0 1.1rem;
		}
		.names a {
			font-size: 1rem;
		}
	}
</style>
