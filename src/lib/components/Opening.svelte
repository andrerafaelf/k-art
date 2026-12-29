<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Place } from '#lib/road/engine.ts';
	import { useRoad } from '#lib/road/road.svelte.ts';
	import Kerb from './Kerb.svelte';

	// The top of a page: its title, painted on the road at the page's own place
	// on the lap, and its introduction. The heading is real text either way; it
	// shows by itself when the road can't be drawn.

	interface Props {
		place: Place;
		eyebrow: string;
		lines: string[];
		children?: Snippet;
	}

	let { place, eyebrow, lines, children }: Props = $props();

	const road = useRoad();
	let el: HTMLElement;

	$effect(() => {
		const mine = { place, lines, el };
		road.opening = mine;
		return () => {
			if (road.opening === mine) road.opening = undefined;
		};
	});
</script>

<header class="opening" id="top" bind:this={el}>
	<div class="shade"></div>
	<div class="wrap in">
		<h1 class="painted">{#each lines as line}<span>{line}</span>{' '}{/each}</h1>
		<div class="intro">
			<p class="eyebrow">{eyebrow}</p>
			{@render children?.()}
		</div>
	</div>
</header>
<Kerb />

<style>
	.opening {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: flex-end;
		min-height: min(80vh, 54rem);
		min-height: min(80svh, 54rem);
		color: #fff;
	}
	.shade {
		position: absolute;
		inset: auto 0 0;
		height: 62%;
		background: linear-gradient(transparent, rgb(8 14 18 / 0.5) 45%, rgb(8 14 18 / 0.86));
		pointer-events: none;
	}
	.in {
		position: relative;
		padding-top: calc(var(--nav-h) + 1.5rem);
		padding-bottom: clamp(1.75rem, 3.4vw, 2.75rem);
	}
	.intro {
		--fg: #fff;
		--fg-2: #fff;
		--fg-3: #dbe5ea;
		--hair-2: rgb(255 255 255 / 0.4);
		--veil: rgb(255 255 255 / 0.16);
		--pop: var(--lime);
		max-width: 30rem;
		font-size: var(--t-lead);
		font-weight: 500;
		line-height: 1.42;
		text-wrap: pretty;
	}
	.opening .eyebrow {
		margin-bottom: 0.35rem;
		font-size: inherit;
		color: var(--lime);
	}
	h1 {
		margin-bottom: 1.4rem;
		font-size: clamp(3.2rem, 11vw, 9rem);
		line-height: 0.88;
		text-transform: uppercase;
	}
	h1 span {
		display: block;
	}
	h1 span:last-child {
		color: var(--lime);
	}
	/* Shown at once without the road; otherwise only if the road takes too long to say */
	:global(html:not(.no-road)) h1 {
		animation: late 0.4s 2.5s both;
	}
	:global(html.road) h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		animation: none;
	}
	@keyframes late {
		from {
			opacity: 0;
		}
	}
</style>
