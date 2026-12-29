<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { createRoad, type Road } from '#lib/road/engine.ts';
	import type { GridDriver } from '#lib/road/paint.ts';
	import { useRoad } from '#lib/road/road.svelte.ts';

	// The road behind the site. It lives in the layout, so moving between pages
	// is one drive around the lap instead of a new start each time.

	let { drivers, season, over }: { drivers: GridDriver[]; season: string[]; /** Whether this page opens on the road */ over: boolean } = $props();

	const road = useRoad();
	let canvas: HTMLCanvasElement;
	let engine = $state.raw<Road>();
	let shown = $state(false);

	const failed = () => {
		road.on = false;
		shown = false;
		engine = undefined;
		document.documentElement.classList.remove('road');
		document.documentElement.classList.add('no-road');
	};

	onMount(() => {
		const made = createRoad(
			canvas,
			(k) => {
				shown = true;
				if (Math.abs(road.at - k) > 0.0004) road.at = k;
			},
			failed
		);
		if (!made) {
			failed();
			return;
		}
		engine = made;
		road.on = true;
		document.documentElement.classList.add('road');
		return () => {
			made.destroy();
			document.documentElement.classList.remove('road', 'no-road');
		};
	});

	$effect(() => {
		const opening = road.opening;
		if (!engine) return;
		const car = engine;
		if (!opening) {
			car.scroll(0, false);
			return;
		}
		const measure = () => {
			const { top, bottom, height } = opening.el.getBoundingClientRect();
			// The home page's lap is taller than the window and scrolls through; the others scroll away
			const room = height > innerHeight * 1.5 ? height - innerHeight : height;
			car.scroll(Math.min(Math.max(-top / room, 0), 1), bottom > 0);
		};
		measure();
		void car.go({ place: opening.place, lines: opening.lines, drivers: untrack(() => drivers), season });
		addEventListener('scroll', measure, { passive: true });
		addEventListener('resize', measure);
		return () => {
			removeEventListener('scroll', measure);
			removeEventListener('resize', measure);
		};
	});
</script>

<div class="road" class:shown class:away={!over} aria-hidden="true">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	/* A plain wet-road grey stands in until the first frame, and where it can't be drawn */
	.road {
		position: fixed;
		inset: 0 0 auto;
		z-index: 0;
		height: 100vh;
		height: 100lvh;
		background: linear-gradient(#5d7076, #33403f 26%, #232b2f 27%, #14191c);
	}
	.away {
		visibility: hidden;
	}
	canvas {
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 0.5s;
	}
	.shown canvas {
		opacity: 1;
	}
</style>
