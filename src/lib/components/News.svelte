<script lang="ts">
	import SectionHead from './SectionHead.svelte';
	import PostCard from './PostCard.svelte';
	import type { Post } from '#lib/content.ts';
	import { useI18n, newsPath } from '#lib/i18n.ts';
	import { inview } from '#lib/motion.ts';

	// The latest posts on the home page: the newest large, the others beside it

	let { posts }: { posts: Omit<Post, 'body'>[] } = $props();

	const i18n = useI18n();
</script>

<section id="news" class="news">
	<div class="wrap">
		<SectionHead eyebrow={i18n.text('news.eyebrow')} lines={i18n.lines('news.title')} href={newsPath(i18n.lang)} link={i18n.t.news.all} />

		<ul class="posts" class:many={posts.length > 2} use:inview>
			{#each posts as post, i (post.id)}
				<li class="rv" style:--d="{i * 90}ms"><PostCard {post} feature={i === 0 && posts.length !== 2} /></li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.news {
		padding-block: var(--section);
	}
	.posts {
		display: grid;
		gap: 2.5rem 2rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 760px) {
		.posts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.many {
			grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
		}
		.many li:first-child {
			grid-row: span 2;
		}
	}
</style>
