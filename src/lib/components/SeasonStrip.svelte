<script lang="ts">
	import SectionHead from './SectionHead.svelte';
	import { numbered, roundEnd, nextRound, seasonSummary, bestResult, dayRange } from '#lib/content.ts';
	import type { Round } from '#lib/content.ts';
	import { useI18n, pagePath } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// The season on the home page: every round side by side, with the team's best
	// result where it has raced and the next round lit up. The season page has the rest.

	let { season, year }: { season: Round[]; year: number } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.season);

	// Rounds change state at the end of a race weekend, so the time only needs to be roughly right
	let now = $state(Date.now());
	$effect(() => {
		now = Date.now();
		const id = setInterval(() => (now = Date.now()), 60_000);
		return () => clearInterval(id);
	});

	const rounds = $derived(numbered(season));
	const next = $derived(nextRound(rounds, now));
	const summary = $derived(seasonSummary(season));
</script>

<section id="season" class="strip">
	<div class="wrap">
		<SectionHead eyebrow="{i18n.text('season.eyebrow')} {year}" lines={i18n.lines('season.title')} href={pagePath('season', i18n.lang)} link={t.all}>
			{summary.raced ? t.soFar(summary.wins, summary.podiums, summary.raced) : t.notStarted}
		</SectionHead>

		<ol class="rounds" use:inview>
			{#each rounds as r, i (r.id)}
				{@const past = roundEnd(r) <= now}
				{@const isNext = r === next}
				{@const best = bestResult(r)}
				{@const when = dayRange(r, i18n.lang)}
				<li class="rv" class:past class:next={isNext} style:--d="{i * 50}ms">
					<span class="days num">{when.days}</span>
					<span class="month">{when.month}</span>
					<span class="v">{r.location}</span>
					<span class="res">
						{#if best}
							<b class:win={best.pos === 1}>P{best.pos}</b> <span class="drv">{best.name}</span>
						{:else}
							{isNext ? t.nextUp : past ? t.pending : t.upcoming}
						{/if}
					</span>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.strip {
		padding-block: var(--section);
	}
	/* Phones: a swipeable strip. Wider screens: every round side by side. */
	.rounds {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 10.5rem;
		gap: 0.5rem;
		margin: 0 calc(var(--gutter) * -1);
		padding: 0 var(--gutter);
		list-style: none;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: var(--gutter);
		scrollbar-width: none;
	}
	.rounds::-webkit-scrollbar {
		display: none;
	}
	li {
		container-type: inline-size;
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		min-height: 13rem;
		padding: 1.1rem 1.1rem 1rem;
		background: var(--bg-1);
	}
	.days {
		font-size: clamp(2.6rem, 33cqi, 3.9rem);
		white-space: nowrap;
	}
	.month {
		margin-top: 0.35rem;
		font-weight: 650;
		color: var(--fg-2);
	}
	/* As large as the tile allows, so a long town still fits on one line */
	.v {
		margin-top: auto;
		padding-top: 1.25rem;
		font-size: clamp(1.25rem, 13.5cqi, 1.7rem);
		font-stretch: 75%;
		font-weight: 850;
		letter-spacing: -0.01em;
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.res {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2rem;
		margin-top: 0.5rem;
		font-size: 0.95rem;
		font-weight: 550;
		line-height: 1.2;
		color: var(--fg-2);
	}
	.res b {
		padding: 0.15rem 0.5rem;
		background: var(--ink);
		color: #fff;
		font-weight: 800;
	}
	.res .win {
		background: var(--lime);
		color: var(--ink);
	}
	.drv {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	li.past {
		background: var(--bg-2);
	}
	li.next {
		--fg-2: var(--ink);
		background: var(--lime);
		color: var(--ink);
	}
	li.next .res {
		font-weight: 750;
	}

	@media (min-width: 900px) {
		.rounds {
			grid-auto-flow: row;
			grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
			margin: 0;
			padding: 0;
			overflow: visible;
		}
		li {
			min-height: 16rem;
		}
	}
</style>
