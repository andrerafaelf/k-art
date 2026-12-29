import archivo from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
import archivoItalic from '@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2?url';
import mono from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url';
import { LOGO_W, LOGO_H, LOGO_MARK, LOGO_WORD, LOGO_TAG } from '#lib/brand.ts';
import { VIEW, LAP, COORDS, RACER } from '#lib/faial.ts';
import type { Settings } from '#lib/content.ts';

// The holding page shown while SITE_ALLOW_IPS keeps the site closed (see
// gate.ts). It stands on its own: no layout, no client script, styles inline.
// The fonts are the site's own, emitted with the build, so they stay public.
//
// The idea: the start lights have come on and stay on, and a kart is out on
// its formation lap round the Faial track. The site goes live at lights out.

type Lang = 'pt' | 'en';

const COPY = {
	pt: {
		htmlLang: 'pt-PT',
		locale: 'pt_PT',
		path: '/',
		imageAlt: "K'ART Racing Team: as luzes já estão acesas. Novo site em breve.",
		title: "K'ART Racing Team, em breve",
		eyebrow: 'Equipa de karting, Madeira, Portugal',
		lines: ['As luzes', 'já estão', 'acesas.'],
		lead: "O novo site da K'ART Racing Team está na volta de formação. Pilotos, calendário, resultados e loja, tudo pronto para quando as luzes se apagarem.",
		follow: 'Segue-nos no Instagram',
		write: 'Fala connosco',
		status: 'Volta de formação',
		track: 'Kartódromo do Faial',
		best: 'Melhor volta',
		other: 'English',
		otherHref: '/en',
		alt: 'Planta do Kartódromo do Faial, com um kart em volta de formação'
	},
	en: {
		htmlLang: 'en',
		locale: 'en_GB',
		path: '/en',
		imageAlt: "K'ART Racing Team: the lights are on. New website coming soon.",
		title: "K'ART Racing Team, coming soon",
		eyebrow: 'Karting team, Madeira, Portugal',
		lines: ['The lights', 'are on.'],
		lead: "The new K'ART Racing Team website is on its formation lap. Drivers, calendar, results and shop, all set for lights out.",
		follow: 'Follow us on Instagram',
		write: 'Get in touch',
		status: 'Formation lap',
		track: 'Kartódromo do Faial',
		best: 'Best lap',
		other: 'Português',
		otherHref: '/',
		alt: 'Plan of the Kartódromo do Faial, with a kart on its formation lap'
	}
} as const;

/** Portuguese, as on the site, and English under /en */
export const holdingLang = (url: URL): Lang =>
	url.pathname === '/en' || url.pathname.startsWith('/en/') ? 'en' : 'pt';

const escape = (s: string) =>
	s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const paths = (list: readonly string[]) => list.map((d) => `<path d="${d}"/>`).join('');

const logo = `<svg class="logo" viewBox="0 0 ${LOGO_W} ${LOGO_H}" role="img" aria-label="K'ART Racing Team" xmlns="http://www.w3.org/2000/svg"><g fill="#d6f906">${paths(LOGO_MARK)}</g><g fill="#44b8f3">${paths(LOGO_WORD)}${paths(LOGO_TAG)}</g></svg>`;

const arrow = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5"/></svg>`;

// The kart and a short trail, each dot a few hundredths of a second behind the
// one in front, on the simulated speed trace from faial.ts, so the trail
// stretches on the straights and bunches up under braking. Tail first, so the
// head is drawn on top. Negative begins put every dot on the lap from the start.
const TRAIL = 10;
const GAP = 0.05;
const racer = Array.from({ length: TRAIL + 1 }, (_, i) => {
	const k = TRAIL - i;
	const r = k === 0 ? 3.6 : 2.9 * (1 - k / (TRAIL + 3));
	const o = k === 0 ? 1 : 0.7 * (1 - k / (TRAIL + 1));
	const begin = (-(TRAIL - k) * GAP - 2).toFixed(2);
	return `<circle r="${r.toFixed(2)}" opacity="${o.toFixed(2)}"${k === 0 ? ' class="head"' : ''}><animateMotion dur="${RACER.dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="linear" keyPoints="${RACER.keyPoints}" keyTimes="${RACER.keyTimes}"><mpath href="#lap"/></animateMotion></circle>`;
}).join('');

const coords = `${COORDS.lat.toFixed(3)}° N, ${Math.abs(COORDS.lon).toFixed(3)}° W`;

const track = (alt: string) =>
	`<svg class="plan" viewBox="${VIEW.join(' ')}" role="img" aria-label="${escape(alt)}" xmlns="http://www.w3.org/2000/svg"><path id="lap" d="${LAP}" class="asphalt"/><path d="${LAP}" class="edge"/><path d="${LAP}" class="line" pathLength="1"/><g class="racer">${racer}</g></svg>`;

export function holdingPage(lang: Lang, settings: Partial<Settings> | undefined, origin: string) {
	const c = COPY[lang];
	// static/og-soon-pt.jpg and og-soon-en.jpg: the lights, headline and track as a 1200x630 card,
	// with everything that matters in the middle square, where WhatsApp on desktop crops it.
	// JPEG, well under 300 KB: above that WhatsApp drops to a small, blurry thumbnail.
	// Bump v when the images change, so apps that cached the old one fetch it again.
	const image = `${escape(origin)}/og-soon-${lang}.jpg?v=3`;
	const instagram = settings?.instagram?.replace(/^@/, '').trim();
	const email = settings?.email?.trim();
	const lights = Array.from({ length: 5 }, (_, i) => `<span class="pod" style="--i:${i}"><i></i><i></i></span>`).join('');
	const headline = c.lines
		.map(
			(line, i) =>
				`<span class="row"><span${i === c.lines.length - 1 ? ' class="accent"' : ''} style="--d:${(1.5 + i * 0.08).toFixed(2)}s">${escape(line)}</span></span>`
		)
		.join('');

	const actions = [
		instagram &&
			`<a class="btn" href="https://instagram.com/${escape(encodeURIComponent(instagram))}" target="_blank" rel="noreferrer">${c.follow} ${arrow}</a>`,
		email && `<a class="btn btn-ghost" href="mailto:${escape(email)}">${c.write}</a>`
	]
		.filter(Boolean)
		.join('');

	return `<!doctype html>
<html lang="${c.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#060708">
<meta name="robots" content="noindex, nofollow">
<title>${escape(c.title)}</title>
<meta name="description" content="${escape(c.lead)}">
<link rel="canonical" href="${escape(origin)}${c.path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="K'ART Racing Team">
<meta property="og:locale" content="${c.locale}">
<meta property="og:url" content="${escape(origin)}${c.path}">
<meta property="og:title" content="${escape(c.title)}">
<meta property="og:description" content="${escape(c.lead)}">
<meta property="og:image" content="${image}">
<meta property="og:image:secure_url" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(c.imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(c.title)}">
<meta name="twitter:description" content="${escape(c.lead)}">
<meta name="twitter:image" content="${image}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="${archivoItalic}" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:'Archivo Variable';font-style:normal;font-display:swap;font-weight:100 900;font-stretch:62% 125%;src:url(${archivo}) format('woff2-variations')}
@font-face{font-family:'Archivo Variable';font-style:italic;font-display:swap;font-weight:100 900;font-stretch:62% 125%;src:url(${archivoItalic}) format('woff2-variations')}
@font-face{font-family:'JetBrains Mono Variable';font-style:normal;font-display:swap;font-weight:100 800;src:url(${mono}) format('woff2-variations')}
${CSS}
</style>
</head>
<body>
<div class="page">
	<header class="wrap top">
		${logo}
		<a class="lang mono" href="${c.otherHref}" hreflang="${lang === 'pt' ? 'en' : 'pt-PT'}">${c.other}</a>
	</header>

	<main class="wrap hero">
		<figure class="map">${track(c.alt)}</figure>
		<div class="content">
			<div class="lights" aria-hidden="true">${lights}</div>
			<p class="eyebrow fade" style="--d:1.3s">${escape(c.eyebrow)}</p>
			<h1 class="display">${headline}</h1>
			<p class="lead fade" style="--d:1.8s">${escape(c.lead)}</p>
			${actions ? `<div class="actions fade" style="--d:1.95s">${actions}</div>` : ''}
		</div>
	</main>

	<div class="wrap strip">
		<div class="caption striped fade" style="--d:0.4s">
			<div class="info">
				<span class="label mono"><b></b>${c.status}</span>
				<span class="place">${c.track}</span>
				<span class="when mono">1040 m · ${coords}</span>
			</div>
			<div class="best mono" aria-hidden="true">
				<small>${c.best}</small>
				<span>--:--.---</span>
			</div>
		</div>
	</div>

	<div class="kerb" aria-hidden="true"></div>
</div>
</body>
</html>
`;
}

// The site's tokens and the parts of app.css and Hero.svelte this page uses
const CSS = `
:root{--bg:#060708;--bg-1:#0b0d0f;--fg:#f3f3ef;--fg-2:rgb(243 243 239/.64);--fg-3:rgb(243 243 239/.4);--hair:rgb(255 255 255/.09);--hair-2:rgb(255 255 255/.17);--blue:#44b8f3;--lime:#d6f906;--black:#0a0a0b;--red:#ff2d2d;--font:'Archivo Variable',Archivo,system-ui,sans-serif;--mono:'JetBrains Mono Variable',ui-monospace,'Cascadia Mono',Consolas,monospace;--ease-out:cubic-bezier(.16,1,.3,1);--gutter:clamp(1.25rem,4vw,3.5rem);--t-hero:clamp(2.9rem,7vw,7.5rem);--t-lead:clamp(1.0625rem,1.25vw,1.25rem);--t-card:clamp(1.3rem,1.8vw,1.75rem);color-scheme:dark}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-rendering:optimizeLegibility}
body{margin:0;background:var(--bg);color:var(--fg);font-family:var(--font);font-size:1rem;line-height:1.6;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;overflow-x:clip}
body::after{content:'';position:fixed;inset:0;z-index:200;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
::selection{background:var(--lime);color:var(--black)}
svg{display:block;max-width:100%}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--lime);outline-offset:3px}
h1,p,figure{margin:0}
.wrap{width:100%;max-width:1520px;margin-inline:auto;padding-inline:var(--gutter)}
.mono{font-family:var(--mono);font-variant-numeric:tabular-nums}

.page{position:relative;isolation:isolate;display:grid;grid-template-rows:auto 1fr auto auto;min-height:100svh;overflow:hidden}
.page::before{content:'';position:absolute;z-index:-1;top:-40%;left:50%;width:min(130vw,95rem);aspect-ratio:1;translate:-50% 0;background:radial-gradient(closest-side,rgb(68 184 243/.14),transparent 72%);pointer-events:none}

.top{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding-block:calc(1.1rem + env(safe-area-inset-top,0px)) 1.1rem}
.logo{width:clamp(8.5rem,14vw,11.5rem);height:auto}
.lang{display:inline-flex;align-items:center;height:2rem;padding:0 .75rem;border:1px solid var(--hair-2);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--fg-2);transition:color .3s,border-color .3s}
.lang:hover{color:var(--fg);border-color:var(--fg-3)}

.hero{position:relative;display:grid;place-items:center}
.content{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;padding-block:clamp(2rem,6vh,4rem);text-align:center}
/* Shade behind the words, so the track never runs through the text */
.content::before{content:'';position:absolute;z-index:-1;inset:0 -20%;background:radial-gradient(closest-side,rgb(6 7 8/.82),rgb(6 7 8/.5) 60%,transparent);pointer-events:none}

/* The Faial track behind the headline, with a kart on its formation lap */
.map{position:absolute;z-index:0;inset:50% auto auto 50%;width:min(135vw,64rem);translate:-50% -50%;opacity:.55;pointer-events:none;-webkit-mask-image:radial-gradient(closest-side,#000 55%,transparent);mask-image:radial-gradient(closest-side,#000 55%,transparent)}
.plan{width:100%;overflow:visible}
.asphalt{fill:none;stroke:#1d2026;stroke-width:8;stroke-linejoin:round;stroke-linecap:round;animation:show 1.6s var(--ease-out) .2s both}
.edge{fill:none;stroke:rgb(255 255 255/.12);stroke-width:.6;stroke-dasharray:3 3;animation:show 1.6s var(--ease-out) .2s both}
.line{fill:none;stroke:var(--blue);stroke-width:.9;stroke-linejoin:round;stroke-dasharray:1.02 1.02;stroke-dashoffset:1.02;opacity:.75;animation:draw 2.6s cubic-bezier(.65,0,.35,1) .5s forwards}
.racer circle{fill:var(--lime)}
.racer .head{filter:drop-shadow(0 0 4px var(--lime)) drop-shadow(0 0 10px rgb(214 249 6/.6))}
.racer{animation:show 1s ease 2.6s both}
@keyframes show{from{opacity:0}}
@keyframes draw{to{stroke-dashoffset:0}}

/* The start gantry: five pairs of lights come on one by one, and stay on */
.lights{display:flex;gap:.35rem;margin-bottom:1.6rem;padding:.4rem;background:#0d0e10;box-shadow:inset 0 0 0 1px var(--hair-2);clip-path:polygon(0 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%)}
.pod{display:grid;gap:.3rem;padding:.3rem;border-radius:.35rem;background:#16171a}
.pod i{width:.95rem;height:.95rem;border-radius:50%;background:#2a1313;box-shadow:inset 0 -2px 3px rgb(0 0 0/.5);animation:lamp .08s linear calc(.35s + var(--i) * .22s) forwards,hold 2.4s ease-in-out calc(1.6s + var(--i) * .22s) infinite}
@keyframes lamp{to{background:var(--red);box-shadow:0 0 12px 2px rgb(255 45 45/.75),inset 0 -2px 3px rgb(120 0 0/.6)}}
@keyframes hold{0%,100%{background:var(--red);box-shadow:0 0 12px 2px rgb(255 45 45/.75),inset 0 -2px 3px rgb(120 0 0/.6)}50%{background:#e62626;box-shadow:0 0 18px 4px rgb(255 45 45/.55),inset 0 -2px 3px rgb(120 0 0/.6)}}

.eyebrow{display:inline-flex;align-items:center;gap:.65rem;font-size:.75rem;font-weight:700;letter-spacing:.16em;line-height:1;text-transform:uppercase;color:var(--fg-2)}
.eyebrow::before{content:'';width:.42rem;height:.9rem;background:var(--lime);transform:skewX(-28deg)}

.display{margin-top:1.6rem;font-size:var(--t-hero);font-style:italic;font-stretch:125%;font-weight:900;line-height:.86;letter-spacing:-.045em;text-transform:uppercase;text-wrap:balance}
.display .accent{color:var(--blue)}
.row{display:block;overflow:hidden;padding:.18em .12em .06em .02em;margin:-.18em -.12em -.06em -.02em}
.row>span{display:block;animation:rise 1.1s var(--ease-out) var(--d) both}
@keyframes rise{from{translate:0 140%;skew:-12deg 0deg}}

.lead{max-width:36rem;margin-top:clamp(1.5rem,3vw,2rem);font-size:var(--t-lead);line-height:1.5;color:var(--fg-2);text-wrap:pretty}
.actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.75rem;margin-top:clamp(1.75rem,3vw,2.25rem)}

.btn{--b:var(--lime);--c:var(--black);--h:#fff;position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:.9rem;height:3.25rem;padding:0 1.9rem 0 1.5rem;overflow:hidden;background:var(--b);color:var(--c);font-size:.9375rem;font-weight:700;clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%);transition:color .5s var(--ease-out)}
.btn::before{content:'';position:absolute;inset:0;z-index:-1;background:var(--h);transform:translateY(101%);transition:transform .55s var(--ease-out)}
.btn:hover::before{transform:none}
.btn svg{width:1rem;transition:transform .55s var(--ease-out)}
.btn:hover svg{transform:translateX(3px)}
.btn-ghost{--b:transparent;--c:var(--fg);--h:var(--fg);box-shadow:inset 0 0 0 1px var(--hair-2)}
.btn-ghost:hover{--c:var(--black)}

/* A broadcast caption along the bottom, as on the home page */
.strip{position:relative;z-index:1;padding-bottom:clamp(1.25rem,3vw,2.25rem)}
.striped{position:relative}
.striped::before{content:'';position:absolute;z-index:1;inset:0 0 auto;height:3px;background:linear-gradient(90deg,var(--blue) 0 62%,#fff 62% 63%,var(--lime) 63%)}
.caption{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:1rem 2rem;padding:1.1rem 1.25rem 1.2rem;background:linear-gradient(135deg,rgb(214 249 6/.08),rgb(214 249 6/.02) 60%),rgb(12 13 15/.85);box-shadow:inset 0 0 0 1px rgb(214 249 6/.22);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.info{display:grid;gap:.35rem;min-width:0}
.label{display:flex;align-items:center;gap:.6rem;font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;color:var(--fg-2)}
.label b{width:.45rem;height:.45rem;border-radius:50%;background:var(--lime);box-shadow:0 0 10px var(--lime);animation:blink 1.6s steps(1) infinite}
@keyframes blink{50%{opacity:.3}}
.place{font-size:var(--t-card);font-style:italic;font-weight:900;font-stretch:125%;letter-spacing:-.02em;line-height:1;text-transform:uppercase}
.when{font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--fg-2)}
.best{display:grid;justify-items:end;gap:.3rem}
.best small{font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;color:var(--fg-3)}
.best span{font-size:clamp(1.35rem,3vw,2.25rem);font-weight:600;line-height:1;color:var(--fg-2);animation:blink 2.4s steps(1) infinite}

/* A strip of kerb in the livery colours, with the white track-limit line beside it */
.kerb{height:14px;border-top:3px solid #f3f3ef;background:repeating-linear-gradient(100deg,var(--blue) 0 52px,#f3f3ef 52px 104px);background-size:211px 100%;animation:pass 7s linear infinite}
@keyframes pass{to{background-position:-211px 0}}

.fade{animation:fade 1.2s var(--ease-out) var(--d) both}
@keyframes fade{from{opacity:0;translate:0 16px}}

@media (max-width:559px){.best{display:none}.caption{grid-template-columns:1fr}.map{opacity:.4}.eyebrow{font-size:.64rem;letter-spacing:.1em;white-space:nowrap}}
@media (min-width:900px){.map{width:min(80vw,72rem)}}

@media (prefers-reduced-motion:reduce){
	*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition-duration:.01ms!important}
	.line{stroke-dashoffset:0}
	.racer{display:none}
}
`;
