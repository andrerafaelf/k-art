<script lang="ts">
	import Meta from '#lib/components/Meta.svelte';
	import Lap from '#lib/components/Lap.svelte';
	import Arrow from '#lib/components/Arrow.svelte';
	import Lineup from '#lib/components/Lineup.svelte';
	import SeasonStrip from '#lib/components/SeasonStrip.svelte';
	import News from '#lib/components/News.svelte';
	import PartnersBand from '#lib/components/PartnersBand.svelte';
	import ContactBand from '#lib/components/ContactBand.svelte';
	import { useI18n, pagePath, siteLinks } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// The home page is a lap of the circuit, then a taste of each page

	let { data } = $props();

	const i18n = useI18n();
	const year = $derived(data.settings.seasonYear);
	const links = $derived(
		siteLinks(i18n.t, i18n.lang, {
			drivers: data.pilots.length > 0,
			season: data.season.length > 0,
			news: data.hasNews,
			shop: data.shop.enabled
		})
	);
</script>

<Meta title={i18n.t.meta.title} description={i18n.t.meta.description} />

<main>
	<Lap pilots={data.pilots} season={data.season} settings={data.settings} {links} />
	<div class="paper">
		<section id="team" class="statement">
			<div class="wrap" use:inview>
				<h2 class="rv">{i18n.text('team.statement')}</h2>
				<div class="rv" style:--d="90ms">
					<p>{i18n.text('team.statementMore')}</p>
					<a class="pagelink" href={pagePath('team', i18n.lang)}>{i18n.t.team.more} <Arrow /></a>
				</div>
			</div>
		</section>
		{#if data.pilots.length}<Lineup pilots={data.pilots} {year} />{/if}
		{#if data.season.length}<SeasonStrip season={data.season} {year} />{/if}
		{#if data.latest.length}<News posts={data.latest} />{/if}
		<PartnersBand partners={data.partners} karts={data.pilots.length} />
		<ContactBand settings={data.settings} />
	</div>
</main>

<style>
	.statement {
		padding-block: var(--section);
	}
	.statement .wrap {
		display: grid;
		gap: 1.5rem 4rem;
		align-items: end;
	}
	.statement h2 {
		max-width: 15em;
		font-size: clamp(2.6rem, 5.8vw, 5.6rem);
		line-height: 0.92;
	}
	.statement p {
		font-size: var(--t-lead);
		color: var(--fg-2);
		text-wrap: pretty;
	}
	.statement a {
		margin-top: 0.4rem;
	}
	@media (min-width: 960px) {
		.statement .wrap {
			grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
		}
	}
</style>
