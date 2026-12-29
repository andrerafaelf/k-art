<script lang="ts">
	import Arrow from './Arrow.svelte';
	import { tr, longDate, monthShort, type Post } from '#lib/content.ts';
	import { useI18n, newsPath } from '#lib/i18n.ts';

	let { post, feature = false }: { post: Omit<Post, 'body'>; feature?: boolean } = $props();

	const i18n = useI18n();
</script>

<a class="card" class:feature href={newsPath(i18n.lang, post.slug)}>
	<span class="cover">
		{#if post.cover}
			<img src={post.cover} alt="" loading="lazy" />
		{:else}
			<!-- Posts without a photo: the date, painted like a number on the road -->
			<span class="art" aria-hidden="true">
				<span class="num">{new Date(post.date).getUTCDate()}</span>
				<span class="mon">{monthShort(post.date, i18n.lang)}</span>
			</span>
		{/if}
	</span>
	<span class="text">
		<time datetime={post.date}>{longDate(post.date, i18n.lang)}</time>
		<span class="title">{tr(post.title, i18n.lang)}</span>
		{#if tr(post.excerpt, i18n.lang)}<span class="excerpt">{tr(post.excerpt, i18n.lang)}</span>{/if}
		<span class="read">{i18n.t.news.read} <Arrow /></span>
	</span>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
	}
	.cover {
		position: relative;
		display: block;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		background: var(--asphalt);
	}
	.cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 1.2s var(--ease-out);
	}
	.card:hover .cover img {
		scale: 1.04;
	}
	.art {
		container-type: size;
		position: absolute;
		inset: 0;
		display: flex;
		align-items: flex-end;
		gap: 0.12em;
		padding: 6% 5%;
		color: #fff;
		font-size: 1rem;
	}
	.art .num {
		font-size: 104cqh;
		line-height: 0.72;
	}
	.mon {
		font-size: 30cqh;
		font-stretch: 75%;
		font-weight: 850;
		line-height: 0.75;
		color: var(--lime);
	}
	.text {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-top: 1rem;
	}
	time {
		color: var(--fg-2);
	}
	.title {
		margin-top: 0.3rem;
		font-size: clamp(1.6rem, 2.1vw, 2rem);
		font-stretch: 75%;
		font-weight: 850;
		letter-spacing: -0.012em;
		line-height: 1;
		text-wrap: balance;
	}
	.card:hover .title {
		text-decoration: underline;
		text-decoration-thickness: 0.06em;
		text-underline-offset: 0.12em;
	}
	.feature .title {
		font-size: var(--t-section);
	}
	.excerpt {
		margin-top: 0.6rem;
		color: var(--fg-2);
		text-wrap: pretty;
	}
	.read {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.8rem;
		font-weight: 700;
	}
	.read :global(svg) {
		width: 0.9rem;
		color: var(--pop);
		transition: translate 0.5s var(--ease-out);
	}
	.card:hover .read :global(svg) {
		translate: 4px 0;
	}
</style>
