<script lang="ts">
	import { page } from '$app/state';
	import Arrow from './Arrow.svelte';

	// A page that isn't there. Works on its own too, outside the site's layout,
	// so the language comes from the address.
	const en = $derived(/^\/en(\/|$)/.test(page.url.pathname));
	const missing = $derived(page.status === 404);
	const t = $derived(
		en
			? {
					title: missing ? 'Off the track' : 'A spin',
					text: missing ? 'This page does not exist, or no longer does.' : 'Something went wrong. Please try again in a moment.',
					back: 'Back to the start line'
				}
			: {
					title: missing ? 'Fora de pista' : 'Um pião',
					text: missing ? 'Esta página não existe, ou já não existe.' : 'Algo correu mal. Tente de novo daqui a pouco.',
					back: 'Voltar à linha de partida'
				}
	);
</script>

<svelte:head>
	<title>{t.title}, K'ART Racing Team</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="paper lost">
	<div class="wrap">
		<h1>{t.title}</h1>
		<p>{t.text}</p>
		<a class="btn" href={en ? '/en' : '/'}>{t.back} <Arrow /></a>
	</div>
</main>

<style>
	.lost {
		display: grid;
		align-items: center;
		min-height: 78svh;
		padding-block: var(--page-top) var(--section);
	}
	h1 {
		font-size: clamp(3.8rem, 14vw, 12rem);
		line-height: 0.84;
	}
	p {
		margin: 1.25rem 0 1.75rem;
		font-size: var(--t-lead);
		color: var(--fg-2);
	}
</style>
