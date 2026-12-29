<script lang="ts">
	import type { Snippet } from 'svelte';
	import Arrow from './Arrow.svelte';
	import { inview } from '#lib/motion.ts';

	// Heading of a section: the title, an optional line above it, and beside it
	// a note or a link to the page with everything

	interface Props {
		eyebrow?: string;
		/** The title's parts, run together */
		lines: string[];
		href?: string;
		link?: string;
		children?: Snippet;
	}

	let { eyebrow, lines, href, link, children }: Props = $props();
</script>

<header class="head" use:inview>
	<div class="rv">
		{#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
		<h2>{lines.join(' ')}</h2>
	</div>
	{#if children || href}
		<div class="side rv" style:--d="90ms">
			{#if children}<div class="note">{@render children()}</div>{/if}
			{#if href}<a class="pagelink" {href}>{link} <Arrow /></a>{/if}
		</div>
	{/if}
</header>

<style>
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.75rem 3rem;
		margin-bottom: clamp(1.75rem, 3.2vw, 2.75rem);
	}
	h2 {
		margin-top: 0.35rem;
		font-size: var(--t-section);
	}
	.side {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 2rem;
	}
	.note {
		max-width: 30rem;
		color: var(--fg-2);
		text-wrap: pretty;
	}
</style>
