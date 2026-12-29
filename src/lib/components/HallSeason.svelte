<script lang="ts">
	import Trophy from './Trophy.svelte';
	import { tr, type SeasonArchive } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';

	// One archived season, told from its year
	let { s }: { s: SeasonArchive } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.hall);
	const titles = $derived(tr(s.titles, i18n.lang).filter((x) => x.trim()));
	const stats = $derived([
		{ v: s.stats.rounds, l: t.stats.rounds },
		{ v: s.stats.wins, l: t.stats.wins },
		{ v: s.stats.podiums, l: t.stats.podiums },
		{ v: s.stats.poles, l: t.stats.poles }
	]);
</script>

<article>
	<p class="year num">{s.year}</p>
	<div>
		<h3>{tr(s.headline, i18n.lang)}</h3>
		{#if tr(s.summary, i18n.lang)}<p class="summary">{tr(s.summary, i18n.lang)}</p>{/if}
		{#if titles.length}
			<ul>
				{#each titles as title}<li><Trophy /> {title}</li>{/each}
			</ul>
		{/if}
		{#if s.lineup}<p class="lineup">{t.lineup}: {s.lineup}</p>{/if}
	</div>
	<dl>
		{#each stats as x}
			<div><dt>{x.l}</dt><dd class="num">{x.v}</dd></div>
		{/each}
	</dl>
</article>

<style>
	article {
		display: grid;
		gap: 1.25rem 3rem;
		padding-block: clamp(1.75rem, 3.4vw, 3rem);
		border-top: 3px solid var(--fg);
	}
	.year {
		font-size: clamp(5rem, 13vw, 11.5rem);
		letter-spacing: -0.03em;
	}
	h3 {
		font-size: clamp(1.8rem, 2.7vw, 2.6rem);
	}
	.summary {
		max-width: 38rem;
		margin-top: 0.8rem;
		font-size: var(--t-lead);
		color: var(--fg-2);
		text-wrap: pretty;
	}
	ul {
		display: grid;
		gap: 0.45rem;
		margin: 1.1rem 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		gap: 0.6rem;
		font-weight: 650;
		line-height: 1.35;
	}
	li :global(svg) {
		flex-shrink: 0;
		width: 1.15rem;
		height: 1.35em;
		color: var(--pop);
	}
	.lineup {
		margin-top: 1rem;
		color: var(--fg-2);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(4, auto);
		justify-content: start;
		align-content: start;
		gap: 1rem 1.75rem;
	}
	dl div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		gap: 0.3rem;
	}
	dt {
		font-size: 0.95rem;
		color: var(--fg-2);
	}
	dd {
		font-size: 2.5rem;
	}
	@media (min-width: 1000px) {
		article {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) auto;
		}
		dl {
			grid-template-columns: repeat(2, 5rem);
		}
	}
</style>
