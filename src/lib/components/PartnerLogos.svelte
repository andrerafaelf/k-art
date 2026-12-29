<script lang="ts">
	import type { Partner } from '#lib/content.ts';

	// Partner logos, each on the tone its logo reads best on
	let { partners }: { partners: Partner[] } = $props();
</script>

<ul class="logos">
	{#each partners as p, i (p.id)}
		<li class="rv {p.tone}" style:--d="{i * 60}ms">
			{#if p.url}
				<a href={p.url} target="_blank" rel="noreferrer" title={p.name}><img src={p.logo} alt={p.name} loading="lazy" /></a>
			{:else}
				<img src={p.logo} alt={p.name} loading="lazy" />
			{/if}
		</li>
	{/each}
</ul>

<style>
	.logos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(10rem, 45%), 1fr));
		gap: 0.5rem;
		margin: 2.25rem 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		place-items: center;
		aspect-ratio: 16 / 9;
		background: var(--asphalt);
	}
	li.light {
		background: #fff;
	}
	a {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
	}
	img {
		max-width: 72%;
		max-height: 3.4rem;
		object-fit: contain;
		transition: scale 0.5s var(--ease-out);
	}
	li:hover img {
		scale: 1.06;
	}
</style>
