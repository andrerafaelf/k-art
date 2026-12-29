<script lang="ts">
	import Arrow from './Arrow.svelte';
	import PartnerLogos from './PartnerLogos.svelte';
	import type { Partner } from '#lib/content.ts';
	import { useI18n, pagePath } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// Partnerships on the home page: the pitch and the logos, with the positions
	// on the kart a click away on the partnerships page.

	let { partners, karts }: { partners: Partner[]; karts: number } = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t.partners);
</script>

<section id="partners" class="band">
	<div class="wrap">
		<div class="pitch" use:inview>
			<div class="rv">
				<p class="eyebrow">{i18n.text('partners.eyebrow')}</p>
				<h2>{i18n.lines('partners.title').join(' ')}</h2>
			</div>
			<div class="side rv" style:--d="90ms">
				<p>{i18n.text('partners.intro')} {karts ? t.positions(karts) : ''}</p>
				<a class="pagelink" href={pagePath('partners', i18n.lang)}>{t.more} <Arrow /></a>
			</div>
		</div>

		{#if partners.length}
			<div use:inview><PartnerLogos {partners} /></div>
		{/if}
	</div>
</section>

<style>
	.band {
		padding-block: 0 var(--section);
	}
	.pitch {
		display: grid;
		gap: 1rem 4rem;
		align-items: end;
		padding-top: clamp(2.5rem, 4vw, 3.5rem);
		border-top: 3px solid var(--fg);
	}
	h2 {
		margin-top: 0.35rem;
		font-size: var(--t-section);
	}
	.side {
		max-width: 34rem;
		color: var(--fg-2);
		text-wrap: pretty;
	}
	.side a {
		margin-top: 0.4rem;
	}
	@media (min-width: 960px) {
		.pitch {
			grid-template-columns: minmax(0, 1fr) minmax(0, 32rem);
		}
	}
</style>
