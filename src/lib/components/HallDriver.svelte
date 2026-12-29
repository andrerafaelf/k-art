<script lang="ts">
	import Trophy from './Trophy.svelte';
	import { tr, type Alumnus } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';

	let { a }: { a: Alumnus } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.hall);
	const titles = $derived(tr(a.titles, i18n.lang).filter((x) => x.trim()));
	const now = $derived(tr(a.now, i18n.lang));
</script>

<article>
	<div class="top">
		{#if a.photo}<img src={a.photo} alt="" loading="lazy" />{/if}
		<span class="plate num" style:--n={String(a.number).length}>{a.number}</span>
	</div>
	<h3>{a.first} <b>{a.last}</b></h3>
	<p class="years">{t.years(a.from, a.to)}{#if a.categories}, {a.categories}{/if}</p>

	<dl>
		<div><dt>{t.stats.wins}</dt><dd class="num">{a.record.wins}</dd></div>
		<div><dt>{t.stats.podiums}</dt><dd class="num">{a.record.podiums}</dd></div>
		<div><dt>{t.stats.poles}</dt><dd class="num">{a.record.poles}</dd></div>
	</dl>
	{#if titles.length}
		<ul>
			{#each titles as title}<li><Trophy /> {title}</li>{/each}
		</ul>
	{/if}
	{#if now}<p class="now">{t.now} <b>{now}</b></p>{/if}
</article>

<style>
	article {
		container-type: inline-size;
	}
	.top {
		position: relative;
		display: flex;
		align-items: flex-end;
		margin-bottom: 1rem;
	}
	img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: 50% 22%;
	}
	/* The kart's number plate, as on the drivers page */
	.plate {
		display: grid;
		place-items: center;
		width: 8rem;
		aspect-ratio: 1 / 0.98;
		border-radius: 0.55rem;
		background: var(--plate);
		box-shadow:
			inset 0 0 0 3px var(--plate),
			inset 0 0 0 6px var(--ink);
		color: var(--ink);
		font-size: calc(8.8rem / max(var(--n), 1.65));
		font-stretch: 78%;
	}
	img + .plate {
		position: absolute;
		left: 0.75rem;
		bottom: 0.75rem;
		width: 5rem;
		font-size: calc(5.5rem / max(var(--n), 1.65));
	}
	h3 {
		font-size: 1.7rem;
		font-weight: 600;
	}
	h3 b {
		display: block;
		font-size: 1.45em;
		font-weight: 850;
	}
	.years {
		margin-top: 0.5rem;
		color: var(--fg-2);
	}
	dl {
		display: flex;
		gap: 1.75rem;
		margin-top: 1.1rem;
	}
	dl div {
		display: flex;
		flex-direction: column-reverse;
		gap: 0.3rem;
	}
	dt {
		font-size: 0.95rem;
		color: var(--fg-2);
	}
	dd {
		font-size: 2.4rem;
	}
	ul {
		display: grid;
		gap: 0.4rem;
		margin: 1.1rem 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		gap: 0.55rem;
		font-weight: 600;
		line-height: 1.35;
	}
	li :global(svg) {
		flex-shrink: 0;
		width: 1.1rem;
		height: 1.35em;
		color: var(--pop);
	}
	.now {
		margin-top: 1rem;
		color: var(--fg-2);
	}
	.now b {
		color: var(--fg);
	}
</style>
