<script lang="ts">
	import { page } from '$app/state';
	import PostCard from '#lib/components/PostCard.svelte';
	import Arrow from '#lib/components/Arrow.svelte';
	import AdminBar from '#lib/components/AdminBar.svelte';
	import { tr, longDate } from '#lib/content.ts';
	import { useI18n, newsPath } from '#lib/i18n.ts';
	import { render } from '#lib/markdown.ts';
	import '#lib/prose.css';

	let { data } = $props();

	const i18n = useI18n();
	const title = $derived(tr(data.post.title, i18n.lang));
	const excerpt = $derived(tr(data.post.excerpt, i18n.lang));
	const html = $derived(render(tr(data.post.body, i18n.lang)));
</script>

<svelte:head>
	<title>{title}, K'ART Racing Team</title>
	<meta name="description" content={excerpt} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={excerpt} />
	<meta property="og:type" content="article" />
	<meta property="og:image" content="{page.url.origin}{data.post.cover ?? '/og.png'}" />
	{#if data.preview}<meta name="robots" content="noindex, nofollow" />{/if}
</svelte:head>

<main>
	<article>
		<header class="wrap head">
			<a class="back" href={newsPath(i18n.lang)}><Arrow dir="left" /> {i18n.t.news.all}</a>
			<time datetime={data.post.date}>{longDate(data.post.date, i18n.lang)}</time>
			<h1>{title}</h1>
			{#if excerpt}
				<p class="lead">{excerpt}</p>
			{/if}
		</header>

		{#if data.post.cover}
			<figure class="wrap cover">
				<img src={data.post.cover} alt="" />
			</figure>
		{/if}

		<div class="wrap">
			<div class="prose">
				<!-- render() escapes everything before adding its few tags -->
				{@html html}
			</div>
		</div>
	</article>

	{#if data.others.length}
		<aside class="wrap more">
			<h2>{i18n.lines('news.title').join(' ')}</h2>
			<ul>
				{#each data.others as post (post.id)}
					<li><PostCard {post} /></li>
				{/each}
			</ul>
		</aside>
	{/if}
</main>

<!-- Only for people signed in to the admin -->
{#if data.edit}
	<div class="dock" class:preview={data.preview}>
		<AdminBar
			href={data.edit}
			label={i18n.t.news.edit}
			notice={data.preview
				? data.preview.scheduled
					? i18n.t.news.scheduled(longDate(data.post.date, i18n.lang))
					: i18n.t.news.draft
				: undefined}
		/>
	</div>
{/if}

<style>
	main {
		padding-top: var(--page-top);
		padding-bottom: var(--section);
	}
	.head {
		max-width: none;
	}
	.back {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		gap: 0.6rem;
		margin-bottom: clamp(1rem, 2.4vw, 2rem);
		font-weight: 700;
		color: var(--fg-2);
		transition: color 0.3s;
	}
	.back:hover {
		color: var(--fg);
	}
	.back :global(svg) {
		width: 0.9rem;
		color: var(--pop);
	}
	time {
		display: block;
		color: var(--fg-2);
	}
	h1 {
		max-width: 14em;
		margin-top: 0.5rem;
		font-size: var(--t-page);
	}
	.lead {
		max-width: 40rem;
		margin-top: 1.25rem;
	}
	.cover {
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	.cover img {
		width: 100%;
		max-height: 80vh;
		object-fit: cover;
	}

	.prose {
		max-width: 42rem;
		margin: clamp(2.5rem, 5vw, 4rem) auto 0;
	}

	.dock {
		position: fixed;
		right: 1rem;
		bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
		z-index: 150;
		display: flex;
		justify-content: flex-end;
	}
	.dock.preview {
		left: 1rem;
		justify-content: center;
	}

	.more {
		margin-top: var(--section);
		padding-top: 2rem;
		border-top: 0;
	}
	.more h2 {
		padding-top: 2rem;
		border-top: 3px solid var(--fg);
		font-size: var(--t-section);
	}
	.more ul {
		display: grid;
		gap: 3rem 1.5rem;
		margin: 1.75rem 0 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 760px) {
		.more ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
