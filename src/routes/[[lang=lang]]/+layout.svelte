<script lang="ts">
	import { page } from '$app/state';
	import Nav from '#lib/components/Nav.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Road from '#lib/components/Road.svelte';
	import { setRoad } from '#lib/road/road.svelte.ts';
	import '../../site.css';
	import { setI18n, alternatePath, siteLinks, pageOf } from '#lib/i18n.ts';

	let { data, children } = $props();

	const i18n = setI18n(
		() => data.lang,
		() => data.texts
	);

	setRoad();
	/** News posts, products and the visitor's list open on plain paper, everything else on the road */
	const over = $derived(!page.error && !/slug|list=/.test(page.route.id ?? ''));

	const pt = $derived(page.url.origin + alternatePath(page.url.pathname, 'pt'));
	const en = $derived(page.url.origin + alternatePath(page.url.pathname, 'en'));
	const links = $derived(
		siteLinks(i18n.t, i18n.lang, {
			drivers: data.pilots.length > 0,
			season: data.season.length > 0,
			news: data.hasNews,
			shop: data.shop.enabled
		})
	);
</script>

<svelte:head>
	<link rel="alternate" hreflang="pt-PT" href={pt} />
	<link rel="alternate" hreflang="en" href={en} />
	<link rel="alternate" hreflang="x-default" href={pt} />
	<meta property="og:locale" content={data.lang === 'pt' ? 'pt_PT' : 'en_GB'} />
	<meta property="og:site_name" content="K'ART Racing Team" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="site">
<Road
	{over}
	drivers={data.pilots.map(({ number, last, country }) => ({ number, last, country }))}
	season={data.season.length ? [i18n.t.nav.season, String(data.settings.seasonYear)] : []}
/>

<Nav
	{over}
	settings={data.settings}
	{links}
	current={pageOf(page.url.pathname)}
	altHref={alternatePath(page.url.pathname, i18n.t.lang.other)}
/>

{@render children()}

<Footer settings={data.settings} {links} />
</div>
