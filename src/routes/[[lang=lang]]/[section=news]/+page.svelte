<script lang="ts">
	import Meta from '#lib/components/Meta.svelte';
	import Opening from '#lib/components/Opening.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import { useI18n } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	let { data } = $props();

	const i18n = useI18n();
	const [first, ...rest] = $derived(data.posts);
</script>

<Meta title="{i18n.text('news.eyebrow')}, K'ART Racing Team" description={i18n.text('news.intro')} />

<main>
	<Opening place="news" eyebrow={i18n.text('news.eyebrow')} lines={i18n.lines('news.title')}>
		<p>{i18n.text('news.intro')}</p>
	</Opening>

	<div class="paper list">
		<div class="wrap">
			{#if first}
				<div class="feature" use:inview>
					<div class="rv"><PostCard post={first} feature /></div>
				</div>
				{#if rest.length}
					<ul use:inview>
						{#each rest as post, i (post.id)}
							<li class="rv" style:--d="{(i % 3) * 90}ms"><PostCard {post} /></li>
						{/each}
					</ul>
				{/if}
			{:else}
				<p class="empty">{i18n.text('news.empty')}</p>
			{/if}
		</div>
	</div>
</main>

<style>
	.list {
		padding-block: clamp(2rem, 4vw, 3.5rem) var(--section);
	}
	ul {
		display: grid;
		gap: 3rem 2rem;
		margin: clamp(3rem, 5vw, 4.5rem) 0 0;
		padding: 0;
		list-style: none;
	}
	.empty {
		font-size: var(--t-lead);
		color: var(--fg-2);
	}
	@media (min-width: 640px) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 860px) {
		.feature :global(.card) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			gap: 2.5rem;
			align-items: end;
		}
	}
	@media (min-width: 1100px) {
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
