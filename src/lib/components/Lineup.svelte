<script lang="ts">
	import SectionHead from './SectionHead.svelte';
	import DriverGrid from './DriverGrid.svelte';
	import type { Pilot } from '#lib/content.ts';
	import { useI18n, pagePath } from '#lib/i18n.ts';

	// The drivers on the home page

	let { pilots, year }: { pilots: Pilot[]; year: number } = $props();

	const i18n = useI18n();
</script>

<section id="drivers" class="lineup tarmac">
	<div class="wrap">
		<SectionHead
			eyebrow="{i18n.text('drivers.eyebrow')} {year}"
			lines={i18n.lines('drivers.title')}
			href={pagePath('drivers', i18n.lang)}
			link={i18n.t.drivers.all}
		/>
		<DriverGrid {pilots} />
	</div>
</section>

<style>
	.lineup {
		padding-block: var(--section);
	}
</style>
