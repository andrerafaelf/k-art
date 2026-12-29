<script lang="ts">
	import Opening from './Opening.svelte';
	import PartnerLogos from './PartnerLogos.svelte';
	import { ZONES, type Partner, type Settings } from '#lib/content.ts';
	import { useI18n } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// The partnerships page: the pitch, the four positions on the kart, then the partners we have

	let { settings, partners, karts }: { settings: Settings; partners: Partner[]; karts: number } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.partners);
	// The four positions on the kart, from the title partner down
	const packages = $derived(
		ZONES.map((zone) => ({
			zone,
			title: i18n.text(`partners.${zone}.title`),
			tier: i18n.text(`partners.${zone}.tier`),
			body: i18n.text(`partners.${zone}.body`)
		}))
	);
</script>

<Opening place="partners" eyebrow={i18n.text('partners.eyebrow')} lines={i18n.lines('partners.title')}>
	<p>{i18n.text('partners.intro')} {karts ? t.positions(karts) : ''}</p>
	<p class="ask"><a class="btn" href="mailto:{settings.email}?subject={encodeURIComponent(t.subject)}">{t.deck}</a></p>
</Opening>

<section id="partners" class="paper partners">
	<div class="wrap">
		<!-- The four positions on the kart, the title partner first and largest -->
		<ol>
			{#each packages as p, i (p.zone)}
				<li style:--i={i} use:inview>
					<h2 class="rv">{p.title}</h2>
					<div class="rv" style:--d="80ms">
						<p class="tier">{p.tier}</p>
						<p>{p.body}</p>
					</div>
				</li>
			{/each}
		</ol>

		{#if partners.length}
			<div class="ours" use:inview>
				<h2 class="rv">{t.ours}</h2>
				<PartnerLogos {partners} />
			</div>
		{/if}
	</div>
</section>

<style>
	.ask {
		margin-top: 1.25rem;
	}
	.partners {
		padding-block: clamp(1rem, 2vw, 2rem) var(--section);
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		gap: 0.75rem 4rem;
		padding-block: clamp(1.5rem, 3vw, 2.75rem);
		border-bottom: 3px solid var(--fg);
	}
	li h2 {
		font-size: calc(clamp(3.4rem, 11.5vw, 10.5rem) * (1 - var(--i) * 0.17));
		line-height: 0.84;
		overflow-wrap: anywhere;
	}
	li p {
		max-width: 32rem;
		color: var(--fg-2);
		text-wrap: pretty;
	}
	li .tier {
		font-size: var(--t-lead);
		font-weight: 750;
		color: var(--fg);
	}
	li:first-child .tier {
		display: inline-block;
		margin-bottom: 0.4rem;
		padding: 0.15rem 0.7rem;
		background: var(--lime);
	}
	.ours {
		margin-top: clamp(3rem, 6vw, 5rem);
	}
	.ours h2 {
		font-size: var(--t-section);
	}
	@media (min-width: 900px) {
		li {
			grid-template-columns: minmax(0, 1fr) minmax(0, 24rem);
			align-items: end;
		}
	}
</style>
