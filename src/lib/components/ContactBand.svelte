<script lang="ts">
	import Kerb from './Kerb.svelte';
	import type { Settings } from '#lib/content.ts';
	import { useI18n, pagePath } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// The last stop on the home page, in lime: a way to the contact page and the address

	let { settings }: { settings: Settings } = $props();

	const i18n = useI18n();
</script>

<Kerb />
<section id="contact" class="band">
	<div class="wrap" use:inview>
		<h2 class="rv">{#each i18n.lines('contact.title') as line}<span>{line}</span>{' '}{/each}</h2>
		<div class="side rv" style:--d="90ms">
			<p>{i18n.text('contact.lead')}</p>
			<div class="actions">
				<a class="btn" href={pagePath('contact', i18n.lang)}>{i18n.t.nav.cta}</a>
				<a class="mail" href="mailto:{settings.email}">{settings.email}</a>
			</div>
		</div>
	</div>
</section>

<style>
	.band {
		--tint: var(--ink);
		padding-block: clamp(3rem, 6vw, 5.5rem);
		background: var(--lime);
		color: var(--ink);
	}
	.wrap {
		display: grid;
		gap: 1.75rem 4rem;
		align-items: end;
	}
	h2 {
		font-size: clamp(4rem, 13vw, 12rem);
		line-height: 0.82;
		text-transform: uppercase;
	}
	h2 span {
		display: block;
	}
	.side {
		max-width: 30rem;
		font-size: var(--t-lead);
		font-weight: 500;
		text-wrap: pretty;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		margin-top: 1.4rem;
	}
	.btn {
		--b: var(--ink);
		--c: #fff;
		--h: #fff;
	}
	.btn:hover {
		color: var(--ink);
	}
	.mail {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25em;
		overflow-wrap: anywhere;
	}
	@media (min-width: 960px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
		}
	}
</style>
