<script lang="ts">
	import Opening from './Opening.svelte';
	import CalendarLinks from './CalendarLinks.svelte';
	import { numbered, roundEnd, nextRound, seasonSummary, bestResult, longRange, dayRange, tr } from '#lib/content.ts';
	import type { Round, Settings } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// The season page: countdown to the next race, then every round with its results

	let { season, settings }: { season: Round[]; settings: Settings } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.season);

	let now = $state(Date.now());

	$effect(() => {
		now = Date.now();
		const id = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(id);
	});

	const rounds = $derived(numbered(season));
	const next = $derived(nextRound(rounds, now));
	const summary = $derived(seasonSummary(season));

	const countdown = $derived.by(() => {
		if (!next) return [];
		const s = Math.max(0, Math.floor((new Date(next.date).getTime() - now) / 1000));
		return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
	});

	const pad = (n: number) => String(n).padStart(2, '0');
</script>

<Opening place="season" eyebrow="{i18n.text('season.eyebrow')} {settings.seasonYear}" lines={i18n.lines('season.title')}>
	{#if season.length}
		<p>{i18n.text('season.intro')} {summary.raced ? t.soFar(summary.wins, summary.podiums, summary.raced) : t.notStarted}</p>
	{:else}
		<p>{i18n.text('season.empty')}</p>
	{/if}
</Opening>

{#if season.length}
	<section id="season" class="paper season">
		{#if next}
			<div class="next">
				<div class="wrap in" use:inview>
					<div class="rv">
						<p class="lbl">{t.next(next.round, rounds.length)}</p>
						<h2>{next.location}</h2>
						<p class="where">{tr(next.venue, i18n.lang)}, {longRange(next, i18n.lang, { year: false, weekday: true })}</p>
					</div>
					<div class="clock rv" style:--d="100ms" role="timer" aria-label={t.timer}>
						{#each countdown as value, i}
							<div><span class="num">{pad(value)}</span><small>{t.units[i]}</small></div>
						{/each}
					</div>
				</div>
			</div>
		{/if}

		<div class="wrap">
			<ol class="board" use:inview>
				{#each rounds as r, i (r.id)}
					{@const past = roundEnd(r) <= now}
					{@const isNext = r === next}
					{@const best = bestResult(r)}
					{@const when = dayRange(r, i18n.lang)}
					<li class="row rv" class:past class:is-next={isNext} style:--d="{Math.min(i, 6) * 50}ms">
						<span class="date"><span class="num">{when.days}</span> <span class="mon">{when.month}</span></span>
						<span class="venue">
							<span class="v">{r.location}</span>
							<span class="loc">{tr(r.venue, i18n.lang)}</span>
						</span>
						<span class="series">{tr(r.series, i18n.lang)}</span>
						<span class="res">
							{#if best}
								<b class="num" class:win={best.pos === 1}>P{best.pos}</b>
								<span>{best.name}{#if r.results.length > 1}<small> +{r.results.length - 1}</small>{/if}</span>
							{:else}
								<span>{isNext ? t.nextUp : past ? t.pending : t.upcoming}</span>
							{/if}
						</span>
					</li>
				{/each}
			</ol>
			<div class="subscribe"><CalendarLinks label={i18n.t.calendar.label} /></div>
		</div>
	</section>
{/if}

<style>
	.season {
		padding-bottom: var(--section);
	}

	/* ---------- next race ---------- */
	.next {
		background: var(--lime);
		color: var(--ink);
	}
	.in {
		display: grid;
		gap: 1.5rem 3rem;
		padding-block: clamp(2rem, 4.4vw, 4rem);
	}
	.lbl {
		font-size: var(--t-lead);
		font-weight: 700;
	}
	h2 {
		margin-top: 0.3rem;
		font-size: clamp(3.4rem, 10vw, 9rem);
		line-height: 0.84;
		overflow-wrap: anywhere;
	}
	.where {
		margin-top: 1rem;
		font-size: var(--t-lead);
		font-weight: 550;
	}
	.clock {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, auto));
		justify-content: start;
		align-self: end;
		gap: clamp(1rem, 2vw, 1.75rem);
	}
	.clock div {
		display: grid;
		gap: 0.45rem;
	}
	.clock .num {
		font-size: clamp(3rem, 5.6vw, 5.4rem);
		font-variant-numeric: tabular-nums;
	}
	.clock small {
		font-size: 1rem;
		font-weight: 650;
	}

	/* ---------- every round ---------- */
	.board {
		margin: 0;
		padding: clamp(1.5rem, 3vw, 2.5rem) 0 0;
		list-style: none;
	}
	.row {
		display: grid;
		grid-template-columns: 5.2rem minmax(0, 1fr);
		grid-template-areas: 'date venue' 'date series' 'date res';
		gap: 0.15rem 1rem;
		padding-block: 1.2rem;
		border-bottom: 1px solid var(--hair);
	}
	.date {
		grid-area: date;
	}
	.date .num {
		display: block;
		font-size: 2.1rem;
		white-space: nowrap;
	}
	.mon {
		display: block;
		margin-top: 0.35rem;
		font-weight: 600;
		color: var(--fg-2);
	}
	.venue {
		grid-area: venue;
		min-width: 0;
	}
	.v {
		display: block;
		font-size: clamp(1.75rem, 3vw, 2.7rem);
		font-stretch: 75%;
		font-weight: 850;
		letter-spacing: -0.015em;
		line-height: 0.95;
		overflow-wrap: anywhere;
	}
	.loc {
		display: block;
		margin-top: 0.3rem;
		color: var(--fg-2);
	}
	.series {
		grid-area: series;
		color: var(--fg-2);
	}
	.res {
		grid-area: res;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 2.4rem;
		font-weight: 600;
	}
	.res b {
		padding: 0.42rem 0.55rem;
		background: var(--ink);
		color: #fff;
		font-size: 1.45rem;
	}
	.res .win {
		background: var(--lime);
		color: var(--ink);
	}
	.res small {
		color: var(--fg-3);
		font-size: inherit;
	}
	.is-next .res span {
		padding: 0.25rem 0.75rem;
		background: var(--lime);
		color: var(--ink);
		font-weight: 750;
	}
	.subscribe {
		margin-top: clamp(2rem, 4vw, 3rem);
	}

	@media (min-width: 900px) {
		.in {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.row {
			grid-template-columns: 9.5rem minmax(0, 1fr) minmax(0, 14rem) minmax(0, 15rem);
			grid-template-areas: 'date venue series res';
			align-items: center;
			gap: 2rem;
			padding-block: 1.35rem;
		}
		.date .num {
			font-size: 2.9rem;
		}
	}
</style>
