<script lang="ts">
	import Meta from '#lib/components/Meta.svelte';
	import Opening from '#lib/components/Opening.svelte';
	import HallSeason from '#lib/components/HallSeason.svelte';
	import HallDriver from '#lib/components/HallDriver.svelte';
	import { byYear, hallTotals } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';
	import { inview, countup } from '#lib/motion.ts';

	let { data } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.hall);
	const seasons = $derived(byYear(data.history));
	const totals = $derived(hallTotals(data.history, data.alumni));
	const counters = $derived([
		{ v: totals.titles, l: t.totals.titles },
		{ v: totals.seasons, l: t.totals.seasons },
		{ v: totals.wins, l: t.totals.wins },
		{ v: totals.podiums, l: t.totals.podiums },
		{ v: totals.alumni, l: t.totals.alumni }
	]);
</script>

<Meta title={t.metaTitle} description={t.metaDescription} />

<main id="hall">
	<Opening place="hall" eyebrow={i18n.text('hall.eyebrow')} lines={i18n.lines('hall.title')}>
		<p>{i18n.text('hall.intro')}</p>
	</Opening>

	<div class="paper">
		<div class="wrap block">
			{#if seasons.length || data.alumni.length}
				<dl class="totals" use:inview>
					{#each counters as c, i}
						<div class="rv" style:--d="{i * 70}ms">
							<dt>{c.l}</dt>
							<dd class="num"><span use:countup={c.v}>{c.v}</span></dd>
						</div>
					{/each}
				</dl>
			{/if}
			{#if seasons.length}
				<h2>{t.seasons}</h2>
				<p class="sub">{i18n.text('hall.seasons')}</p>
				<ol>
					{#each seasons as s (s.id)}
						<li use:inview><div class="rv"><HallSeason {s} /></div></li>
					{/each}
				</ol>
			{:else}
				<p class="empty">{i18n.text('hall.empty')}</p>
			{/if}
		</div>

		{#if data.alumni.length}
			<section class="tarmac">
				<div class="wrap block">
					<h2>{t.drivers}</h2>
					<p class="sub">{i18n.text('hall.drivers')}</p>
					<ul use:inview>
						{#each data.alumni as a, i (a.id)}
							<li class="rv" style:--d="{(i % 3) * 80}ms"><HallDriver {a} /></li>
						{/each}
					</ul>
				</div>
			</section>
		{/if}
	</div>
</main>

<style>
	.block {
		padding-block: clamp(2.5rem, 5vw, 4.5rem) var(--section);
	}
	.totals {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.75rem 1.5rem;
		margin-bottom: clamp(3rem, 6vw, 5rem);
	}
	.totals div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		gap: 0.6rem;
	}
	dt {
		font-weight: 700;
	}
	dd {
		font-size: var(--t-stat);
	}
	h2 {
		font-size: var(--t-section);
	}
	.sub {
		margin-top: 0.6rem;
		color: var(--fg-2);
	}
	ol,
	ul {
		margin: clamp(1.75rem, 3vw, 2.5rem) 0 0;
		padding: 0;
		list-style: none;
	}
	ul {
		display: grid;
		gap: 3rem 2rem;
	}
	.empty {
		font-size: var(--t-lead);
		color: var(--fg-2);
	}
	@media (min-width: 640px) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1000px) {
		.totals {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
