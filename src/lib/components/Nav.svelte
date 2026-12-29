<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import Logo from './Logo.svelte';
	import Arrow from './Arrow.svelte';
	import type { Settings } from '#lib/content.ts';
	import { useI18n, localize, type PageId } from '#lib/i18n.ts';

	interface Props {
		settings: Settings;
		links: { id: PageId; href: string; label: string }[];
		/** The page being read, marked in the nav */
		current?: PageId;
		/** Same page in the other language */
		altHref: string;
		/** The page opens on the road, so the header starts clear over it */
		over: boolean;
	}

	let { settings, links, current, altHref, over }: Props = $props();

	const i18n = useI18n();
	const t = $derived(i18n.t);

	let open = $state(false);
	let solid = $state(false);

	afterNavigate(() => {
		open = false;
	});

	// Clear over the road at the top of a page, a solid bar from there on
	$effect(() => {
		const measure = () => (solid = scrollY > 40);
		measure();
		addEventListener('scroll', measure, { passive: true });
		return () => removeEventListener('scroll', measure);
	});

	$effect(() => {
		document.documentElement.style.overflow = open ? 'hidden' : '';
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<header class="tarmac" class:solid={solid || !over} class:open>
	<div class="bar wrap">
		<a href={localize('/', i18n.lang)} class="brand" aria-label={t.nav.home} onclick={() => (open = false)}>
			<Logo accent="full" />
		</a>

		<nav aria-label="Main" class="desk">
			{#each links.filter((l) => l.id !== 'contact') as link (link.id)}
				<a href={link.href} class:current={current === link.id} aria-current={current === link.id ? 'page' : undefined}
					>{link.label}</a
				>
			{/each}
		</nav>

		<a class="lang" href={altHref} hreflang={t.lang.other === 'pt' ? 'pt-PT' : 'en'} lang={t.lang.other}>
			<span class="sr-only">{t.lang.label}</span>
			<span aria-hidden="true">{t.lang.short}</span>
		</a>

		<a class="btn cta" href={links.find((l) => l.id === 'contact')?.href}>{t.nav.cta} <Arrow /></a>

		<button class="menu-btn" aria-expanded={open} aria-controls="menu" onclick={() => (open = !open)}>
			<span class="sr-only">{open ? t.nav.close : t.nav.open}</span>
			<span class="bars" aria-hidden="true"><i></i><i></i></span>
		</button>
	</div>
</header>

<div id="menu" class="sheet tarmac" class:open inert={!open}>
	<nav aria-label="Mobile">
		{#each links as link, i (link.id)}
			<a
				href={link.href}
				style:--i={i}
				class:current={current === link.id}
				aria-current={current === link.id ? 'page' : undefined}
				onclick={() => (open = false)}
			>
				<span>{link.label}</span>
				<Arrow />
			</a>
		{/each}
	</nav>
	<div class="sheet-foot">
		<a href="mailto:{settings.email}">{settings.email}</a>
		<a href={altHref} lang={t.lang.other}>{t.lang.label}</a>
	</div>
</div>

<style>
	header {
		position: fixed;
		inset: 0 0 auto;
		z-index: 60;
		padding-top: env(safe-area-inset-top, 0px);
		transition: background-color 0.4s;
	}
	header:not(.solid, .open) {
		background: linear-gradient(rgb(8 14 18 / 0.72), rgb(8 14 18 / 0.42) 55%, transparent);
	}

	/* Full height over the hero, compact once the page moves */
	.bar {
		display: flex;
		align-items: center;
		gap: 2rem;
		height: var(--nav-h);
		transition: height 0.5s var(--ease-out);
	}
	.solid .bar {
		height: var(--nav-compact);
	}
	/* The full lockup, as in the footer; wide enough for RACING TEAM to read */
	.brand {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		width: 9.5rem;
		flex-shrink: 0;
		transition: width 0.5s var(--ease-out);
	}

	.desk {
		display: none;
	}

	.cta {
		display: none;
		min-height: 2.75rem;
		padding: 0 1.5rem;
		font-size: 0.98rem;
	}

	.menu-btn {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		margin-right: -0.6rem;
	}

	.lang {
		display: grid;
		place-items: center;
		min-width: 2.75rem;
		height: 2.75rem;
		margin-left: auto;
		padding-inline: 0.6rem;
		font-size: 0.98rem;
		font-weight: 700;
	}
	.lang:hover {
		color: var(--lime);
	}
	.bars {
		position: relative;
		width: 1.5rem;
		height: 0.6rem;
	}
	.bars i {
		position: absolute;
		left: 0;
		right: 0;
		height: 2px;
		background: var(--fg);
		transition:
			transform 0.5s var(--ease-out),
			top 0.5s var(--ease-out);
	}
	.bars i:first-child {
		top: 0;
	}
	.bars i:last-child {
		top: calc(100% - 2px);
		left: 0.5rem;
	}
	.open .bars i:first-child {
		top: calc(50% - 1px);
		transform: rotate(45deg);
	}
	.open .bars i:last-child {
		top: calc(50% - 1px);
		left: 0;
		transform: rotate(-45deg);
	}

	/* Mobile menu */
	.sheet {
		position: fixed;
		inset: 0;
		z-index: 55;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: calc(var(--nav-h) + env(safe-area-inset-top, 0px) + 1.5rem) var(--gutter)
			calc(2rem + env(safe-area-inset-bottom, 0px));
		background: var(--bg);
		clip-path: inset(0 0 100% 0);
		transition: clip-path 0.7s var(--ease-io);
	}
	.sheet.open {
		clip-path: inset(0);
	}
	.sheet nav {
		display: flex;
		flex-direction: column;
	}
	.sheet nav a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-block: 0.85rem;
		border-bottom: 1px solid var(--hair);
		font-size: clamp(1.9rem, min(9.5vw, 5.6svh), 3rem);
		font-weight: 850;
		font-stretch: 75%;
		letter-spacing: -0.015em;
		line-height: 1;
		opacity: 0;
		transform: translateY(1.5rem);
		transition:
			opacity 0.6s var(--ease-out),
			transform 0.8s var(--ease-out);
	}
	.sheet.open nav a {
		opacity: 1;
		transform: none;
		transition-delay: calc(0.2s + var(--i) * 50ms);
	}
	.sheet nav a :global(svg) {
		width: 1.4rem;
		color: var(--lime);
	}
	.sheet nav a.current {
		color: var(--lime);
	}
	.sheet-foot a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	.sheet-foot {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.9375rem;
		color: var(--fg-2);
	}

	@media (min-width: 1140px) {
		.brand {
			width: 11.5rem;
		}
		.solid .brand {
			width: 10.5rem;
		}
		.desk {
			display: flex;
			gap: 0.25rem;
			margin-left: auto;
		}
		.desk a {
			position: relative;
			display: flex;
			align-items: center;
			min-height: 2.75rem;
			padding: 0 0.75rem;
			font-size: 0.98rem;
			font-weight: 650;
			transition: color 0.3s;
		}
		.desk a::after {
			content: '';
			position: absolute;
			left: 0.75rem;
			right: 0.75rem;
			bottom: 0.35rem;
			height: 3px;
			background: var(--lime);
			transform: scaleX(0);
			transform-origin: right;
			transition: transform 0.5s var(--ease-out);
		}
		.desk a:hover,
		.desk a.current {
			color: var(--fg);
		}
		.desk a:hover::after,
		.desk a.current::after {
			transform: scaleX(1);
			transform-origin: left;
		}
		.desk a:not(.current):hover::after {
			opacity: 0.45;
		}
		.desk a,
		.cta {
			white-space: nowrap;
		}
		.cta {
			display: inline-flex;
		}
		.lang {
			margin-left: -1rem;
		}
		.menu-btn,
		.sheet {
			display: none;
		}
	}
	/* Just wide enough for the full menu, the shop included: a little tighter */
	@media (min-width: 1140px) and (max-width: 1279px) {
		.bar {
			gap: 1.5rem;
		}
		.brand,
		.solid .brand {
			width: 9.5rem;
		}
		.desk a {
			padding-inline: 0.6rem;
		}
		.desk a::after {
			left: 0.6rem;
			right: 0.6rem;
		}
	}
</style>
