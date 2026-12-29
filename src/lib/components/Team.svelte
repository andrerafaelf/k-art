<script lang="ts">
	import Opening from './Opening.svelte';
	import { inview, countup } from '#lib/motion.ts';
	import { seasonSummary, type Pilot, type Round } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';

	interface Props {
		pilots: Pilot[];
		season: Round[];
		year: number;
	}

	let { pilots, season, year }: Props = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.team);

	const pillars = $derived(
		([1, 2, 3] as const).map((n) => ({
			title: i18n.text(`team.pillar${n}.title`),
			body: i18n.text(`team.pillar${n}.body`)
		}))
	);

	// This season so far, counted from the results entered in the calendar
	const stats = $derived.by(() => {
		const summary = seasonSummary(season);
		const classes = new Set(pilots.map((p) => p.category)).size;
		return [
			{
				value: summary.wins,
				label: t.wins(year),
				note: summary.raced ? t.winsNote(summary.raced, season.length) : i18n.t.season.notStarted
			},
			{ value: summary.podiums, label: t.podiums(year), note: t.podiumsNote },
			{ value: pilots.length, label: t.drivers, note: t.driversNote(classes) },
			{
				value: summary.podiumRounds,
				of: summary.raced,
				label: t.seasonPodiums,
				note: summary.raced && summary.podiumRounds === summary.raced ? t.seasonAll : t.seasonSome
			}
		];
	});
</script>

<Opening place="team" eyebrow={i18n.text('team.eyebrow')} lines={i18n.lines('team.title')}>
	<p>{i18n.text('team.statement')} {i18n.text('team.statementMore')}</p>
</Opening>

<section id="team" class="paper team">
	<div class="wrap">
		{#if pilots.length || season.length}
		<dl class="stats" use:inview>
			{#each stats as s, i}
				<div class="rv" style:--d="{i * 80}ms">
					<dt>{s.label}</dt>
					<dd class="num"><span use:countup={s.value}>{s.value}</span>{#if s.of !== undefined}<span class="of">/{s.of}</span>{/if}</dd>
					<p>{s.note}</p>
				</div>
			{/each}
		</dl>
		{/if}

		<div class="pillars" class:first={!pilots.length && !season.length}>
			{#each pillars as p}
				<article use:inview>
					<h2 class="rv">{p.title}</h2>
					<p class="rv" style:--d="80ms">{p.body}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<style>
	.team {
		padding-block: clamp(2.5rem, 5vw, 4.5rem) var(--section);
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2rem 1.5rem;
	}
	.stats div {
		display: flex;
		flex-direction: column;
	}
	dt {
		font-weight: 700;
	}
	dd {
		order: -1;
		margin-bottom: 0.7rem;
		font-size: var(--t-stat);
	}
	.of {
		color: var(--tint);
	}
	.stats p {
		max-width: 17rem;
		margin-top: 0.15rem;
		font-size: 0.95rem;
		color: var(--fg-2);
	}

	/* How the team works, one after the other, each as wide as the page */
	.pillars {
		margin-top: clamp(3rem, 6vw, 5rem);
	}
	.first {
		margin-top: 0;
	}
	article {
		display: grid;
		gap: 0.75rem 4rem;
		padding-block: clamp(1.75rem, 3.4vw, 3rem);
		border-top: 3px solid var(--fg);
	}
	h2 {
		font-size: clamp(3rem, 8.4vw, 7.6rem);
		line-height: 0.86;
	}
	article p {
		max-width: 34rem;
		font-size: var(--t-lead);
		color: var(--fg-2);
		text-wrap: pretty;
	}

	@media (min-width: 900px) {
		.stats {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		article {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: end;
		}
	}
</style>
